"""
Comprehensive unit and integration tests for FraudGuard AI FastAPI backend.
"""

import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database import init_db


@pytest_asyncio.fixture(autouse=True)
async def setup_database():
    """Ensure database tables exist before tests."""
    await init_db()


@pytest.mark.asyncio
async def test_root_endpoint():
    """Test health check root endpoint."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "online"
        assert "service" in data


@pytest.mark.asyncio
async def test_health_endpoint():
    """Test detailed health check endpoint."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"


@pytest.mark.asyncio
async def test_predict_single():
    """Test single transaction prediction."""
    payload = {
        "Time": 100,
        "Amount": 250.0,
        **{f"V{i}": 0.5 for i in range(1, 29)}
    }
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/predict", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["prediction"] in ["Fraud", "Legitimate"]
        assert 0 <= data["confidence"] <= 100
        assert "prediction_id" in data
        assert len(data["shap_features"]) > 0


@pytest.mark.asyncio
async def test_auth_login():
    """Test login with admin credentials."""
    payload = {"username": "admin", "password": "admin123"}
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/auth/login", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["is_admin"] is True


@pytest.mark.asyncio
async def test_history_and_export():
    """Test history list and export endpoints."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Get history
        res_hist = await ac.get("/history")
        assert res_hist.status_code == 200
        assert "records" in res_hist.json()

        # CSV Export
        res_csv = await ac.get("/history/export/csv")
        assert res_csv.status_code == 200
        assert res_csv.headers["content-type"].startswith("text/csv")

        # PDF Export
        res_pdf = await ac.get("/history/export/pdf")
        assert res_pdf.status_code == 200
        assert res_pdf.headers["content-type"].startswith("application/pdf")


@pytest.mark.asyncio
async def test_model_info():
    """Test /model-info endpoint."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/model-info")
        assert response.status_code == 200
        data = response.json()
        assert "model_name" in data
        assert "metrics" in data


@pytest.mark.asyncio
async def test_public_admin_stats():
    """Test /admin/stats/public endpoint."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/admin/stats/public")
        assert response.status_code == 200
        data = response.json()
        assert "total_predictions" in data
        assert "risk_distribution" in data
