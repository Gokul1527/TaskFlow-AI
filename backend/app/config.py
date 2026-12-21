import os
from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BACKEND_DIR / ".env"

PLACEHOLDER_KEYS = {"", "your_actual_gemini_api_key", "your_gemini_api_key_here"}


class Settings:
    """Application settings loaded from backend/.env and environment variables."""

    def __init__(self) -> None:
        if ENV_FILE.exists():
            load_dotenv(ENV_FILE, override=True)

        self.gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
        self.gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
        self.database_url: str = os.getenv(
            "DATABASE_URL", f"sqlite:///{(BACKEND_DIR / 'taskflow.db').as_posix()}"
        ).strip()
        raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")
        self.cors_origins: list[str] = [
            origin.strip() for origin in raw_origins.split(",") if origin.strip()
        ]
        self.max_history_messages: int = int(os.getenv("MAX_HISTORY_MESSAGES", "10"))

    @property
    def is_gemini_configured(self) -> bool:
        return (
            self.gemini_api_key not in PLACEHOLDER_KEYS
            and bool(self.gemini_model)
        )


def get_settings() -> Settings:
    return Settings()
