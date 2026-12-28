"""Authentication routes: register, login (with lockout), OTP password reset, and SSO stub."""
import logging
import os
import secrets
import smtplib
import ssl
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import LoginAttempt, Organization, PasswordReset, Role, SignupCode, Student, User
from ..schemas import (
    ForgotPasswordIn,
    LoginIn,
    RegisterIn,
    ResetPasswordIn,
    SignupCodeIn,
    SignupCodeOut,
    TokenOut,
    UserOut,
)
from ..security import create_access_token, hash_password, verify_password
from ..services.roster_service import apply_entry, claim_roll, details_from_roll, find_entry, is_enrolled

load_dotenv()

logger = logging.getLogger("insighted")

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

LOCKOUT_MAX_ATTEMPTS = 5
LOCKOUT_MINUTES = 15
# A whole campus can share one IP, so the IP limit is much higher than the account limit.
IP_LOCKOUT_MAX_ATTEMPTS = 50
OTP_TTL_MINUTES = 10
OTP_MAX_ATTEMPTS = 5
# Without these limits, asking for new codes would give unlimited guesses.
OTP_MAX_PER_HOUR = 5
OTP_RESEND_SECONDS = 60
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


def _can_send_email() -> bool:
    return all(os.getenv(k, "").strip() for k in ("SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD"))


def _send_otp_or_log(email: str, otp: str, subject: str) -> bool:
    """Email the code. Returns False if no email account is set up, so it was printed instead."""
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_PASSWORD", "").strip()
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_from = os.getenv("SMTP_FROM", smtp_user or "noreply@insighted.local")

    if _can_send_email():
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = smtp_from
        msg["To"] = email
        msg.set_content(
            f"Your InsightED verification code is: {otp}\n\n"
            f"This code expires in {OTP_TTL_MINUTES} minutes."
        )
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.starttls(context=ssl.create_default_context())
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
        return True
    print(f"[DEV OTP] {email}: {otp}", flush=True)
    return False


def _check_signup(payload: SignupCodeIn, db: Session) -> tuple[str, str, str | None]:
    """Check everything except the code. Returns the cleaned name, email and roll number."""
    email = payload.email.strip().lower()
    name = payload.full_name.strip()
    if not name:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Full name cannot be empty",
        )
    if db.query(User.id).filter(func.lower(User.email) == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Sign in instead?",
        )
    return name, email, claim_roll(db, payload.roll_no, email)


@router.post("/register/code", response_model=SignupCodeOut)
def send_signup_code(payload: SignupCodeIn, db: Session = Depends(get_db)) -> SignupCodeOut:
    """Email a code to the address being signed up. No account is created yet."""
    _, email, _ = _check_signup(payload, db)
    now = _utcnow_naive()
    row = db.query(SignupCode).filter(SignupCode.email == email).first()
    if row is None or row.window_start < now - timedelta(hours=1):
        window_start, sent_count = now, 0
    else:
        window_start, sent_count = row.window_start, row.sent_count
        if sent_count >= OTP_MAX_PER_HOUR:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many codes requested. Try again in an hour.",
            )
        if row.sent_at > now - timedelta(seconds=OTP_RESEND_SECONDS):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="We just sent you a code. Wait a minute before asking for another.",
            )

    otp = f"{secrets.randbelow(1000000):06d}"
    try:
        email_sent = _send_otp_or_log(email, otp, "InsightED Sign-up Code")
    except (OSError, smtplib.SMTPException) as exc:
        logger.error("Sign-up code email failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="We couldn't send the email. Check the address, or try again later.",
        ) from exc

    if row is None:
        row = SignupCode(email=email)
        db.add(row)
    row.otp_hash = hash_password(otp)
    row.expires_at = now + timedelta(minutes=OTP_TTL_MINUTES)
    row.attempts = 0
    row.sent_at = now
    row.window_start = window_start
    row.sent_count = sent_count + 1
    db.commit()
    return SignupCodeOut(email_sent=email_sent)


def _check_signup_code(email: str, otp: str, db: Session) -> None:
    row = db.query(SignupCode).filter(SignupCode.email == email).first()
    if row is None or row.expires_at < _utcnow_naive() or row.attempts >= OTP_MAX_ATTEMPTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This code has expired. Ask for a new one.",
        )
    if not verify_password(otp, row.otp_hash):
        row.attempts += 1
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="That code isn't right. Check it and try again."
            if row.attempts < OTP_MAX_ATTEMPTS
            else "Too many wrong codes. Ask for a new one.",
        )
    db.delete(row)


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterIn, db: Session = Depends(get_db)) -> TokenOut:
    cleaned_name, normalized_email, normalized_roll = _check_signup(payload, db)
    _check_signup_code(normalized_email, payload.otp.strip(), db)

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
        email_verified=True,
        last_login_at=now,
        failed_login_count=0,
        locked_until=None,
    )
    db.add(user)
    db.flush()

    student = Student(
        user_id=user.id,
        roll_no=normalized_roll,
        # Starting values; the setup form asks the student to confirm them.
        **{"batch_year": now.year, **details_from_roll(normalized_roll)},
    )
    student.user = user
    db.add(student)
    db.flush()
    entry = find_entry(db, student)
    if entry is not None:
        apply_entry(student, entry, enrolled=False)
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
    # Depends only on the server's setup, never on whether the account exists.
    message = (
        "If an account exists, we've sent a 6-digit code. Look in your spam folder too."
        if _can_send_email()
        else "This server can't send emails yet. If an account exists, its 6-digit code is in the backend terminal."
    )

    if user is not None and user.is_active:
        now = _utcnow_naive()
        sent_this_hour = (
            db.query(PasswordReset)
            .filter(PasswordReset.user_id == user.id, PasswordReset.created_at > now - timedelta(hours=1))
            .count()
        )
        if sent_this_hour >= OTP_MAX_PER_HOUR:
            # Same answer as always, so this can't be used to find out who has an account.
            return {"message": message}
        db.query(PasswordReset).filter(
            PasswordReset.user_id == user.id,
            PasswordReset.used.is_(False),
        ).update({"used": True}, synchronize_session=False)

        otp = f"{secrets.randbelow(1000000):06d}"
        reset_row = PasswordReset(
            user_id=user.id,
            otp_hash=hash_password(otp),
            expires_at=now + timedelta(minutes=OTP_TTL_MINUTES),
            attempts=0,
            used=False,
            created_at=now,
        )
        db.add(reset_row)
        db.commit()
        _send_otp_or_log(user.email, otp, "InsightED Password Reset Code")

    return {"message": message}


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
    if not user.email_verified:
        # The code went to their inbox, so this also confirms an older account's email.
        user.email_verified = True
        entry = find_entry(db, user.student) if user.student else None
        if entry is not None:
            apply_entry(user.student, entry, is_enrolled(db, user.student))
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
