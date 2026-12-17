"""Authenticated calendar & reminders CRUD routes."""
from datetime import date
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Reminder, ReminderCategory, Subject, User
from ..security import get_current_user
from ..services.dashboard_service import (
    build_calendar_events,
    parse_time_to_24h,
    serialize_reminder,
)

router = APIRouter(prefix="/api/v1/calendar", tags=["calendar"])

CATEGORY_MAP: dict[str, ReminderCategory] = {
    "class": ReminderCategory.klass,
    "assignment": ReminderCategory.assignment,
    "exam": ReminderCategory.exam,
    "placement": ReminderCategory.placement,
    "event": ReminderCategory.event,
}


class CalendarEventCreateIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=150)
    date: date
    category: str | None = None
    type: str | None = None
    startTime: str | None = None
    endTime: str | None = None
    time: str | None = None
    subjectOrSource: str | None = None
    location: str | None = None
    details: dict[str, Any] | None = None
    done: bool = False


@router.get("/events")
def list_calendar_events(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    return build_calendar_events(db, current_user, month=month, year=year)


@router.post("/events", status_code=status.HTTP_201_CREATED)
def create_calendar_event(
    payload: CalendarEventCreateIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    raw_cat = (payload.category or payload.type or "class").strip().lower()
    cat_enum = CATEGORY_MAP.get(raw_cat, ReminderCategory.event)

    details: dict[str, Any] = dict(payload.details or {})
    if payload.subjectOrSource and "subjectOrSource" not in details:
        details["subjectOrSource"] = payload.subjectOrSource

    start_raw = payload.startTime or payload.time
    start_24 = parse_time_to_24h(start_raw) or "09:00"
    end_24 = parse_time_to_24h(payload.endTime)

    # Attempt optional subject linking if details.subject contains a subject code like "(CS701)"
    subject_id = None
    subject_text = str(details.get("subject") or payload.subjectOrSource or "")
    if "(" in subject_text and ")" in subject_text:
        code = subject_text.split("(")[-1].split(")")[0].strip()
        subj = db.query(Subject).filter(Subject.code == code).first()
        if subj:
            subject_id = subj.id

    location = (
        payload.location
        or details.get("room")
        or details.get("examHall")
        or details.get("venue")
        or details.get("mode")
        or details.get("submissionMode")
    )

    reminder = Reminder(
        user_id=current_user.id,
        title=payload.title.strip(),
        category=cat_enum,
        date=payload.date,
        start_time=start_24,
        end_time=end_24,
        subject_id=subject_id,
        location=str(location)[:80] if location else None,
        details=details,
        done=payload.done,
    )
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return serialize_reminder(reminder)


@router.patch("/events/{event_id}/toggle")
def toggle_calendar_event(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    try:
        numeric_id = int(event_id)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Calendar event not found"
        ) from exc

    reminder = (
        db.query(Reminder)
        .filter(Reminder.id == numeric_id, Reminder.user_id == current_user.id)
        .first()
    )
    if reminder is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Calendar event not found"
        )

    reminder.done = not reminder.done
    db.commit()
    db.refresh(reminder)
    return serialize_reminder(reminder)


@router.delete("/events/{event_id}", status_code=status.HTTP_200_OK)
def delete_calendar_event(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    try:
        numeric_id = int(event_id)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Calendar event not found"
        ) from exc

    reminder = (
        db.query(Reminder)
        .filter(Reminder.id == numeric_id, Reminder.user_id == current_user.id)
        .first()
    )
    if reminder is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Calendar event not found"
        )

    db.delete(reminder)
    db.commit()
    return {"status": "deleted", "id": event_id}
