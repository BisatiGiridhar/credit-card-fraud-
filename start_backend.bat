@echo off
title FraudGuard AI - Backend API
echo Starting FastAPI Backend on http://localhost:8000 ...
cd backend
python -m uvicorn app.main:app --reload --port 8000
pause
