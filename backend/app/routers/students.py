"""Student profile endpoints."""
from fastapi import APIRouter, Depends

from ..models import Role, User
from ..schemas import StudentMeOut
from ..security import get_current_user

router = APIRouter(prefix="/api/v1/students", tags=["students"])


@router.get("/me", response_model=StudentMeOut)
def get_me(current_user: User = Depends(get_current_user)) -> StudentMeOut:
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
        target_cgpa=student.target_cgpa if student else None,
        attendance_alert_threshold=student.attendance_alert_threshold if student else None,
        linkedin_url=student.linkedin_url if student else None,
        github_url=student.github_url if student else None,
        leetcode_url=student.leetcode_url if student else None,
    )
