"""
Database configuration and models using SQLAlchemy async ORM with SQLite.
"""

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import String, Float, Integer, DateTime, Boolean, Text
from datetime import datetime
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./fraud_detection.db")

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class PredictionRecord(Base):
    """Stores every fraud prediction made via the API."""
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    transaction_time: Mapped[float] = mapped_column(Float, nullable=False)
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    prediction: Mapped[str] = mapped_column(String(20), nullable=False)  # "Fraud" or "Legitimate"
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    fraud_probability: Mapped[float] = mapped_column(Float, nullable=False)
    risk_level: Mapped[str] = mapped_column(String(20), nullable=False)  # Low / Medium / High / Critical
    model_used: Mapped[str] = mapped_column(String(50), nullable=False)
    features_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON of V1-V28
    shap_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)    # JSON of SHAP values
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    is_batch: Mapped[bool] = mapped_column(Boolean, default=False)
    batch_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)


class UserRecord(Base):
    """Admin user accounts."""
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(200), nullable=False)
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    last_login: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)


async def init_db():
    """Create all database tables."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db() -> AsyncSession:
    """Dependency for FastAPI route injection."""
    async with AsyncSessionLocal() as session:
        yield session
