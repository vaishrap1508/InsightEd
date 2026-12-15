"""InsightED - Dec 9 ML task: clean, encode and split the student dataset.

Dataset: UCI Student Performance (Cortez & Silva, 2008), Portuguese course file
`student-por.csv` (649 students, 33 columns, ';'-separated).
Download: https://archive.ics.uci.edu/dataset/320/student+performance
Unzip and place student-por.csv in ml/data/raw/.

Targets created
  at_risk     1 if final grade G3 < 10 (fail on the 0-20 scale), else 0
  grade_band  A (16-20), B (14-15), C (12-13), D (10-11), F (0-9)

Two feature sets are saved (useful as two experiments in the paper):
  full  all attributes except G3 and the sensitive ones listed in SENSITIVE
  app   only what InsightED actually stores for a student, so the trained
        model can run on live app data:
          G1, G2      -> mid-1 / mid-2 marks rescaled to 0-20
          absences    -> classes missed (from the attendance table)
          failures    -> active backlogs (capped at 3, as in the dataset)
          studytime   -> weekly study hours bucket (1:<2h, 2:2-5h, 3:5-10h, 4:>10h)

Outputs (ml/data/processed/)
  {full,app}_X_train.csv, _X_test.csv, _y_train.csv, _y_test.csv
  {full,app}_preprocessor.joblib   fitted encoder/scaler, reuse in FastAPI
  data_summary.json                counts and class balance for the report

Usage:  python prepare_data.py [--input data/raw/student-por.csv]
"""
import argparse
import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ROOT = Path(__file__).parent
OUT = ROOT / "data" / "processed"
RANDOM_STATE = 42

# Dropped for fairness/ethics: the model should not judge a student by these.
SENSITIVE = ["sex", "romantic", "Dalc", "Walc", "Pstatus", "guardian"]

APP_FEATURES = ["G1", "G2", "absences", "failures", "studytime"]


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


def load_and_clean(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path, sep=";")
    n_raw = len(df)

    df = df.drop_duplicates()
    df = df.dropna()                                   # the UCI file has none; kept as a guard
    # Students with G3 = 0 but G2 > 0 usually dropped out / skipped the exam.
    # Keep them: they are exactly the at-risk cases InsightED must catch.
    df["absences"] = df["absences"].clip(upper=df["absences"].quantile(0.99))  # tame extreme outliers

    df["at_risk"] = (df["G3"] < 10).astype(int)
    df["grade_band"] = df["G3"].apply(grade_band)
    print(f"Loaded {n_raw} rows -> {len(df)} after cleaning")
    return df


def build_preprocessor(X: pd.DataFrame) -> ColumnTransformer:
    cat_cols = X.select_dtypes(include=["object", "string"]).columns.tolist()
    num_cols = [c for c in X.columns if c not in cat_cols]
    return ColumnTransformer(
        [
            ("num", StandardScaler(), num_cols),
            ("cat", OneHotEncoder(handle_unknown="ignore", drop="if_binary", sparse_output=False), cat_cols),
        ],
        verbose_feature_names_out=False,
    )


def split_and_save(df: pd.DataFrame, features: list[str], name: str) -> dict:
    X = df[features]
    y = df[["at_risk", "grade_band", "G3"]]

    # Stratify on at_risk so both splits keep the same fail ratio.
    X_tr, X_te, y_tr, y_te = train_test_split(
        X, y, test_size=0.2, stratify=y["at_risk"], random_state=RANDOM_STATE
    )

    pre = build_preprocessor(X_tr)
    X_tr_enc = pd.DataFrame(pre.fit_transform(X_tr), columns=pre.get_feature_names_out(), index=X_tr.index)
    X_te_enc = pd.DataFrame(pre.transform(X_te), columns=pre.get_feature_names_out(), index=X_te.index)

    X_tr_enc.to_csv(OUT / f"{name}_X_train.csv", index=False)
    X_te_enc.to_csv(OUT / f"{name}_X_test.csv", index=False)
    y_tr.to_csv(OUT / f"{name}_y_train.csv", index=False)
    y_te.to_csv(OUT / f"{name}_y_test.csv", index=False)
    joblib.dump(pre, OUT / f"{name}_preprocessor.joblib")

    print(f"[{name}] {len(features)} raw features -> {X_tr_enc.shape[1]} encoded | "
          f"train {len(X_tr)}, test {len(X_te)}")
    return {
        "raw_features": features,
        "encoded_features": X_tr_enc.shape[1],
        "train_rows": len(X_tr),
        "test_rows": len(X_te),
        "train_at_risk_pct": round(100 * y_tr["at_risk"].mean(), 1),
        "test_at_risk_pct": round(100 * y_te["at_risk"].mean(), 1),
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default=str(ROOT / "data" / "raw" / "student-por.csv"))
    args = ap.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    df = load_and_clean(Path(args.input))

    full_features = [c for c in df.columns if c not in SENSITIVE + ["G3", "at_risk", "grade_band"]]

    summary = {
        "dataset": "UCI Student Performance (student-por.csv)",
        "rows": len(df),
        "at_risk_pct": round(100 * df["at_risk"].mean(), 1),
        "grade_band_counts": df["grade_band"].value_counts().sort_index().to_dict(),
        "dropped_sensitive": SENSITIVE,
        "full": split_and_save(df, full_features, "full"),
        "app": split_and_save(df, APP_FEATURES, "app"),
    }
    (OUT / "data_summary.json").write_text(json.dumps(summary, indent=2))
    print(json.dumps({k: summary[k] for k in ("rows", "at_risk_pct", "grade_band_counts")}, indent=2))


if __name__ == "__main__":
    main()
