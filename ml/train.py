"""
train.py
--------
Complete ML training pipeline for Credit Card Fraud Detection.

Steps:
1. Load dataset (real Kaggle CSV or synthetic fallback)
2. Data cleaning & EDA
3. Feature scaling (StandardScaler on Time + Amount)
4. Train/Test split (80/20 stratified)
5. SMOTE oversampling on training set
6. Train 5 models: LR, RF, XGBoost, LightGBM, CatBoost
7. Evaluate all models
8. Select best model by ROC-AUC
9. Save best model + scaler + metadata

Usage:
    python ml/train.py
"""

import os
import sys
import json
import time
import warnings
import numpy as np
import pandas as pd
import joblib
from datetime import datetime

warnings.filterwarnings("ignore")

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.path.join(BASE_DIR, "dataset", "creditcard.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

# ─── Imports ─────────────────────────────────────────────────────────────────
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, roc_auc_score, classification_report, confusion_matrix
)
from imblearn.over_sampling import SMOTE

try:
    from xgboost import XGBClassifier
    HAS_XGB = True
except ImportError:
    HAS_XGB = False
    print("⚠️  XGBoost not installed, skipping.")

try:
    from lightgbm import LGBMClassifier
    HAS_LGB = True
except ImportError:
    HAS_LGB = False
    print("⚠️  LightGBM not installed, skipping.")

try:
    from catboost import CatBoostClassifier
    HAS_CAT = True
except ImportError:
    HAS_CAT = False
    print("⚠️  CatBoost not installed, skipping.")


# ─── 1. Load Data ─────────────────────────────────────────────────────────────
def load_data():
    if not os.path.exists(DATASET_PATH):
        print(f"📂 Dataset not found at {DATASET_PATH}")
        print("   Generating synthetic dataset...")
        sys.path.insert(0, os.path.dirname(__file__))
        from generate_sample_data import generate_dataset
        df = generate_dataset()
    else:
        print(f"📂 Loading dataset from {DATASET_PATH}")
        df = pd.read_csv(DATASET_PATH)

    print(f"\n{'='*60}")
    print(f"Dataset Shape: {df.shape}")
    print(f"Columns: {list(df.columns)}")
    print(f"\nClass Distribution:")
    class_counts = df["Class"].value_counts()
    for cls, count in class_counts.items():
        label = "Fraud" if cls == 1 else "Legitimate"
        pct = count / len(df) * 100
        print(f"  {label} ({cls}): {count:,} ({pct:.3f}%)")
    return df


# ─── 2. Preprocess ────────────────────────────────────────────────────────────
def preprocess(df: pd.DataFrame):
    print(f"\n{'='*60}")
    print("🔧 Preprocessing...")

    # Drop duplicates
    before = len(df)
    df = df.drop_duplicates()
    print(f"  Removed {before - len(df)} duplicate rows")

    # Handle missing values
    missing = df.isnull().sum().sum()
    if missing > 0:
        print(f"  Filling {missing} missing values with column median")
        df = df.fillna(df.median(numeric_only=True))
    else:
        print("  No missing values found ✅")

    # Feature & target split
    feature_cols = ["Time", "Amount"] + [f"V{i}" for i in range(1, 29)]
    X = df[feature_cols].copy()
    y = df["Class"].astype(int)

    # Scale Time and Amount (V1-V28 are already PCA-transformed)
    scaler = StandardScaler()
    X[["Time", "Amount"]] = scaler.fit_transform(X[["Time", "Amount"]])

    print(f"  Features: {list(X.columns)}")
    print(f"  Scaler fitted on Time + Amount")

    return X, y, scaler, feature_cols


# ─── 3. Train/Test Split + SMOTE ──────────────────────────────────────────────
def split_and_oversample(X, y):
    print(f"\n{'='*60}")
    print("✂️  Train/Test Split...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"  Train: {len(X_train):,} samples")
    print(f"  Test:  {len(X_test):,} samples")

    print("\n⚖️  Applying SMOTE to handle class imbalance...")
    print(f"  Before SMOTE — Fraud: {y_train.sum():,}, Legitimate: {(y_train==0).sum():,}")
    smote = SMOTE(random_state=42, k_neighbors=5)
    X_train_res, y_train_res = smote.fit_resample(X_train, y_train)
    print(f"  After SMOTE  — Fraud: {y_train_res.sum():,}, Legitimate: {(y_train_res==0).sum():,}")
    print(f"  Resampled Training Set: {len(X_train_res):,} samples")

    return X_train_res, X_test, y_train_res, y_test


# ─── 4. Train Models ─────────────────────────────────────────────────────────
def get_models():
    models = {
        "Logistic Regression": LogisticRegression(
            max_iter=1000, random_state=42, class_weight="balanced"
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=100, random_state=42, class_weight="balanced", n_jobs=1
        ),
    }
    if HAS_XGB:
        models["XGBoost"] = XGBClassifier(
            n_estimators=100, random_state=42, eval_metric="logloss",
            verbosity=0, n_jobs=1
        )
    if HAS_LGB:
        models["LightGBM"] = LGBMClassifier(
            n_estimators=100, random_state=42, verbose=-1, n_jobs=1
        )
    if HAS_CAT:
        models["CatBoost"] = CatBoostClassifier(
            iterations=100, random_seed=42, verbose=0, thread_count=1
        )
    return models


def evaluate_model(model, X_test, y_test, name: str) -> dict:
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]
    metrics = {
        "accuracy": round(accuracy_score(y_test, y_pred), 4),
        "precision": round(precision_score(y_test, y_pred, zero_division=0), 4),
        "recall": round(recall_score(y_test, y_pred, zero_division=0), 4),
        "f1_score": round(f1_score(y_test, y_pred, zero_division=0), 4),
        "roc_auc": round(roc_auc_score(y_test, y_proba), 4),
    }
    return metrics


def train_all_models(X_train, X_test, y_train, y_test):
    print(f"\n{'='*60}")
    print("🤖 Training Models...")
    models = get_models()
    results = {}
    trained_models = {}

    for name, model in models.items():
        print(f"\n  Training {name}...")
        start = time.time()
        model.fit(X_train, y_train)
        elapsed = time.time() - start

        metrics = evaluate_model(model, X_test, y_test, name)
        results[name] = metrics
        trained_models[name] = model

        print(f"  ✅ {name} trained in {elapsed:.1f}s")
        print(f"     Accuracy:  {metrics['accuracy']:.4f}")
        print(f"     Precision: {metrics['precision']:.4f}")
        print(f"     Recall:    {metrics['recall']:.4f}")
        print(f"     F1-Score:  {metrics['f1_score']:.4f}")
        print(f"     ROC-AUC:   {metrics['roc_auc']:.4f}")

    return results, trained_models


# ─── 5. Select Best Model ─────────────────────────────────────────────────────
def select_best_model(results: dict, trained_models: dict):
    print(f"\n{'='*60}")
    print("🏆 Model Comparison (sorted by ROC-AUC):")
    sorted_models = sorted(results.items(), key=lambda x: x[1]["roc_auc"], reverse=True)
    for i, (name, metrics) in enumerate(sorted_models):
        rank = "🥇" if i == 0 else "🥈" if i == 1 else "🥉" if i == 2 else "  "
        print(f"  {rank} {name}: AUC={metrics['roc_auc']:.4f} | F1={metrics['f1_score']:.4f}")

    best_name, best_metrics = sorted_models[0]
    best_model = trained_models[best_name]
    print(f"\n✅ Best Model: {best_name}")
    return best_name, best_model, best_metrics


# ─── 6. Save Artifacts ────────────────────────────────────────────────────────
def save_artifacts(best_name, best_model, scaler, best_metrics, all_results,
                   training_samples, test_samples, feature_cols):
    model_path = os.path.join(MODELS_DIR, "best_model.pkl")
    scaler_path = os.path.join(MODELS_DIR, "scaler.pkl")
    meta_path = os.path.join(MODELS_DIR, "best_model_meta.json")

    joblib.dump(best_model, model_path)
    joblib.dump(scaler, scaler_path)

    meta = {
        "best_model": best_name,
        "trained_at": datetime.utcnow().isoformat(),
        "training_samples": training_samples,
        "test_samples": test_samples,
        "best_metrics": best_metrics,
        "all_models": all_results,
        "features": feature_cols,
    }
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=2)

    print(f"\n{'='*60}")
    print("💾 Artifacts Saved:")
    print(f"   Model:  {model_path}")
    print(f"   Scaler: {scaler_path}")
    print(f"   Meta:   {meta_path}")


# ─── Main ─────────────────────────────────────────────────────────────────────
def main():
    print("🛡️  Credit Card Fraud Detection — ML Training Pipeline")
    print(f"{'='*60}")

    total_start = time.time()

    df = load_data()
    X, y, scaler, feature_cols = preprocess(df)
    X_train, X_test, y_train, y_test = split_and_oversample(X, y)
    results, trained_models = train_all_models(X_train, X_test, y_train, y_test)
    best_name, best_model, best_metrics = select_best_model(results, trained_models)
    save_artifacts(
        best_name, best_model, scaler, best_metrics, results,
        len(X_train), len(X_test), feature_cols
    )

    elapsed = time.time() - total_start
    print(f"\n🎉 Training Complete in {elapsed:.1f}s")
    print(f"   Best Model: {best_name}")
    print(f"   ROC-AUC: {best_metrics['roc_auc']:.4f}")
    print(f"   F1-Score: {best_metrics['f1_score']:.4f}")


if __name__ == "__main__":
    main()
