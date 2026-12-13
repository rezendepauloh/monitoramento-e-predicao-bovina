"""Testes unitários e de integração do pipeline de predição."""

from pathlib import Path

import numpy as np
import polars as pl

from bovine_prediction.evaluate import CORE_BEHAVIORS, evaluate_dataset
from bovine_prediction.trainer import infer_parquet, run_benchmark, train_and_save_model


def _make_synthetic_dataset(n_groups: int = 6, rows_per_group: int = 60) -> pl.DataFrame:
    rng = np.random.default_rng(42)
    rows = []
    for g in range(n_groups):
        group_id = f"exp_{g + 1:02d}_Colar01"
        for i in range(rows_per_group):
            cls_idx = i % len(CORE_BEHAVIORS)
            behavior = CORE_BEHAVIORS[cls_idx]
            rows.append(
                {
                    "experiment_id": f"exp_{g + 1:02d}",
                    "collar_id": "Colar01",
                    "group_id": group_id,
                    "behavior": behavior,
                    "lat": -20.44 + rng.normal(0, 0.001),
                    "lon": -54.72 + rng.normal(0, 0.001),
                    "ax": cls_idx * 2000.0 + rng.normal(0, 150.0),
                    "ay": -cls_idx * 1000.0 + rng.normal(0, 150.0),
                    "az": 16000.0 + rng.normal(0, 200.0),
                    "odba": cls_idx * 500.0 + rng.uniform(0, 50.0),
                    "speed_mps": 0.1 * cls_idx + rng.uniform(0, 0.05),
                }
            )
    return pl.DataFrame(rows)


def test_evaluate_dataset_with_stratified_group_kfold() -> None:
    df = _make_synthetic_dataset()
    res = evaluate_dataset(df, "random_forest", n_splits=3, drop_geo_coords=True)
    assert res["n_groups"] == 6
    assert res["n_splits"] == 3
    assert "lat" not in res["features"]
    assert res["accuracy"] > 0.85
    assert res["macro_f1"] > 0.85
    assert len(res["confusion_matrix"]) == len(CORE_BEHAVIORS)


def test_train_save_and_infer_roundtrip(tmp_path: Path) -> None:
    df = _make_synthetic_dataset()
    pq_path = tmp_path / "original_full.parquet"
    df.write_parquet(pq_path)

    model_path = tmp_path / "model.joblib"
    meta = train_and_save_model(pq_path, "hist_gb", model_path, n_splits=3, drop_geo_coords=True)
    assert model_path.exists()
    assert model_path.with_suffix(".meta.json").exists()
    assert meta["cv_metrics"]["accuracy"] > 0.80

    out_path = tmp_path / "preds.parquet"
    pred_df = infer_parquet(model_path, pq_path, out_path)
    assert out_path.exists()
    assert "predicted_behavior" in pred_df.columns
    assert "prediction_confidence" in pred_df.columns
    assert pred_df.height == df.height


def test_benchmark_merges_scenarios_incrementally(tmp_path: Path) -> None:
    proc = tmp_path / "processed"
    models = tmp_path / "models"
    proc.mkdir()
    df = _make_synthetic_dataset()
    df.write_parquet(proc / "original_full.parquet")
    df.write_parquet(proc / "expanded_full.parquet")

    r1 = run_benchmark(proc, models, scenarios=["original"], methodologies=["full"], models=["decision_tree"], n_splits=3)
    assert r1["total_runs"] == 1

    r2 = run_benchmark(proc, models, scenarios=["expanded"], methodologies=["full"], models=["decision_tree"], n_splits=3)
    assert r2["total_runs"] == 2
    scenarios_saved = {r["scenario"] for r in r2["runs"]}
    assert scenarios_saved == {"original", "expanded"}
