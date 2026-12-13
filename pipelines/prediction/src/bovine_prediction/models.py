"""Fábrica de pipelines scikit-learn (baselines da dissertação + modelos modernos)."""

from __future__ import annotations

from typing import Any

from sklearn.ensemble import (
    ExtraTreesClassifier,
    HistGradientBoostingClassifier,
    RandomForestClassifier,
)
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

DEFAULT_FAST_MODELS: tuple[str, ...] = (
    "logistic_regression",
    "decision_tree",
    "random_forest",
    "extra_trees",
    "hist_gb",
)

MODEL_REGISTRY: dict[str, str] = {
    "logistic_regression": "Logistic Regression (Baseline Dissertação)",
    "decision_tree": "Decision Tree (Baseline Dissertação)",
    "random_forest": "Random Forest (Baseline Dissertação)",
    "knn": "K-Nearest Neighbors (Baseline Dissertação — lento em 250k+ linhas)",
    "extra_trees": "Extra Trees (Moderno)",
    "hist_gb": "HistGradientBoosting (Moderno — estilo LightGBM)",
}


def build_pipeline(
    model_name: str,
    *,
    balanced: bool = True,
    random_state: int = 42,
    n_jobs: int = -1,
) -> Pipeline:
    """
    Retorna um `sklearn.pipeline.Pipeline` completo com imputação/padronização dentro dos folds
    para garantir ausência total de vazamento de dados durante a validação cruzada.
    """
    class_weight: Any = "balanced" if balanced else None

    if model_name == "logistic_regression":
        return Pipeline(
            [
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler()),
                (
                    "clf",
                    LogisticRegression(
                        max_iter=500,
                        class_weight=class_weight,
                        random_state=random_state,
                    ),
                ),
            ]
        )

    if model_name == "decision_tree":
        return Pipeline(
            [
                ("imputer", SimpleImputer(strategy="median")),
                (
                    "clf",
                    DecisionTreeClassifier(
                        max_depth=14,
                        min_samples_leaf=20,
                        class_weight=class_weight,
                        random_state=random_state,
                    ),
                ),
            ]
        )

    if model_name == "random_forest":
        return Pipeline(
            [
                ("imputer", SimpleImputer(strategy="median")),
                (
                    "clf",
                    RandomForestClassifier(
                        n_estimators=150,
                        max_depth=18,
                        min_samples_leaf=10,
                        class_weight=class_weight,
                        n_jobs=n_jobs,
                        random_state=random_state,
                    ),
                ),
            ]
        )

    if model_name == "extra_trees":
        return Pipeline(
            [
                ("imputer", SimpleImputer(strategy="median")),
                (
                    "clf",
                    ExtraTreesClassifier(
                        n_estimators=150,
                        max_depth=20,
                        min_samples_leaf=10,
                        class_weight=class_weight,
                        n_jobs=n_jobs,
                        random_state=random_state,
                    ),
                ),
            ]
        )

    if model_name == "hist_gb":
        return Pipeline(
            [
                (
                    "clf",
                    HistGradientBoostingClassifier(
                        max_iter=250,
                        learning_rate=0.08,
                        max_leaf_nodes=63,
                        min_samples_leaf=25,
                        class_weight=class_weight,
                        early_stopping=True,
                        random_state=random_state,
                    ),
                )
            ]
        )

    if model_name == "knn":
        return Pipeline(
            [
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler()),
                (
                    "clf",
                    KNeighborsClassifier(
                        n_neighbors=15,
                        weights="distance",
                        n_jobs=n_jobs,
                    ),
                ),
            ]
        )

    raise ValueError(f"Modelo desconhecido: {model_name!r}. Disponíveis: {list(MODEL_REGISTRY)}")
