"""Seed demo student and faculty accounts into insighted.db if not already present."""
from sqlalchemy import func

from app import models  # noqa: F401
from app.database import Base, SessionLocal, engine
from app.models import Faculty, Role, Student, User
from app.security import hash_password


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Demo Faculty User
        faculty_email = "faculty@insighted.demo"
        faculty_user = (
            db.query(User).filter(func.lower(User.email) == faculty_email).first()
        )
        if faculty_user is None:
            faculty_user = User(
                email=faculty_email,
                password_hash=hash_password("Faculty@1234"),
                full_name="Dr. K. S. Ramanujam",
                role=Role.faculty,
                is_active=True,
            )
            db.add(faculty_user)
            db.flush()

            faculty_profile = Faculty(
                user_id=faculty_user.id,
                department="CSE",
                designation="Professor & HOD",
            )
            db.add(faculty_profile)
            db.flush()
            print(f"Created demo faculty: {faculty_email}")
        else:
            faculty_profile = faculty_user.faculty
            print(f"Demo faculty already exists: {faculty_email}")

        # Second faculty account, so each one only sees their own classes
        second_email = "priya@insighted.demo"
        if db.query(User).filter(func.lower(User.email) == second_email).first() is None:
            second_user = User(
                email=second_email,
                password_hash=hash_password("Faculty@1234"),
                full_name="Prof. Priya Nair",
                role=Role.faculty,
                is_active=True,
            )
            db.add(second_user)
            db.flush()
            db.add(
                Faculty(user_id=second_user.id, department="CSE", designation="Associate Professor")
            )
            print(f"Created demo faculty: {second_email}")

        # Demo admin: manages faculty accounts, classes and student records
        admin_email = "admin@insighted.demo"
        if db.query(User).filter(func.lower(User.email) == admin_email).first() is None:
            db.add(
                User(
                    email=admin_email,
                    password_hash=hash_password("Admin@1234"),
                    full_name="College Admin",
                    role=Role.admin,
                    is_active=True,
                )
            )
            print(f"Created demo admin: {admin_email}")

        # 2. Demo Student User
        student_email = "aarav@insighted.demo"
        student_roll = "23E51A0599"
        student_user = (
            db.query(User).filter(func.lower(User.email) == student_email).first()
        )
        existing_roll = (
            db.query(Student).filter(func.upper(Student.roll_no) == student_roll).first()
        )

        if student_user is None and existing_roll is None:
            student_user = User(
                email=student_email,
                password_hash=hash_password("Demo@1234"),
                full_name="Aarav Sharma",
                email_verified=True,
                role=Role.student,
                is_active=True,
            )
            db.add(student_user)
            db.flush()

            student_profile = Student(
                user_id=student_user.id,
                roll_no=student_roll,
                branch="CSE",
                section="C",
                current_semester=7,
                batch_year=2023,
                cgpa=8.74,
                credits_earned=138,
                active_backlogs=0,
                weekly_study_hours=26.5,
                target_cgpa=9.0,
                mentor_id=faculty_profile.id if faculty_profile else None,
            )
            db.add(student_profile)
            print(f"Created demo student: {student_email} ({student_roll})")
        else:
            print(f"Demo student already exists: {student_email} ({student_roll})")

        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
