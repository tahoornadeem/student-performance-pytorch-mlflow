# Phase 3 Viva Preparation Notes — PyTorch + Optuna + MLflow

Keep these concise talking points handy for the **Saturday 2 January (15:00–15:15)** viva.

---

## 1. PyTorch Architecture & Training Loop (`backend/model.py`, `backend/train.py`)
- **Model (`StudentMLP`):** Subclasses `nn.Module` and builds a dynamic `nn.Sequential` stack of `nn.Linear` + `nn.ReLU` hidden blocks ending in a single `nn.Linear(hidden_size, 1)` regression head (`1,345` trainable parameters for the best 26→48→1 model).
- **Data Pipeline:** `TensorDataset` wraps `(X_tensor, y_tensor)` as `torch.float32`, and `DataLoader(..., batch_size=..., shuffle=True)` yields mini-batches each epoch.
- **5-Step Training Loop (from lecture notes):**
  1. `preds = model(X_batch)` (forward pass)
  2. `loss = loss_fn(preds, y_batch)` (`nn.MSELoss()`)
  3. `optimizer.zero_grad()` (clear old gradients so they don't accumulate)
  4. `loss.backward()` (compute gradients via backpropagation)
  5. `optimizer.step()` (update weights with `torch.optim.Adam`)
- **Inference Discipline:** Always call `model.eval()` and wrap evaluation/API inference inside `with torch.no_grad():` to disable gradient tracking and save memory.
- **Saving & Reloading:** We save `model.state_dict()` plus architecture dims to `artifacts/student_mlp.pt` with `torch.save(...)`, reconstruct `StudentMLP(...)`, call `load_state_dict(torch.load(...))`, and assert predictions match within `1e-4`.

## 2. Optuna Hyperparameter Tuning (`backend/train.py`)
- **Why Optuna over Grid Search?** Instead of exhaustively testing every combination like `GridSearchCV`, Optuna's `TPESampler` (Tree-structured Parzen Estimator) uses past trial results to focus new trials on promising regions of the search space.
- **Search Space:**
  - `hidden_size`: categorical `[16, 32, 48, 64]`
  - `num_layers`: integer `1..2`
  - `lr`: log-uniform float `1e-3..2e-2`
  - `batch_size`: categorical `[32, 64, 128]`
- **Preventing Data Leakage:**
  - First we split `80% train_full / 20% held-out test` (`random_state=42`). The test set is never touched during Optuna tuning!
  - Optuna optimizes `val_mae` on an internal `80/20` split of `train_full` with the preprocessor fit **only** on the inner training fold.
  - Best trial was **Trial #5** (`hidden_size=48, num_layers=1, lr=0.00122, batch_size=64`, `val_mae=0.4813`).
  - Finally, we retrain on the full 80% training split for 60 epochs and evaluate **once** on the unseen 20% test set (**MAE = 0.4377, RMSE = 1.8080, R² = 0.7687**).

## 3. MLflow Experiment Tracking (`backend/mlflow.db`)
- **Structure:** `mlflow.set_tracking_uri("sqlite:///.../mlflow.db")` and `mlflow.set_experiment("student-performance-pytorch")`.
- **Nested Runs:** A parent run (`optuna-pytorch-study`) groups all 12 Optuna child runs (`nested=True`), logging every trial's hyperparameters (`mlflow.log_params`) and validation metrics (`mlflow.log_metrics`).
- **Final Model Logging:** A dedicated `final-pytorch-student-mlp` run logs test metrics, the preprocessor artifact, the `.pt` checkpoint, and the native PyTorch model via `mlflow.pytorch.log_model(final_model, name="pytorch_student_mlp", input_example=X_test_np[:5])`.
- **Live Demo Command:** Run `mlflow ui --backend-store-uri sqlite:///mlflow.db` inside `backend/` and open `http://127.0.0.1:5000`.

## 4. Likely Viva Questions & Crisp Answers
- **Q: Why did you call `optimizer.zero_grad()` inside every batch?**  
  *A:* PyTorch accumulates gradients into `.grad` by default across backward passes; clearing them before `loss.backward()` ensures each mini-batch computes its own fresh gradient.
- **Q: Why did a 1-hidden-layer MLP (`48` units) beat deeper 2-layer trials?**  
  *A:* On tabular data with 26 clean preprocessed features, the relationship between study hours, attendance, previous scores, and exam score is mostly smooth and low-order; a compact 48-unit hidden layer generalizes better without overfitting.
- **Q: How does your React frontend work on Vercel without paying for a GPU/Python server?**  
  *A:* Locally it connects to FastAPI (`http://127.0.0.1:8000`) running live PyTorch inference. When deployed standalone on Vercel, `client.js` automatically falls back to executing the exact exported PyTorch layer matrices (`W1 @ x + b1 -> ReLU -> W2 @ h + b2`) in JavaScript so predictions stay identical.
