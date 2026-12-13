"""Orquestração de benchmark em lote, treinamento final, persistência (.joblib) e inferência."""

from __future__ import annotations

import json
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import polars as pl

from .evaluate import evaluate_dataset, prepare_xy_groups
from .models import DEFAULT_FAST_MODELS, build_pipeline


def _extract_feature_importances(pipe: Any, feature_cols: list[str], top_k: int = 15) -> list[dict[str, Any]]:
    clf = pipe.named_steps["clf"]
    if hasattr(clf, "feature_importances_"):
        vals = np.asarray(clf.feature_importances_, dtype=np.float64)
    elif hasattr(clf, "coef_"):
        vals = np.mean(np.abs(np.asarray(clf.coef_, dtype=np.float64)), axis=0)
    else:
        return []

    order = np.argsort(vals)[::-1][:top_k]
    return [
        {"feature": feature_cols[int(i)], "importance": round(float(vals[int(i)]), 6)}
        for i in order
    ]


ALL_SCENARIOS: tuple[str, ...] = (
    "original",
    "expanded",
    "reduced_5s",
    "reduced_10s",
    "reduced_20s",
    "reduced_30s",
)


def _run_key(run: dict[str, Any]) -> tuple[Any, ...]:
    return (
        run.get("scenario"),
        run.get("methodology"),
        run.get("model"),
        bool(run.get("balanced", True)),
        bool(run.get("drop_geo_coords", False)),
    )


def _write_benchmark_payload(out_json: Path, merged_map: dict[tuple[Any, ...], dict[str, Any]]) -> dict[str, Any]:
    results = sorted(
        merged_map.values(),
        key=lambda r: (r["macro_f1"], r["balanced_accuracy"], r["accuracy"]),
        reverse=True,
    )
    payload = {
        "generated_at": datetime.now(UTC).isoformat(),
        "total_runs": len(results),
        "best_run": results[0] if results else None,
        "runs": results,
    }
    out_json.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    return payload


def run_benchmark(
    processed_dir: Path,
    models_dir: Path,
    *,
    scenarios: list[str] | None = None,
    methodologies: list[str] | None = None,
    models: list[str] | None = None,
    n_splits: int = 5,
    balanced: bool = True,
    drop_geo_coords: bool = False,
    merge: bool = True,
) -> dict[str, Any]:
    """
    Roda benchmark comparativo sobre os Parquets processados e salva `benchmark_results.json`.
    Quando `merge=True` (padrão), preserva resultados de cenários executados anteriormente
    e grava incrementalmente após cada modelo concluído.
    """
    models_dir.mkdir(parents=True, exist_ok=True)
    out_json = models_dir / "benchmark_results.json"

    target_scenarios = scenarios or list(ALL_SCENARIOS)
    target_methods = methodologies or ["jesus", "lomba", "rezende", "full"]
    target_models = models or list(DEFAULT_FAST_MODELS)

    merged_map: dict[tuple[Any, ...], dict[str, Any]] = {}
    if merge and out_json.exists():
        try:
            existing = json.loads(out_json.read_text(encoding="utf-8"))
            for old_run in existing.get("runs", []):
                merged_map[_run_key(old_run)] = old_run
        except (json.JSONDecodeError, OSError):
            pass

    payload = _write_benchmark_payload(out_json, merged_map)
    for scenario in target_scenarios:
        for method in target_methods:
            pq_path = processed_dir / f"{scenario}_{method}.parquet"
            if not pq_path.exists():
                continue
            df = pl.read_parquet(pq_path)
            for model_name in target_models:
                res = evaluate_dataset(
                    df,
                    model_name,
                    n_splits=n_splits,
                    balanced=balanced,
                    drop_geo_coords=drop_geo_coords,
                )
                res["scenario"] = scenario
                res["methodology"] = method
                res["evaluated_at"] = datetime.now(UTC).isoformat()
                merged_map[_run_key(res)] = res
                payload = _write_benchmark_payload(out_json, merged_map)
                print(
                    f"[{scenario:11s} | {method:7s} | {model_name:19s}] "
                    f"acc={res['accuracy']:.3f}  bal_acc={res['balanced_accuracy']:.3f}  "
                    f"macro_f1={res['macro_f1']:.3f}  ({res['elapsed_seconds']:.1f}s)"
                )

    return payload


def train_and_save_model(
    parquet_path: Path,
    model_name: str,
    output_path: Path,
    *,
    n_splits: int = 5,
    balanced: bool = True,
    drop_geo_coords: bool = False,
    random_state: int = 42,
) -> dict[str, Any]:
    """Avalia via CV, treina o modelo final em 100% dos dados e salva o artefato `.joblib`."""
    df = pl.read_parquet(parquet_path)
    cv_metrics = evaluate_dataset(
        df,
        model_name,
        n_splits=n_splits,
        balanced=balanced,
        drop_geo_coords=drop_geo_coords,
        random_state=random_state,
    )

    x_mat, y_arr, _, feature_cols = prepare_xy_groups(
        df, core_classes_only=True, drop_geo_coords=drop_geo_coords
    )
    pipe = build_pipeline(model_name, balanced=balanced, random_state=random_state)
    t0 = time.perf_counter()
    pipe.fit(x_mat, y_arr)
    fit_s = round(time.perf_counter() - t0, 2)

    importances = _extract_feature_importances(pipe, feature_cols)

    artifact = {
        "model_name": model_name,
        "trained_at": datetime.now(UTC).isoformat(),
        "source_parquet": parquet_path.name,
        "feature_cols": feature_cols,
        "classes": sorted(np.unique(y_arr).tolist()),
        "drop_geo_coords": drop_geo_coords,
        "balanced": balanced,
        "fit_seconds": fit_s,
        "cv_metrics": cv_metrics,
        "top_feature_importances": importances,
        "pipeline": pipe,
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(artifact, output_path, compress=3)

    meta_path = output_path.with_suffix(".meta.json")
    meta_json = {k: v for k, v in artifact.items() if k != "pipeline"}
    meta_path.write_text(json.dumps(meta_json, indent=2, ensure_ascii=False), encoding="utf-8")
    return meta_json


def infer_parquet(model_path: Path, input_path: Path, output_path: Path) -> pl.DataFrame:
    """Carrega um artefato `.joblib` e gera predições + confiança para um Parquet ou CSV."""
    artifact = joblib.load(model_path)
    pipe = artifact["pipeline"]
    feature_cols: list[str] = artifact["feature_cols"]

    df = pl.read_parquet(input_path) if input_path.suffix == ".parquet" else pl.read_csv(input_path)
    missing = [c for c in feature_cols if c not in df.columns]
    if missing:
        raise ValueError(f"Colunas ausentes no arquivo de entrada: {missing}")

    x_mat = df.select(feature_cols).to_numpy().astype(np.float64, copy=True)
    x_mat[~np.isfinite(x_mat)] = np.nan

    preds = pipe.predict(x_mat)
    cols = [pl.Series("predicted_behavior", preds)]

    if hasattr(pipe, "predict_proba"):
        proba = pipe.predict_proba(x_mat)
        cols.append(pl.Series("prediction_confidence", np.max(proba, axis=1).round(4)))

    out_df = df.with_columns(cols)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    if output_path.suffix == ".parquet":
        out_df.write_parquet(output_path)
    else:
        out_df.write_csv(output_path)
    return out_df
