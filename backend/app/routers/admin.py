"""
Admin router — protected endpoints for admin dashboard.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta
from typing import List, Dict, Any

from app.database import get_db, PredictionRecord
from app.models.schemas import AdminStats
from app.auth.jwt_handler import get_admin_user

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats", response_model=AdminStats)
async def get_admin_stats(
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(get_admin_user),
):
    """Return aggregate statistics for the admin dashboard."""

    # Total counts
    total_res = await db.execute(select(func.count(PredictionRecord.id)))
    total = total_res.scalar() or 0

    fraud_res = await db.execute(
        select(func.count(PredictionRecord.id)).where(PredictionRecord.prediction == "Fraud")
    )
    total_fraud = fraud_res.scalar() or 0
    total_legit = total - total_fraud

    # Today's predictions
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_res = await db.execute(
        select(func.count(PredictionRecord.id)).where(
            PredictionRecord.created_at >= today_start
        )
    )
    predictions_today = today_res.scalar() or 0

    # Average confidence
    avg_res = await db.execute(select(func.avg(PredictionRecord.confidence)))
    avg_confidence = round(avg_res.scalar() or 0, 2)

    # Monthly trend (last 6 months)
    monthly_trend = await _get_monthly_trend(db)

    from app.services.ml_service import ml_service
    model_name = ml_service.meta.get("best_model", "Not Trained")

    return AdminStats(
        total_predictions=total,
        total_fraud=total_fraud,
        total_legitimate=total_legit,
        fraud_percentage=round((total_fraud / total * 100) if total > 0 else 0, 2),
        predictions_today=predictions_today,
        avg_confidence=avg_confidence,
        model_name=model_name,
        monthly_trend=monthly_trend,
    )


async def _get_monthly_trend(db: AsyncSession) -> List[Dict[str, Any]]:
    """Build monthly fraud/legit counts for the last 6 months."""
    months = []
    for i in range(5, -1, -1):
        now = datetime.utcnow()
        start = (now - timedelta(days=30 * i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        if i > 0:
            end = (now - timedelta(days=30 * (i - 1))).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        else:
            end = now

        fraud_res = await db.execute(
            select(func.count(PredictionRecord.id)).where(
                PredictionRecord.created_at >= start,
                PredictionRecord.created_at < end,
                PredictionRecord.prediction == "Fraud",
            )
        )
        legit_res = await db.execute(
            select(func.count(PredictionRecord.id)).where(
                PredictionRecord.created_at >= start,
                PredictionRecord.created_at < end,
                PredictionRecord.prediction == "Legitimate",
            )
        )
        months.append({
            "month": start.strftime("%b %Y"),
            "fraud": fraud_res.scalar() or 0,
            "legitimate": legit_res.scalar() or 0,
        })
    return months


@router.get("/stats/public")
async def get_public_stats(db: AsyncSession = Depends(get_db)):
    """Public stats endpoint (no auth) for dashboard overview."""
    total_res = await db.execute(select(func.count(PredictionRecord.id)))
    total = total_res.scalar() or 0

    fraud_res = await db.execute(
        select(func.count(PredictionRecord.id)).where(PredictionRecord.prediction == "Fraud")
    )
    total_fraud = fraud_res.scalar() or 0
    total_legit = total - total_fraud

    avg_res = await db.execute(select(func.avg(PredictionRecord.confidence)))
    avg_confidence = round(avg_res.scalar() or 0, 2)

    # Risk level distribution
    risk_levels = ["Low", "Medium", "High", "Critical"]
    risk_dist = {}
    for level in risk_levels:
        res = await db.execute(
            select(func.count(PredictionRecord.id)).where(PredictionRecord.risk_level == level)
        )
        risk_dist[level] = res.scalar() or 0

    # Monthly trend (public)
    monthly_trend = await _get_monthly_trend(db)

    from app.services.ml_service import ml_service
    model_name = ml_service.meta.get("best_model", "Not Trained")

    return {
        "total_predictions": total,
        "total_fraud": total_fraud,
        "total_legitimate": total_legit,
        "fraud_percentage": round((total_fraud / total * 100) if total > 0 else 0, 2),
        "avg_confidence": avg_confidence,
        "model_name": model_name,
        "risk_distribution": risk_dist,
        "monthly_trend": monthly_trend,
    }
