"""Faculty endpoints: class lists, marks and attendance entry.

Every route is limited to the classes assigned to the signed-in faculty member.
"""
import logging
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session, contains_eager, joinedload

from ..database import get_db
from ..models import (
    Attendance,
    ClassAssignment,
    Enrollment,
    Marks,
    Prediction,
    Student,
    User,
)
from ..schemas import AddStudentsIn, ClassRecordIn, ClassRecordsIn
from ..security import require_role
from ..services.prediction_service import predict

logger = logging.getLogger("insighted")

router = APIRouter(prefix="/api/v1/faculty", tags=["faculty"])
require_faculty = require_role("faculty")

MARK_FIELDS = ("mid1", "mid2", "assignment")
ATTENDANCE_FIELDS = ("theory_held", "theory_attended", "lab_held", "lab_attended")


def _get_own_class(db: Session, user: User, class_id: int) -> ClassAssignment:
    assignment = (
        db.query(ClassAssignment)
        .options(joinedload(ClassAssignment.subject))
        .filter(ClassAssignment.id == class_id)
        .first()
    )
    if (
        assignment is None
        or user.faculty is None
        or assignment.faculty_id != user.faculty.id
    ):
        raise HTTPException(status_code=404, detail="Class not found")
    return assignment


def _class_enrollments(db: Session, assignment: ClassAssignment) -> list[Enrollment]:
    return (
        db.query(Enrollment)
        .join(Enrollment.student)
        .options(
            contains_eager(Enrollment.student).joinedload(Student.user),
            joinedload(Enrollment.marks),
            joinedload(Enrollment.attendance),
        )
        .filter(
            Enrollment.subject_id == assignment.subject_id,
            Student.section == assignment.section,
        )
        .order_by(Student.roll_no.asc())
        .all()
    )


def _latest_predictions(db: Session, student_ids: list[int]) -> dict[int, Prediction]:
    if not student_ids:
        return {}
    latest_ids = (
        db.query(func.max(Prediction.id))
        .filter(Prediction.student_id.in_(student_ids))
        .group_by(Prediction.student_id)
    )
    rows = db.query(Prediction).filter(Prediction.id.in_(latest_ids)).all()
    return {p.student_id: p for p in rows}


def _has_records(enrollment: Enrollment) -> bool:
    marks, attendance = enrollment.marks, enrollment.attendance
    return bool(
        (marks and any(getattr(marks, f) is not None for f in MARK_FIELDS))
        or (attendance and any(getattr(attendance, f) for f in ATTENDANCE_FIELDS))
    )


def _refresh_risk(db: Session, students: list[Student]) -> bool:
    """Recalculate risk. Records are already saved, so a model error must not fail the request."""
    try:
        for student in students:
            if predict(db, student)["status"] != "ok":
                # No mid marks left, so an older prediction no longer means anything.
                db.query(Prediction).filter(Prediction.student_id == student.id).delete()
                db.commit()
        return True
    except Exception:
        db.rollback()
        logger.exception("Risk recalculation failed after saving class records")
        return False


def _class_summary(assignment: ClassAssignment, enrollments: list[Enrollment]) -> dict[str, Any]:
    subject = assignment.subject
    return {
        "id": assignment.id,
        "subjectCode": subject.code,
        "subjectName": subject.name,
        "section": assignment.section,
        "semester": subject.semester,
        "hasLab": subject.has_lab,
        "studentCount": len(enrollments),
    }


def _class_detail(db: Session, assignment: ClassAssignment) -> dict[str, Any]:
    enrollments = _class_enrollments(db, assignment)
    predictions = _latest_predictions(db, [e.student_id for e in enrollments])

    students = []
    for enr in enrollments:
        marks, attendance = enr.marks, enr.attendance
        prediction = predictions.get(enr.student_id)
        students.append(
            {
                "studentId": enr.student_id,
                "rollNo": enr.student.roll_no,
                "name": enr.student.user.full_name,
                **{f: getattr(marks, f) if marks else None for f in MARK_FIELDS},
                **{f: getattr(attendance, f) if attendance else 0 for f in ATTENDANCE_FIELDS},
                "riskLevel": prediction.risk_level.value if prediction else None,
                "riskProbability": prediction.risk_probability if prediction else None,
                "hasRecords": _has_records(enr),
            }
        )
    return {**_class_summary(assignment, enrollments), "students": students}


@router.get("/classes")
def list_classes(
    user: User = Depends(require_faculty), db: Session = Depends(get_db)
) -> list[dict[str, Any]]:
    if user.faculty is None:
        return []
    assignments = (
        db.query(ClassAssignment)
        .options(joinedload(ClassAssignment.subject))
        .filter(ClassAssignment.faculty_id == user.faculty.id)
        .all()
    )
    assignments.sort(key=lambda a: (a.subject.code, a.section))
    return [_class_summary(a, _class_enrollments(db, a)) for a in assignments]


@router.get("/classes/{class_id}")
def get_class(
    class_id: int, user: User = Depends(require_faculty), db: Session = Depends(get_db)
) -> dict[str, Any]:
    assignment = _get_own_class(db, user, class_id)

    # First visit: fill in risk for students who have records but no prediction yet.
    enrollments = _class_enrollments(db, assignment)
    known = _latest_predictions(db, [e.student_id for e in enrollments])
    missing = [
        e.student for e in enrollments if e.student_id not in known and _has_records(e)
    ]
    if missing:
        _refresh_risk(db, missing)
    return _class_detail(db, assignment)


def _apply_record(db: Session, enrollment: Enrollment, row: ClassRecordIn) -> None:
    marks = enrollment.marks
    if marks is None and any(getattr(row, f) is not None for f in MARK_FIELDS):
        marks = Marks(enrollment_id=enrollment.id)
        db.add(marks)
    if marks is not None:
        for field in MARK_FIELDS:
            setattr(marks, field, getattr(row, field))
        complete = all(getattr(row, f) is not None for f in MARK_FIELDS)
        marks.internal_total = (
            round((row.mid1 + row.mid2) / 2.0 + row.assignment, 1) if complete else None
        )

    attendance = enrollment.attendance
    if attendance is None and any(getattr(row, f) for f in ATTENDANCE_FIELDS):
        attendance = Attendance(enrollment_id=enrollment.id)
        db.add(attendance)
    if attendance is not None:
        for field in ATTENDANCE_FIELDS:
            setattr(attendance, field, getattr(row, field))


@router.put("/classes/{class_id}/records")
def save_records(
    class_id: int,
    payload: ClassRecordsIn,
    user: User = Depends(require_faculty),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Save all rows or none, then recalculate risk for those students."""
    assignment = _get_own_class(db, user, class_id)
    enrollments = {e.student_id: e for e in _class_enrollments(db, assignment)}

    for row in payload.rows:
        enrollment = enrollments.get(row.student_id)
        if enrollment is None:
            raise HTTPException(status_code=400, detail="A student in the list is not in this class")
        if (row.lab_held or row.lab_attended) and not assignment.subject.has_lab:
            raise HTTPException(status_code=400, detail=f"{assignment.subject.name} has no lab classes")
        _apply_record(db, enrollment, row)

    students = [enrollments[sid].student for sid in {r.student_id for r in payload.rows}]
    db.commit()
    risk_updated = _refresh_risk(db, students)
    db.expire_all()
    return {**_class_detail(db, assignment), "riskUpdated": risk_updated}


@router.post("/classes/{class_id}/students")
def add_students(
    class_id: int,
    payload: AddStudentsIn,
    user: User = Depends(require_faculty),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Enroll students by roll number. A student without a section joins this one."""
    assignment = _get_own_class(db, user, class_id)
    subject = assignment.subject
    added: list[str] = []
    problems: list[dict[str, str]] = []

    rolls = dict.fromkeys(r.strip().upper() for r in payload.roll_nos if r.strip())
    for roll in rolls:
        student = db.query(Student).filter(func.upper(Student.roll_no) == roll).first()
        reason = None
        if student is None:
            reason = "no student account with this roll number"
        elif student.section and student.section != assignment.section:
            reason = f"already in section {student.section}"
        elif student.current_semester != subject.semester:
            reason = f"in semester {student.current_semester}, not {subject.semester}"
        elif (
            db.query(Enrollment.id)
            .filter(Enrollment.student_id == student.id, Enrollment.subject_id == subject.id)
            .first()
        ):
            reason = "already in this class"
        if reason:
            problems.append({"rollNo": roll, "reason": reason})
            continue

        student.section = assignment.section
        db.add(
            Enrollment(student_id=student.id, subject_id=subject.id, semester=subject.semester)
        )
        added.append(roll)

    db.commit()
    return {**_class_detail(db, assignment), "added": added, "problems": problems}


@router.delete("/classes/{class_id}/students/{student_id}")
def remove_student(
    class_id: int,
    student_id: int,
    user: User = Depends(require_faculty),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Undo a wrongly added student. Refused once marks or attendance exist."""
    assignment = _get_own_class(db, user, class_id)
    enrollment = next(
        (e for e in _class_enrollments(db, assignment) if e.student_id == student_id), None
    )
    if enrollment is None:
        raise HTTPException(status_code=404, detail="Student not found in this class")
    if _has_records(enrollment):
        raise HTTPException(
            status_code=409, detail="Clear this student's marks and attendance before removing them"
        )

    student = enrollment.student
    db.delete(enrollment)
    db.flush()
    if db.query(Enrollment.id).filter(Enrollment.student_id == student.id).first() is None:
        student.section = None  # so the right section can add them
    db.commit()
    return _class_detail(db, assignment)
