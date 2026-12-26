"""Pydantic v2 request/response schemas for InsightED API."""
import re
from typing import Literal
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, EmailStr, Field, ValidationInfo, field_validator, model_validator

_ROLL_RE = re.compile(r"^[A-Za-z0-9]{10}$")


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


class RegisterIn(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=120)
    roll_no: str | None = None
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=64)

    @field_validator("roll_no")
    @classmethod
    def validate_roll_no(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip().upper()
        if not cleaned:
            return None
        if not _ROLL_RE.match(cleaned):
            raise ValueError("Roll number must be exactly 10 letters or digits")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        return _validate_strong_password(value)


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
