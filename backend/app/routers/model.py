"""
Model info router — returns current model metadata and all models comparison.
"""

from fastapi import APIRouter
from app.models.schemas import ModelInfo, ModelMetrics
from app.services.ml_service import ml_service

router = APIRouter(tags=["Model"])


@router.get("/model-info", response_model=ModelInfo)
async def get_model_info():
    """Return current best model metadata and metrics for all trained models."""
    info = ml_service.get_model_info()

    # Normalize metrics dicts into ModelMetrics objects
    def parse_metrics(m: dict) -> ModelMetrics:
        return ModelMetrics(
            accuracy=m.get("accuracy", 0),
            precision=m.get("precision", 0),
            recall=m.get("recall", 0),
            f1_score=m.get("f1_score", 0),
            roc_auc=m.get("roc_auc", 0),
        )

    best_metrics = parse_metrics(info.get("metrics", {}))
    all_models = {
        name: parse_metrics(metrics)
        for name, metrics in info.get("all_models_comparison", {}).items()
    }

    return ModelInfo(
        model_name=info.get("model_name", "Not Trained"),
        model_type=info.get("model_type", "None"),
        trained_at=info.get("trained_at"),
        training_samples=info.get("training_samples", 0),
        test_samples=info.get("test_samples", 0),
        metrics=best_metrics,
        all_models_comparison=all_models,
        features=info.get("features", []),
    )
