"""
FastAPI backend for Phase 3: Student Management & PyTorch Performance Prediction System.

Loads the trained PyTorch StudentMLP state_dict + scikit-learn preprocessor,
runs inference under model.eval() and torch.no_grad(), exposes MLflow experiment
metrics, and provides SQLite-backed Student Management CRUD endpoints.
"""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional

import joblib
import pandas as pd
import torch
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from model import StudentMLP, get_device
from storage import (
    FEATURE_COLUMNS,
    create_student,
    delete_student,
    get_student,
    init_db,
    list_students,
    update_student,
)

BASE_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"
MODEL_STATE_PATH = ARTIFACTS_DIR / "student_mlp.pt"
PREPROCESSOR_PATH = ARTIFACTS_DIR / "preprocessor.joblib"
METRICS_PATH = ARTIFACTS_DIR / "metrics.json"

DEVICE = get_device()
model: Optional[StudentMLP] = None
preprocessor: Any = None
metrics_cache: Dict[str, Any] = {}


def load_artifacts() -> None:
    global model, preprocessor, metrics_cache
    if not MODEL_STATE_PATH.exists() or not PREPROCESSOR_PATH.exists():
        raise RuntimeError(
            "PyTorch checkpoint or preprocessor not found. Run `python train.py` inside backend/ first."
        )
    ckpt = torch.load(MODEL_STATE_PATH, map_location="cpu", weights_only=True)
    loaded = StudentMLP(
        input_dim=ckpt["input_dim"],
        hidden_size=ckpt["hidden_size"],
        num_layers=ckpt["num_layers"],
    )
    loaded.load_state_dict(ckpt["state_dict"])
    loaded.to(DEVICE)
    loaded.eval()

    model = loaded
    preprocessor = joblib.load(PREPROCESSOR_PATH)
    if METRICS_PATH.exists():
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            metrics_cache = json.load(f)


def classify_performance(score: float) -> Dict[str, str]:
    if score >= 72.0:
        return {"risk_level": "Low Risk", "performance_band": "Distinction / High"}
    if score >= 65.0:
        return {"risk_level": "Moderate", "performance_band": "On Track"}
    return {"risk_level": "At Risk", "performance_band": "Needs Intervention"}


def generate_recommendations(features: Dict[str, Any], score: float) -> List[str]:
    tips: List[str] = []
    if features["Attendance"] < 80:
        tips.append("Increase class attendance above 85% — attendance is one of the strongest positive drivers of exam scores.")
    if features["Hours_Studied"] < 18:
        tips.append("Add 4–6 structured weekly study hours with spaced practice to lift projected performance.")
    if features["Tutoring_Sessions"] == 0 and score < 68:
        tips.append("Schedule 1–2 weekly tutoring sessions to close conceptual gaps before exams.")
    if features["Sleep_Hours"] < 6:
        tips.append("Target 7–8 hours of sleep per night to improve retention and exam-day focus.")
    if features["Access_to_Resources"] == "Low":
        tips.append("Provide digital study guides, past papers, or library access to offset low resource availability.")
    if features["Parental_Involvement"] == "Low":
        tips.append("Share bi-weekly progress updates with parents/guardians to strengthen home support.")
    if not tips:
        tips.append("Maintain current study rhythm and attendance; consider enrichment or peer-mentoring activities.")
    return tips


def predict_from_features(features: Dict[str, Any]) -> Dict[str, Any]:
    if model is None or preprocessor is None:
        load_artifacts()

    row_df = pd.DataFrame([{col: features[col] for col in FEATURE_COLUMNS}])
    X_arr = preprocessor.transform(row_df).astype("float32")
    X_tensor = torch.tensor(X_arr, dtype=torch.float32).to(DEVICE)

    model.eval()
    with torch.no_grad():
        raw_pred = float(model(X_tensor).cpu().numpy().ravel()[0])

    clipped = round(max(50.0, min(100.0, raw_pred)), 2)
    band = classify_performance(clipped)
    return {
        "predicted_score": clipped,
        "risk_level": band["risk_level"],
        "performance_band": band["performance_band"],
        "recommendations": generate_recommendations(features, clipped),
        "model_engine": f"PyTorch StudentMLP ({DEVICE})",
    }


class StudentFeatures(BaseModel):
    Hours_Studied: int = Field(..., ge=1, le=50)
    Attendance: int = Field(..., ge=50, le=100)
    Parental_Involvement: Literal["Low", "Medium", "High"]
    Access_to_Resources: Literal["Low", "Medium", "High"]
    Extracurricular_Activities: Literal["Yes", "No"]
    Sleep_Hours: int = Field(..., ge=4, le=12)
    Previous_Scores: int = Field(..., ge=40, le=100)
    Motivation_Level: Literal["Low", "Medium", "High"]
    Internet_Access: Literal["Yes", "No"]
    Tutoring_Sessions: int = Field(..., ge=0, le=10)
    Family_Income: Literal["Low", "Medium", "High"]
    Teacher_Quality: Literal["Low", "Medium", "High"]
    School_Type: Literal["Public", "Private"]
    Peer_Influence: Literal["Negative", "Neutral", "Positive"]
    Physical_Activity: int = Field(..., ge=0, le=7)
    Learning_Disabilities: Literal["Yes", "No"]
    Parental_Education_Level: Literal["High School", "College", "Postgraduate"]
    Distance_from_Home: Literal["Near", "Moderate", "Far"]
    Gender: Literal["Male", "Female"]


class StudentPayload(StudentFeatures):
    roll_number: str = Field(..., min_length=2, max_length=30)
    full_name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=4, max_length=120)
    grade_level: str = Field(..., min_length=2, max_length=30)


app = FastAPI(
    title="Student Management & PyTorch Performance Prediction API (Phase 3)",
    version="3.0.0",
    description="PyTorch MLP + Optuna + MLflow experiment tracking + SQLite Student Management CRUD.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    load_artifacts()
    init_db(predict_from_features)


@app.get("/api/health")
def health() -> Dict[str, Any]:
    if model is None:
        load_artifacts()
    return {
        "status": "ok",
        "framework": "PyTorch + Optuna + MLflow",
        "device": DEVICE,
        "model_loaded": model is not None,
        "mlflow_experiment": metrics_cache.get("experiment_name", "student-performance-pytorch"),
        "mlflow_final_run_id": metrics_cache.get("mlflow_final_run_id"),
    }


@app.get("/api/metrics")
def get_metrics() -> Dict[str, Any]:
    if not metrics_cache:
        load_artifacts()
    return metrics_cache


@app.post("/api/predict")
def predict(payload: StudentFeatures) -> Dict[str, Any]:
    return predict_from_features(payload.model_dump())


@app.get("/api/students")
def get_students(
    search: Optional[str] = Query(default=None),
    risk_level: Optional[str] = Query(default=None),
) -> List[Dict[str, Any]]:
    if model is None:
        load_artifacts()
        init_db(predict_from_features)
    return list_students(search=search, risk_level=risk_level)


@app.post("/api/students", status_code=201)
def add_student(payload: StudentPayload) -> Dict[str, Any]:
    data = payload.model_dump()
    pred = predict_from_features(data)
    try:
        return create_student(data, pred)
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail=f"Roll number '{data['roll_number']}' already exists.")


@app.put("/api/students/{student_id}")
def edit_student(student_id: int, payload: StudentPayload) -> Dict[str, Any]:
    data = payload.model_dump()
    pred = predict_from_features(data)
    try:
        updated = update_student(student_id, data, pred)
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail=f"Roll number '{data['roll_number']}' already exists.")
    if not updated:
        raise HTTPException(status_code=404, detail="Student not found.")
    return updated


@app.delete("/api/students/{student_id}")
def remove_student(student_id: int) -> Dict[str, Any]:
    deleted = delete_student(student_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Student not found.")
    return {"deleted": True, "id": student_id}
