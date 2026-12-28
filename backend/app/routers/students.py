"""Student profile & settings endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import CareerRole, Role, Student, User
from ..schemas import StudentDetailsIn, StudentMeOut, StudentSettingsUpdateIn
from ..security import get_current_user
from ..services.prediction_service import refresh_predictions
from ..services.roster_service import apply_entry, claim_roll, find_entry, is_enrolled, locked_fields

router = APIRouter(prefix="/api/v1/students", tags=["students"])


def _serialize_student_me(db: Session, current_user: User) -> StudentMeOut:
    role_str = (
        current_user.role.value
        if isinstance(current_user.role, Role)
        else str(current_user.role)
    )
    student = current_user.student
    return StudentMeOut(
        id=current_user.id,
        full_name=current_user.full_name,
        email=current_user.email,
        role=role_str,
        roll_no=student.roll_no if student else None,
        branch=student.branch if student else None,
        section=student.section if student else None,
        current_semester=student.current_semester if student else None,
        batch_year=student.batch_year if student else None,
        cgpa=student.cgpa if student else None,
        credits_earned=student.credits_earned if student else None,
        active_backlogs=student.active_backlogs if student else None,
        weekly_study_hours=student.weekly_study_hours if student else None,
        target_role_id=student.target_role_id if student else None,
        target_role_title=student.target_role.title if (student and student.target_role) else None,
        target_cgpa=student.target_cgpa if student else None,
        attendance_alert_threshold=student.attendance_alert_threshold if student else None,
        linkedin_url=student.linkedin_url if student else None,
        github_url=student.github_url if student else None,
        leetcode_url=student.leetcode_url if student else None,
        needs_setup=student.needs_setup if student else False,
        locked_fields=locked_fields(db, student) if student else [],
    )


def _require_student(current_user: User) -> Student:
    if current_user.student is None:
        raise HTTPException(
            status_code=403,
            detail="Student settings are available for student accounts only.",
        )
    return current_user.student


def _apply_settings(db: Session, student: Student, payload: StudentSettingsUpdateIn) -> None:
    fields_set = payload.model_fields_set
    if "target_role_id" in fields_set:
        if payload.target_role_id is not None:
            role_obj = db.query(CareerRole).filter(CareerRole.id == payload.target_role_id).first()
            if role_obj is None:
                raise HTTPException(status_code=404, detail="Selected career role not found")
        student.target_role_id = payload.target_role_id

    if "target_cgpa" in fields_set:
        student.target_cgpa = payload.target_cgpa

    if "attendance_alert_threshold" in fields_set and payload.attendance_alert_threshold is not None:
        student.attendance_alert_threshold = payload.attendance_alert_threshold

    for link_field in ("linkedin_url", "github_url", "leetcode_url"):
        if link_field in fields_set:
            setattr(student, link_field, getattr(payload, link_field))


@router.get("/me", response_model=StudentMeOut)
def get_me(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> StudentMeOut:
    return _serialize_student_me(db, current_user)


@router.patch("/me/settings", response_model=StudentMeOut)
def update_my_settings(
    payload: StudentSettingsUpdateIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudentMeOut:
    student = _require_student(current_user)
    _apply_settings(db, student, payload)
    db.commit()
    db.refresh(student)
    return _serialize_student_me(db, current_user)


@router.put("/me/details", response_model=StudentMeOut)
def save_my_details(
    payload: StudentDetailsIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudentMeOut:
    """Save the setup form. Details set by the college are left as they are."""
    student = _require_student(current_user)
    if student.roll_no is None:
        student.roll_no = claim_roll(db, payload.roll_no, current_user.email.lower())
        db.flush()
        entry = find_entry(db, student)
        if entry is not None:
            apply_entry(student, entry, is_enrolled(db, student))

    locked = locked_fields(db, student)
    for field in ("branch", "batch_year", "current_semester", "section"):
        if field not in locked:
            setattr(student, field, getattr(payload, field))
    hours_changed = student.weekly_study_hours != payload.weekly_study_hours
    student.weekly_study_hours = payload.weekly_study_hours
    _apply_settings(db, student, payload)
    db.commit()

    if hours_changed:  # study hours are one of the risk model's inputs
        refresh_predictions(db, [student])
    db.refresh(student)
    return _serialize_student_me(db, current_user)
