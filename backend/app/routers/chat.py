from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models import Conversation, Message
from app.schemas import ChatMessageRead, ChatRequest, ChatResponse
from app.services.context_service import build_student_context
from app.services.gemini_service import generate_chat_reply

router = APIRouter(prefix="/api/chat", tags=["AI Assistant"])


@router.post("", response_model=ChatResponse)
async def chat_with_assistant(payload: ChatRequest, db: Session = Depends(get_db)):
    settings = get_settings()

    # 1. Resolve or create conversation
    conversation = None
    if payload.conversation_id:
        conversation = (
            db.query(Conversation)
            .filter(Conversation.id == payload.conversation_id)
            .first()
        )
    if conversation is None:
        conversation = (
            Conversation(id=payload.conversation_id)
            if payload.conversation_id
            else Conversation()
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    # 2. Load limited recent conversation messages for continuity
    recent_rows = (
        db.query(Message)
        .filter(Message.conversation_id == conversation.id)
        .order_by(Message.id.desc())
        .limit(settings.max_history_messages)
        .all()
    )
    recent_rows.reverse()
    recent_history = [{"role": row.role, "content": row.content} for row in recent_rows]

    # 3. Build grounded SQLite context & free study slots
    ref_date = (
        date.fromisoformat(payload.reference_date) if payload.reference_date else None
    )
    ctx_bundle = build_student_context(db, reference_date=ref_date)

    # 4. Call Gemini (raises HTTPException gracefully on config/API errors before persisting)
    reply_text, model_used = await generate_chat_reply(
        user_message=payload.message,
        context_text=ctx_bundle["context_text"],
        recent_history=recent_history,
    )

    # 5. Persist user and assistant messages
    user_msg = Message(
        conversation_id=conversation.id,
        role="user",
        content=payload.message,
    )
    assistant_msg = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=reply_text,
    )
    db.add_all([user_msg, assistant_msg])
    db.commit()

    # 6. Return updated recent history slice
    updated_history = (
        db.query(Message)
        .filter(Message.conversation_id == conversation.id)
        .order_by(Message.id.asc())
        .all()
    )

    return ChatResponse(
        conversation_id=conversation.id,
        reply=reply_text,
        model=model_used,
        free_slots_today=ctx_bundle["free_slots_today"],
        free_slots_tomorrow=ctx_bundle["free_slots_tomorrow"],
        history=[ChatMessageRead.model_validate(m) for m in updated_history],
    )
