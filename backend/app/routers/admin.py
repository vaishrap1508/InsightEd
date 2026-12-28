"""Admin endpoints: faculty accounts, subjects, class assignments and student records."""
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import (
    ClassAssignment,
    Enrollment,
    Faculty,
    PlacementDrive,
    Reminder,
    Role,
    RosterEntry,
    Student,
    Subject,
    User,
)
from ..schemas import (
    ClassCreateIn,
    ClassTeacherIn,
    DriveCreateIn,
    FacultyCreateIn,
    FacultyStatusIn,
    RosterUploadIn,
    StudentRecordsIn,
    SubjectCreateIn,
)
from ..security import hash_password, require_role
from ..services.drive_service import serialize_drive
from ..services.prediction_service import refresh_predictions
from ..services.roster_service import import_rows, roster_list

router = APIRouter(
    prefix="/api/v1/admin", tags=["admin"], dependencies=[Depends(require_role("admin"))]
)

STUDENT_PAGE_SIZE = 100


def _get_or_404(db: Session, model: type, row_id: int, label: str) -> Any:
    row = db.get(model, row_id)
    if row is None:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return row


def _get_active_faculty(db: Session, faculty_id: int) -> Faculty:
    faculty = _get_or_404(db, Faculty, faculty_id, "Faculty member")
    if not faculty.user.is_active:
        raise HTTPException(status_code=409, detail=f"{faculty.user.full_name}'s account is turned off")
    return faculty


def _overview(db: Session) -> dict[str, Any]:
    faculty = db.query(Faculty).join(Faculty.user).options(joinedload(Faculty.user)).all()
    subjects = db.query(Subject).order_by(Subject.semester, Subject.code).all()
    classes = db.query(ClassAssignment).options(joinedload(ClassAssignment.subject)).all()

    student_counts = {
        (subject_id, section): count
        for subject_id, section, count in db.query(
            Enrollment.subject_id, Student.section, func.count(Enrollment.id)
        )
        .join(Enrollment.student)
        .group_by(Enrollment.subject_id, Student.section)
    }
    class_counts: dict[int, int] = {}
    for c in classes:
        class_counts[c.faculty_id] = class_counts.get(c.faculty_id, 0) + 1

    return {
        "faculty": [
            {
                "id": f.id,
                "name": f.user.full_name,
                "email": f.user.email,
                "department": f.department,
                "designation": f.designation,
                "isActive": f.user.is_active,
                "classCount": class_counts.get(f.id, 0),
            }
            for f in sorted(faculty, key=lambda f: f.user.full_name.lower())
        ],
        "subjects": [
            {
                "id": s.id,
                "code": s.code,
                "name": s.name,
                "credits": s.credits,
                "semester": s.semester,
                "hasLab": s.has_lab,
            }
            for s in subjects
        ],
        "classes": [
            {
                "id": c.id,
                "subjectId": c.subject_id,
                "subjectCode": c.subject.code,
                "subjectName": c.subject.name,
                "section": c.section,
                "facultyId": c.faculty_id,
                "studentCount": student_counts.get((c.subject_id, c.section), 0),
            }
            for c in sorted(classes, key=lambda c: (c.subject.code, c.section))
        ],
        "drives": [
            serialize_drive(d)
            for d in db.query(PlacementDrive).order_by(PlacementDrive.drive_date.desc())
        ],
    }


@router.get("/overview")
def get_overview(db: Session = Depends(get_db)) -> dict[str, Any]:
    return _overview(db)


# ---------- Faculty accounts ----------
@router.post("/faculty")
def create_faculty(payload: FacultyCreateIn, db: Session = Depends(get_db)) -> dict[str, Any]:
    email = payload.email.strip().lower()
    if db.query(User.id).filter(func.lower(User.email) == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name,
        role=Role.faculty,
    )
    db.add(user)
    db.flush()
    db.add(
        Faculty(
            user_id=user.id,
            department=payload.department,
            designation=(payload.designation or "").strip() or None,
        )
    )
    db.commit()
    return _overview(db)


@router.patch("/faculty/{faculty_id}")
def set_faculty_status(
    faculty_id: int, payload: FacultyStatusIn, db: Session = Depends(get_db)
) -> dict[str, Any]:
    faculty = _get_or_404(db, Faculty, faculty_id, "Faculty member")
    faculty.user.is_active = payload.is_active
    db.commit()
    return _overview(db)


# ---------- Subjects ----------
@router.post("/subjects")
def create_subject(payload: SubjectCreateIn, db: Session = Depends(get_db)) -> dict[str, Any]:
    code = payload.code.upper()
    if db.query(Subject.id).filter(func.upper(Subject.code) == code).first():
        raise HTTPException(status_code=409, detail=f"Subject {code} already exists")
    db.add(Subject(**{**payload.model_dump(), "code": code}))
    db.commit()
    return _overview(db)


@router.delete("/subjects/{subject_id}")
def delete_subject(subject_id: int, db: Session = Depends(get_db)) -> dict[str, Any]:
    subject = _get_or_404(db, Subject, subject_id, "Subject")
    if any(
        db.query(model.id).filter(model.subject_id == subject_id).first()
        for model in (ClassAssignment, Enrollment, Reminder)
    ):
        raise HTTPException(
            status_code=409, detail=f"{subject.code} is in use, so it can't be deleted"
        )
    db.delete(subject)
    db.commit()
    return _overview(db)


# ---------- Classes ----------
@router.post("/classes")
def create_class(payload: ClassCreateIn, db: Session = Depends(get_db)) -> dict[str, Any]:
    subject = _get_or_404(db, Subject, payload.subject_id, "Subject")
    _get_active_faculty(db, payload.faculty_id)
    if (
        db.query(ClassAssignment.id)
        .filter(
            ClassAssignment.subject_id == subject.id,
            ClassAssignment.section == payload.section,
        )
        .first()
    ):
        raise HTTPException(
            status_code=409,
            detail=f"{subject.code} section {payload.section} already has a teacher. Change it in the list.",
        )
    db.add(ClassAssignment(**payload.model_dump()))
    db.commit()
    return _overview(db)


@router.patch("/classes/{class_id}")
def change_teacher(
    class_id: int, payload: ClassTeacherIn, db: Session = Depends(get_db)
) -> dict[str, Any]:
    assignment = _get_or_404(db, ClassAssignment, class_id, "Class")
    _get_active_faculty(db, payload.faculty_id)
    assignment.faculty_id = payload.faculty_id
    db.commit()
    return _overview(db)


@router.delete("/classes/{class_id}")
def delete_class(class_id: int, db: Session = Depends(get_db)) -> dict[str, Any]:
    """Removes only the teacher's access. Students keep their marks and attendance."""
    db.delete(_get_or_404(db, ClassAssignment, class_id, "Class"))
    db.commit()
    return _overview(db)


# ---------- Company drives ----------
@router.post("/drives")
def create_drive(payload: DriveCreateIn, db: Session = Depends(get_db)) -> dict[str, Any]:
    db.add(PlacementDrive(**payload.model_dump()))
    db.commit()
    return _overview(db)


@router.delete("/drives/{drive_id}")
def delete_drive(drive_id: int, db: Session = Depends(get_db)) -> dict[str, Any]:
    db.delete(_get_or_404(db, PlacementDrive, drive_id, "Drive"))
    db.commit()
    return _overview(db)


# ---------- College student list ----------
@router.get("/roster")
def get_roster(
    search: str = Query(default="", max_length=100), db: Session = Depends(get_db)
) -> dict[str, Any]:
    return roster_list(db, search)


@router.post("/roster")
def upload_roster(payload: RosterUploadIn, db: Session = Depends(get_db)) -> dict[str, Any]:
    saved, risk_changed, notes = import_rows(db, payload.rows)
    if not refresh_predictions(db, risk_changed):
        notes.append("Risk predictions couldn't be updated right now.")
    return {"saved": saved, "notes": notes}


@router.delete("/roster/{entry_id}")
def delete_roster_entry(entry_id: int, db: Session = Depends(get_db)) -> dict[str, bool]:
    """Takes a student off the list. Their account, if they have one, is not touched."""
    db.delete(_get_or_404(db, RosterEntry, entry_id, "Student"))
    db.commit()
    return {"ok": True}


# ---------- Students ----------
def _student_list(db: Session, search: str) -> dict[str, Any]:
    query = db.query(Student).join(Student.user).options(joinedload(Student.user))
    term = search.strip()
    if term:
        query = query.filter(
            or_(
                User.full_name.icontains(term, autoescape=True),
                User.email.icontains(term, autoescape=True),
                Student.roll_no.icontains(term, autoescape=True),
            )
        )
    total = query.count()
    rows = query.order_by(Student.roll_no, Student.id).limit(STUDENT_PAGE_SIZE).all()
    return {
        "total": total,
        "students": [
            {
                "studentId": s.id,
                "rollNo": s.roll_no,
                "name": s.user.full_name,
                "email": s.user.email,
                "section": s.section,
                "semester": s.current_semester,
                "cgpa": s.cgpa,
                "creditsEarned": s.credits_earned,
                "activeBacklogs": s.active_backlogs,
            }
            for s in rows
        ],
    }


@router.get("/students")
def list_students(
    search: str = Query(default="", max_length=100), db: Session = Depends(get_db)
) -> dict[str, Any]:
    return _student_list(db, search)


@router.put("/students")
def save_students(payload: StudentRecordsIn, db: Session = Depends(get_db)) -> dict[str, bool]:
    """Save all rows or none, then recalculate risk where the backlog count changed."""
    rows = {r.student_id: r for r in payload.rows}
    students = {s.id: s for s in db.query(Student).filter(Student.id.in_(rows)).all()}
    enrolled = {
        sid
        for (sid,) in db.query(Enrollment.student_id).filter(Enrollment.student_id.in_(rows)).distinct()
    }

    risk_changed: list[Student] = []
    for student_id, row in rows.items():
        student = students.get(student_id)
        if student is None:
            raise HTTPException(status_code=404, detail="Student not found")
        name = student.user.full_name
        changes = {
            field: value
            for field, value in row.model_dump(exclude={"student_id"}, exclude_unset=True).items()
            if value != getattr(student, field)
        }
        if student_id in enrolled:
            if "section" in changes and changes["section"] is None:
                raise HTTPException(
                    status_code=409, detail=f"{name} is enrolled in subjects, so a section is required"
                )
            if "current_semester" in changes:
                raise HTTPException(
                    status_code=409,
                    detail=f"{name} already has subjects in semester {student.current_semester}, "
                    "so the semester can't be changed",
                )
        if "active_backlogs" in changes:
            risk_changed.append(student)
        for field, value in changes.items():
            setattr(student, field, value)

    db.commit()
    return {"riskUpdated": refresh_predictions(db, risk_changed)}
