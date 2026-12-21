from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import TimetableEntry
from app.schemas import TimetableCreate, TimetableRead, TimetableUpdate

router = APIRouter(prefix="/api/timetable", tags=["Timetable"])


@router.get("", response_model=list[TimetableRead])
def list_timetable(
    day_of_week: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(TimetableEntry)
    if day_of_week:
        query = query.filter(TimetableEntry.day_of_week == day_of_week)
    return query.order_by(TimetableEntry.day_of_week, TimetableEntry.start_time).all()


@router.post("", response_model=TimetableRead, status_code=status.HTTP_201_CREATED)
def create_timetable_entry(payload: TimetableCreate, db: Session = Depends(get_db)):
    entry = TimetableEntry(**payload.model_dump())
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.put("/{entry_id}", response_model=TimetableRead)
def update_timetable_entry(
    entry_id: int, payload: TimetableUpdate, db: Session = Depends(get_db)
):
    entry = db.query(TimetableEntry).filter(TimetableEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Timetable entry {entry_id} not found",
        )
    updates = payload.model_dump(exclude_unset=True)
    new_start = updates.get("start_time", entry.start_time)
    new_end = updates.get("end_time", entry.end_time)
    if new_end <= new_start:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="end_time must be after start_time",
        )
    for field, value in updates.items():
        setattr(entry, field, value)
    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_timetable_entry(entry_id: int, db: Session = Depends(get_db)):
    entry = db.query(TimetableEntry).filter(TimetableEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Timetable entry {entry_id} not found",
        )
    db.delete(entry)
    db.commit()
    return None
