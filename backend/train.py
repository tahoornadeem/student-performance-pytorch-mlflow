"""End-to-end PyTorch + Optuna + MLflow training script for Project 3.

Checklist coverage:
1. PyTorch model trains with DataLoader, nn.MSELoss, Adam, and the 5-step training loop
2. Hyperparameters tuned with Optuna (TPESampler: hidden_size, num_layers, lr, batch_size)
3. Every Optuna trial + the final model run logged to MLflow (visible in `mlflow ui`)
4. Final PyTorch model logged in MLflow (`mlflow.pytorch.log_model`) and saved via `torch.save(state_dict)`
5. Evaluated once on the held-out 20% test set (MAE, MSE, RMSE, R^2)
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path

import joblib
import mlflow
import mlflow.pytorch
import numpy as np
import optuna
import pandas as pd
import torch
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score,
    root_mean_squared_error,
)
from sklearn.model_selection import train_test_split
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

from load import FEATURE_COLS, TARGET_COL, build_preprocessor, load_students
from model import StudentMLP, get_device

BACKEND_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = BACKEND_DIR / "artifacts"
MODEL_STATE_PATH = ARTIFACTS_DIR / "student_mlp.pt"
PREPROCESSOR_PATH = ARTIFACTS_DIR / "preprocessor.joblib"
METRICS_PATH = ARTIFACTS_DIR / "metrics.json"
WEIGHTS_EXPORT_PATH = ARTIFACTS_DIR / "mlp_weights_export.json"

EXPERIMENT_NAME = "student-performance-pytorch"
N_TRIALS = 12
TRIAL_EPOCHS = 35
FINAL_EPOCHS = 60


def set_seeds(seed: int = 42) -> None:
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def configure_mlflow() -> str:
    """Configure MLflow tracking URI (supports local SQLite/mlruns or Databricks)."""
    if os.environ.get("DATABRICKS_HOST") and os.environ.get("DATABRICKS_TOKEN"):
        mlflow.set_tracking_uri("databricks")
        exp_name = os.environ.get("MLFLOW_EXPERIMENT_NAME", f"/Users/student/{EXPERIMENT_NAME}")
        mlflow.set_experiment(exp_name)
        return "databricks"

    db_path = BACKEND_DIR / "mlflow.db"
    tracking_uri = f"sqlite:///{db_path.as_posix()}"
    mlflow.set_tracking_uri(tracking_uri)
    mlflow.set_experiment(EXPERIMENT_NAME)
    return tracking_uri


def train_one_epoch(
    model: nn.Module,
    loader: DataLoader,
    loss_fn: nn.Module,
    optimizer: torch.optim.Optimizer,
    device: str,
) -> float:
    """Standard 5-step PyTorch training loop over one epoch (lecture Slide 75)."""
    model.train()
    total_loss = 0.0
    for xb, yb in loader:
        xb = xb.to(device)
        yb = yb.to(device)
        preds = model(xb)           # 1. Forward
        loss = loss_fn(preds, yb)   # 2. Loss
        optimizer.zero_grad()       # 3. Clear grads
        loss.backward()             # 4. Backward
        optimizer.step()            # 5. Update weights
        total_loss += loss.item()
    return total_loss / max(1, len(loader))


def evaluate_model(
    model: nn.Module,
    X_np: np.ndarray,
    y_np: np.ndarray,
    device: str,
) -> tuple[dict[str, float], np.ndarray]:
    """Evaluate a PyTorch model using model.eval() + torch.no_grad() (lecture Slide 76)."""
    model.eval()
    with torch.no_grad():
        x_tensor = torch.tensor(X_np, dtype=torch.float32, device=device)
        preds = model(x_tensor).cpu().numpy().ravel()

    metrics = {
        "mae": round(float(mean_absolute_error(y_np, preds)), 4),
        "mse": round(float(mean_squared_error(y_np, preds)), 4),
        "rmse": round(float(root_mean_squared_error(y_np, preds)), 4),
        "r2": round(float(r2_score(y_np, preds)), 4),
    }
    return metrics, preds


def export_weights_for_browser(
    model: StudentMLP,
    preprocessor,
) -> dict:
    """Export exact PyTorch Linear weights + scaler stats for Vercel static fallback."""
    scaler = preprocessor.named_transformers_["num"].named_steps["scale"]
    feature_names = preprocessor.get_feature_names_out().tolist()

    layers_data = []
    for layer in model.net:
        if isinstance(layer, nn.Linear):
            layers_data.append(
                {
                    "weight": layer.weight.detach().cpu().numpy().tolist(),
                    "bias": layer.bias.detach().cpu().numpy().tolist(),
                }
            )

    return {
        "input_dim": model.input_dim,
        "hidden_size": model.hidden_size,
        "num_layers": model.num_layers,
        "feature_names": feature_names,
        "num_means": {
            col: float(m)
            for col, m in zip(
                [
                    "Hours_Studied",
                    "Attendance",
                    "Sleep_Hours",
                    "Previous_Scores",
                    "Tutoring_Sessions",
                    "Physical_Activity",
                ],
                scaler.mean_,
            )
        },
        "num_scales": {
            col: float(s)
            for col, s in zip(
                [
                    "Hours_Studied",
                    "Attendance",
                    "Sleep_Hours",
                    "Previous_Scores",
                    "Tutoring_Sessions",
                    "Physical_Activity",
                ],
                scaler.scale_,
            )
        },
        "layers": layers_data,
    }


def build_eda_summary(df: pd.DataFrame) -> dict:
    bins = [50, 60, 65, 70, 75, 80, 105]
    labels = ["55–59", "60–64", "65–69", "70–74", "75–79", "80+"]
    counts = (
        pd.cut(df[TARGET_COL], bins=bins, labels=labels, right=False)
        .value_counts()
        .sort_index()
    )
    score_distribution = [{"range": str(k), "count": int(v)} for k, v in counts.items()]

    return {
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "feature_count": len(FEATURE_COLS),
        "target_stats": {
            "mean": round(float(df[TARGET_COL].mean()), 2),
            "median": round(float(df[TARGET_COL].median()), 2),
            "std": round(float(df[TARGET_COL].std()), 2),
            "min": int(df[TARGET_COL].min()),
            "max": int(df[TARGET_COL].max()),
        },
        "score_distribution": score_distribution,
    }


def main() -> None:
    set_seeds(42)
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    device = get_device()
    tracking_uri = configure_mlflow()

    print(f"Using device: {device}")
    print(f"MLflow tracking URI: {tracking_uri}")

    # 1. Load data and split into 80% Train / 20% Held-Out Test
    df = load_students()
    X = df[FEATURE_COLS]
    y = df[TARGET_COL].to_numpy(dtype=np.float32)

    X_train_full, X_test, y_train_full, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    # Create internal train / validation split (80/20 of X_train_full) for Optuna tuning
    X_tr, X_val, y_tr, y_val = train_test_split(
        X_train_full, y_train_full, test_size=0.2, random_state=42
    )

    # Fit tuning preprocessor ONLY on X_tr (zero leakage into X_val or X_test)
    tune_prep = build_preprocessor()
    X_tr_np = tune_prep.fit_transform(X_tr).astype(np.float32)
    X_val_np = tune_prep.transform(X_val).astype(np.float32)
    input_dim = X_tr_np.shape[1]

    print(
        f"Data shapes -> Tune Train: {X_tr_np.shape}, Val: {X_val_np.shape}, Held-Out Test: {X_test.shape}"
    )

    # 2. Optuna Hyperparameter Search + MLflow Run Tracking (every trial logged!)
    optuna.logging.set_verbosity(optuna.logging.WARNING)
    trial_records: list[dict] = []

    with mlflow.start_run(run_name="optuna-pytorch-study") as parent_run:
        mlflow.log_params(
            {
                "dataset": "StudentPerformanceFactors.csv",
                "n_trials": N_TRIALS,
                "trial_epochs": TRIAL_EPOCHS,
                "final_epochs": FINAL_EPOCHS,
                "input_dim": input_dim,
                "device": device,
            }
        )

        def objective(trial: optuna.Trial) -> float:
            set_seeds(42 + trial.number)
            hidden_size = trial.suggest_int("hidden_size", 16, 64, step=16)
            num_layers = trial.suggest_int("num_layers", 1, 2)
            lr = trial.suggest_float("lr", 1e-3, 2e-2, log=True)
            batch_size = trial.suggest_categorical("batch_size", [32, 64, 128])

            train_ds = TensorDataset(
                torch.tensor(X_tr_np, dtype=torch.float32),
                torch.tensor(y_tr.reshape(-1, 1), dtype=torch.float32),
            )
            train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True)

            model = StudentMLP(
                input_dim=input_dim,
                hidden_size=hidden_size,
                num_layers=num_layers,
            ).to(device)
            loss_fn = nn.MSELoss()
            optimizer = torch.optim.Adam(model.parameters(), lr=lr)

            last_loss = 0.0
            for _ in range(TRIAL_EPOCHS):
                last_loss = train_one_epoch(model, train_loader, loss_fn, optimizer, device)

            val_metrics, _ = evaluate_model(model, X_val_np, y_val, device)

            with mlflow.start_run(run_name=f"trial-{trial.number}", nested=True) as child_run:
                mlflow.log_params(
                    {
                        "hidden_size": hidden_size,
                        "num_layers": num_layers,
                        "lr": round(lr, 6),
                        "batch_size": batch_size,
                        "epochs": TRIAL_EPOCHS,
                    }
                )
                mlflow.log_metrics(
                    {
                        "train_mse_loss": round(last_loss, 4),
                        "val_mae": val_metrics["mae"],
                        "val_rmse": val_metrics["rmse"],
                        "val_r2": val_metrics["r2"],
                    }
                )
                trial_records.append(
                    {
                        "trial": int(trial.number),
                        "run_id": child_run.info.run_id[:8],
                        "hidden_size": int(hidden_size),
                        "num_layers": int(num_layers),
                        "lr": round(float(lr), 5),
                        "batch_size": int(batch_size),
                        "val_mae": val_metrics["mae"],
                        "val_rmse": val_metrics["rmse"],
                        "val_r2": val_metrics["r2"],
                    }
                )

            print(
                f"  [Trial {trial.number:02d}] hidden={hidden_size} layers={num_layers} lr={lr:.4f} bs={batch_size} -> val_mae={val_metrics['mae']:.4f}, val_r2={val_metrics['r2']:.4f}"
            )
            return val_metrics["mae"]

        sampler = optuna.samplers.TPESampler(seed=42)
        study = optuna.create_study(direction="minimize", sampler=sampler)
        study.optimize(objective, n_trials=N_TRIALS)

        best_params = study.best_params
        mlflow.log_metric("best_val_mae", round(float(study.best_value), 4))
        mlflow.log_params({f"best_{k}": v for k, v in best_params.items()})
        print(f"\nBest Optuna Trial #{study.best_trial.number}: {best_params} (val_mae={study.best_value:.4f})")

    # 3. Retrain Final PyTorch Model on full 80% X_train_full with best Optuna settings
    set_seeds(42)
    final_prep = build_preprocessor()
    X_train_np = final_prep.fit_transform(X_train_full).astype(np.float32)
    X_test_np = final_prep.transform(X_test).astype(np.float32)

    full_train_ds = TensorDataset(
        torch.tensor(X_train_np, dtype=torch.float32),
        torch.tensor(y_train_full.reshape(-1, 1), dtype=torch.float32),
    )
    full_loader = DataLoader(
        full_train_ds,
        batch_size=int(best_params["batch_size"]),
        shuffle=True,
    )

    final_model = StudentMLP(
        input_dim=X_train_np.shape[1],
        hidden_size=int(best_params["hidden_size"]),
        num_layers=int(best_params["num_layers"]),
    ).to(device)
    loss_fn = nn.MSELoss()
    optimizer = torch.optim.Adam(final_model.parameters(), lr=float(best_params["lr"]))

    training_history: list[dict] = []
    for epoch in range(1, FINAL_EPOCHS + 1):
        train_loss = train_one_epoch(final_model, full_loader, loss_fn, optimizer, device)
        if epoch == 1 or epoch % 5 == 0 or epoch == FINAL_EPOCHS:
            tr_metrics, _ = evaluate_model(final_model, X_train_np, y_train_full, device)
            training_history.append(
                {
                    "epoch": epoch,
                    "train_loss": round(float(train_loss), 4),
                    "train_mae": tr_metrics["mae"],
                    "train_r2": tr_metrics["r2"],
                }
            )

    # 4. Evaluate ONCE on held-out 20% test set
    test_metrics, y_test_pred = evaluate_model(final_model, X_test_np, y_test, device)
    total_params = int(sum(p.numel() for p in final_model.parameters()))
    print(
        f"\n[Final PyTorch MLP] Params: {total_params} | Held-Out Test MAE: {test_metrics['mae']:.4f} | Test RMSE: {test_metrics['rmse']:.4f} | Test R2: {test_metrics['r2']:.4f}"
    )

    # 5. Save PyTorch state_dict + preprocessor & verify exact reload
    torch.save(
        {
            "state_dict": final_model.state_dict(),
            "input_dim": final_model.input_dim,
            "hidden_size": final_model.hidden_size,
            "num_layers": final_model.num_layers,
        },
        MODEL_STATE_PATH,
    )
    joblib.dump(final_prep, PREPROCESSOR_PATH)

    # Verify reload from disk
    ckpt = torch.load(MODEL_STATE_PATH, map_location="cpu", weights_only=True)
    reloaded = StudentMLP(
        input_dim=ckpt["input_dim"],
        hidden_size=ckpt["hidden_size"],
        num_layers=ckpt["num_layers"],
    )
    reloaded.load_state_dict(ckpt["state_dict"])
    reloaded.eval()
    with torch.no_grad():
        reloaded_sample = reloaded(torch.tensor(X_test_np[:5], dtype=torch.float32)).numpy().ravel()
    reload_verified = bool(np.allclose(y_test_pred[:5], reloaded_sample, atol=1e-4))
    assert reload_verified, "Reloaded PyTorch state_dict did not match!"

    # 6. Log Final Model, Metrics, and Artifacts to MLflow (Checklist items #4 & #5)
    with mlflow.start_run(run_name="final-pytorch-student-mlp") as final_run:
        mlflow.log_params(
            {
                "model_type": "StudentMLP (PyTorch)",
                "input_dim": final_model.input_dim,
                "hidden_size": final_model.hidden_size,
                "num_layers": final_model.num_layers,
                "lr": round(float(best_params["lr"]), 6),
                "batch_size": int(best_params["batch_size"]),
                "epochs": FINAL_EPOCHS,
                "optimizer": "Adam",
                "loss_fn": "MSELoss",
                "total_parameters": total_params,
            }
        )
        mlflow.log_metrics(
            {
                "test_mae": test_metrics["mae"],
                "test_mse": test_metrics["mse"],
                "test_rmse": test_metrics["rmse"],
                "test_r2": test_metrics["r2"],
                "best_optuna_val_mae": round(float(study.best_value), 4),
            }
        )
        try:
            mlflow.pytorch.log_model(
                final_model,
                name="pytorch_student_mlp",
                input_example=X_test_np[:5],
            )
        except TypeError:
            mlflow.pytorch.log_model(
                final_model,
                artifact_path="pytorch_student_mlp",
                input_example=X_test_np[:5],
            )
        mlflow.log_artifact(str(PREPROCESSOR_PATH), artifact_path="preprocessor")
        mlflow.log_artifact(str(MODEL_STATE_PATH), artifact_path="checkpoint")
        final_run_id = final_run.info.run_id

    print(f"Logged final PyTorch model to MLflow run: {final_run_id}")
    print(f"torch.load(state_dict) verification: PASSED")

    # Export scatter plot sample + browser weights + metrics.json
    rng = np.random.default_rng(42)
    sample_idx = rng.choice(len(y_test), size=min(180, len(y_test)), replace=False)
    scatter_points = [
        {
            "actual": round(float(y_test[i]), 2),
            "predicted": round(float(y_test_pred[i]), 2),
            "residual": round(float(y_test[i] - y_test_pred[i]), 2),
        }
        for i in sample_idx
    ]

    weights_export = export_weights_for_browser(final_model, final_prep)
    with open(WEIGHTS_EXPORT_PATH, "w", encoding="utf-8") as f:
        json.dump(weights_export, f, indent=2)

    metrics_payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "framework": "PyTorch + Optuna + MLflow",
        "experiment_name": EXPERIMENT_NAME,
        "mlflow_final_run_id": final_run_id,
        "device": device,
        "architecture": {
            "class_name": "StudentMLP",
            "input_dim": final_model.input_dim,
            "hidden_size": final_model.hidden_size,
            "num_layers": final_model.num_layers,
            "activation": "ReLU",
            "output_dim": 1,
            "loss_fn": "nn.MSELoss()",
            "optimizer": "torch.optim.Adam",
            "total_parameters": total_params,
            "epochs": FINAL_EPOCHS,
        },
        "dataset": {
            "name": "StudentPerformanceFactors.csv",
            "total_rows": int(len(df)),
            "train_rows": int(len(X_train_full)),
            "test_rows": int(len(X_test)),
            "test_size": 0.2,
            "random_state": 42,
        },
        "best_optuna": {
            "n_trials": N_TRIALS,
            "best_trial_number": int(study.best_trial.number),
            "best_val_mae": round(float(study.best_value), 4),
            "best_params": {
                "hidden_size": int(best_params["hidden_size"]),
                "num_layers": int(best_params["num_layers"]),
                "lr": round(float(best_params["lr"]), 5),
                "batch_size": int(best_params["batch_size"]),
            },
        },
        "test_metrics": test_metrics,
        "optuna_trials": trial_records,
        "training_history": training_history,
        "actual_vs_predicted": scatter_points,
        "eda": build_eda_summary(df),
        "checkpoint_verification": {
            "model_file": MODEL_STATE_PATH.name,
            "preprocessor_file": PREPROCESSOR_PATH.name,
            "reload_verified": reload_verified,
            "sample_predictions": [round(float(x), 2) for x in reloaded_sample[:5]],
        },
    }

    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)
    print(f"Saved metrics report to: {METRICS_PATH}")


if __name__ == "__main__":
    main()
