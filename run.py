"""
FraudGuard AI — Universal Executable Launcher
=============================================
Launches both Backend (FastAPI) and Frontend (Vite React), checks health,
and opens the web dashboard in your browser automatically.

Usage:
    python run.py
"""

import os
import sys
import time
import subprocess
import webbrowser
import urllib.request
import json

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")
MODELS_DIR = os.path.join(BASE_DIR, "models")


def log(msg, symbol="🚀"):
    print(f"[{symbol}] {msg}")


def check_and_train_model():
    model_file = os.path.join(MODELS_DIR, "best_model.pkl")
    if not os.path.exists(model_file):
        log("No trained model found. Generating dataset and training model...", "🤖")
        try:
            subprocess.run([sys.executable, os.path.join(BASE_DIR, "ml", "generate_sample_data.py")], check=True)
            subprocess.run([sys.executable, os.path.join(BASE_DIR, "ml", "train.py")], check=True)
            log("ML model trained successfully!", "✅")
        except Exception as e:
            log(f"Warning: Model auto-training encountered issue: {e}", "⚠️")


def check_frontend_node_modules():
    node_modules = os.path.join(FRONTEND_DIR, "node_modules")
    if not os.path.exists(node_modules):
        log("Installing frontend dependencies (npm install)...", "📦")
        try:
            subprocess.run(["npm", "install"], cwd=FRONTEND_DIR, shell=True, check=True)
            log("Frontend dependencies installed!", "✅")
        except Exception as e:
            log(f"Error installing frontend dependencies: {e}", "❌")


def wait_for_backend(url="http://localhost:8000/health", timeout=20):
    start = time.time()
    while time.time() - start < timeout:
        try:
            req = urllib.request.urlopen(url, timeout=2)
            if req.getcode() == 200:
                return True
        except Exception:
            time.sleep(1)
    return False


def wait_for_frontend(url="http://localhost:5173", timeout=20):
    start = time.time()
    while time.time() - start < timeout:
        try:
            req = urllib.request.urlopen(url, timeout=2)
            if req.getcode() == 200:
                return True
        except Exception:
            time.sleep(1)
    return False


def main():
    print("=" * 65)
    print(" 🛡️  FraudGuard AI — Credit Card Fraud Detection System Launcher")
    print("=" * 65)

    check_and_train_model()
    check_frontend_node_modules()

    log("Starting FastAPI Backend on http://localhost:8000 ...", "⚡")
    backend_proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"],
        cwd=BACKEND_DIR
    )

    log("Starting React Frontend on http://localhost:5173 ...", "💻")
    frontend_proc = subprocess.Popen(
        "npm run dev",
        cwd=FRONTEND_DIR,
        shell=True
    )

    log("Waiting for services to initialize...", "⏳")
    backend_ready = wait_for_backend()
    if backend_ready:
        log("Backend is ONLINE at http://localhost:8000 (Swagger docs: /docs)", "✅")
    else:
        log("Backend taking longer than expected to report healthy.", "⚠️")

    log("Opening FraudGuard AI Web Application in your browser...", "🌐")
    time.sleep(2)
    webbrowser.open("http://localhost:5173")

    print("\n" + "=" * 65)
    print(" 🎉 FraudGuard AI is running!")
    print(" 🔗 Frontend: http://localhost:5173")
    print(" 🔗 Backend API: http://localhost:8000")
    print(" 🔗 API Docs: http://localhost:8000/docs")
    print(" 🔑 Admin Login: admin / admin123")
    print(" Press Ctrl+C to shut down all servers.")
    print("=" * 65 + "\n")

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nShutting down servers...")
        backend_proc.terminate()
        frontend_proc.terminate()
        print("Done. Goodbye!")


if __name__ == "__main__":
    main()
