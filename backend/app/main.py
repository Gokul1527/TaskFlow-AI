from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, engine
from app.routers import chat, events, preferences, tasks, timetable

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="TaskFlow AI Backend",
    description="FastAPI + SQLite + Google Gemini AI backend for TaskFlow AI personal productivity assistant.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks.router)
app.include_router(timetable.router)
app.include_router(events.router)
app.include_router(preferences.router)
app.include_router(chat.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    current_settings = get_settings()
    return {
        "status": "ok",
        "service": "taskflow-ai-backend",
        "database": "sqlite",
        "gemini_configured": current_settings.is_gemini_configured,
        "gemini_model": current_settings.gemini_model or None,
    }
