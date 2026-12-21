import asyncio
import httpx
from fastapi import HTTPException, status
from google import genai
from google.genai import errors as genai_errors

from app.config import get_settings
from app.services.context_service import SYSTEM_INSTRUCTIONS


def _format_interaction_input(
    user_message: str, recent_history: list[dict[str, str]]
) -> str:
    if not recent_history:
        return user_message

    history_lines = []
    for msg in recent_history:
        speaker = "Assistant" if msg["role"] == "assistant" else "Student"
        history_lines.append(f"{speaker}: {msg['content']}")

    return (
        "RECENT CONVERSATION HISTORY:\n"
        + "\n".join(history_lines)
        + f"\n\nCURRENT STUDENT MESSAGE:\n{user_message}"
    )


async def generate_chat_reply(
    user_message: str,
    context_text: str,
    recent_history: list[dict[str, str]],
) -> tuple[str, str]:
    """
    Send system instructions, grounded SQLite context, and recent conversation
    history to Google Gemini using the official google-genai Interactions API.
    Returns (reply_text, model_id).
    """
    settings = get_settings()

    if not settings.gemini_api_key or not settings.is_gemini_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Gemini API is not configured. Set a valid GEMINI_API_KEY and GEMINI_MODEL "
                "in backend/.env and restart the server."
            ),
        )

    if not settings.gemini_model:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_MODEL is missing in backend/.env.",
        )

    system_instruction = (
        f"{SYSTEM_INSTRUCTIONS}\n\n=== STUDENT DATABASE CONTEXT ===\n{context_text}"
    )
    prompt_input = _format_interaction_input(user_message, recent_history)

    client = genai.Client(api_key=settings.gemini_api_key)

    try:
        interaction = await client.aio.interactions.create(
            model=settings.gemini_model,
            system_instruction=system_instruction,
            input=prompt_input,
            generation_config={
                "temperature": 0.3,
                "max_output_tokens": 1024,
            },
            store=False,
            timeout=30.0,
        )

        reply_text = (getattr(interaction, "output_text", None) or "").strip()
        if not reply_text:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Gemini returned an empty response.",
            )
        return reply_text, settings.gemini_model

    except genai_errors.ClientError as exc:
        code = getattr(exc, "code", None)
        if code in (401, 403):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or unauthorized Gemini API key. Check GEMINI_API_KEY in backend/.env.",
            )
        if code == 429:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Gemini API quota or rate limit exceeded. Please retry shortly.",
            )
        if code == 404:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Gemini model '{settings.gemini_model}' was not found or is unavailable.",
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Gemini request error ({settings.gemini_model}): {exc.message or 'Invalid request'}",
        )
    except genai_errors.ServerError as exc:
        code = getattr(exc, "code", None)
        if code == 504:
            raise HTTPException(
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                detail=f"Gemini model '{settings.gemini_model}' timed out. Please retry or check GEMINI_MODEL.",
            )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini API experienced an upstream server error. Please try again.",
        )
    except genai_errors.APIError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini API returned an unexpected error.",
        )
    except (httpx.TimeoutException, asyncio.TimeoutError):
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="Gemini API request timed out. Please try again.",
        )
    except httpx.HTTPError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to reach Gemini API. Check network connectivity.",
        )
    finally:
        await client.aio.aclose()
