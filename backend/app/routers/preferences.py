from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import PreferencesRead, PreferencesUpdate
from app.services.context_service import get_or_create_preferences

router = APIRouter(prefix="/api/preferences", tags=["Preferences"])


@router.get("", response_model=PreferencesRead)
def get_preferences(db: Session = Depends(get_db)):
    return get_or_create_preferences(db)


@router.put("", response_model=PreferencesRead)
def update_preferences(payload: PreferencesUpdate, db: Session = Depends(get_db)):
    if payload.preferred_study_end <= payload.preferred_study_start:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="preferred_study_end must be after preferred_study_start",
        )
    if payload.planning_window_end <= payload.planning_window_start:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="planning_window_end must be after planning_window_start",
        )

    prefs = get_or_create_preferences(db)
    for field, value in payload.model_dump().items():
        setattr(prefs, field, value)
    db.commit()
    db.refresh(prefs)
    return prefs
