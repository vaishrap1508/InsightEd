"""Pydantic v2 request/response schemas for InsightED API."""
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    role: str
    roll_no: str | None = None


class RegisterIn(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=120)
    roll_no: str = Field(..., min_length=2, max_length=20)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class LoginIn(BaseModel):
    identifier: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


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
