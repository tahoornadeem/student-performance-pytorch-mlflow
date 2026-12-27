#!/usr/bin/env bash
set -e

echo "=== Starting Phase 3: EduTorch MLflow (PyTorch + Optuna + MLflow + React) ==="

cd "$(dirname "$0")"

if [ ! -f "backend/artifacts/student_mlp.pt" ]; then
  echo "Training PyTorch StudentMLP + Optuna + MLflow..."
  (cd backend && python3 train.py)
fi

echo "Starting FastAPI backend on http://127.0.0.1:8000 ..."
(cd backend && uvicorn app:app --host 127.0.0.1 --port 8000 --reload) &
BACKEND_PID=$!

echo "Starting MLflow UI on http://127.0.0.1:5000 ..."
(cd backend && mlflow ui --backend-store-uri sqlite:///mlflow.db --host 127.0.0.1 --port 5000) &
MLFLOW_PID=$!

echo "Starting React frontend on http://localhost:5173 ..."
(cd frontend && npm install && npm run dev) &
FRONTEND_PID=$!

trap "kill $BACKEND_PID $MLFLOW_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
