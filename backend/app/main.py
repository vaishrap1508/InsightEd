"""InsightED FastAPI application entry point."""
import logging
import traceback
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import models  # noqa: F401
from .database import Base, SessionLocal, engine
from .models import Role, Student, User
from .routers import admin, auth, calendar, career, dashboard, faculty, predictions, students
from .services.prediction_service import load_models

logger = logging.getLogger("insighted")


def _backfill_missing_students() -> None:
    """Ensure every existing student user has a linked Student row."""
    db = SessionLocal()
    try:
        missing = (
            db.query(User)
            .outerjoin(Student, Student.user_id == User.id)
            .filter(User.role == Role.student, Student.id.is_(None))
            .all()
        )
        for u in missing:
            db.add(
                Student(
                    user_id=u.id,
                    roll_no=None,
                    batch_year=2023,
                    current_semester=7,
                )
            )
        if missing:
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    _backfill_missing_students()
    load_models()
    yield


app = FastAPI(title="InsightED API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(students.router)
app.include_router(dashboard.router)
app.include_router(calendar.router)
app.include_router(predictions.router)
app.include_router(career.router)
app.include_router(faculty.router)
app.include_router(admin.router)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.error("Unhandled exception on %s %s: %s", request.method, request.url.path, exc)
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": "Something went wrong on our side."},
    )


@app.get("/api/v1/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
