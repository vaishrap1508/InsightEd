"""ML Risk Prediction & SHAP Explanation routes."""
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Role, Student, User
from ..security import get_current_user
from ..services.prediction_service import get_or_compute_latest_risk, predict

router = APIRouter(prefix="/api/v1", tags=["predictions"])


@router.post("/predict")
def recompute_prediction(
    student_id: int | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    if student_id is not None:
        user_role = (
            current_user.role.value
            if isinstance(current_user.role, Role)
            else str(current_user.role)
        )
        if user_role not in (Role.faculty.value, Role.admin.value):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only faculty or admin can predict for another student",
            )
        target_student = db.query(Student).filter(Student.id == student_id).first()
        if target_student is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student not found",
            )
    else:
        target_student = current_user.student
        if target_student is None:
            return {"status": "insufficient_data"}

    return predict(db, target_student)


@router.get("/insights/risk")
def get_risk_insight(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    return get_or_compute_latest_risk(db, current_user.student)
