from datetime import date


def to_minutes(hhmm: str) -> int:
    hours, minutes = map(int, hhmm.split(":"))
    return hours * 60 + minutes


def to_hhmm(total_minutes: int) -> str:
    hours, minutes = divmod(total_minutes, 60)
    return f"{hours:02d}:{minutes:02d}"


def merge_intervals(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    if not intervals:
        return []
    sorted_intervals = sorted(intervals, key=lambda x: x[0])
    merged = [sorted_intervals[0]]
    for start, end in sorted_intervals[1:]:
        prev_start, prev_end = merged[-1]
        if start <= prev_end:
            merged[-1] = (prev_start, max(prev_end, end))
        else:
            merged.append((start, end))
    return merged


def calculate_free_slots(
    target_date: date,
    timetable_entries: list,
    events: list,
    window_start: str = "08:00",
    window_end: str = "22:00",
    preferred_start: str = "18:00",
    preferred_end: str = "22:00",
    min_duration_minutes: int = 30,
) -> list[dict[str, str]]:
    """
    Calculate available study slots on target_date by subtracting timetable
    classes for that weekday and scheduled events on that date from the
    student's planning window.
    """
    win_start_m = to_minutes(window_start)
    win_end_m = to_minutes(window_end)
    if win_end_m <= win_start_m:
        return []

    pref_start_m = to_minutes(preferred_start)
    pref_end_m = to_minutes(preferred_end)

    weekday_name = target_date.strftime("%A")
    date_iso = target_date.isoformat()

    busy: list[tuple[int, int]] = []
    for entry in timetable_entries:
        if entry.day_of_week == weekday_name:
            s = max(win_start_m, to_minutes(entry.start_time))
            e = min(win_end_m, to_minutes(entry.end_time))
            if e > s:
                busy.append((s, e))

    for evt in events:
        if evt.date == date_iso:
            s = max(win_start_m, to_minutes(evt.start_time))
            e = min(win_end_m, to_minutes(evt.end_time))
            if e > s:
                busy.append((s, e))

    merged_busy = merge_intervals(busy)

    free_slots: list[dict[str, str]] = []
    cursor = win_start_m

    for b_start, b_end in merged_busy:
        if b_start - cursor >= min_duration_minutes:
            in_preferred = max(cursor, pref_start_m) < min(b_start, pref_end_m)
            free_slots.append(
                {
                    "start": to_hhmm(cursor),
                    "end": to_hhmm(b_start),
                    "duration_minutes": str(b_start - cursor),
                    "preferred_study_window": "yes" if in_preferred else "no",
                }
            )
        cursor = max(cursor, b_end)

    if win_end_m - cursor >= min_duration_minutes:
        in_preferred = max(cursor, pref_start_m) < min(win_end_m, pref_end_m)
        free_slots.append(
            {
                "start": to_hhmm(cursor),
                "end": to_hhmm(win_end_m),
                "duration_minutes": str(win_end_m - cursor),
                "preferred_study_window": "yes" if in_preferred else "no",
            }
        )

    return free_slots
