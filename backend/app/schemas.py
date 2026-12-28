"""Pydantic v2 request/response schemas for InsightED API."""
import re
from datetime import date
from typing import Literal
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, EmailStr, Field, ValidationInfo, field_validator, model_validator

_ROLL_RE = re.compile(r"^[A-Za-z0-9]{10}$")


def _validate_roll_no(value: str) -> str:
    cleaned = value.strip().upper()
    if not _ROLL_RE.match(cleaned):
        raise ValueError("Roll number must be exactly 10 letters or digits")
    return cleaned


def _validate_batch_year(value: int) -> int:
    if not 2000 <= value <= date.today().year:
        raise ValueError("Enter the year your batch started, like 2023")
    return value


def _validate_strong_password(value: str) -> str:
    if len(value) < 8 or len(value) > 64:
        raise ValueError("Password must be 8 to 64 characters long")
    if not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
        raise ValueError("Password must contain at least one letter and one number")
    return value


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    role: str
    roll_no: str | None = None
    organization_id: int | None = None
    auth_provider: str = "password"


class SignupCodeIn(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=120)
    roll_no: str | None = None
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=64)

    @field_validator("roll_no")
    @classmethod
    def validate_roll_no(cls, value: str | None) -> str | None:
        return _validate_roll_no(value) if value and value.strip() else None

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        return _validate_strong_password(value)


class RegisterIn(SignupCodeIn):
    otp: str = Field(..., min_length=6, max_length=6)


class SignupCodeOut(BaseModel):
    # False when no email account is set up, so the code is only in the backend terminal.
    email_sent: bool


class LoginIn(BaseModel):
    identifier: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)
    role_tab: Literal["student", "faculty"] = "student"
    remember_me: bool = True


class ForgotPasswordIn(BaseModel):
    identifier: str = Field(..., min_length=1)


class ResetPasswordIn(BaseModel):
    identifier: str = Field(..., min_length=1)
    otp: str = Field(..., min_length=6, max_length=6)
    new_password: str = Field(..., min_length=8, max_length=64)

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, value: str) -> str:
        return _validate_strong_password(value)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class StudentMeOut(UserOut):
    branch: str | None = None
    section: str | None = None
    current_semester: int | None = None
    batch_year: int | None = None
    cgpa: float | None = None
    credits_earned: int | None = None
    active_backlogs: int | None = None
    weekly_study_hours: float | None = None
    target_role_id: int | None = None
    target_role_title: str | None = None
    target_cgpa: float | None = None
    attendance_alert_threshold: int | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    leetcode_url: str | None = None
    # First-time setup: true until the student has filled in the form.
    needs_setup: bool = False
    # Details set by the college, which the student can't change.
    locked_fields: list[str] = []


class StudentSettingsUpdateIn(BaseModel):
    target_role_id: int | None = None
    target_cgpa: float | None = Field(default=None, ge=0.0, le=10.0)
    attendance_alert_threshold: int | None = Field(default=None, ge=50, le=95)
    linkedin_url: str | None = Field(default=None, max_length=255)
    github_url: str | None = Field(default=None, max_length=255)
    leetcode_url: str | None = Field(default=None, max_length=255)

    @field_validator("linkedin_url", "github_url", "leetcode_url")
    @classmethod
    def validate_profile_url(cls, value: str | None, info: ValidationInfo) -> str | None:
        """Accept only links on the matching site; add https:// when it is missing."""
        cleaned = (value or "").strip()
        if not cleaned:
            return None
        if "://" not in cleaned:
            cleaned = f"https://{cleaned}"
        site = f"{info.field_name.removesuffix('_url')}.com"
        message = f"Enter a full {site} profile link"
        try:
            parsed = urlparse(cleaned)
            host = (parsed.hostname or "").lower()
        except ValueError as exc:
            raise ValueError(message) from exc
        if (
            parsed.scheme not in ("http", "https")
            or (host != site and not host.endswith(f".{site}"))
            or not parsed.path.strip("/")
        ):
            raise ValueError(message)
        return cleaned


class StudentDetailsIn(StudentSettingsUpdateIn):
    """First-time setup form. Also used to edit the same details later."""

    roll_no: str | None = None
    branch: str = Field(max_length=40)
    batch_year: int
    current_semester: int = Field(ge=1, le=8)
    section: str | None = None
    weekly_study_hours: float = Field(ge=0, le=100, allow_inf_nan=False)

    _batch = field_validator("batch_year")(_validate_batch_year)

    @field_validator("branch")
    @classmethod
    def clean_branch(cls, value: str) -> str:
        return _clean_text(value)

    @field_validator("roll_no")
    @classmethod
    def clean_roll(cls, value: str | None) -> str | None:
        return _validate_roll_no(value) if value and value.strip() else None

    @field_validator("section")
    @classmethod
    def clean_section(cls, value: str | None) -> str | None:
        return _clean_section(value) if value and value.strip() else None


# ---------- Faculty records ----------
class ClassRecordIn(BaseModel):
    """One student's marks and attendance in a class. Null marks mean 'not entered yet'."""

    student_id: int
    mid1: float | None = Field(default=None, ge=0, le=30, allow_inf_nan=False)
    mid2: float | None = Field(default=None, ge=0, le=30, allow_inf_nan=False)
    assignment: float | None = Field(default=None, ge=0, le=10, allow_inf_nan=False)
    theory_held: int = Field(default=0, ge=0, le=300)
    theory_attended: int = Field(default=0, ge=0, le=300)
    lab_held: int = Field(default=0, ge=0, le=300)
    lab_attended: int = Field(default=0, ge=0, le=300)

    @model_validator(mode="after")
    def check_attended(self) -> "ClassRecordIn":
        if self.theory_attended > self.theory_held or self.lab_attended > self.lab_held:
            raise ValueError("Classes attended can't be more than classes held")
        return self


class ClassRecordsIn(BaseModel):
    rows: list[ClassRecordIn] = Field(min_length=1, max_length=300)


class AddStudentsIn(BaseModel):
    roll_nos: list[str] = Field(min_length=1, max_length=100)


# ---------- Admin ----------
_SECTION_RE = re.compile(r"^[A-Z0-9]{1,5}$")


def _clean_section(value: str) -> str:
    cleaned = value.strip().upper()
    if not _SECTION_RE.match(cleaned):
        raise ValueError("Section must be 1 to 5 letters or digits, like A")
    return cleaned


def _clean_text(value: str) -> str:
    cleaned = " ".join(value.split())
    if not cleaned:
        raise ValueError("Fill in all the required fields")
    return cleaned


class FacultyCreateIn(BaseModel):
    full_name: str = Field(max_length=120)
    email: EmailStr
    password: str
    department: str = Field(default="CSE", max_length=80)
    designation: str | None = Field(default=None, max_length=80)

    _clean = field_validator("full_name", "department")(_clean_text)
    _password = field_validator("password")(_validate_strong_password)


class FacultyStatusIn(BaseModel):
    is_active: bool


class SubjectCreateIn(BaseModel):
    code: str = Field(max_length=20)
    name: str = Field(max_length=120)
    credits: int = Field(ge=1, le=10)
    semester: int = Field(ge=1, le=8)
    has_lab: bool = False

    _clean = field_validator("code", "name")(_clean_text)


class ClassCreateIn(BaseModel):
    subject_id: int
    section: str
    faculty_id: int

    _section = field_validator("section")(_clean_section)


class ClassTeacherIn(BaseModel):
    faculty_id: int


class StudentRecordIn(BaseModel):
    """Only the fields that are sent get changed."""

    student_id: int
    section: str | None = None
    current_semester: int = Field(default=7, ge=1, le=8)
    cgpa: float | None = Field(default=None, ge=0, le=10, allow_inf_nan=False)
    credits_earned: int = Field(default=0, ge=0, le=160)
    active_backlogs: int = Field(default=0, ge=0, le=60)

    @field_validator("section")
    @classmethod
    def clean_section(cls, value: str | None) -> str | None:
        return _clean_section(value) if value and value.strip() else None


class StudentRecordsIn(BaseModel):
    rows: list[StudentRecordIn] = Field(min_length=1, max_length=200)


class DriveCreateIn(BaseModel):
    company: str = Field(max_length=100)
    role: str = Field(max_length=120)
    package_lpa: float | None = Field(default=None, gt=0, le=500, allow_inf_nan=False)
    min_cgpa: float = Field(default=0, ge=0, le=10, allow_inf_nan=False)
    max_backlogs: int = Field(default=0, ge=0, le=60)
    drive_date: date

    _clean = field_validator("company", "role")(_clean_text)

    @field_validator("drive_date")
    @classmethod
    def check_date(cls, value: date) -> date:
        if value < date.today():
            raise ValueError("Drive date can't be in the past")
        return value


class RosterRowIn(BaseModel):
    """One line of the college's student list, as text from the CSV. Blank cells are left out."""

    model_config = ConfigDict(extra="ignore")

    roll_no: str
    email: EmailStr
    branch: str | None = Field(default=None, max_length=40)
    section: str | None = None
    current_semester: int | None = Field(default=None, ge=1, le=8)
    batch_year: int | None = None
    cgpa: float | None = Field(default=None, ge=0, le=10, allow_inf_nan=False)
    credits_earned: int | None = Field(default=None, ge=0, le=160)
    active_backlogs: int | None = Field(default=None, ge=0, le=60)

    _roll = field_validator("roll_no")(_validate_roll_no)
    _branch = field_validator("branch")(_clean_text)
    _section = field_validator("section")(_clean_section)
    _batch = field_validator("batch_year")(_validate_batch_year)

    @field_validator("email")
    @classmethod
    def lower_email(cls, value: str) -> str:
        return value.lower()

    @field_validator("batch_year", mode="before")
    @classmethod
    def read_batch(cls, value: str) -> str:
        """Accept both 2023 and 2023-2027."""
        match = re.fullmatch(r"(\d{4})\s*[-–]\s*(?:\d{2}|\d{4})", str(value))
        return match.group(1) if match else value


class RosterUploadIn(BaseModel):
    rows: list[dict[str, str]] = Field(min_length=1, max_length=3000)
