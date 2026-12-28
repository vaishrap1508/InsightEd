"""Idempotent database seeder for InsightED (Aarav Sharma, subjects, reminders, and 200 synthetic students).

Run from backend/:
    python seed_data.py
"""
import random
from datetime import date, timedelta

from sqlalchemy import func

from app import models  # noqa: F401
from app.database import Base, SessionLocal, engine
from app.models import (
    Attendance,
    ClassAssignment,
    Enrollment,
    Faculty,
    Marks,
    PlacementDrive,
    Reminder,
    RosterEntry,
    ReminderCategory,
    Role,
    Student,
    Subject,
    User,
)
from app.security import hash_password
from seed_demo import seed as seed_demo_accounts

SUBJECTS_SEED = [
    {"code": "CS701", "name": "Neural Networks and Deep Learning", "credits": 4, "semester": 7, "has_lab": True},
    {"code": "CS702", "name": "Computer Vision", "credits": 4, "semester": 7, "has_lab": True},
    {"code": "CS703", "name": "Blockchain Technology", "credits": 3, "semester": 7, "has_lab": True},
    {"code": "CS704", "name": "Full Stack Web Development", "credits": 4, "semester": 7, "has_lab": True},
    {"code": "CS705", "name": "Network Programming", "credits": 3, "semester": 7, "has_lab": True},
    {"code": "HS701", "name": "Intellectual Property Rights", "credits": 2, "semester": 7, "has_lab": False},
]

# Totals across Aarav's 6 subjects:
#   theory: 139 / 170 = 81.76% -> 82%
#   lab:     73 /  80 = 91.25% -> 91%
#   overall: 212 / 250 = 84.8%
#   assignments: 18 / 20
#   CS702 Computer Vision: 33 / 40 = 82.5% (4 safe bunks)
AARAV_RECORDS = {
    "CS701": {
        "grade_point": 9, "syllabus": 84.0,
        "mid1": 27.0, "mid2": 27.0, "assignment": 9.0, "sub": 4, "tot": 4,
        "th_held": 30, "th_att": 25, "lab_held": 16, "lab_att": 15,
    },
    "CS702": {
        "grade_point": 9, "syllabus": 78.0,
        "mid1": 25.0, "mid2": 25.0, "assignment": 8.0, "sub": 3, "tot": 4,
        "th_held": 26, "th_att": 21, "lab_held": 14, "lab_att": 12,
    },
    "CS703": {
        "grade_point": 9, "syllabus": 88.0,
        "mid1": 28.0, "mid2": 28.0, "assignment": 9.0, "sub": 3, "tot": 3,
        "th_held": 24, "th_att": 20, "lab_held": 16, "lab_att": 15,
    },
    "CS704": {
        "grade_point": 9, "syllabus": 90.0,
        "mid1": 29.0, "mid2": 29.0, "assignment": 10.0, "sub": 4, "tot": 4,
        "th_held": 34, "th_att": 30, "lab_held": 18, "lab_att": 17,
    },
    "CS705": {
        "grade_point": 8, "syllabus": 80.0,
        "mid1": 24.0, "mid2": 24.0, "assignment": 8.0, "sub": 2, "tot": 3,
        "th_held": 28, "th_att": 22, "lab_held": 16, "lab_att": 14,
    },
    "HS701": {
        "grade_point": 8, "syllabus": 82.0,
        "mid1": 26.0, "mid2": 26.0, "assignment": 9.0, "sub": 2, "tot": 2,
        "th_held": 28, "th_att": 21, "lab_held": 0, "lab_att": 0,
    },
}

# Written around this day; seeding shifts them so the demo calendar starts today.
REMINDERS_BASE_DATE = date(2026, 11, 10)

AARAV_REMINDERS = [
    {
        "title": "Neural Networks & Deep Learning: Transformer Attention Heads",
        "category": ReminderCategory.klass,
        "date": date(2026, 11, 10),
        "start_time": "09:30",
        "end_time": "10:30",
        "subject_code": "CS701",
        "location": "Lab 3",
        "details": {"subject": "Neural Networks and Deep Learning (CS701)", "room": "Lab 3", "startTime": "09:30", "endTime": "10:30"},
        "done": True,
    },
    {
        "title": "Blockchain Tech: Solidity Smart Contract Gas Optimization Lab",
        "category": ReminderCategory.klass,
        "date": date(2026, 11, 10),
        "start_time": "11:30",
        "end_time": "12:30",
        "subject_code": "CS703",
        "location": "Lab 1",
        "details": {"subject": "Blockchain Technology (CS703)", "room": "Lab 1", "startTime": "11:30", "endTime": "12:30"},
        "done": True,
    },
    {
        "title": "Full Stack Lab: Next.js SSR & Redis Distributed Caching",
        "category": ReminderCategory.klass,
        "date": date(2026, 11, 10),
        "start_time": "14:00",
        "end_time": "15:30",
        "subject_code": "CS704",
        "location": "Seminar Hall 2",
        "details": {"subject": "Full Stack Web Development (CS704)", "room": "Seminar Hall 2", "startTime": "14:00", "endTime": "15:30"},
        "done": False,
    },
    {
        "title": "Assignment 3: Edge Detection & Homography Transforms in OpenCV",
        "category": ReminderCategory.assignment,
        "date": date(2026, 11, 11),
        "start_time": "23:59",
        "end_time": None,
        "subject_code": "CS702",
        "location": "Online",
        "details": {"subject": "Computer Vision (CS702)", "submissionMode": "Online", "priority": "High", "dueTime": "23:59"},
        "done": False,
    },
    {
        "title": "Network Programming: Epoll vs Select Async I/O Lab Evaluation",
        "category": ReminderCategory.klass,
        "date": date(2026, 11, 12),
        "start_time": "10:00",
        "end_time": "11:30",
        "subject_code": "CS705",
        "location": "Lab 2",
        "details": {"subject": "Network Programming (CS705)", "room": "Lab 2", "startTime": "10:00", "endTime": "11:30"},
        "done": False,
    },
    {
        "title": "IPR Case Study: Patent Infringement in Generative AI Models",
        "category": ReminderCategory.assignment,
        "date": date(2026, 11, 13),
        "start_time": "16:30",
        "end_time": None,
        "subject_code": "HS701",
        "location": "Online",
        "details": {"subject": "Intellectual Property Rights (HS701)", "submissionMode": "Online", "priority": "Medium", "dueTime": "16:30"},
        "done": False,
    },
    {
        "title": "Tier-1 Day-1 On-Campus Placement Drive (Google & Microsoft)",
        "category": ReminderCategory.placement,
        "date": date(2026, 11, 16),
        "start_time": "09:00",
        "end_time": None,
        "subject_code": None,
        "location": "On-campus",
        "details": {"companyName": "Google & Microsoft", "round": "Coding", "mode": "On-campus", "time": "09:00", "subjectOrSource": "Training & Placement Cell (T&P)"},
        "done": False,
    },
    {
        "title": "Smart India Hackathon (SIH 2026) Internal College Screening",
        "category": ReminderCategory.event,
        "date": date(2026, 11, 20),
        "start_time": "18:00",
        "end_time": None,
        "subject_code": None,
        "location": "Main Auditorium",
        "details": {"organizer": "ACM Student Chapter & Innovation Cell", "venue": "Main Auditorium", "startTime": "18:00"},
        "done": False,
    },
    {
        "title": "Mid-Term II Examination: Neural Networks & Deep Learning",
        "category": ReminderCategory.exam,
        "date": date(2026, 11, 24),
        "start_time": "10:00",
        "end_time": None,
        "subject_code": "CS701",
        "location": "Hall B-302",
        "details": {"subject": "Neural Networks and Deep Learning (CS701)", "examType": "Mid-II", "examHall": "Hall B-302", "startTime": "10:00"},
        "done": False,
    },
]

FIRST_NAMES = [
    "Ananya", "Rohan", "Sneha", "Karthik", "Divya", "Vikram", "Meera", "Arjun",
    "Neha", "Siddharth", "Pooja", "Aditya", "Kavya", "Nikhil", "Ishita", "Pranav",
    "Riya", "Varun", "Tanvi", "Harsha", "Shreya", "Kiran", "Lakshmi", "Sai",
]
LAST_NAMES = [
    "Reddy", "Nair", "Kulkarni", "Verma", "Gupta", "Iyer", "Patel", "Rao",
    "Menon", "Joshi", "Mishra", "Chowdhury", "Desai", "Bhat", "Saxena", "Kumar",
]


# Which demo faculty account teaches which subjects (to sections A, B and C)
CLASS_TEACHERS = {
    "faculty@insighted.demo": ["CS701", "CS702"],
    "priya@insighted.demo": ["CS703", "CS704", "CS705", "HS701"],
}


# Made-up companies, so nobody mistakes them for real offers. "days" counts from the day of seeding.
SAMPLE_DRIVES = [
    {"company": "Sample Tech Ltd", "role": "Software Engineer", "package_lpa": 8.0, "min_cgpa": 7.0, "max_backlogs": 0, "days": 14},
    {"company": "Sample Data Labs", "role": "Data Analyst", "package_lpa": 6.5, "min_cgpa": 6.5, "max_backlogs": 1, "days": 25},
    {"company": "Sample Cloud Inc", "role": "Cloud Engineer", "package_lpa": 14.0, "min_cgpa": 9.0, "max_backlogs": 0, "days": 40},
]


def seed_roster(db) -> None:
    """One listed student with no account, to show sign-up filling in the details."""
    if db.query(RosterEntry).filter(RosterEntry.roll_no == "24E51A05Z9").first() is None:
        db.add(
            RosterEntry(
                roll_no="24E51A05Z9",
                email="24e51a05z9@insighted.demo",
                branch="CSE",
                section="B",
                current_semester=5,
                batch_year=2024,
                cgpa=7.9,
                credits_earned=82,
                active_backlogs=0,
            )
        )


def seed_drives(db) -> None:
    for item in SAMPLE_DRIVES:
        values = {k: v for k, v in item.items() if k != "days"}
        drive = db.query(PlacementDrive).filter(PlacementDrive.company == item["company"]).first()
        if drive is None:
            drive = PlacementDrive(**values)
            db.add(drive)
        drive.drive_date = date.today() + timedelta(days=item["days"])


def seed_class_assignments(db, subject_map: dict[str, Subject]) -> None:
    for email, codes in CLASS_TEACHERS.items():
        teacher = db.query(User).filter(func.lower(User.email) == email).first()
        if teacher is None or teacher.faculty is None:
            continue
        for code in codes:
            for section in ("A", "B", "C"):
                exists = (
                    db.query(ClassAssignment)
                    .filter(
                        ClassAssignment.subject_id == subject_map[code].id,
                        ClassAssignment.section == section,
                    )
                    .first()
                )
                if exists is None:
                    db.add(
                        ClassAssignment(
                            faculty_id=teacher.faculty.id,
                            subject_id=subject_map[code].id,
                            section=section,
                        )
                    )


def seed_all() -> None:
    random.seed(42)
    Base.metadata.create_all(bind=engine)
    seed_demo_accounts()

    db = SessionLocal()
    try:
        # 1. Seed subjects
        subject_map: dict[str, Subject] = {}
        for item in SUBJECTS_SEED:
            subj = db.query(Subject).filter(Subject.code == item["code"]).first()
            if subj is None:
                subj = Subject(**item)
                db.add(subj)
                db.flush()
            else:
                subj.name = item["name"]
                subj.credits = item["credits"]
                subj.semester = item["semester"]
                subj.has_lab = item["has_lab"]
            subject_map[subj.code] = subj

        seed_class_assignments(db, subject_map)
        seed_drives(db)
        seed_roster(db)

        # 2. Locate demo faculty & Aarav Sharma
        faculty_user = (
            db.query(User).filter(func.lower(User.email) == "faculty@insighted.demo").first()
        )
        faculty_profile = faculty_user.faculty if faculty_user else None

        aarav_user = (
            db.query(User).filter(func.lower(User.email) == "aarav@insighted.demo").first()
        )
        if aarav_user and aarav_user.student:
            aarav = aarav_user.student
            aarav_user.email_verified = True
            aarav.branch = "CSE"
            aarav.section = "C"
            aarav.current_semester = 7
            aarav.batch_year = 2023
            aarav.cgpa = 8.74
            aarav.credits_earned = 138
            aarav.active_backlogs = 0
            aarav.weekly_study_hours = 26.5
            aarav.target_cgpa = 9.0
            aarav.attendance_alert_threshold = 75
            if faculty_profile:
                aarav.mentor_id = faculty_profile.id

            for code, rec in AARAV_RECORDS.items():
                subj = subject_map[code]
                enr = (
                    db.query(Enrollment)
                    .filter(Enrollment.student_id == aarav.id, Enrollment.subject_id == subj.id)
                    .first()
                )
                if enr is None:
                    enr = Enrollment(
                        student_id=aarav.id,
                        subject_id=subj.id,
                        semester=7,
                        grade_point=rec["grade_point"],
                        syllabus_covered_pct=rec["syllabus"],
                    )
                    db.add(enr)
                    db.flush()
                else:
                    enr.grade_point = rec["grade_point"]
                    enr.syllabus_covered_pct = rec["syllabus"]

                internal_total = round((rec["mid1"] + rec["mid2"]) / 2.0 + rec["assignment"], 1)
                if enr.marks is None:
                    db.add(
                        Marks(
                            enrollment_id=enr.id,
                            mid1=rec["mid1"],
                            mid2=rec["mid2"],
                            assignment=rec["assignment"],
                            internal_total=internal_total,
                            end_sem=round(internal_total * 1.25, 1),
                            assignments_submitted=rec["sub"],
                            assignments_total=rec["tot"],
                        )
                    )
                else:
                    enr.marks.mid1 = rec["mid1"]
                    enr.marks.mid2 = rec["mid2"]
                    enr.marks.assignment = rec["assignment"]
                    enr.marks.internal_total = internal_total
                    enr.marks.assignments_submitted = rec["sub"]
                    enr.marks.assignments_total = rec["tot"]

                if enr.attendance is None:
                    db.add(
                        Attendance(
                            enrollment_id=enr.id,
                            theory_held=rec["th_held"],
                            theory_attended=rec["th_att"],
                            lab_held=rec["lab_held"],
                            lab_attended=rec["lab_att"],
                        )
                    )
                else:
                    enr.attendance.theory_held = rec["th_held"]
                    enr.attendance.theory_attended = rec["th_att"]
                    enr.attendance.lab_held = rec["lab_held"]
                    enr.attendance.lab_attended = rec["lab_att"]

            # Seed Aarav's calendar reminders idempotently
            shift: timedelta = date.today() - REMINDERS_BASE_DATE
            for rem in AARAV_REMINDERS:
                exists = (
                    db.query(Reminder)
                    .filter(
                        Reminder.user_id == aarav_user.id,
                        Reminder.title == rem["title"],
                    )
                    .first()
                )
                if exists is None:
                    subj_id = subject_map[rem["subject_code"]].id if rem["subject_code"] else None
                    db.add(
                        Reminder(
                            user_id=aarav_user.id,
                            title=rem["title"],
                            category=rem["category"],
                            date=rem["date"] + shift,
                            start_time=rem["start_time"],
                            end_time=rem["end_time"],
                            subject_id=subj_id,
                            location=rem["location"],
                            details=rem["details"],
                            done=rem["done"],
                        )
                    )
                else:
                    exists.date = rem["date"] + shift
                    exists.done = rem["done"]

        # 3. Seed 200 synthetic students (23E51A0600 .. 23E51A0799)
        shared_student_hash = hash_password("Student@1234")
        created_synthetic = 0
        at_risk_count = 0

        for idx in range(200):
            roll_num = f"23E51A{600 + idx:04d}"
            email = f"student{600 + idx:04d}@insighted.demo"
            is_at_risk = idx < 30  # exact 15% (30/200) clearly at risk
            if is_at_risk:
                at_risk_count += 1

            existing_stu = (
                db.query(Student).filter(Student.roll_no == roll_num).first()
            )
            if existing_stu is not None:
                continue

            fname = FIRST_NAMES[idx % len(FIRST_NAMES)]
            lname = LAST_NAMES[(idx // len(FIRST_NAMES) + idx) % len(LAST_NAMES)]
            full_name = f"{fname} {lname}"

            user = User(
                email=email,
                password_hash=shared_student_hash,
                full_name=full_name,
                role=Role.student,
                is_active=True,
            )
            db.add(user)
            db.flush()

            if is_at_risk:
                cgpa = round(random.uniform(5.4, 6.7), 2)
                backlogs = random.choice([1, 1, 2, 3])
                study_hours = round(random.uniform(6.0, 14.0), 1)
                credits_earned = random.choice([118, 124, 128, 132])
            else:
                cgpa = round(random.uniform(7.2, 9.5), 2)
                backlogs = 0
                study_hours = round(random.uniform(16.0, 32.0), 1)
                credits_earned = 138

            student = Student(
                user_id=user.id,
                roll_no=roll_num,
                branch="CSE",
                section=random.choice(["A", "B", "C"]),
                current_semester=7,
                batch_year=2023,
                cgpa=cgpa,
                credits_earned=credits_earned,
                active_backlogs=backlogs,
                weekly_study_hours=study_hours,
                target_cgpa=round(min(9.8, cgpa + 0.4), 2),
                attendance_alert_threshold=75,
                mentor_id=faculty_profile.id if faculty_profile else None,
            )
            db.add(student)
            db.flush()

            for subj in subject_map.values():
                if is_at_risk:
                    mid1 = round(random.uniform(9.0, 16.0), 1)
                    mid2 = round(random.uniform(8.0, 16.5), 1)
                    asgn = round(random.uniform(4.0, 7.0), 1)
                    gp = random.choice([4, 5, 6])
                    th_held = random.randint(26, 34)
                    th_att = int(th_held * random.uniform(0.54, 0.72))
                    lab_held = random.randint(12, 18) if subj.has_lab else 0
                    lab_att = int(lab_held * random.uniform(0.58, 0.76)) if subj.has_lab else 0
                    sub_cnt = random.randint(1, 2)
                    tot_cnt = 4
                else:
                    mid1 = round(random.uniform(19.0, 29.0), 1)
                    mid2 = round(random.uniform(20.0, 29.5), 1)
                    asgn = round(random.uniform(7.5, 10.0), 1)
                    gp = random.choice([7, 8, 9, 10])
                    th_held = random.randint(26, 34)
                    th_att = int(th_held * random.uniform(0.78, 0.96))
                    lab_held = random.randint(12, 18) if subj.has_lab else 0
                    lab_att = int(lab_held * random.uniform(0.82, 0.98)) if subj.has_lab else 0
                    tot_cnt = 4 if subj.credits >= 4 else 3
                    sub_cnt = random.randint(tot_cnt - 1, tot_cnt)

                enr = Enrollment(
                    student_id=student.id,
                    subject_id=subj.id,
                    semester=7,
                    grade_point=gp,
                    syllabus_covered_pct=round(random.uniform(68.0, 94.0), 1),
                )
                db.add(enr)
                db.flush()

                internal_total = round((mid1 + mid2) / 2.0 + asgn, 1)
                db.add(
                    Marks(
                        enrollment_id=enr.id,
                        mid1=mid1,
                        mid2=mid2,
                        assignment=asgn,
                        internal_total=internal_total,
                        end_sem=round(internal_total * random.uniform(1.05, 1.35), 1),
                        assignments_submitted=sub_cnt,
                        assignments_total=tot_cnt,
                    )
                )
                db.add(
                    Attendance(
                        enrollment_id=enr.id,
                        theory_held=th_held,
                        theory_attended=th_att,
                        lab_held=lab_held,
                        lab_attended=lab_att,
                    )
                )
            created_synthetic += 1

        db.commit()
        total_students = db.query(Student).count()
        print(
            f"Seeding complete: 6 subjects, Aarav records synced, {created_synthetic} new synthetic students added "
            f"(at-risk cohort: {at_risk_count}/200). Total students in DB: {total_students}."
        )
    finally:
        db.close()


if __name__ == "__main__":
    seed_all()
