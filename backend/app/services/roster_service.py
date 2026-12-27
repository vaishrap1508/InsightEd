"""College student list: what the college says about a student, matched by roll number and email."""
from typing import Any

from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload

from ..models import Enrollment, RosterEntry, Student, User
from ..schemas import RosterRowIn

ROSTER_PAGE_SIZE = 100
# Roster columns copied to the student's profile (same names on both tables).
COPIED_FIELDS = (
    "branch", "section", "current_semester", "batch_year", "cgpa", "credits_earned", "active_backlogs",
)
# Branch digits in JNTUH roll numbers, e.g. the 05 in 23E51A0599.
BRANCH_CODES = {"01": "Civil", "02": "EEE", "03": "Mechanical", "04": "ECE", "05": "CSE", "12": "IT"}

# What to tell the admin when a CSV cell can't be read.
ROW_HINTS = {
    "roll_no": "roll number must be 10 letters or digits",
    "email": "email is missing or not valid",
    "branch": "branch can be up to 40 characters",
    "section": "section must be 1 to 5 letters or digits",
    "current_semester": "semester must be 1 to 8",
    "batch_year": "batch must look like 2023 or 2023-2027",
    "cgpa": "CGPA must be 0 to 10",
    "credits_earned": "credits must be 0 to 160",
    "active_backlogs": "backlogs must be 0 to 60",
}


def details_from_roll(roll_no: str | None) -> dict[str, Any]:
    """Batch and branch as a starting guess. The student checks them in the setup form."""
    guess: dict[str, Any] = {}
    if roll_no and roll_no[:2].isdigit():
        guess["batch_year"] = 2000 + int(roll_no[:2])
        if roll_no[4:6] == "5A":  # lateral entry joins the batch that started a year earlier
            guess["batch_year"] -= 1
        if roll_no[6:8] in BRANCH_CODES:
            guess["branch"] = BRANCH_CODES[roll_no[6:8]]
    return guess


def is_enrolled(db: Session, student: Student) -> bool:
    return db.query(Enrollment.id).filter(Enrollment.student_id == student.id).first() is not None


def find_entry(db: Session, student: Student) -> RosterEntry | None:
    """The student's own entry. Roll number and a confirmed email must both match."""
    if not student.user.email_verified:
        return None
    return (
        db.query(RosterEntry)
        .filter(
            RosterEntry.roll_no == (student.roll_no or "").upper(),
            RosterEntry.email == student.user.email.lower(),
        )
        .first()
    )


def claim_roll(db: Session, roll_no: str | None, email: str) -> str | None:
    """Check that this email may use this roll number, and fill it in from the list if missing."""
    by_email = db.query(RosterEntry).filter(RosterEntry.email == email).first()
    if roll_no is None:
        if by_email is None:
            return None
        roll_no = by_email.roll_no
    if db.query(Student.id).filter(func.upper(Student.roll_no) == roll_no).first():
        raise HTTPException(status_code=409, detail="This roll number is already registered.")
    if by_email and by_email.roll_no != roll_no:
        raise HTTPException(
            status_code=409,
            detail="Your college's list has a different roll number for this email. Check it and try again.",
        )
    if by_email is None and db.query(RosterEntry.id).filter(RosterEntry.roll_no == roll_no).first():
        raise HTTPException(
            status_code=409,
            detail="This roll number is on your college's list with another email. Use your college email.",
        )
    return roll_no


def apply_entry(student: Student, entry: RosterEntry, enrolled: bool) -> bool:
    """Copy the listed details. Returns False if the semester had to stay as it is."""
    semester_ok = True
    for field in COPIED_FIELDS:
        value = getattr(entry, field)
        if value is None:
            continue
        if field == "current_semester" and enrolled:
            semester_ok = value == student.current_semester
            continue
        setattr(student, field, value)
    return semester_ok


def locked_fields(db: Session, student: Student) -> list[str]:
    """Details the student can't change because the college or a teacher has set them."""
    entry = find_entry(db, student)
    locked = {f for f in COPIED_FIELDS if entry is not None and getattr(entry, f) is not None}
    if is_enrolled(db, student):
        locked |= {"section", "current_semester"}
    return sorted(locked & {"branch", "section", "current_semester", "batch_year"})


def import_rows(db: Session, raw_rows: list[dict[str, str]]) -> tuple[int, list[Student], list[str]]:
    """Save every row or none. Returns (rows saved, students whose backlogs changed, notes)."""
    rows: list[RosterRowIn] = []
    errors: list[str] = []
    seen: set[str] = set()
    for number, raw in enumerate(raw_rows, start=1):
        label = f"Student {number} ({(raw.get('roll_no') or 'no roll number')[:20]})"
        try:
            row = RosterRowIn(**{k: v.strip() for k, v in raw.items() if v.strip()})
        except ValidationError as exc:
            field = str(exc.errors()[0]["loc"][0])
            errors.append(f"{label}: {ROW_HINTS[field]}")
            continue
        for value in (row.roll_no, row.email):
            if value in seen:
                errors.append(f"{label}: {value} is listed twice")
            seen.add(value)
        rows.append(row)

    entries = {e.roll_no: e for e in db.query(RosterEntry).all()}
    in_file = {r.roll_no: r.email for r in rows}
    email_owner = {e.email: roll for roll, e in entries.items() if roll not in in_file}
    for row in rows:
        if row.email in email_owner:
            errors.append(f"{row.roll_no}: {row.email} already belongs to {email_owner[row.email]}")
    if errors:
        more = f" And {len(errors) - 5} more." if len(errors) > 5 else ""
        raise HTTPException(
            status_code=422, detail="Nothing was saved. " + ". ".join(errors[:5]) + "." + more
        )

    students = db.query(Student).options(joinedload(Student.user)).all()
    by_roll = {s.roll_no.upper(): s for s in students if s.roll_no}
    by_email = {s.user.email.lower(): s for s in students}
    enrolled = {sid for (sid,) in db.query(Enrollment.student_id).distinct()}

    backlogs_changed: list[Student] = []
    other_email: list[str] = []
    kept_semester: list[str] = []
    unconfirmed: list[str] = []
    for row in rows:
        entry = entries.get(row.roll_no)
        if entry is None:
            entry = RosterEntry(roll_no=row.roll_no)
            db.add(entry)
        # Blank cells keep what was uploaded before.
        for field, value in row.model_dump(exclude={"roll_no"}, exclude_unset=True).items():
            setattr(entry, field, value)

        student = by_roll.get(row.roll_no)
        if student is None:
            student = by_email.get(row.email)
            if student is None:
                continue
            if student.roll_no:
                other_email.append(row.roll_no)
                continue
        elif student.user.email.lower() != row.email:
            other_email.append(row.roll_no)
            continue
        if not student.user.email_verified:
            unconfirmed.append(row.roll_no)
            continue
        student.roll_no = row.roll_no
        backlogs = student.active_backlogs
        if not apply_entry(student, entry, student.id in enrolled):
            kept_semester.append(row.roll_no)
        if student.active_backlogs != backlogs and student.id in enrolled:
            backlogs_changed.append(student)
    db.commit()

    def short(rolls: list[str]) -> str:
        extra = f" and {len(rolls) - 10} more" if len(rolls) > 10 else ""
        return ", ".join(rolls[:10]) + extra

    notes = []
    if other_email:
        notes.append(
            f"Signed up with a different email or roll number, so not updated: {short(other_email)}"
        )
    if unconfirmed:
        notes.append(
            "Email not confirmed, so not updated. Resetting their password will confirm it: "
            + short(unconfirmed)
        )
    if kept_semester:
        notes.append(f"Already have subjects, so their semester wasn't changed: {short(kept_semester)}")
    return len(rows), backlogs_changed, notes


def roster_list(db: Session, search: str = "") -> dict[str, Any]:
    # Only accounts with a confirmed email count as the listed student.
    signed_up = {
        roll.upper(): email.lower()
        for roll, email in db.query(Student.roll_no, User.email)
        .join(Student.user)
        .filter(Student.roll_no.isnot(None), User.email_verified.is_(True))
    }
    everyone = db.query(RosterEntry.roll_no, RosterEntry.email).all()
    query = db.query(RosterEntry)
    term = search.strip()
    if term:
        query = query.filter(
            or_(
                RosterEntry.roll_no.icontains(term, autoescape=True),
                RosterEntry.email.icontains(term, autoescape=True),
            )
        )
    return {
        "total": len(everyone),
        "signedUp": sum(signed_up.get(roll) == email for roll, email in everyone),
        "matches": query.count(),
        "entries": [
            {
                "id": e.id,
                "rollNo": e.roll_no,
                "email": e.email,
                "branch": e.branch,
                "section": e.section,
                "semester": e.current_semester,
                "batchYear": e.batch_year,
                "cgpa": e.cgpa,
                "signedUp": signed_up.get(e.roll_no) == e.email,
            }
            for e in query.order_by(RosterEntry.roll_no).limit(ROSTER_PAGE_SIZE)
        ],
    }
