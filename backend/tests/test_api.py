from datetime import date
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.services.context_service import build_student_context


@pytest.fixture()
def client_and_db(tmp_path):
    db_file = tmp_path / "test_taskflow.db"
    engine = create_engine(
        f"sqlite:///{db_file.as_posix()}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as client:
        yield client, TestingSessionLocal
    app.dependency_overrides.clear()
    engine.dispose()


def test_health_check(client_and_db):
    client, _ = client_and_db
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["database"] == "sqlite"
    assert "gemini_configured" in data


def test_empty_initial_state(client_and_db):
    client, _ = client_and_db
    assert client.get("/api/tasks").json() == []
    assert client.get("/api/timetable").json() == []
    assert client.get("/api/events").json() == []


def test_tasks_crud(client_and_db):
    client, _ = client_and_db

    # Create
    create_res = client.post(
        "/api/tasks",
        json={
            "title": "Python AVL Assignment",
            "description": "Implement rotations",
            "subject": "Algorithms",
            "priority": "High",
            "due_date": "2026-12-22",
        },
    )
    assert create_res.status_code == 201
    task = create_res.json()
    task_id = task["id"]
    assert task["status"] == "pending"

    # Read
    get_res = client.get(f"/api/tasks/{task_id}")
    assert get_res.status_code == 200
    assert get_res.json()["title"] == "Python AVL Assignment"

    # Update
    put_res = client.put(f"/api/tasks/{task_id}", json={"status": "completed"})
    assert put_res.status_code == 200
    assert put_res.json()["status"] == "completed"

    # Delete
    del_res = client.delete(f"/api/tasks/{task_id}")
    assert del_res.status_code == 204
    assert client.get(f"/api/tasks/{task_id}").status_code == 404


def test_timetable_crud_and_validation(client_and_db):
    client, _ = client_and_db

    # Invalid time order
    bad_res = client.post(
        "/api/timetable",
        json={
            "day_of_week": "Tuesday",
            "subject": "DBMS",
            "start_time": "11:00",
            "end_time": "10:00",
        },
    )
    assert bad_res.status_code == 422

    # Valid entry
    res = client.post(
        "/api/timetable",
        json={
            "day_of_week": "Tuesday",
            "subject": "DBMS Lecture",
            "start_time": "09:00",
            "end_time": "11:00",
            "location": "CS-204",
            "faculty": "Prof. Mehta",
        },
    )
    assert res.status_code == 201
    entry_id = res.json()["id"]

    # Update
    upd = client.put(f"/api/timetable/{entry_id}", json={"location": "CS-301"})
    assert upd.status_code == 200
    assert upd.json()["location"] == "CS-301"

    # Delete
    assert client.delete(f"/api/timetable/{entry_id}").status_code == 204


def test_events_and_preferences_crud(client_and_db):
    client, _ = client_and_db

    ev_res = client.post(
        "/api/events",
        json={
            "title": "Intern Sync",
            "date": "2026-12-22",
            "start_time": "14:00",
            "end_time": "15:00",
            "location": "Google Meet",
            "event_type": "meeting",
        },
    )
    assert ev_res.status_code == 201
    ev_id = ev_res.json()["id"]

    assert len(client.get("/api/events").json()) == 1
    assert client.put(f"/api/events/{ev_id}", json={"title": "Team Sync"}).status_code == 200
    assert client.delete(f"/api/events/{ev_id}").status_code == 204

    prefs = client.get("/api/preferences").json()
    assert prefs["preferred_study_duration_minutes"] == 90

    upd_prefs = client.put(
        "/api/preferences",
        json={
            "study_preferences": "Prefer quiet library blocks",
            "preferred_study_duration_minutes": 120,
            "preferred_study_start": "17:00",
            "preferred_study_end": "21:00",
            "break_duration_minutes": 15,
            "planning_window_start": "08:00",
            "planning_window_end": "22:00",
        },
    )
    assert upd_prefs.status_code == 200
    assert upd_prefs.json()["preferred_study_duration_minutes"] == 120


def test_context_and_availability_calculation(client_and_db):
    client, SessionLocal = client_and_db

    # Empty state check
    with SessionLocal() as db:
        empty_ctx = build_student_context(db, reference_date=date(2026, 12, 21))
        assert "TIMETABLE: Empty" in empty_ctx["context_text"]
        assert "TASKS: No pending or in-progress tasks" in empty_ctx["context_text"]

    # Add Monday class & Monday event
    client.post(
        "/api/timetable",
        json={
            "day_of_week": "Monday",
            "subject": "Operating Systems",
            "start_time": "09:00",
            "end_time": "11:00",
        },
    )
    client.post(
        "/api/events",
        json={
            "title": "Project Review",
            "date": "2026-12-21",
            "start_time": "14:00",
            "end_time": "15:00",
            "event_type": "meeting",
        },
    )

    with SessionLocal() as db:
        ctx = build_student_context(db, reference_date=date(2026, 12, 21))
        assert "Operating Systems" in ctx["context_text"]
        assert "Project Review" in ctx["context_text"]
        slots = ctx["free_slots_today"]
        assert any(s["start"] == "11:00" and s["end"] == "14:00" for s in slots)
        assert any(s["start"] == "15:00" and s["end"] == "22:00" for s in slots)


def test_chat_missing_gemini_key_returns_503(client_and_db, monkeypatch, tmp_path):
    client, _ = client_and_db
    monkeypatch.setattr("app.config.ENV_FILE", tmp_path / "missing.env")
    monkeypatch.setenv("GEMINI_API_KEY", "your_actual_gemini_api_key")

    res = client.post(
        "/api/chat",
        json={"message": "What classes do I have tomorrow?", "reference_date": "2026-12-21"},
    )
    assert res.status_code == 503
    assert "GEMINI_API_KEY" in res.json()["detail"]


def test_chat_persists_conversation_with_grounded_context(client_and_db):
    client, _ = client_and_db

    client.post(
        "/api/timetable",
        json={
            "day_of_week": "Tuesday",
            "subject": "DBMS Lecture",
            "start_time": "10:00",
            "end_time": "12:00",
        },
    )

    mock_reply = AsyncMock(
        return_value=("On Tuesday (2026-12-22), you have DBMS Lecture from 10:00 to 12:00.", "gemini-3.5-flash-lite")
    )
    with patch("app.routers.chat.generate_chat_reply", mock_reply):
        res1 = client.post(
            "/api/chat",
            json={
                "message": "What classes do I have tomorrow?",
                "reference_date": "2026-12-21",
            },
        )
        assert res1.status_code == 200
        body1 = res1.json()
        conv_id = body1["conversation_id"]
        assert "DBMS Lecture" in body1["reply"]
        assert len(body1["history"]) == 2

        # Verify context passed to Gemini included the SQLite timetable entry
        _, kwargs = mock_reply.call_args
        assert "DBMS Lecture" in kwargs["context_text"]

        # Second turn in same conversation
        res2 = client.post(
            "/api/chat",
            json={
                "conversation_id": conv_id,
                "message": "Find a 2-hour free slot tomorrow.",
                "reference_date": "2026-12-21",
            },
        )
        assert res2.status_code == 200
        body2 = res2.json()
        assert len(body2["history"]) == 4
        _, kwargs2 = mock_reply.call_args
        assert len(kwargs2["recent_history"]) == 2
