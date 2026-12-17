"""Authentication routes: register and login."""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Role, Student, User
from ..schemas import LoginIn, RegisterIn, TokenOut, UserOut
from ..security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


def _serialize_user(user: User) -> UserOut:
    role_str = user.role.value if isinstance(user.role, Role) else str(user.role)
    roll_no = user.student.roll_no if user.student else None
    return UserOut(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=role_str,
        roll_no=roll_no,
    )


def _compute_batch_year(roll_no: str) -> int:
    if len(roll_no) >= 2 and roll_no[:2].isdigit():
        return 2000 + int(roll_no[:2])
    return datetime.now().year


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterIn, db: Session = Depends(get_db)) -> TokenOut:
    normalized_email = payload.email.strip().lower()
    normalized_roll = payload.roll_no.strip().upper()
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
            detail="An account with this email already exists",
        )

    existing_roll = (
        db.query(Student).filter(func.upper(Student.roll_no) == normalized_roll).first()
    )
    if existing_roll:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A student with this roll number is already registered",
        )

    user = User(
        email=normalized_email,
        password_hash=hash_password(payload.password),
        full_name=cleaned_name,
        role=Role.student,
        is_active=True,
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
def login(payload: LoginIn, db: Session = Depends(get_db)) -> TokenOut:
    ident = payload.identifier.strip()
    if not ident:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email/roll number or password",
        )

    user = db.query(User).filter(func.lower(User.email) == ident.lower()).first()
    if user is None:
        student = (
            db.query(Student).filter(func.upper(Student.roll_no) == ident.upper()).first()
        )
        if student is not None:
            user = student.user

    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email/roll number or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email/roll number or password",
        )

    token = create_access_token(user.id, user.role)
    return TokenOut(access_token=token, token_type="bearer", user=_serialize_user(user))
