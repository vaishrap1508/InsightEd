"""ML risk & grade-band prediction service with TreeSHAP explanations."""
import json
import logging
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
import shap
from sqlalchemy.orm import Session, joinedload

from ..models import Enrollment, Prediction, RiskLevel, Student

logger = logging.getLogger("insighted")

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"
FULL_FEATURES = ["G1", "G2", "absences", "failures", "studytime"]
EARLY_FEATURES = ["G1", "absences", "failures", "studytime"]

_MODEL_BUNDLE: dict[str, Any] | None = None


def load_models() -> dict[str, Any]:
    """Load trained joblib pipelines, TreeSHAP explainers, and metadata once."""
    global _MODEL_BUNDLE
    if _MODEL_BUNDLE is not None:
        return _MODEL_BUNDLE

    risk_full = joblib.load(MODELS_DIR / "risk_full.joblib")
    risk_early = joblib.load(MODELS_DIR / "risk_early.joblib")
    band_model = joblib.load(MODELS_DIR / "band.joblib")
    meta = json.loads((MODELS_DIR / "model_meta.json").read_text(encoding="utf-8"))

    _MODEL_BUNDLE = {
        "risk_full": risk_full,
        "risk_early": risk_early,
        "band": band_model,
        "explainer_full": shap.TreeExplainer(risk_full.named_steps["clf"]),
        "explainer_early": shap.TreeExplainer(risk_early.named_steps["clf"]),
        "meta": meta,
        "model_version": meta.get("model_version", "rf-v1"),
    }
    return _MODEL_BUNDLE


def _map_studytime(weekly_hours: float | None) -> int:
    hours = weekly_hours or 0.0
    if hours < 2.0:
        return 1
    if hours <= 5.0:
        return 2
    if hours <= 10.0:
        return 3
    return 4


def extract_student_features(db: Session, student: Student) -> dict[str, Any] | None:
    """Map a student's DB enrollments/marks/attendance to UCI model features."""
    enrollments = (
        db.query(Enrollment)
        .options(joinedload(Enrollment.marks), joinedload(Enrollment.attendance))
        .filter(Enrollment.student_id == student.id)
        .all()
    )
    if not enrollments:
        return None

    mid1_vals = [e.marks.mid1 for e in enrollments if e.marks and e.marks.mid1 is not None]
    mid2_vals = [e.marks.mid2 for e in enrollments if e.marks and e.marks.mid2 is not None]

    if not mid1_vals and not mid2_vals:
        return None

    avg_mid1 = sum(mid1_vals) / len(mid1_vals) if mid1_vals else sum(mid2_vals) / len(mid2_vals)
    has_mid2 = len(mid2_vals) > 0
    avg_mid2 = (sum(mid2_vals) / len(mid2_vals)) if has_mid2 else avg_mid1

    g1_scaled = round((avg_mid1 / 30.0) * 20.0, 2)
    g2_scaled = round((avg_mid2 / 30.0) * 20.0, 2)

    raw_missed = 0
    for e in enrollments:
        if e.attendance:
            held = e.attendance.theory_held + e.attendance.lab_held
            att = e.attendance.theory_attended + e.attendance.lab_attended
            raw_missed += max(0, held - att)

    absences_capped = min(raw_missed, 32)
    failures = min(max(0, student.active_backlogs or 0), 3)
    studytime = _map_studytime(student.weekly_study_hours)

    return {
        "has_mid2": has_mid2,
        "G1": g1_scaled,
        "G2": g2_scaled,
        "absences": absences_capped,
        "failures": failures,
        "studytime": studytime,
        "raw": {
            "avg_mid1": round(avg_mid1, 1),
            "avg_mid2": round(avg_mid2, 1),
            "raw_missed": raw_missed,
            "active_backlogs": student.active_backlogs or 0,
            "weekly_study_hours": round(student.weekly_study_hours or 0.0, 1),
        },
    }


def _extract_class1_shap(explainer: shap.TreeExplainer, X_scaled: np.ndarray) -> np.ndarray:
    sv = explainer.shap_values(X_scaled)
    if isinstance(sv, list):
        return np.asarray(sv[1][0], dtype=float)
    arr = np.asarray(sv, dtype=float)
    if arr.ndim == 3:
        return arr[0, :, 1]
    return arr[0]


def _format_reason_message(feature: str, raw: dict[str, Any]) -> str:
    if feature == "G1":
        avg1 = raw["avg_mid1"]
        suffix = " (low)" if avg1 < 18.0 else ""
        return f"Mid-1 average is {avg1:.1f}/30{suffix}"
    if feature == "G2":
        avg2 = raw["avg_mid2"]
        suffix = " (low)" if avg2 < 18.0 else ""
        return f"Mid-2 average is {avg2:.1f}/30{suffix}"
    if feature == "absences":
        missed = raw["raw_missed"]
        return f"{missed} class{'es' if missed != 1 else ''} missed this semester"
    if feature == "failures":
        backlogs = raw["active_backlogs"]
        return f"{backlogs} active backlog{'s' if backlogs != 1 else ''}"
    if feature == "studytime":
        hrs = raw["weekly_study_hours"]
        suffix = " (low)" if hrs < 10.0 else ""
        return f"Weekly study time is {hrs:.1f} hrs{suffix}"
    return feature


def serialize_prediction(pred: Prediction) -> dict[str, Any]:
    level_str = (
        pred.risk_level.value
        if isinstance(pred.risk_level, RiskLevel)
        else str(pred.risk_level)
    )
    return {
        "status": "ok",
        "model_version": pred.model_version,
        "predicted_grade_band": pred.predicted_grade_band,
        "risk_level": level_str,
        "risk_probability": round(float(pred.risk_probability), 4),
        "top_reasons": pred.top_reasons or [],
        "created_at": (
            pred.created_at.isoformat()
            if pred.created_at
            else datetime.now(timezone.utc).isoformat()
        ),
    }


def predict(db: Session, student: Student) -> dict[str, Any]:
    """Run risk + band prediction with TreeSHAP explanations and persist to predictions table."""
    features = extract_student_features(db, student)
    if features is None:
        return {"status": "insufficient_data"}

    bundle = load_models()
    has_mid2 = features["has_mid2"]

    if has_mid2:
        feat_names = FULL_FEATURES
        risk_pipe = bundle["risk_full"]
        explainer = bundle["explainer_full"]
    else:
        feat_names = EARLY_FEATURES
        risk_pipe = bundle["risk_early"]
        explainer = bundle["explainer_early"]

    X_risk = pd.DataFrame([{k: features[k] for k in feat_names}], columns=feat_names)
    risk_prob = float(risk_pipe.predict_proba(X_risk)[0][1])

    if risk_prob >= 0.5:
        risk_level = RiskLevel.high
    elif risk_prob >= 0.25:
        risk_level = RiskLevel.medium
    else:
        risk_level = RiskLevel.low

    # TreeSHAP on scaled feature row
    X_scaled = risk_pipe.named_steps["scaler"].transform(X_risk)
    shap_vals = _extract_class1_shap(explainer, X_scaled)

    positive_contribs = [
        {
            "feature": feat_names[i],
            "impact": round(float(shap_vals[i]), 4),
            "message": _format_reason_message(feat_names[i], features["raw"]),
        }
        for i in range(len(feat_names))
        if float(shap_vals[i]) > 0.0
    ]
    positive_contribs.sort(key=lambda item: item["impact"], reverse=True)
    top_reasons = positive_contribs[:3]

    if not top_reasons:
        top_reasons = [
            {
                "feature": "overall",
                "impact": 0.0,
                "message": "No major risk factors",
            }
        ]

    # Grade band prediction
    X_band = pd.DataFrame([{k: features[k] for k in FULL_FEATURES}], columns=FULL_FEATURES)
    predicted_band = str(bundle["band"].predict(X_band)[0])

    row = Prediction(
        student_id=student.id,
        model_version=bundle["model_version"],
        predicted_grade_band=predicted_band,
        risk_level=risk_level,
        risk_probability=round(risk_prob, 4),
        top_reasons=top_reasons,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_prediction(row)


def get_or_compute_latest_risk(db: Session, student: Student | None) -> dict[str, Any]:
    """Return latest prediction (<24h old), or recompute if missing/stale."""
    if student is None:
        return {"status": "insufficient_data"}

    latest = (
        db.query(Prediction)
        .filter(Prediction.student_id == student.id)
        .order_by(Prediction.created_at.desc(), Prediction.id.desc())
        .first()
    )

    if latest is not None and latest.created_at is not None:
        created_naive = (
            latest.created_at.replace(tzinfo=None)
            if latest.created_at.tzinfo is not None
            else latest.created_at
        )
        if datetime.utcnow() - created_naive <= timedelta(hours=24):
            return serialize_prediction(latest)

    return predict(db, student)


def refresh_predictions(db: Session, students: list[Student]) -> bool:
    """Recalculate risk. Records are already saved, so a model error must not fail the request."""
    try:
        for student in students:
            if predict(db, student)["status"] != "ok":
                # No mid marks left, so an older prediction no longer means anything.
                db.query(Prediction).filter(Prediction.student_id == student.id).delete()
                db.commit()
        return True
    except Exception:
        db.rollback()
        logger.exception("Risk recalculation failed after saving records")
        return False
