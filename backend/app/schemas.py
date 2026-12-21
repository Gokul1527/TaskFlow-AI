import re
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

TIME_PATTERN = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")

VALID_DAYS = (
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
)


def _validate_hhmm(value: str) -> str:
    if not TIME_PATTERN.match(value):
        raise ValueError("Time must be in 24-hour HH:MM format (e.g. 09:00 or 14:30)")
    return value


def _validate_date(value: str) -> str:
    if not DATE_PATTERN.match(value):
        raise ValueError("Date must be in YYYY-MM-DD format")
    return value


# --- Tasks ---
class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str | None = None
    subject: str = Field(default="General", min_length=1, max_length=100)
    priority: Literal["Low", "Medium", "High"] = "Medium"
    due_date: str | None = None
    status: Literal["pending", "in_progress", "completed"] = "pending"

    @field_validator("due_date")
    @classmethod
    def check_due_date(cls, v: str | None) -> str | None:
        if v is None or v == "":
            return None
        return _validate_date(v)


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    subject: str | None = Field(default=None, min_length=1, max_length=100)
    priority: Literal["Low", "Medium", "High"] | None = None
    due_date: str | None = None
    status: Literal["pending", "in_progress", "completed"] | None = None

    @field_validator("due_date")
    @classmethod
    def check_due_date(cls, v: str | None) -> str | None:
        if v is None or v == "":
            return None
        return _validate_date(v)


class TaskRead(TaskBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


# --- Timetable ---
class TimetableBase(BaseModel):
    day_of_week: Literal[
        "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
    ]
    subject: str = Field(..., min_length=1, max_length=120)
    start_time: str
    end_time: str
    location: str | None = Field(default=None, max_length=120)
    faculty: str | None = Field(default=None, max_length=120)

    @field_validator("start_time", "end_time")
    @classmethod
    def check_time(cls, v: str) -> str:
        return _validate_hhmm(v)

    @model_validator(mode="after")
    def check_time_order(self) -> "TimetableBase":
        if self.end_time <= self.start_time:
            raise ValueError("end_time must be after start_time")
        return self


class TimetableCreate(TimetableBase):
    pass


class TimetableUpdate(BaseModel):
    day_of_week: Literal[
        "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
    ] | None = None
    subject: str | None = Field(default=None, min_length=1, max_length=120)
    start_time: str | None = None
    end_time: str | None = None
    location: str | None = Field(default=None, max_length=120)
    faculty: str | None = Field(default=None, max_length=120)

    @field_validator("start_time", "end_time")
    @classmethod
    def check_time(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return _validate_hhmm(v)


class TimetableRead(TimetableBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


# --- Events ---
class EventBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str | None = None
    date: str
    start_time: str
    end_time: str
    location: str | None = Field(default=None, max_length=120)
    event_type: Literal["meeting", "study", "exam", "personal", "other"] = "meeting"

    @field_validator("date")
    @classmethod
    def check_date(cls, v: str) -> str:
        return _validate_date(v)

    @field_validator("start_time", "end_time")
    @classmethod
    def check_time(cls, v: str) -> str:
        return _validate_hhmm(v)

    @model_validator(mode="after")
    def check_time_order(self) -> "EventBase":
        if self.end_time <= self.start_time:
            raise ValueError("end_time must be after start_time")
        return self


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    date: str | None = None
    start_time: str | None = None
    end_time: str | None = None
    location: str | None = Field(default=None, max_length=120)
    event_type: Literal["meeting", "study", "exam", "personal", "other"] | None = None

    @field_validator("date")
    @classmethod
    def check_date(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return _validate_date(v)

    @field_validator("start_time", "end_time")
    @classmethod
    def check_time(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return _validate_hhmm(v)


class EventRead(EventBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


# --- Preferences ---
class PreferencesBase(BaseModel):
    study_preferences: str | None = None
    preferred_study_duration_minutes: int = Field(default=90, ge=15, le=480)
    preferred_study_start: str = "18:00"
    preferred_study_end: str = "22:00"
    break_duration_minutes: int = Field(default=15, ge=0, le=120)
    planning_window_start: str = "08:00"
    planning_window_end: str = "22:00"

    @field_validator(
        "preferred_study_start",
        "preferred_study_end",
        "planning_window_start",
        "planning_window_end",
    )
    @classmethod
    def check_time(cls, v: str) -> str:
        return _validate_hhmm(v)


class PreferencesUpdate(PreferencesBase):
    pass


class PreferencesRead(PreferencesBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


# --- Chat ---
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    conversation_id: str | None = Field(default=None, max_length=64)
    reference_date: str | None = Field(
        default=None,
        description="Optional YYYY-MM-DD date override for planning context; defaults to today.",
    )

    @field_validator("reference_date")
    @classmethod
    def check_ref_date(cls, v: str | None) -> str | None:
        if v is None or v == "":
            return None
        return _validate_date(v)


class ChatMessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    content: str
    timestamp: datetime


class ChatResponse(BaseModel):
    conversation_id: str
    reply: str
    model: str
    free_slots_today: list[dict[str, str]]
    free_slots_tomorrow: list[dict[str, str]]
    history: list[ChatMessageRead]
