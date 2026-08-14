"""
Training router — triggers model retraining (admin-protected).
"""

import asyncio
import time
import subprocess
import sys
import os
from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException
from app.models.schemas import TrainResponse, ModelMetrics
from app.auth.jwt_handler import get_admin_user
from app.services.ml_service import ml_service

router = APIRouter(tags=["Training"])

_training_status = {"is_training": False, "last_result": None, "error": None}


@router.post("/train", response_model=TrainResponse)
async def retrain_model(
    background_tasks: BackgroundTasks,
    _: dict = Depends(get_admin_user),
):
    """Trigger model retraining (Admin only). Runs in background."""
    if _training_status["is_training"]:
        raise HTTPException(status_code=409, detail="Training already in progress.")

    _training_status["is_training"] = True
    _training_status["error"] = None
    background_tasks.add_task(_run_training)

    return TrainResponse(
        message="Training started in background. Check /train/status for progress.",
        best_model="Pending",
        metrics=ModelMetrics(accuracy=0, precision=0, recall=0, f1_score=0, roc_auc=0),
        training_time_seconds=0,
        all_models={},
    )


@router.get("/train/status")
async def training_status():
    """Check current training status."""
    return {
        "is_training": _training_status["is_training"],
        "last_result": _training_status["last_result"],
        "error": _training_status["error"],
    }


async def _run_training():
    """Run the ML training script as subprocess."""
    try:
        train_script = os.path.join(os.path.dirname(__file__), "..", "..", "..", "ml", "train.py")
        train_script = os.path.abspath(train_script)

        if not os.path.exists(train_script):
            _training_status["error"] = "Training script not found at " + train_script
            _training_status["is_training"] = False
            return

        start = time.time()
        result = await asyncio.create_subprocess_exec(
            sys.executable, train_script,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await result.communicate()
        elapsed = time.time() - start

        if result.returncode == 0:
            # Reload the model
            ml_service.load()
            _training_status["last_result"] = {
                "success": True,
                "training_time_seconds": round(elapsed, 2),
                "output": stdout.decode()[-500:],  # Last 500 chars
            }
        else:
            _training_status["error"] = stderr.decode()[-500:]
    except Exception as e:
        _training_status["error"] = str(e)
    finally:
        _training_status["is_training"] = False
