"""Batch-compute and store ML risk predictions for every student in insighted.db.

Run from backend/:
    python predict_all.py
"""
from collections import Counter

from app import models  # noqa: F401
from app.database import SessionLocal
from app.models import Student
from app.services.prediction_service import load_models, predict


def main() -> None:
    load_models()
    db = SessionLocal()
    counts: Counter[str] = Counter()
    insufficient = 0

    try:
        students = db.query(Student).order_by(Student.id.asc()).all()
        for student in students:
            res = predict(db, student)
            if res.get("status") != "ok":
                insufficient += 1
            else:
                counts[res["risk_level"]] += 1

        print(
            f"Predicted {sum(counts.values())} students "
            f"(low={counts['low']}, medium={counts['medium']}, high={counts['high']}, "
            f"insufficient_data={insufficient})."
        )
    finally:
        db.close()


if __name__ == "__main__":
    main()
