"""
FastAPI main application entry point.
AI-Powered Credit Card Fraud Detection System.
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv

from app.database import init_db
from app.services.ml_service import ml_service
from app.routers import auth, predict, history, admin, model, train

load_dotenv()

# Rate limiter
limiter = Limiter(key_func=get_remote_address)

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan — runs on startup and shutdown."""
    # Startup
    print("[START] Starting AI Fraud Detection API...")
    await init_db()
    print("[OK] Database initialized")
    ml_service.load()
    yield
    # Shutdown
    print("[STOP] Shutting down...")


app = FastAPI(
    title="AI-Powered Credit Card Fraud Detection API",
    description="""
    ## 🛡️ Credit Card Fraud Detection System

    Advanced ML-powered API for real-time fraud detection with:
    - **Multiple ML Models**: LR, RF, XGBoost, LightGBM, CatBoost
    - **SHAP Explanations**: Understand why a transaction is flagged
    - **Batch Predictions**: Upload CSV for bulk analysis
    - **JWT Authentication**: Secure admin endpoints
    - **Full History**: Searchable prediction logs with export

    ### Quick Start
    1. POST `/predict` with transaction data
    2. GET `/history` to view all predictions
    3. POST `/auth/login` with `admin` / `admin123` for admin features
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Rate limiting
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS + ["*"],  # Allow all in dev; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(history.router)
app.include_router(model.router)
app.include_router(admin.router)
app.include_router(train.router)


@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint."""
    return {
        "status": "online",
        "service": "AI Credit Card Fraud Detection API",
        "version": "1.0.0",
        "model_loaded": ml_service.is_loaded(),
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    """Detailed health check."""
    return {
        "status": "healthy",
        "model_loaded": ml_service.is_loaded(),
        "model_name": ml_service.meta.get("best_model", "Not Trained"),
    }


@app.exception_handler(404)
async def not_found(request: Request, exc):
    return JSONResponse(status_code=404, content={"detail": "Endpoint not found"})


@app.exception_handler(500)
async def server_error(request: Request, exc):
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})
