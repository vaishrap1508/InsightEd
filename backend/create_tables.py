"""Create every InsightED table in the database set by DATABASE_URL.

Run from the backend/ folder:
    python create_tables.py
"""
from app import models  # noqa: F401  (registers the tables)
from app.database import Base, engine

if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    print("Created tables:", ", ".join(sorted(Base.metadata.tables)))
