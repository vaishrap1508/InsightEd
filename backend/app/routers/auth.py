"""Authentication routes: register, login (with lockout), OTP password reset, and SSO stub."""
import os
import secrets
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import LoginAttempt, Organization, PasswordReset, Role, Student, User
from ..schemas import (
    ForgotPasswordIn,
    LoginIn,
    RegisterIn,
    ResetPasswordIn,
    TokenOut,
    UserOut,
)
from ..security import create_access_token, hash_password, verify_password

load_dotenv()

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

LOCKOUT_MAX_ATTEMPTS = 5
LOCKOUT_MINUTES = 15
# A whole campus can share one IP, so the IP limit is much higher than the account limit.
IP_LOCKOUT_MAX_ATTEMPTS = 50
OTP_TTL_MINUTES = 10
OTP_MAX_ATTEMPTS = 5
SESSION_TOKEN_MINUTES = 720  # 12 hours when "Remember me" is unchecked


def _utcnow_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _serialize_user(user: User) -> UserOut:
    role_str = user.role.value if isinstance(user.role, Role) else str(user.role)
    roll_no = user.student.roll_no if user.student else None
    return UserOut(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=role_str,
        roll_no=roll_no,
        organization_id=user.organization_id,
        auth_provider=user.auth_provider or "password",
    )


def _compute_batch_year(roll_no: str | None) -> int:
    if roll_no and len(roll_no) >= 2 and roll_no[:2].isdigit():
        return 2000 + int(roll_no[:2])
    return datetime.now().year


def _find_user_by_identifier(identifier: str, db: Session) -> User | None:
    ident = identifier.strip()
    if not ident:
        return None
    user = db.query(User).filter(func.lower(User.email) == ident.lower()).first()
    if user is None:
        student = (
            db.query(Student).filter(func.upper(Student.roll_no) == ident.upper()).first()
        )
        if student is not None:
            user = student.user
    return user


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _is_locked(keys: list[str], now: datetime, db: Session) -> bool:
    for key in keys:
        rec = db.query(LoginAttempt).filter(LoginAttempt.key == key).first()
        if rec and rec.locked_until and rec.locked_until > now:
            return True
    return False


def _record_failure(keys: list[str], now: datetime, db: Session) -> bool:
    locked_now = False
    window_start = now - timedelta(minutes=LOCKOUT_MINUTES)
    for key in keys:
        is_ip = key.startswith("ip:")
        limit = IP_LOCKOUT_MAX_ATTEMPTS if is_ip else LOCKOUT_MAX_ATTEMPTS
        rec = db.query(LoginAttempt).filter(LoginAttempt.key == key).first()
        if rec is None:
            rec = LoginAttempt(key=key, failures=1, locked_until=None)
            db.add(rec)
        else:
            lock_expired = rec.locked_until is not None and rec.locked_until <= now
            # Shared IPs collect unrelated typos all day; only count recent ones.
            ip_window_passed = is_ip and rec.updated_at < window_start
            if lock_expired or ip_window_passed:
                rec.failures = 1
                rec.locked_until = None
            else:
                rec.failures += 1
        rec.updated_at = now
        if rec.failures >= limit:
            rec.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
            locked_now = True
    db.commit()
    return locked_now


def _clear_failures(keys: list[str], db: Session) -> None:
    if not keys:
        return
    db.query(LoginAttempt).filter(LoginAttempt.key.in_(keys)).delete(
        synchronize_session=False
    )
    db.commit()


def _send_otp_or_log(email: str, otp: str) -> None:
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_PASSWORD", "").strip()
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_from = os.getenv("SMTP_FROM", smtp_user or "noreply@insighted.local")

    if smtp_host and smtp_user and smtp_pass:
        msg = EmailMessage()
        msg["Subject"] = "InsightED Password Reset Code"
        msg["From"] = smtp_from
        msg["To"] = email
        msg.set_content(
            f"Your InsightED verification code is: {otp}\n\n"
            f"This code expires in {OTP_TTL_MINUTES} minutes."
        )
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
    else:
        print(f"[DEV OTP] {email}: {otp}", flush=True)


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterIn, db: Session = Depends(get_db)) -> TokenOut:
    normalized_email = payload.email.strip().lower()
    normalized_roll = payload.roll_no.strip().upper() if payload.roll_no else None
    cleaned_name = payload.full_name.strip()

    if not cleaned_name:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Full name cannot be empty",
        )

    existing_email = (
        db.query(User).filter(func.lower(User.email) == normalized_email).first()
    )
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Sign in instead?",
        )

    if normalized_roll:
        existing_roll = (
            db.query(Student).filter(func.upper(Student.roll_no) == normalized_roll).first()
        )
        if existing_roll:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This roll number is already registered.",
            )

    # Auto-link organization if email domain matches a seeded organization
    email_domain = normalized_email.rsplit("@", 1)[-1]
    org = (
        db.query(Organization)
        .filter(func.lower(Organization.email_domain) == email_domain)
        .first()
    )

    now = _utcnow_naive()
    user = User(
        email=normalized_email,
        password_hash=hash_password(payload.password),
        full_name=cleaned_name,
        role=Role.student,
        is_active=True,
        auth_provider="password",
        organization_id=org.id if org else None,
        email_verified=False,
        last_login_at=now,
        failed_login_count=0,
        locked_until=None,
    )
    db.add(user)
    db.flush()

    student = Student(
        user_id=user.id,
        roll_no=normalized_roll,
        batch_year=_compute_batch_year(normalized_roll),
        current_semester=7,
    )
    db.add(student)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.role)
    return TokenOut(access_token=token, token_type="bearer", user=_serialize_user(user))


@router.post("/login", response_model=TokenOut)
def login(
    payload: LoginIn,
    request: Request,
    db: Session = Depends(get_db),
) -> TokenOut:
    ident = payload.identifier.strip()
    if not ident:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email/roll number or password",
        )

    now = _utcnow_naive()
    ip_addr = _client_ip(request)
    lock_keys = [f"ident:{ident.lower()}", f"ip:{ip_addr}"]

    if _is_locked(lock_keys, now, db):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many attempts. Try again in 15 minutes.",
        )

    user = _find_user_by_identifier(ident, db)
    if user is not None and user.locked_until and user.locked_until > now:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many attempts. Try again in 15 minutes.",
        )

    if user is None or not user.is_active or not verify_password(payload.password, user.password_hash):
        user_locked = False
        if user is not None:
            if user.locked_until and user.locked_until <= now:
                user.failed_login_count = 1
                user.locked_until = None
            else:
                user.failed_login_count = (user.failed_login_count or 0) + 1
            if user.failed_login_count >= LOCKOUT_MAX_ATTEMPTS:
                user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
                user_locked = True
        ip_locked = _record_failure(lock_keys, now, db)
        if user_locked or ip_locked:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many attempts. Try again in 15 minutes.",
            )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email/roll number or password",
        )

    user_role = user.role.value if isinstance(user.role, Role) else str(user.role)
    if payload.role_tab == "faculty" and user_role == Role.student.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is a student account",
        )

    user.failed_login_count = 0
    user.locked_until = None
    user.last_login_at = now
    # Keep the IP count, or one valid login would reset it for an attacker.
    _clear_failures([lock_keys[0]], db)

    expires_minutes = None if payload.remember_me else SESSION_TOKEN_MINUTES
    token = create_access_token(user.id, user.role, expires_minutes=expires_minutes)
    return TokenOut(access_token=token, token_type="bearer", user=_serialize_user(user))


@router.post("/forgot-password")
def forgot_password(
    payload: ForgotPasswordIn,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    ident = payload.identifier.strip()
    user = _find_user_by_identifier(ident, db)

    if user is not None and user.is_active:
        db.query(PasswordReset).filter(
            PasswordReset.user_id == user.id,
            PasswordReset.used.is_(False),
        ).update({"used": True}, synchronize_session=False)

        otp = f"{secrets.randbelow(1000000):06d}"
        reset_row = PasswordReset(
            user_id=user.id,
            otp_hash=hash_password(otp),
            expires_at=_utcnow_naive() + timedelta(minutes=OTP_TTL_MINUTES),
            attempts=0,
            used=False,
        )
        db.add(reset_row)
        db.commit()
        _send_otp_or_log(user.email, otp)

    return {"message": "If an account exists, we've sent a 6-digit code"}


@router.post("/reset-password")
def reset_password(
    payload: ResetPasswordIn,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    ident = payload.identifier.strip()
    user = _find_user_by_identifier(ident, db)
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code",
        )

    now = _utcnow_naive()
    reset_row = (
        db.query(PasswordReset)
        .filter(
            PasswordReset.user_id == user.id,
            PasswordReset.used.is_(False),
        )
        .order_by(PasswordReset.id.desc())
        .first()
    )

    if reset_row is None or reset_row.expires_at < now or reset_row.attempts >= OTP_MAX_ATTEMPTS:
        if reset_row is not None and not reset_row.used:
            reset_row.used = True
            db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code",
        )

    if not verify_password(payload.otp.strip(), reset_row.otp_hash):
        reset_row.attempts += 1
        if reset_row.attempts >= OTP_MAX_ATTEMPTS:
            reset_row.used = True
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Too many invalid attempts. Please request a new code.",
            )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code",
        )

    reset_row.used = True
    user.password_hash = hash_password(payload.new_password)
    user.failed_login_count = 0
    user.locked_until = None
    clear_keys = [f"ident:{user.email.lower()}"]
    if user.student and user.student.roll_no:
        clear_keys.append(f"ident:{user.student.roll_no.lower()}")
    _clear_failures(clear_keys, db)

    return {"message": "Password updated. Please sign in."}


# TODO: Implement Google Workspace / SAML organization SSO flow
@router.get("/sso/{provider}")
def sso_stub(provider: str) -> None:
    """Placeholder endpoint for future organization SSO login."""
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Not enabled yet",
    )
