@echo off
echo === Starting Phase 3: EduTorch MLflow (PyTorch + Optuna + MLflow + React) ===

cd /d "%~dp0"

if not exist "backend\artifacts\student_mlp.pt" (
    echo Training PyTorch StudentMLP + Optuna + MLflow...
    pushd backend
    python train.py
    popd
)

start "FastAPI PyTorch Backend" cmd /k "cd /d %~dp0backend && uvicorn app:app --host 127.0.0.1 --port 8000 --reload"
start "MLflow Tracking UI" cmd /k "cd /d %~dp0backend && mlflow ui --backend-store-uri sqlite:///mlflow.db --host 127.0.0.1 --port 5000"
start "React Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Services launched:
echo   - React App  : http://localhost:5173
echo   - FastAPI    : http://127.0.0.1:8000/docs
echo   - MLflow UI  : http://127.0.0.1:5000
echo.
pause
