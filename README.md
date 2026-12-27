# EduTorch MLflow — Student Management & Performance Prediction System (Phase 3)

**Group:** Wings of Freedom  
**Project:** Phase 3 — Project 3: PyTorch + MLflow  
**Stack:** PyTorch (`nn.Module`, `nn.Sequential`, `DataLoader`, `Adam`, `MSELoss`), Optuna (`TPESampler`), MLflow (`mlflow.pytorch.log_model`, `mlflow ui`), FastAPI, SQLite, React + Vite + Tailwind CSS + Recharts

---

## Project 3 Checklist Coverage (5 / 5)

| # | Requirement | Implemented In |
|---|---|---|
| 1 | Runs on the student's own laptop | Cross-platform Windows (`start.bat`) & macOS/Linux (`start.sh`) + unpinned `backend/requirements.txt` for Python 3.10–3.14 wheels |
| 2 | Student's own commits on GitHub | Clean repo layout with `.gitignore` ready for your GitHub repository |
| 3 | PyTorch model trains | `backend/model.py` (`StudentMLP`) + `backend/train.py` (5-step PyTorch training loop + 12-trial Optuna tuning) |
| 4 | Runs visible in the MLflow UI | `backend/mlflow.db` + `backend/mlruns/` with 14 logged runs (1 parent + 12 nested Optuna trials + 1 final model run) |
| 5 | Final model logged in MLflow | `mlflow.pytorch.log_model(final_model, name="pytorch_student_mlp", input_example=...)` + verified `torch.load(state_dict)` |

---

## Verified Model Performance (`StudentPerformanceFactors.csv`, n = 6,607)

- **Best Optuna Trial (#5 of 12, `TPESampler(seed=42)`):** `hidden_size=48`, `num_layers=1`, `lr=0.00122`, `batch_size=64` (`Val MAE = 0.4813`)
- **Final Retrained `StudentMLP` (1,345 trainable parameters, 60 epochs):**
  - **Held-Out Test MAE:** `0.4377` exam points
  - **Held-Out Test RMSE:** `1.8080`
  - **Held-Out Test R²:** `0.7687` (`76.87%` variance explained on 1,322 unseen test students)
- **Reload Check:** `torch.load("artifacts/student_mlp.pt")` verified against live predictions (`PASSED`)

---

## Quick Start on Windows (Command Prompt)

### 1. Backend Setup (PyTorch + Optuna + MLflow + FastAPI)
```bat
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

*(Pre-trained weights and `mlflow.db` are already included so you can launch immediately, or re-run training anytime:)*
```bat
python train.py
python verify_model.py
```

Start the FastAPI server:
```bat
uvicorn app:app --reload --port 8000
```

### 2. Launch MLflow UI (In a second terminal inside `backend/`)
```bat
cd backend
.venv\Scripts\activate
mlflow ui --backend-store-uri sqlite:///mlflow.db --port 5000
```
Open **http://127.0.0.1:5000** to inspect all 14 MLflow runs, compare Optuna trial parameters/metrics, and view the logged `pytorch_student_mlp` model artifact.

### 3. Frontend Setup (React + Vite)
```bat
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Deploying the React Web App to Vercel

1. Push this repository to your GitHub account.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Set **Root Directory** to `frontend` (Framework Preset: **Vite**).
4. Click **Deploy**.
   - Even without a hosted backend, the React app automatically loads the exact exported PyTorch `StudentMLP` layer weights (`frontend/src/data/fallbackWeights.json`) and runs the real `Linear -> ReLU -> Linear` forward pass directly in the browser!

---

## Ready-to-Paste Project Description (For Portal Submission)

> We built **EduTorch MLflow**, a full-stack Student Management and Performance Prediction System for Phase 3 using PyTorch, Optuna, MLflow, FastAPI, SQLite, and React. Using all 19 academic, behavioral, and socio-environmental features from `StudentPerformanceFactors.csv` (6,607 records), we preprocess inputs with a leak-free `ColumnTransformer` (26 float32 features), tune a custom PyTorch `StudentMLP` (`nn.Module` + `nn.Sequential`, `MSELoss`, `Adam`) across 12 Optuna TPE trials logged as nested MLflow runs, and retrain the winning configuration (`hidden_size=48`, `num_layers=1`, `lr=0.00122`, `batch_size=64`) for 60 epochs. The final PyTorch model achieves **0.4377 MAE**, **1.8080 RMSE**, and **0.7687 R²** on the held-out 20% test set, logs the model artifact via `mlflow.pytorch.log_model(...)` into `mlflow.db` for inspection in `mlflow ui`, and serves live predictions and SQLite CRUD management through a React + FastAPI web application.
