"""Database-backed calculations and payload builders for InsightED student dashboard."""
import math
from datetime import date, datetime
from typing import Any

from sqlalchemy import extract
from sqlalchemy.orm import Session, joinedload

from ..models import Enrollment, Reminder, ReminderCategory, Student, User
from .drive_service import upcoming_drives
from .prediction_service import get_or_compute_latest_risk

SUBJECT_FACULTY_MAP: dict[str, str] = {
    "CS701": "Dr. Meenakshi Sundaram",
    "CS702": "Prof. Rajesh Varma",
    "CS703": "Dr. S. Ananthakrishnan",
    "CS704": "Prof. Priya Nair",
    "CS705": "Dr. V. Chandrasekhar",
    "HS701": "Adv. Sneha Kulkarni",
}

TOTAL_DEGREE_CREDITS = 160
TARGET_WEEKLY_HOURS = 34.0


def format_time_12h(time_str: str | None) -> str:
    """Convert 'HH:MM' 24-hour string into 'hh:mm AM/PM'."""
    if not time_str:
        return ""
    raw = time_str.strip()
    if "am" in raw.lower() or "pm" in raw.lower():
        return raw
    parts = raw.split(":")
    if len(parts) < 2:
        return raw
    try:
        hours = int(parts[0])
        minutes = int(parts[1][:2])
    except ValueError:
        return raw
    ampm = "PM" if hours >= 12 else "AM"
    h12 = hours % 12
    if h12 == 0:
        h12 = 12
    return f"{h12:02d}:{minutes:02d} {ampm}"


def parse_time_to_24h(time_str: str | None) -> str | None:
    """Normalize 'hh:mm AM/PM' or 'HH:MM' (taking start if range) into 5-char 'HH:MM'."""
    if not time_str:
        return None
    raw = time_str.strip()
    if "-" in raw:
        raw = raw.split("-")[0].strip()
    upper = raw.upper()
    is_pm = "PM" in upper
    is_am = "AM" in upper
    cleaned = upper.replace("AM", "").replace("PM", "").strip()
    parts = cleaned.split(":")
    if len(parts) < 2:
        return None
    try:
        hours = int(parts[0])
        minutes = int(parts[1][:2])
    except ValueError:
        return None
    if is_pm and hours < 12:
        hours += 12
    elif is_am and hours == 12:
        hours = 0
    return f"{hours:02d}:{minutes:02d}"


def get_student_enrollments(db: Session, student: Student | None) -> list[Enrollment]:
    if student is None:
        return []
    return (
        db.query(Enrollment)
        .options(
            joinedload(Enrollment.subject),
            joinedload(Enrollment.marks),
            joinedload(Enrollment.attendance),
        )
        .filter(Enrollment.student_id == student.id)
        .order_by(Enrollment.id.asc())
        .all()
    )


def build_profile_dict(user: User, student: Student | None) -> dict[str, Any]:
    mentor_name = "Unassigned"
    if student and student.mentor and student.mentor.user:
        designation = student.mentor.designation
        mentor_name = (
            f"{student.mentor.user.full_name} ({designation})"
            if designation
            else student.mentor.user.full_name
        )

    semester = student.current_semester if student else 7
    year = max(1, (semester + 1) // 2)
    return {
        "id": f"stu-{student.roll_no.lower()}" if (student and student.roll_no) else f"usr-{user.id}",
        "name": user.full_name,
        "rollNo": (student.roll_no or "N/A") if student else "N/A",
        "branch": (
            "Computer Science & Engineering"
            if (student is None or student.branch == "CSE")
            else student.branch
        ),
        "year": year,
        "semester": semester,
        "section": (student.section or "—") if student else "—",
        "email": user.email,
        "mentorName": mentor_name,
        "avatarUrl": None,
        "isOnline": user.is_active,
        "needsSetup": student.needs_setup if student else False,
        "batchYear": student.batch_year if student else None,
        "linkedinUrl": student.linkedin_url if student else None,
        "githubUrl": student.github_url if student else None,
        "leetcodeUrl": student.leetcode_url if student else None,
    }


def build_subjects_list(
    enrollments: list[Enrollment], fallback_mentor: str = "Dept Faculty"
) -> list[dict[str, Any]]:
    result: list[dict[str, Any]] = []
    for enr in enrollments:
        subj = enr.subject
        att = enr.attendance
        mks = enr.marks

        th_held = att.theory_held if att else 0
        th_att = att.theory_attended if att else 0
        lab_held = att.lab_held if att else 0
        lab_att = att.lab_attended if att else 0
        attended = th_att + lab_att
        held = th_held + lab_held

        att_pct = round(100.0 * attended / held, 1) if held > 0 else 0.0
        safe_absences = max(0, math.floor(attended / 0.75 - held)) if held > 0 else 0

        mid_avg = None
        if mks:
            if mks.mid1 is not None and mks.mid2 is not None:
                mid_avg = round((mks.mid1 + mks.mid2) / 2.0)
            elif mks.mid1 is not None:
                mid_avg = round(mks.mid1)
            elif mks.mid2 is not None:
                mid_avg = round(mks.mid2)

        result.append(
            {
                "code": subj.code,
                "name": subj.name,
                "credits": subj.credits,
                "facultyName": SUBJECT_FACULTY_MAP.get(subj.code, fallback_mentor),
                "attendancePercent": att_pct,
                "attendedClasses": attended,
                "totalClasses": held,
                "currentInternalMarks": mid_avg,
                "maxInternalMarks": 30,
                "safeBunkCount": safe_absences,
                "gradePoint": enr.grade_point,
                "syllabusCovered": round(enr.syllabus_covered_pct or 0.0),
            }
        )
    return result


def build_attendance_split(enrollments: list[Enrollment]) -> dict[str, int]:
    th_held = sum(e.attendance.theory_held for e in enrollments if e.attendance)
    th_att = sum(e.attendance.theory_attended for e in enrollments if e.attendance)
    lab_held = sum(e.attendance.lab_held for e in enrollments if e.attendance)
    lab_att = sum(e.attendance.lab_attended for e in enrollments if e.attendance)

    theory_pct = round(100.0 * th_att / th_held) if th_held > 0 else 0
    lab_pct = round(100.0 * lab_att / lab_held) if lab_held > 0 else 0
    return {"theoryPercent": theory_pct, "labPercent": lab_pct}


def build_academic_summary(
    student: Student | None, enrollments: list[Enrollment]
) -> dict[str, Any]:
    if student is None or len(enrollments) == 0:
        return {
            "cgpa": round(student.cgpa, 2) if (student and student.cgpa is not None) else 0.0,
            "attendancePercent": 0.0,
            "activeBacklogs": student.active_backlogs if student else 0,
            "creditsEarned": student.credits_earned if student else 0,
            "totalCredits": TOTAL_DEGREE_CREDITS,
            "assignmentsSubmitted": 0,
            "assignmentsPending": 0,
            "certificationsCount": 0,
            "weeklyStudyHours": round(student.weekly_study_hours or 0.0, 1) if student else 0.0,
            "hasAcademicData": False,
            "hasAttendanceData": False,
            "priorCredits": 0,
            "priorCgpa": 0.0,
        }

    total_held = sum(
        (e.attendance.theory_held + e.attendance.lab_held)
        for e in enrollments
        if e.attendance
    )
    total_att = sum(
        (e.attendance.theory_attended + e.attendance.lab_attended)
        for e in enrollments
        if e.attendance
    )
    attendance_pct = round(100.0 * total_att / total_held, 1) if total_held > 0 else 0.0

    assignments_submitted = sum(
        e.marks.assignments_submitted for e in enrollments if e.marks
    )
    assignments_total = sum(
        e.marks.assignments_total for e in enrollments if e.marks
    )
    assignments_pending = max(0, assignments_total - assignments_submitted)

    current_credits = sum(e.subject.credits for e in enrollments)
    graded_points = sum(
        e.subject.credits * e.grade_point
        for e in enrollments
        if e.grade_point is not None
    )
    graded_credits = sum(
        e.subject.credits for e in enrollments if e.grade_point is not None
    )

    if student.cgpa is not None:
        cgpa = round(student.cgpa, 2)
    elif graded_credits > 0:
        cgpa = round(graded_points / graded_credits, 2)
    else:
        cgpa = 0.0

    credits_earned = (
        student.credits_earned
        if student.credits_earned > 0
        else sum(
            e.subject.credits
            for e in enrollments
            if e.grade_point is not None and e.grade_point >= 4
        )
    )
    prior_credits = max(0, credits_earned - current_credits)

    return {
        "cgpa": cgpa,
        "attendancePercent": attendance_pct,
        "activeBacklogs": student.active_backlogs,
        "creditsEarned": credits_earned,
        "totalCredits": TOTAL_DEGREE_CREDITS,
        "assignmentsSubmitted": assignments_submitted,
        "assignmentsPending": assignments_pending,
        "certificationsCount": 0,
        "weeklyStudyHours": round(student.weekly_study_hours or 0.0, 1),
        "hasAcademicData": True,
        "hasAttendanceData": total_held > 0,
        "priorCredits": prior_credits,
        "priorCgpa": cgpa,
    }


def build_weekly_activity(
    student: Student | None,
) -> dict[str, Any]:
    hours = (student.weekly_study_hours or 0.0) if student else 0.0
    percent = min(100, round(100.0 * hours / TARGET_WEEKLY_HOURS)) if hours > 0 else 0
    return {"percent": percent, "hours": round(hours, 1), "targetHours": TARGET_WEEKLY_HOURS}


def build_header_stats(db: Session, user: User) -> dict[str, Any]:
    reminders = db.query(Reminder).filter(Reminder.user_id == user.id).all()
    today = date.today()

    classes_today = sum(
        1
        for r in reminders
        if r.category == ReminderCategory.klass and r.date == today
    )
    assignments_due = sum(
        1
        for r in reminders
        if r.category == ReminderCategory.assignment and not r.done
    )
    upcoming_exams = sorted(
        (
            r.date
            for r in reminders
            if r.category == ReminderCategory.exam and not r.done and r.date >= today
        )
    )
    days_to_exam: int | str = (
        max(0, (upcoming_exams[0] - today).days) if upcoming_exams else "--"
    )
    return {
        "classesToday": classes_today,
        "assignmentsDue": assignments_due,
        "daysToNextExam": days_to_exam,
    }


def serialize_reminder(reminder: Reminder) -> dict[str, Any]:
    category_lower = reminder.category.value.lower()
    details = dict(reminder.details) if reminder.details else {}
    start_12 = format_time_12h(reminder.start_time) or "09:00 AM"
    end_12 = format_time_12h(reminder.end_time) if reminder.end_time else None

    subject_or_source = (
        details.get("subjectOrSource")
        or details.get("subject")
        or details.get("companyName")
        or details.get("organizer")
        or reminder.location
        or reminder.category.value
    )

    return {
        "id": str(reminder.id),
        "date": reminder.date.isoformat(),
        "time": start_12,
        "startTime": start_12,
        "endTime": end_12,
        "title": reminder.title,
        "type": category_lower,
        "category": category_lower,
        "subjectOrSource": subject_or_source,
        "details": details,
        "done": reminder.done,
        "createdAt": (
            reminder.created_at.isoformat()
            if reminder.created_at
            else datetime.utcnow().isoformat()
        ),
    }


def build_calendar_events(
    db: Session,
    user: User,
    month: int | None = None,
    year: int | None = None,
) -> list[dict[str, Any]]:
    query = db.query(Reminder).filter(Reminder.user_id == user.id)
    if month is not None:
        query = query.filter(extract("month", Reminder.date) == month)
    if year is not None:
        query = query.filter(extract("year", Reminder.date) == year)
    rows = query.order_by(Reminder.date.asc(), Reminder.start_time.asc(), Reminder.id.asc()).all()
    return [serialize_reminder(r) for r in rows]


def build_rule_based_insights(
    student: Student | None,
    summary: dict[str, Any],
    subjects: list[dict[str, Any]],
    db: Session | None = None,
) -> list[dict[str, Any]]:
    if student is None or not subjects:
        return []

    insights: list[dict[str, Any]] = []
    threshold = student.attendance_alert_threshold or 75

    # 0. ML Risk Prediction as the first item when available
    if db is not None:
        risk = get_or_compute_latest_risk(db, student)
        if risk.get("status") == "ok":
            level = str(risk["risk_level"]).lower()
            pct = round(float(risk["risk_probability"]) * 100)
            band = risk["predicted_grade_band"]
            reasons = risk.get("top_reasons") or []
            reason_summary = (
                "; ".join(r.get("message", "") for r in reasons[:2] if r.get("message"))
                or "No major risk factors"
            )
            insights.append(
                {
                    "id": "ins-risk",
                    "type": "attendance" if level == "high" else "academic",
                    "tag": f"{level.title()} Risk · Band {band}",
                    "title": f"ML Risk Forecast: {level.title()} ({pct}%)",
                    "message": f"Predicted Grade Band {band}. {reason_summary}.",
                    "metric": f"{pct}% Risk",
                    "module": "Academic Intelligence",
                }
            )

    # 1. Academic insight from real internal marks & computed SGPA/CGPA
    marked = [s for s in subjects if s["currentInternalMarks"] is not None]
    lowest_marks_sub = min(marked, key=lambda s: s["currentInternalMarks"]) if marked else None
    all_graded = all(s["gradePoint"] is not None for s in subjects)
    cgpa = summary["cgpa"]
    total_cur_credits = sum(s["credits"] for s in subjects)
    cur_sgpa = (
        sum(s["credits"] * s["gradePoint"] for s in subjects) / total_cur_credits
        if total_cur_credits > 0 and all_graded
        else cgpa
    )
    prior_credits = summary.get("priorCredits", 0)
    prior_cgpa = summary.get("priorCgpa", cgpa)
    projected_cgpa = (
        round((prior_cgpa * prior_credits + cur_sgpa * total_cur_credits) / (prior_credits + total_cur_credits), 2)
        if (prior_credits + total_cur_credits) > 0
        else round(cur_sgpa, 2)
    )
    cgpa_delta = round(projected_cgpa - cgpa, 2)
    delta_label = f"{cgpa_delta:+.2f} CGPA" if cgpa_delta != 0 else f"SGPA {cur_sgpa:.2f}"

    if lowest_marks_sub is None:
        pass
    elif lowest_marks_sub["currentInternalMarks"] < 18:
        insights.append(
            {
                "id": "ins-1",
                "type": "academic",
                "tag": "Internal Focus",
                "title": f"Boost {lowest_marks_sub['name']} Internals",
                "message": (
                    f"Your current internal score in {lowest_marks_sub['name']} is "
                    f"{lowest_marks_sub['currentInternalMarks']}/{lowest_marks_sub['maxInternalMarks']}. "
                    "Focusing on Mid-II and assignments will stabilize your semester SGPA."
                ),
                "metric": f"{lowest_marks_sub['currentInternalMarks']}/30",
                "module": "Academic Intelligence",
            }
        )
    elif all_graded:
        insights.append(
            {
                "id": "ins-1",
                "type": "academic",
                "tag": "SGPA Trajectory",
                "title": f"Semester SGPA {cur_sgpa:.2f} · CGPA {projected_cgpa:.2f}",
                "message": (
                    f"Current internal average in {lowest_marks_sub['name']} is "
                    f"{lowest_marks_sub['currentInternalMarks']}/{lowest_marks_sub['maxInternalMarks']}. "
                    "Maintaining current performance keeps your cumulative CGPA steady."
                ),
                "metric": delta_label,
                "module": "Academic Intelligence",
            }
        )

    # 2. Career insight from upcoming company drives
    drives = upcoming_drives(db, student) if (db is not None and cgpa > 0) else []
    drives = [d for d in drives if d["status"] != "pending"]
    if drives:
        eligible = [d for d in drives if d["status"] == "eligible"]
        backlogs = summary["activeBacklogs"]
        standing = f"CGPA {cgpa:.2f} and {backlogs} active backlog{'s' if backlogs != 1 else ''}"
        if eligible:
            nearest = eligible[0]
            message = (
                f"With {standing}, you can apply to {len(eligible)} of {len(drives)}. "
                f"Next: {nearest['company']} on {date.fromisoformat(nearest['driveDate']):%d %b %Y}."
            )
        else:
            message = f"With {standing}, you don't meet the rules for any of them yet."
        insights.append(
            {
                "id": "ins-2",
                "type": "career",
                "tag": "Placement Eligible" if eligible else "Not Eligible Yet",
                "title": f"{len(drives)} Upcoming Company Drive{'s' if len(drives) != 1 else ''}",
                "message": message,
                "metric": f"{len(eligible)}/{len(drives)} Eligible",
                "module": "Placement Hub",
            }
        )

    # 3. Attendance insight from real attendance & safe absences (warn at or near 75% floor)
    with_classes = [s for s in subjects if s["totalClasses"] > 0]
    if not with_classes:
        return insights
    lowest_att_sub = min(with_classes, key=lambda s: s["attendancePercent"])
    safe_bunks = lowest_att_sub["safeBunkCount"]
    att_pct = lowest_att_sub["attendancePercent"]
    if att_pct < threshold:
        attended = lowest_att_sub["attendedClasses"]
        held = lowest_att_sub["totalClasses"]
        # Classes needed in a row so that (attended + n) / (held + n) >= threshold
        needed = max(1, math.ceil((threshold * held - 100 * attended) / (100 - threshold)))
        status = "below the mandatory 75%" if att_pct < 75 else f"below your {threshold}% alert"
        insights.append(
            {
                "id": "ins-3",
                "type": "attendance",
                "tag": "Attendance Warning",
                "title": f"{lowest_att_sub['name']} Below {threshold}%",
                "message": (
                    f"Attendance in {lowest_att_sub['name']} is {att_pct}%, {status}. "
                    f"Attend the next {needed} class{'es' if needed != 1 else ''} in a row to reach {threshold}%."
                ),
                "metric": f"Need +{needed}",
                "module": "Attendance & Safe Bunk",
            }
        )
    elif att_pct <= max(77.0, float(threshold)) or safe_bunks <= 1:
        insights.append(
            {
                "id": "ins-3",
                "type": "attendance",
                "tag": "Attendance Warning",
                "title": f"{lowest_att_sub['name']} Near 75% Floor ({att_pct}%)",
                "message": (
                    f"Your {lowest_att_sub['name']} attendance is {att_pct}% with only "
                    f"{safe_bunks} safe absence{'s' if safe_bunks != 1 else ''} remaining before falling below 75%."
                ),
                "metric": f"{safe_bunks} Safe Bunks",
                "module": "Attendance & Safe Bunk",
            }
        )
    else:
        insights.append(
            {
                "id": "ins-3",
                "type": "attendance",
                "tag": "Attendance Safety",
                "title": f"{safe_bunks} Safe Absences in {lowest_att_sub['name']}",
                "message": (
                    f"Your {lowest_att_sub['name']} attendance is {att_pct}%. "
                    f"You have a safety cushion of {safe_bunks} lecture absences above the mandatory 75% floor."
                ),
                "metric": f"{safe_bunks} Safe Bunks",
                "module": "Attendance & Safe Bunk",
            }
        )

    return insights
