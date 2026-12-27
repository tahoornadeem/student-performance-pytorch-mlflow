"""Standalone Phase 3 Viva verification script.

Demonstrates:
1. Reloading the saved PyTorch StudentMLP state_dict + ColumnTransformer
2. Evaluating on the held-out 20% test set with model.eval() + torch.no_grad()
3. Confirming MLflow runs exist in local mlflow.db
4. Predicting a sample student score
"""

from pathlib import Path
import joblib
import mlflow
import numpy as np
import pandas as pd
import torch
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split

from load import FEATURE_COLS, TARGET_COL, load_students
from model import StudentMLP

BACKEND_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = BACKEND_DIR / "artifacts"
MODEL_STATE_PATH = ARTIFACTS_DIR / "student_mlp.pt"
PREPROCESSOR_PATH = ARTIFACTS_DIR / "preprocessor.joblib"


def main() -> None:
    print(f"Loading PyTorch checkpoint: {MODEL_STATE_PATH}")
    ckpt = torch.load(MODEL_STATE_PATH, map_location="cpu", weights_only=True)
    model = StudentMLP(
        input_dim=ckpt["input_dim"],
        hidden_size=ckpt["hidden_size"],
        num_layers=ckpt["num_layers"],
    )
    model.load_state_dict(ckpt["state_dict"])
    model.eval()
    prep = joblib.load(PREPROCESSOR_PATH)

    df = load_students()
    X = df[FEATURE_COLS]
    y = df[TARGET_COL].to_numpy(dtype=np.float32)
    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    X_test_np = prep.transform(X_test).astype(np.float32)
    with torch.no_grad():
        preds = model(torch.tensor(X_test_np, dtype=torch.float32)).numpy().ravel()

    print(f"\n--- Held-Out Test Set Evaluation (n = {len(X_test)}) ---")
    print(f"MAE  : {mean_absolute_error(y_test, preds):.4f}")
    print(f"RMSE : {root_mean_squared_error(y_test, preds):.4f}")
    print(f"R^2  : {r2_score(y_test, preds):.4f}")

    # Check MLflow runs
    db_path = BACKEND_DIR / "mlflow.db"
    if db_path.exists():
        mlflow.set_tracking_uri(f"sqlite:///{db_path.as_posix()}")
        runs = mlflow.search_runs(experiment_names=["student-performance-pytorch"])
        print(f"\nMLflow runs logged in mlflow.db: {len(runs)} runs")

    sample = pd.DataFrame(
        [
            {
                "Hours_Studied": 26,
                "Attendance": 92,
                "Sleep_Hours": 7,
                "Previous_Scores": 84,
                "Tutoring_Sessions": 2,
                "Physical_Activity": 3,
                "Parental_Involvement": "High",
                "Access_to_Resources": "High",
                "Motivation_Level": "High",
                "Family_Income": "Medium",
                "Teacher_Quality": "High",
                "Parental_Education_Level": "College",
                "Distance_from_Home": "Near",
                "Extracurricular_Activities": "Yes",
                "Internet_Access": "Yes",
                "School_Type": "Private",
                "Peer_Influence": "Positive",
                "Learning_Disabilities": "No",
                "Gender": "Female",
            }
        ]
    )
    sample_x = prep.transform(sample).astype(np.float32)
    with torch.no_grad():
        score = float(model(torch.tensor(sample_x, dtype=torch.float32)).item())
    print(f"Sample Student Predicted Exam Score: {score:.2f} / 100")


if __name__ == "__main__":
    main()
