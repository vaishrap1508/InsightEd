"""InsightED - Dec 12-13 ML task: train RandomForest risk & grade-band models.

Trains three scikit-learn Pipelines (StandardScaler + RandomForestClassifier):
  1. risk_full  (5 features: G1, G2, absences, failures, studytime) -> at_risk
  2. risk_early (4 features: G1, absences, failures, studytime)     -> at_risk
  3. band       (5 features: G1, G2, absences, failures, studytime) -> grade_band

Saves artifacts and metadata into ../backend/models/.
"""
import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).parent
RAW_CSV = ROOT / "data" / "raw" / "student-por.csv"
MODELS_DIR = ROOT.parent / "backend" / "models"
RANDOM_STATE = 42
MODEL_VERSION = "rf-v1"

FULL_FEATURES = ["G1", "G2", "absences", "failures", "studytime"]
EARLY_FEATURES = ["G1", "absences", "failures", "studytime"]


def grade_band(g3: int) -> str:
    if g3 >= 16:
        return "A"
    if g3 >= 14:
        return "B"
    if g3 >= 12:
        return "C"
    if g3 >= 10:
        return "D"
    return "F"


def load_dataset(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path, sep=";").drop_duplicates().dropna()
    df["absences"] = df["absences"].clip(upper=df["absences"].quantile(0.99))
    df["at_risk"] = (df["G3"] < 10).astype(int)
    df["grade_band"] = df["G3"].apply(grade_band)
    return df


def make_pipeline() -> Pipeline:
    return Pipeline(
        [
            ("scaler", StandardScaler()),
            (
                "clf",
                RandomForestClassifier(
                    n_estimators=300,
                    min_samples_leaf=2,
                    class_weight="balanced",
                    random_state=RANDOM_STATE,
                ),
            ),
        ]
    )


def evaluate_binary_risk(
    name: str,
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_test: pd.DataFrame,
    y_test: pd.Series,
) -> tuple[Pipeline, dict]:
    pipe = make_pipeline()
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    cv_f1_scores = cross_val_score(pipe, X_train, y_train, cv=cv, scoring="f1")

    pipe.fit(X_train, y_train)
    y_pred = pipe.predict(X_test)
    y_prob = pipe.predict_proba(X_test)[:, 1]
    tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()

    metrics = {
        "cv_f1_mean": round(float(np.mean(cv_f1_scores)), 4),
        "cv_f1_std": round(float(np.std(cv_f1_scores)), 4),
        "test_accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
        "test_precision": round(float(precision_score(y_test, y_pred, zero_division=0)), 4),
        "test_recall": round(float(recall_score(y_test, y_pred, zero_division=0)), 4),
        "test_f1": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
        "test_roc_auc": round(float(roc_auc_score(y_test, y_prob)), 4),
        "test_true_positives": int(tp),
        "test_actual_positives": int(tp + fn),
        "confusion_matrix": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
    }
    print(f"\n[{name}]")
    print(f"  5-fold CV F1 : {metrics['cv_f1_mean']:.4f} (+/- {metrics['cv_f1_std']:.4f})")
    print(f"  Test Accuracy: {metrics['test_accuracy']:.4f}")
    print(f"  Test Prec.   : {metrics['test_precision']:.4f}")
    print(
        f"  Test Recall  : {metrics['test_recall']:.4f} "
        f"({metrics['test_true_positives']} of {metrics['test_actual_positives']})"
    )
    print(f"  Test F1      : {metrics['test_f1']:.4f}")
    print(f"  Test ROC-AUC : {metrics['test_roc_auc']:.4f}")
    return pipe, metrics


def main() -> None:
    df = load_dataset(RAW_CSV)
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    train_idx, test_idx = train_test_split(
        df.index,
        test_size=0.2,
        stratify=df["at_risk"],
        random_state=RANDOM_STATE,
    )
    df_train = df.loc[train_idx]
    df_test = df.loc[test_idx]

    # 1. risk_full
    risk_full_pipe, risk_full_metrics = evaluate_binary_risk(
        "risk_full",
        df_train[FULL_FEATURES],
        df_train["at_risk"],
        df_test[FULL_FEATURES],
        df_test["at_risk"],
    )

    # 2. risk_early
    risk_early_pipe, risk_early_metrics = evaluate_binary_risk(
        "risk_early",
        df_train[EARLY_FEATURES],
        df_train["at_risk"],
        df_test[EARLY_FEATURES],
        df_test["at_risk"],
    )

    # 3. grade band classifier
    band_pipe = make_pipeline()
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    band_cv_acc = cross_val_score(
        band_pipe, df_train[FULL_FEATURES], df_train["grade_band"], cv=cv, scoring="accuracy"
    )
    band_pipe.fit(df_train[FULL_FEATURES], df_train["grade_band"])
    band_pred = band_pipe.predict(df_test[FULL_FEATURES])
    band_metrics = {
        "cv_accuracy_mean": round(float(np.mean(band_cv_acc)), 4),
        "test_accuracy": round(float(accuracy_score(df_test["grade_band"], band_pred)), 4),
        "test_macro_f1": round(
            float(f1_score(df_test["grade_band"], band_pred, average="macro", zero_division=0)), 4
        ),
    }
    print("\n[band]")
    print(f"  5-fold CV Acc: {band_metrics['cv_accuracy_mean']:.4f}")
    print(f"  Test Accuracy: {band_metrics['test_accuracy']:.4f}")
    print(f"  Test Macro F1: {band_metrics['test_macro_f1']:.4f}")

    # Save models and metadata
    joblib.dump(risk_full_pipe, MODELS_DIR / "risk_full.joblib")
    joblib.dump(risk_early_pipe, MODELS_DIR / "risk_early.joblib")
    joblib.dump(band_pipe, MODELS_DIR / "band.joblib")

    meta = {
        "model_version": MODEL_VERSION,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "dataset": "student-por.csv",
        "rows_total": int(len(df)),
        "train_rows": int(len(df_train)),
        "test_rows": int(len(df_test)),
        "absences_clip_99th": float(df["absences"].max()),
        "features": {
            "risk_full": FULL_FEATURES,
            "risk_early": EARLY_FEATURES,
            "band": FULL_FEATURES,
        },
        "metrics": {
            "risk_full": risk_full_metrics,
            "risk_early": risk_early_metrics,
            "band": band_metrics,
        },
    }
    (MODELS_DIR / "model_meta.json").write_text(json.dumps(meta, indent=2))
    print(f"\nSaved models and model_meta.json to {MODELS_DIR}")


if __name__ == "__main__":
    main()
