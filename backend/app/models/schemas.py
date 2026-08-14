"""
Pydantic schemas for request/response validation.
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─── Transaction Input ───────────────────────────────────────────────────────

class TransactionInput(BaseModel):
    """Input schema for a single transaction prediction."""
    Time: float = Field(..., description="Seconds elapsed since first transaction")
    Amount: float = Field(..., ge=0, description="Transaction amount in USD")
    V1: float = Field(default=0.0)
    V2: float = Field(default=0.0)
    V3: float = Field(default=0.0)
    V4: float = Field(default=0.0)
    V5: float = Field(default=0.0)
    V6: float = Field(default=0.0)
    V7: float = Field(default=0.0)
    V8: float = Field(default=0.0)
    V9: float = Field(default=0.0)
    V10: float = Field(default=0.0)
    V11: float = Field(default=0.0)
    V12: float = Field(default=0.0)
    V13: float = Field(default=0.0)
    V14: float = Field(default=0.0)
    V15: float = Field(default=0.0)
    V16: float = Field(default=0.0)
    V17: float = Field(default=0.0)
    V18: float = Field(default=0.0)
    V19: float = Field(default=0.0)
    V20: float = Field(default=0.0)
    V21: float = Field(default=0.0)
    V22: float = Field(default=0.0)
    V23: float = Field(default=0.0)
    V24: float = Field(default=0.0)
    V25: float = Field(default=0.0)
    V26: float = Field(default=0.0)
    V27: float = Field(default=0.0)
    V28: float = Field(default=0.0)

    class Config:
        json_schema_extra = {
            "example": {
                "Time": 0,
                "Amount": 149.62,
                "V1": -1.3598071336738,
                "V2": -0.0727811733098497,
                "V3": 2.53634673796914,
                "V4": 1.37815522427443,
                "V5": -0.338320769942518,
                "V6": 0.462387777762292,
                "V7": 0.239598554061257,
                "V8": 0.0986979012610507,
                "V9": 0.363786969611213,
                "V10": 0.0907941719789316,
                "V11": -0.551599533260813,
                "V12": -0.617800855762348,
                "V13": -0.991389847235408,
                "V14": -0.311169353699879,
                "V15": 1.46817697209427,
                "V16": -0.470400525259478,
                "V17": 0.207971241929242,
                "V18": 0.0257905801985591,
                "V19": 0.403992960255733,
                "V20": 0.251412098239705,
                "V21": -0.018306777944153,
                "V22": 0.277837575558899,
                "V23": -0.110473910188767,
                "V24": 0.0669280749146731,
                "V25": 0.128539358273528,
                "V26": -0.189114843888824,
                "V27": 0.133558376740387,
                "V28": -0.0210530534538215,
            }
        }


# ─── Prediction Response ─────────────────────────────────────────────────────

class ShapFeature(BaseModel):
    feature: str
    value: float
    shap_value: float


class PredictionResponse(BaseModel):
    prediction: str          # "Fraud" or "Legitimate"
    confidence: float        # percentage 0-100
    fraud_probability: float # raw probability 0-1
    legitimate_probability: float
    risk_level: str          # Low / Medium / High / Critical
    model_used: str
    shap_features: List[ShapFeature]
    recommendations: List[str]
    prediction_id: int


# ─── Batch Prediction ────────────────────────────────────────────────────────

class BatchPredictionResult(BaseModel):
    total: int
    fraud_count: int
    legitimate_count: int
    fraud_percentage: float
    batch_id: str
    results: List[PredictionResponse]


# ─── History ─────────────────────────────────────────────────────────────────

class HistoryRecord(BaseModel):
    id: int
    transaction_time: float
    amount: float
    prediction: str
    confidence: float
    fraud_probability: float
    risk_level: str
    model_used: str
    created_at: datetime
    is_batch: bool
    batch_id: Optional[str]

    class Config:
        from_attributes = True


class HistoryResponse(BaseModel):
    total: int
    records: List[HistoryRecord]


# ─── Model Info ──────────────────────────────────────────────────────────────

class ModelMetrics(BaseModel):
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float


class ModelInfo(BaseModel):
    model_name: str
    model_type: str
    trained_at: Optional[str]
    training_samples: int
    test_samples: int
    metrics: ModelMetrics
    all_models_comparison: Dict[str, ModelMetrics]
    features: List[str]


# ─── Auth ────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str
    is_admin: bool


# ─── Admin Stats ─────────────────────────────────────────────────────────────

class AdminStats(BaseModel):
    total_predictions: int
    total_fraud: int
    total_legitimate: int
    fraud_percentage: float
    predictions_today: int
    avg_confidence: float
    model_name: str
    monthly_trend: List[Dict[str, Any]]


# ─── Train ───────────────────────────────────────────────────────────────────

class TrainResponse(BaseModel):
    message: str
    best_model: str
    metrics: ModelMetrics
    training_time_seconds: float
    all_models: Dict[str, ModelMetrics]
