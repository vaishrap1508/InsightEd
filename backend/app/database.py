"""Database connection for InsightED.

Set DATABASE_URL in backend/.env, e.g.
  Neon/Supabase: postgresql+psycopg://user:pass@host/dbname?sslmode=require
  Local quick start (no setup): sqlite:///./insighted.db
"""
import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

BACKEND_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BACKEND_DIR / ".env")

_DEFAULT_SQLITE = f"sqlite:///{(BACKEND_DIR / 'insighted.db').as_posix()}"
_RAW_DB_URL = os.getenv("DATABASE_URL", _DEFAULT_SQLITE)

# Ensure relative sqlite:///./... resolves relative to backend/ regardless of CWD
if _RAW_DB_URL.startswith("sqlite:///./"):
    rel_file = _RAW_DB_URL.removeprefix("sqlite:///./")
    DATABASE_URL = f"sqlite:///{(BACKEND_DIR / rel_file).as_posix()}"
else:
    DATABASE_URL = _RAW_DB_URL

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    """FastAPI dependency: one session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
