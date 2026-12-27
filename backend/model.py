"""PyTorch feed-forward neural network (MLP) for Student Exam Score Regression.

Follows the lecture notes (`nn.Module`, `nn.Sequential`, `nn.Linear`, `nn.ReLU`).
"""

import torch
from torch import nn


class StudentMLP(nn.Module):
    """Configurable Multi-Layer Perceptron for tabular regression."""

    def __init__(self, input_dim: int, hidden_size: int = 32, num_layers: int = 2):
        super().__init__()
        self.input_dim = input_dim
        self.hidden_size = hidden_size
        self.num_layers = num_layers

        layers: list[nn.Module] = []
        in_features = input_dim
        for _ in range(num_layers):
            layers.append(nn.Linear(in_features, hidden_size))
            layers.append(nn.ReLU())
            in_features = hidden_size
        layers.append(nn.Linear(in_features, 1))

        self.net = nn.Sequential(*layers)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)


def get_device() -> str:
    """Choose CUDA, Apple MPS, or CPU automatically (matches lecture Slide 45)."""
    if torch.cuda.is_available():
        return "cuda"
    if hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
        return "mps"
    return "cpu"
