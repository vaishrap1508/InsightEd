"""InsightED database schema (SQLAlchemy 2.0).

Tables
  users            login account for every person (student / faculty / admin)
  students         academic profile, 1:1 with a student user
  faculty          mentor profile, 1:1 with a faculty user
  roster_entries   college student list uploaded by an admin, matched at sign-up
  subjects         course catalogue for a semester
  class_assignments  faculty <-> subject + section they teach
  enrollments      student <-> subject for a semester (one row per subject taken)
  marks            internal / mid / end-sem scores per enrollment
  attendance       classes held vs attended per enrollment, theory and lab
  skills           skill catalogue (Python, SQL, React, ...)
  student_skills   student <-> skill with a 0-100 proficiency and its source
  career_roles     target roles (Data Analyst, SDE, ...)
  role_skills      skills a role requires, with weight
  placement_drives company drives with their eligibility rules
  resumes          uploaded resume text + computed ATS score
  predictions      ML output per student (grade band, risk, top reasons)
  signup_codes     email codes for people who are signing up
  reminders        calendar items (replaces localStorage insighted_reminders_v1)
"""
import enum
from datetime import date, datetime

from sqlalchemy import (
    JSON, Boolean, Date, DateTime, Enum, Float, ForeignKey, Integer, String,
    Text, UniqueConstraint, func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


# ---------- Enums ----------
class Role(str, enum.Enum):
    student = "student"
    faculty = "faculty"
    admin = "admin"


class RiskLevel(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"


class ReminderCategory(str, enum.Enum):
    klass = "Class"          # 'class' is a Python keyword
    assignment = "Assignment"
    exam = "Exam"
    placement = "Placement"
    event = "Event"


class SkillSource(str, enum.Enum):
    resume = "resume"
    self_reported = "self_reported"
    faculty = "faculty"


# ---------- Organizations & Users ----------
class Organization(Base):
    __tablename__ = "organizations"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    email_domain: Mapped[str | None] = mapped_column(String(120), unique=True, nullable=True)
    sso_provider: Mapped[str | None] = mapped_column(String(40), nullable=True)
    sso_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    full_name: Mapped[str] = mapped_column(String(120))
    role: Mapped[Role] = mapped_column(Enum(Role), default=Role.student)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    auth_provider: Mapped[str] = mapped_column(String(30), default="password")
    organization_id: Mapped[int | None] = mapped_column(
        ForeignKey("organizations.id"), nullable=True
    )
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    failed_login_count: Mapped[int] = mapped_column(Integer, default=0)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    organization: Mapped["Organization | None"] = relationship()
    student: Mapped["Student | None"] = relationship(back_populates="user", uselist=False)
    faculty: Mapped["Faculty | None"] = relationship(back_populates="user", uselist=False)
    reminders: Mapped[list["Reminder"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Faculty(Base):
    __tablename__ = "faculty"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    department: Mapped[str] = mapped_column(String(80), default="CSE")
    designation: Mapped[str | None] = mapped_column(String(80))

    user: Mapped[User] = relationship(back_populates="faculty")
    mentees: Mapped[list["Student"]] = relationship(back_populates="mentor")


class Student(Base):
    __tablename__ = "students"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    roll_no: Mapped[str | None] = mapped_column(String(20), unique=True, index=True, nullable=True)
    branch: Mapped[str] = mapped_column(String(40), default="CSE")
    section: Mapped[str | None] = mapped_column(String(5))
    current_semester: Mapped[int] = mapped_column(Integer, default=7)
    batch_year: Mapped[int] = mapped_column(Integer)                 # e.g. 2023
    cgpa: Mapped[float | None] = mapped_column(Float)                # cumulative, 0-10
    credits_earned: Mapped[int] = mapped_column(Integer, default=0)
    active_backlogs: Mapped[int] = mapped_column(Integer, default=0)
    weekly_study_hours: Mapped[float | None] = mapped_column(Float)
    target_role_id: Mapped[int | None] = mapped_column(ForeignKey("career_roles.id"))
    target_cgpa: Mapped[float | None] = mapped_column(Float)
    attendance_alert_threshold: Mapped[int] = mapped_column(Integer, default=75)
    mentor_id: Mapped[int | None] = mapped_column(ForeignKey("faculty.id"))
    linkedin_url: Mapped[str | None] = mapped_column(String(255))
    github_url: Mapped[str | None] = mapped_column(String(255))
    leetcode_url: Mapped[str | None] = mapped_column(String(255))

    user: Mapped[User] = relationship(back_populates="student")
    mentor: Mapped[Faculty | None] = relationship(back_populates="mentees")
    target_role: Mapped["CareerRole | None"] = relationship()
    enrollments: Mapped[list["Enrollment"]] = relationship(back_populates="student", cascade="all, delete-orphan")
    skills: Mapped[list["StudentSkill"]] = relationship(back_populates="student", cascade="all, delete-orphan")
    resumes: Mapped[list["Resume"]] = relationship(back_populates="student", cascade="all, delete-orphan")
    predictions: Mapped[list["Prediction"]] = relationship(back_populates="student", cascade="all, delete-orphan")

    @property
    def needs_setup(self) -> bool:
        """Only the setup form asks for study hours, so blank means it was never filled in."""
        return self.weekly_study_hours is None


class RosterEntry(Base):
    """One row of the college's student list. Blank columns mean the college didn't give them."""

    __tablename__ = "roster_entries"

    id: Mapped[int] = mapped_column(primary_key=True)
    roll_no: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    email: Mapped[str] = mapped_column(String(255), index=True)
    branch: Mapped[str | None] = mapped_column(String(40))
    section: Mapped[str | None] = mapped_column(String(5))
    current_semester: Mapped[int | None] = mapped_column(Integer)
    batch_year: Mapped[int | None] = mapped_column(Integer)
    cgpa: Mapped[float | None] = mapped_column(Float)
    credits_earned: Mapped[int | None] = mapped_column(Integer)
    active_backlogs: Mapped[int | None] = mapped_column(Integer)


# ---------- Academics ----------
class Subject(Base):
    __tablename__ = "subjects"

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(20), unique=True)       # e.g. 22PC7CS15
    name: Mapped[str] = mapped_column(String(120))
    credits: Mapped[int] = mapped_column(Integer)
    semester: Mapped[int] = mapped_column(Integer)
    has_lab: Mapped[bool] = mapped_column(Boolean, default=False)


class ClassAssignment(Base):
    """A class = one subject taught to one section by one faculty member."""

    __tablename__ = "class_assignments"
    __table_args__ = (UniqueConstraint("subject_id", "section", name="uq_class_assignment"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    faculty_id: Mapped[int] = mapped_column(ForeignKey("faculty.id", ondelete="CASCADE"), index=True)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.id"))
    section: Mapped[str] = mapped_column(String(5))

    faculty: Mapped[Faculty] = relationship()
    subject: Mapped[Subject] = relationship()


class Enrollment(Base):
    __tablename__ = "enrollments"
    __table_args__ = (UniqueConstraint("student_id", "subject_id", name="uq_enrollment"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    subject_id: Mapped[int] = mapped_column(ForeignKey("subjects.id"))
    semester: Mapped[int] = mapped_column(Integer)
    grade_point: Mapped[int | None] = mapped_column(Integer)         # 0-10, null until results
    syllabus_covered_pct: Mapped[float | None] = mapped_column(Float)

    student: Mapped[Student] = relationship(back_populates="enrollments")
    subject: Mapped[Subject] = relationship()
    marks: Mapped["Marks | None"] = relationship(back_populates="enrollment", uselist=False, cascade="all, delete-orphan")
    attendance: Mapped["Attendance | None"] = relationship(back_populates="enrollment", uselist=False, cascade="all, delete-orphan")


class Marks(Base):
    __tablename__ = "marks"

    id: Mapped[int] = mapped_column(primary_key=True)
    enrollment_id: Mapped[int] = mapped_column(ForeignKey("enrollments.id", ondelete="CASCADE"), unique=True)
    mid1: Mapped[float | None] = mapped_column(Float)                # out of 30 (HITAM pattern; adjust)
    mid2: Mapped[float | None] = mapped_column(Float)
    assignment: Mapped[float | None] = mapped_column(Float)          # out of 10
    internal_total: Mapped[float | None] = mapped_column(Float)      # out of 40
    end_sem: Mapped[float | None] = mapped_column(Float)             # out of 60
    assignments_submitted: Mapped[int] = mapped_column(Integer, default=0)
    assignments_total: Mapped[int] = mapped_column(Integer, default=0)

    enrollment: Mapped[Enrollment] = relationship(back_populates="marks")


class Attendance(Base):
    __tablename__ = "attendance"

    id: Mapped[int] = mapped_column(primary_key=True)
    enrollment_id: Mapped[int] = mapped_column(ForeignKey("enrollments.id", ondelete="CASCADE"), unique=True)
    theory_held: Mapped[int] = mapped_column(Integer, default=0)
    theory_attended: Mapped[int] = mapped_column(Integer, default=0)
    lab_held: Mapped[int] = mapped_column(Integer, default=0)
    lab_attended: Mapped[int] = mapped_column(Integer, default=0)
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    enrollment: Mapped[Enrollment] = relationship(back_populates="attendance")

    @property
    def percent(self) -> float:
        held = self.theory_held + self.lab_held
        return round(100 * (self.theory_attended + self.lab_attended) / held, 1) if held else 0.0


# ---------- Skills & careers ----------
class Skill(Base):
    __tablename__ = "skills"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80), unique=True)
    category: Mapped[str | None] = mapped_column(String(40))         # e.g. "Programming", "Cloud"


class StudentSkill(Base):
    __tablename__ = "student_skills"
    __table_args__ = (UniqueConstraint("student_id", "skill_id", name="uq_student_skill"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id"))
    proficiency: Mapped[int] = mapped_column(Integer, default=50)    # 0-100
    source: Mapped[SkillSource] = mapped_column(Enum(SkillSource), default=SkillSource.self_reported)

    student: Mapped[Student] = relationship(back_populates="skills")
    skill: Mapped[Skill] = relationship()


class CareerRole(Base):
    __tablename__ = "career_roles"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(100), unique=True)
    description: Mapped[str | None] = mapped_column(Text)
    min_cgpa: Mapped[float | None] = mapped_column(Float)

    required_skills: Mapped[list["RoleSkill"]] = relationship(back_populates="role", cascade="all, delete-orphan")


class RoleSkill(Base):
    __tablename__ = "role_skills"
    __table_args__ = (UniqueConstraint("role_id", "skill_id", name="uq_role_skill"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    role_id: Mapped[int] = mapped_column(ForeignKey("career_roles.id", ondelete="CASCADE"))
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id"))
    weight: Mapped[float] = mapped_column(Float, default=1.0)        # importance for this role
    min_proficiency: Mapped[int] = mapped_column(Integer, default=60)

    role: Mapped[CareerRole] = relationship(back_populates="required_skills")
    skill: Mapped[Skill] = relationship()


class PlacementDrive(Base):
    """A company's campus drive, added by an admin."""

    __tablename__ = "placement_drives"

    id: Mapped[int] = mapped_column(primary_key=True)
    company: Mapped[str] = mapped_column(String(100))
    role: Mapped[str] = mapped_column(String(120))
    package_lpa: Mapped[float | None] = mapped_column(Float)         # lakhs per year
    min_cgpa: Mapped[float] = mapped_column(Float, default=0.0)
    max_backlogs: Mapped[int] = mapped_column(Integer, default=0)
    drive_date: Mapped[date] = mapped_column(Date, index=True)


class Resume(Base):
    __tablename__ = "resumes"

    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    filename: Mapped[str] = mapped_column(String(255))
    extracted_text: Mapped[str] = mapped_column(Text)
    ats_score: Mapped[float | None] = mapped_column(Float)           # 0-100
    matched_keywords: Mapped[list | None] = mapped_column(JSON)
    missing_keywords: Mapped[list | None] = mapped_column(JSON)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    student: Mapped[Student] = relationship(back_populates="resumes")


# ---------- ML output ----------
class Prediction(Base):
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    model_version: Mapped[str] = mapped_column(String(40))           # e.g. "rf-2026-12-13"
    predicted_grade_band: Mapped[str] = mapped_column(String(10))    # e.g. "A", "B", "C", "Fail"
    risk_level: Mapped[RiskLevel] = mapped_column(Enum(RiskLevel))
    risk_probability: Mapped[float] = mapped_column(Float)           # 0-1
    top_reasons: Mapped[list | None] = mapped_column(JSON)           # [{"feature": "...", "impact": -0.21}, ...]
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    student: Mapped[Student] = relationship(back_populates="predictions")


# ---------- Calendar ----------
class Reminder(Base):
    __tablename__ = "reminders"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(150))
    category: Mapped[ReminderCategory] = mapped_column(Enum(ReminderCategory))
    date: Mapped[date] = mapped_column(Date, index=True)
    start_time: Mapped[str | None] = mapped_column(String(5))        # "09:30"
    end_time: Mapped[str | None] = mapped_column(String(5))
    subject_id: Mapped[int | None] = mapped_column(ForeignKey("subjects.id"))
    location: Mapped[str | None] = mapped_column(String(80))
    details: Mapped[dict | None] = mapped_column(JSON)               # category-specific extra fields
    done: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped[User] = relationship(back_populates="reminders")


# ---------- Auth security ----------
class PasswordReset(Base):
    __tablename__ = "password_resets"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    otp_hash: Mapped[str] = mapped_column(String(255))
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    used: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class SignupCode(Base):
    """The latest code sent to an email address that has no account yet."""

    __tablename__ = "signup_codes"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    otp_hash: Mapped[str] = mapped_column(String(255))
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    sent_at: Mapped[datetime] = mapped_column(DateTime)
    window_start: Mapped[datetime] = mapped_column(DateTime)         # start of the hourly send limit
    sent_count: Mapped[int] = mapped_column(Integer, default=0)      # codes sent in that hour


class LoginAttempt(Base):
    __tablename__ = "login_attempts"

    id: Mapped[int] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    failures: Mapped[int] = mapped_column(Integer, default=0)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime)
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())
