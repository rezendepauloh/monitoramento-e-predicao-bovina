"""Avaliação rigorosa com StratifiedGroupKFold (sem vazamento entre animais/experimentos)."""

from __future__ import annotations

import time
from typing import Any

import numpy as np
import polars as pl
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict

from .models import build_pipeline

CORE_BEHAVIORS: tuple[str, ...] = (
    "Andando",
    "Comendo/Procurando",
    "Deitado (parado)",
    "Em pé (parado)",
    "Ruminando (Deitado)",
    "Ruminando (Em pé)",
)

META_EXCLUDE: set[str] = {
    "experiment_id",
    "collar_id",
    "group_id",
    "timestamp",
    "behavior",
    "source_format",
}


def prepare_xy_groups(
    df: pl.DataFrame,
    *,
    core_classes_only: bool = True,
    drop_geo_coords: bool = False,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, list[str]]:
    """Prepara matrizes NumPy `(X, y, groups, feature_names)` a partir de um Parquet processado."""
    work = df
    if core_classes_only:
        work = work.filter(pl.col("behavior").is_in(list(CORE_BEHAVIORS)))

    exclude = set(META_EXCLUDE)
    if drop_geo_coords:
        exclude.update({"lat", "lon"})

    feature_cols = [
        c
        for c, dt in work.schema.items()
        if c not in exclude and dt.is_numeric()
    ]
    if not feature_cols:
        raise ValueError("Nenhuma coluna numérica de atributo encontrada no dataset.")

    # Substitui +/-inf por NaN para que o SimpleImputer ou HistGB trate com segurança
    x_mat = work.select(feature_cols).to_numpy().astype(np.float64, copy=True)
    x_mat[~np.isfinite(x_mat)] = np.nan

    y_arr = work["behavior"].to_numpy()
    groups = work["group_id"].to_numpy()
    return x_mat, y_arr, groups, feature_cols


def evaluate_dataset(
    df: pl.DataFrame,
    model_name: str,
    *,
    n_splits: int = 5,
    balanced: bool = True,
    core_classes_only: bool = True,
    drop_geo_coords: bool = False,
    random_state: int = 42,
) -> dict[str, Any]:
    """
    Executa validação cruzada agrupada (`StratifiedGroupKFold`) e retorna todas as métricas
    (globais, por classe, por grupo e matriz de confusão) em formato serializável em JSON.
    """
    x_mat, y_arr, groups, feature_cols = prepare_xy_groups(
        df,
        core_classes_only=core_classes_only,
        drop_geo_coords=drop_geo_coords,
    )

    unique_groups = np.unique(groups)
    effective_splits = min(n_splits, len(unique_groups))
    if effective_splits < 2:
        raise ValueError(f"São necessários pelo menos 2 grupos distintos para CV (encontrados: {len(unique_groups)}).")

    cv = StratifiedGroupKFold(n_splits=effective_splits)
    pipe = build_pipeline(model_name, balanced=balanced, random_state=random_state)

    t0 = time.perf_counter()
    y_pred = cross_val_predict(pipe, x_mat, y_arr, cv=cv, groups=groups, n_jobs=1)
    elapsed = time.perf_counter() - t0

    labels = sorted(np.unique(y_arr).tolist())
    cm = confusion_matrix(y_arr, y_pred, labels=labels)
    report = classification_report(y_arr, y_pred, labels=labels, output_dict=True, zero_division=0)

    # Acurácia isolada por grupo (como na Célula 68 do notebook Versão 11)
    per_group_acc: dict[str, float] = {}
    for grp in unique_groups:
        mask = groups == grp
        per_group_acc[str(grp)] = round(float(accuracy_score(y_arr[mask], y_pred[mask])), 4)

    return {
        "model": model_name,
        "balanced": balanced,
        "drop_geo_coords": drop_geo_coords,
        "rows": len(y_arr),
        "n_features": len(feature_cols),
        "features": feature_cols,
        "n_groups": len(unique_groups),
        "n_splits": int(effective_splits),
        "elapsed_seconds": round(elapsed, 2),
        "accuracy": round(float(accuracy_score(y_arr, y_pred)), 4),
        "balanced_accuracy": round(float(balanced_accuracy_score(y_arr, y_pred)), 4),
        "macro_f1": round(float(f1_score(y_arr, y_pred, average="macro", zero_division=0)), 4),
        "weighted_f1": round(float(f1_score(y_arr, y_pred, average="weighted", zero_division=0)), 4),
        "labels": labels,
        "confusion_matrix": cm.tolist(),
        "per_class": {
            lbl: {
                "precision": round(float(report[lbl]["precision"]), 4),
                "recall": round(float(report[lbl]["recall"]), 4),
                "f1_score": round(float(report[lbl]["f1-score"]), 4),
                "support": int(report[lbl]["support"]),
            }
            for lbl in labels
        },
        "per_group_accuracy": per_group_acc,
    }
