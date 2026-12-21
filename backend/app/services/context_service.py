from datetime import date, timedelta
from sqlalchemy.orm import Session

from app.models import Event, StudentPreference, Task, TimetableEntry
from app.services.availability_service import calculate_free_slots

SYSTEM_INSTRUCTIONS = """You are TaskFlow AI, an accurate, helpful personal productivity assistant for a student.

STRICT ACCURACY RULES:
1. Treat the SQLite database context provided below as the ONLY source of truth for the student's tasks, deadlines, timetable classes, meetings/events, and preferences.
2. NEVER invent, guess, or hallucinate tasks, deadlines, subjects, classes, or events that are not present in the provided context.
3. If the student's timetable is empty and they ask about classes, free periods, or planning around classes, explicitly state that their timetable has not been added yet and ask them to provide or add it.
4. If tasks or deadlines are empty or a specific deadline is missing, state that clearly instead of assuming a deadline.
5. Do not assume every unoccupied slot is ideal study time—respect the student's preferred study hours, preferred session duration, break preferences, and planning window.
6. Clearly distinguish between stored facts (from their database) and your AI scheduling suggestions.
7. Never claim you have created, updated, or deleted any database record; if an action is helpful, propose it and ask the student to confirm.
8. Keep responses concise, structured, and actionable."""


def get_or_create_preferences(db: Session) -> StudentPreference:
    prefs = db.query(StudentPreference).filter(StudentPreference.id == 1).first()
    if prefs is None:
        prefs = StudentPreference(id=1)
        db.add(prefs)
        db.commit()
        db.refresh(prefs)
    return prefs


def build_student_context(
    db: Session,
    reference_date: date | None = None,
) -> dict:
    """
    Retrieve relevant records from SQLite and build a structured context
    string plus computed free slots for today and tomorrow.
    """
    today = reference_date or date.today()
    tomorrow = today + timedelta(days=1)
    week_end = today + timedelta(days=7)

    prefs = get_or_create_preferences(db)

    tasks = (
        db.query(Task)
        .filter(Task.status != "completed")
        .order_by(Task.due_date.asc().nullslast(), Task.id.desc())
        .limit(30)
        .all()
    )
    completed_count = db.query(Task).filter(Task.status == "completed").count()

    timetable_entries = (
        db.query(TimetableEntry)
        .order_by(TimetableEntry.day_of_week, TimetableEntry.start_time)
        .all()
    )

    upcoming_events = (
        db.query(Event)
        .filter(Event.date >= today.isoformat(), Event.date <= week_end.isoformat())
        .order_by(Event.date, Event.start_time)
        .all()
    )

    free_today = calculate_free_slots(
        target_date=today,
        timetable_entries=timetable_entries,
        events=upcoming_events,
        window_start=prefs.planning_window_start,
        window_end=prefs.planning_window_end,
        preferred_start=prefs.preferred_study_start,
        preferred_end=prefs.preferred_study_end,
        min_duration_minutes=30,
    )

    free_tomorrow = calculate_free_slots(
        target_date=tomorrow,
        timetable_entries=timetable_entries,
        events=upcoming_events,
        window_start=prefs.planning_window_start,
        window_end=prefs.planning_window_end,
        preferred_start=prefs.preferred_study_start,
        preferred_end=prefs.preferred_study_end,
        min_duration_minutes=30,
    )

    today_weekday = today.strftime("%A")
    tomorrow_weekday = tomorrow.strftime("%A")

    lines: list[str] = [
        f"CURRENT DATE: {today.isoformat()} ({today_weekday})",
        f"TOMORROW DATE: {tomorrow.isoformat()} ({tomorrow_weekday})",
        "",
        "STUDENT PREFERENCES:",
        f"- Planning window: {prefs.planning_window_start} to {prefs.planning_window_end}",
        f"- Preferred study hours: {prefs.preferred_study_start} to {prefs.preferred_study_end}",
        f"- Preferred study session duration: {prefs.preferred_study_duration_minutes} minutes",
        f"- Break duration: {prefs.break_duration_minutes} minutes",
        f"- Notes: {prefs.study_preferences or 'None specified'}",
        "",
    ]

    if not tasks:
        lines.append(
            f"TASKS: No pending or in-progress tasks stored in SQLite. (Completed tasks count: {completed_count})"
        )
    else:
        lines.append(
            f"ACTIVE TASKS ({len(tasks)} pending/in-progress; {completed_count} completed):"
        )
        for t in tasks:
            due = t.due_date or "No deadline set"
            lines.append(
                f"- [ID {t.id}] {t.title} | Subject: {t.subject} | Priority: {t.priority} | Due: {due} | Status: {t.status}"
                + (f" | Notes: {t.description}" if t.description else "")
            )

    lines.append("")
    if not timetable_entries:
        lines.append("TIMETABLE: Empty (no classes stored in SQLite).")
    else:
        lines.append(f"TIMETABLE ({len(timetable_entries)} weekly entries):")
        for e in timetable_entries:
            lines.append(
                f"- {e.day_of_week}: {e.start_time}-{e.end_time} | {e.subject}"
                + (f" | Room: {e.location}" if e.location else "")
                + (f" | Faculty: {e.faculty}" if e.faculty else "")
            )

    lines.append("")
    if not upcoming_events:
        lines.append("UPCOMING MEETINGS & EVENTS (next 7 days): None stored in SQLite.")
    else:
        lines.append(f"UPCOMING MEETINGS & EVENTS (next 7 days, {len(upcoming_events)} total):")
        for ev in upcoming_events:
            lines.append(
                f"- {ev.date} {ev.start_time}-{ev.end_time} | {ev.title} ({ev.event_type})"
                + (f" | Location: {ev.location}" if ev.location else "")
            )

    lines.append("")
    lines.append(f"CALCULATED FREE WINDOWS TODAY ({today.isoformat()}):")
    if not free_today:
        lines.append("- None (>= 30 min) within planning window.")
    else:
        for slot in free_today:
            lines.append(
                f"- {slot['start']}–{slot['end']} ({slot['duration_minutes']} min, preferred_study_window={slot['preferred_study_window']})"
            )

    lines.append("")
    lines.append(f"CALCULATED FREE WINDOWS TOMORROW ({tomorrow.isoformat()}):")
    if not free_tomorrow:
        lines.append("- None (>= 30 min) within planning window.")
    else:
        for slot in free_tomorrow:
            lines.append(
                f"- {slot['start']}–{slot['end']} ({slot['duration_minutes']} min, preferred_study_window={slot['preferred_study_window']})"
            )

    return {
        "context_text": "\n".join(lines),
        "free_slots_today": free_today,
        "free_slots_tomorrow": free_tomorrow,
    }
