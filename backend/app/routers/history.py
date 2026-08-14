"""
History router — view, search, filter, delete prediction history.
"""

from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from typing import Optional
import io

from app.database import get_db, PredictionRecord
from app.models.schemas import HistoryRecord, HistoryResponse
from app.services.report_service import generate_csv_report, generate_pdf_report

router = APIRouter(prefix="/history", tags=["History"])


@router.get("", response_model=HistoryResponse)
async def get_history(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    prediction: Optional[str] = Query(None, description="Filter: Fraud or Legitimate"),
    risk_level: Optional[str] = Query(None, description="Filter: Low/Medium/High/Critical"),
    search: Optional[str] = Query(None, description="Search by prediction type or risk"),
    db: AsyncSession = Depends(get_db),
):
    """Get paginated prediction history with optional filters."""
    query = select(PredictionRecord).order_by(PredictionRecord.created_at.desc())

    if prediction:
        query = query.where(PredictionRecord.prediction == prediction)
    if risk_level:
        query = query.where(PredictionRecord.risk_level == risk_level)
    if search:
        query = query.where(
            PredictionRecord.prediction.ilike(f"%{search}%") |
            PredictionRecord.risk_level.ilike(f"%{search}%") |
            PredictionRecord.model_used.ilike(f"%{search}%")
        )

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginate
    offset = (page - 1) * limit
    paginated_query = query.offset(offset).limit(limit)
    result = await db.execute(paginated_query)
    records = result.scalars().all()

    return HistoryResponse(
        total=total,
        records=[HistoryRecord.model_validate(r) for r in records],
    )


@router.get("/{record_id}", response_model=HistoryRecord)
async def get_record(record_id: int, db: AsyncSession = Depends(get_db)):
    """Get a specific prediction record by ID."""
    result = await db.execute(select(PredictionRecord).where(PredictionRecord.id == record_id))
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    return HistoryRecord.model_validate(record)


@router.delete("/{record_id}")
async def delete_record(record_id: int, db: AsyncSession = Depends(get_db)):
    """Delete a specific prediction record."""
    result = await db.execute(select(PredictionRecord).where(PredictionRecord.id == record_id))
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    await db.delete(record)
    await db.commit()
    return {"message": f"Record {record_id} deleted successfully"}


@router.delete("")
async def clear_history(db: AsyncSession = Depends(get_db)):
    """Clear all prediction history."""
    await db.execute(delete(PredictionRecord))
    await db.commit()
    return {"message": "All history cleared"}


@router.get("/export/csv")
async def export_csv(db: AsyncSession = Depends(get_db)):
    """Download all prediction history as CSV."""
    result = await db.execute(
        select(PredictionRecord).order_by(PredictionRecord.created_at.desc())
    )
    records = result.scalars().all()
    records_dict = [
        {
            "id": r.id,
            "created_at": r.created_at,
            "prediction": r.prediction,
            "confidence": r.confidence,
            "fraud_probability": r.fraud_probability,
            "risk_level": r.risk_level,
            "amount": r.amount,
            "transaction_time": r.transaction_time,
            "model_used": r.model_used,
            "is_batch": r.is_batch,
            "batch_id": r.batch_id,
        }
        for r in records
    ]
    csv_bytes = generate_csv_report(records_dict)
    return StreamingResponse(
        io.BytesIO(csv_bytes),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=fraud_history.csv"},
    )


@router.get("/export/pdf")
async def export_pdf(db: AsyncSession = Depends(get_db)):
    """Download prediction history as a PDF report."""
    result = await db.execute(
        select(PredictionRecord).order_by(PredictionRecord.created_at.desc()).limit(50)
    )
    records = result.scalars().all()
    records_dict = [
        {
            "id": r.id,
            "created_at": r.created_at,
            "prediction": r.prediction,
            "confidence": r.confidence,
            "fraud_probability": r.fraud_probability,
            "risk_level": r.risk_level,
            "amount": r.amount,
            "transaction_time": r.transaction_time,
            "model_used": r.model_used,
        }
        for r in records
    ]

    # Get stats
    from sqlalchemy import func
    total = await db.execute(select(func.count(PredictionRecord.id)))
    total_count = total.scalar()
    fraud_count_res = await db.execute(
        select(func.count(PredictionRecord.id)).where(PredictionRecord.prediction == "Fraud")
    )
    fraud_count = fraud_count_res.scalar()
    avg_conf_res = await db.execute(select(func.avg(PredictionRecord.confidence)))
    avg_conf = avg_conf_res.scalar() or 0

    stats = {
        "total_predictions": total_count,
        "total_fraud": fraud_count,
        "total_legitimate": total_count - fraud_count,
        "fraud_percentage": round((fraud_count / total_count * 100) if total_count > 0 else 0, 2),
        "avg_confidence": round(avg_conf, 2),
        "model_name": "Best Model",
    }

    pdf_bytes = generate_pdf_report(records_dict, stats)
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=fraud_report.pdf"},
    )
