"""Pipeline de treinamento, avaliação e inferência de comportamento bovino."""

from .evaluate import CORE_BEHAVIORS, evaluate_dataset
from .models import DEFAULT_FAST_MODELS, MODEL_REGISTRY, build_pipeline
from .trainer import infer_parquet, run_benchmark, train_and_save_model

__all__ = [
    "CORE_BEHAVIORS",
    "DEFAULT_FAST_MODELS",
    "MODEL_REGISTRY",
    "build_pipeline",
    "evaluate_dataset",
    "infer_parquet",
    "run_benchmark",
    "train_and_save_model",
]
