"""Campus placement drives and student eligibility."""
from datetime import date
from typing import Any

from sqlalchemy.orm import Session

from ..models import PlacementDrive, Student


def serialize_drive(drive: PlacementDrive) -> dict[str, Any]:
    return {
        "id": drive.id,
        "company": drive.company,
        "role": drive.role,
        "packageLpa": drive.package_lpa,
        "minCgpa": drive.min_cgpa,
        "maxBacklogs": drive.max_backlogs,
        "driveDate": drive.drive_date.isoformat(),
    }


def eligibility(student: Student, drive: PlacementDrive) -> str:
    """eligible, or the reason not: backlogs / cgpa / pending (CGPA not recorded yet)."""
    if not student.cgpa:
        return "pending"
    if student.active_backlogs > drive.max_backlogs:
        return "backlogs"
    return "eligible" if student.cgpa >= drive.min_cgpa else "cgpa"


def upcoming_drives(db: Session, student: Student) -> list[dict[str, Any]]:
    drives = (
        db.query(PlacementDrive)
        .filter(PlacementDrive.drive_date >= date.today())
        .order_by(PlacementDrive.drive_date, PlacementDrive.company)
        .all()
    )
    return [{**serialize_drive(d), "status": eligibility(student, d)} for d in drives]
