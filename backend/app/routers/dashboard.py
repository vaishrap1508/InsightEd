"""Authenticated student dashboard, academic, attendance, and insights routes."""
from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..security import get_current_user
from ..services.dashboard_service import (
    build_academic_summary,
    build_attendance_split,
    build_calendar_events,
    build_header_stats,
    build_profile_dict,
    build_rule_based_insights,
    build_subjects_list,
    build_weekly_activity,
    get_student_enrollments,
)

router = APIRouter(prefix="/api/v1", tags=["dashboard"])


@router.get("/dashboard/summary")
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    student = current_user.student
    enrollments = get_student_enrollments(db, student)
    profile = build_profile_dict(current_user, student)
    academic = build_academic_summary(student, enrollments)
    header_stats = build_header_stats(db, current_user)
    attendance_split = build_attendance_split(enrollments)
    weekly_activity = build_weekly_activity(student, enrollments)
    calendar_events = build_calendar_events(db, current_user)
    subjects = build_subjects_list(enrollments, fallback_mentor=profile["mentorName"])
    insights = build_rule_based_insights(student, academic, subjects, db=db)

    return {
        "profile": profile,
        "academic": academic,
        "headerStats": header_stats,
        "attendanceSplit": attendance_split,
        "weeklyActivity": weekly_activity,
        "calendarEvents": calendar_events,
        "insights": insights,
        "subjects": subjects,
    }


@router.get("/academic/summary")
def get_academic_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    student = current_user.student
    enrollments = get_student_enrollments(db, student)
    return build_academic_summary(student, enrollments)


@router.get("/academic/header-stats")
def get_academic_header_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    return build_header_stats(db, current_user)


@router.get("/attendance/split")
def get_attendance_split(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, int]:
    enrollments = get_student_enrollments(db, current_user.student)
    return build_attendance_split(enrollments)


@router.get("/activity/weekly")
def get_weekly_activity(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    student = current_user.student
    enrollments = get_student_enrollments(db, student)
    return build_weekly_activity(student, enrollments)


@router.get("/academic/subjects")
def get_academic_subjects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    student = current_user.student
    enrollments = get_student_enrollments(db, student)
    profile = build_profile_dict(current_user, student)
    return build_subjects_list(enrollments, fallback_mentor=profile["mentorName"])


@router.get("/insights")
def get_insights(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    student = current_user.student
    enrollments = get_student_enrollments(db, student)
    academic = build_academic_summary(student, enrollments)
    subjects = build_subjects_list(enrollments)
    return build_rule_based_insights(student, academic, subjects, db=db)
