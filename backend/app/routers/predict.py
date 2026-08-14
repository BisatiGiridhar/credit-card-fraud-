"""
Prediction router — /predict (single) and /predict/batch (CSV upload).
"""

import json
import uuid
import io
import csv as csvlib
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.schemas import (
    TransactionInput, PredictionResponse, BatchPredictionResult, ShapFeature
)
from app.database import get_db, PredictionRecord
from app.services.ml_service import ml_service, FEATURE_NAMES

router = APIRouter(tags=["Prediction"])


async def _save_prediction(db: AsyncSession, result: dict, features: dict,
                            is_batch: bool = False, batch_id: str = None) -> int:
    """Persist a prediction result to the database."""
    record = PredictionRecord(
        transaction_time=features.get("Time", 0),
        amount=features.get("Amount", 0),
        prediction=result["prediction"],
        confidence=result["confidence"],
        fraud_probability=result["fraud_probability"],
        risk_level=result["risk_level"],
        model_used=result["model_used"],
        features_json=json.dumps({k: features[k] for k in features if k not in ["Time", "Amount"]}),
        shap_json=json.dumps(result["shap_features"]),
        is_batch=is_batch,
        batch_id=batch_id,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record.id


def _build_response(result: dict, record_id: int) -> PredictionResponse:
    """Build PredictionResponse from raw result dict."""
    return PredictionResponse(
        prediction=result["prediction"],
        confidence=result["confidence"],
        fraud_probability=result["fraud_probability"],
        legitimate_probability=result["legitimate_probability"],
        risk_level=result["risk_level"],
        model_used=result["model_used"],
        shap_features=[ShapFeature(**f) for f in result["shap_features"]],
        recommendations=result["recommendations"],
        prediction_id=record_id,
    )


@router.post("/predict", response_model=PredictionResponse, summary="Single Transaction Prediction")
async def predict(transaction: TransactionInput, db: AsyncSession = Depends(get_db)):
    """
    Predict whether a single credit card transaction is Fraudulent or Legitimate.

    Returns confidence score, risk level, SHAP explanations, and recommendations.
    """
    features = transaction.model_dump()
    result = ml_service.predict(features)
    record_id = await _save_prediction(db, result, features)
    return _build_response(result, record_id)


@router.post("/predict/batch", response_model=BatchPredictionResult, summary="Batch CSV Prediction")
async def predict_batch(file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    """
    Upload a CSV file with multiple transactions for batch fraud detection.
    CSV must have columns: Time, Amount, V1-V28.
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")

    content = await file.read()
    try:
        decoded = content.decode("utf-8")
        reader = csvlib.DictReader(io.StringIO(decoded))
        rows = list(reader)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {e}")

    if not rows:
        raise HTTPException(status_code=400, detail="CSV file is empty.")

    batch_id = str(uuid.uuid4())[:8]
    results = []
    fraud_count = 0

    for row in rows[:500]:  # Cap at 500 rows per batch
        try:
            features = {}
            for col in FEATURE_NAMES:
                features[col] = float(row.get(col, 0))

            result = ml_service.predict(features)
            record_id = await _save_prediction(db, result, features, is_batch=True, batch_id=batch_id)
            response = _build_response(result, record_id)
            results.append(response)
            if result["prediction"] == "Fraud":
                fraud_count += 1
        except Exception:
            continue  # Skip malformed rows

    total = len(results)
    return BatchPredictionResult(
        total=total,
        fraud_count=fraud_count,
        legitimate_count=total - fraud_count,
        fraud_percentage=round((fraud_count / total * 100) if total > 0 else 0, 2),
        batch_id=batch_id,
        results=results,
    )
