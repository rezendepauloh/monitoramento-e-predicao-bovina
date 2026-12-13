"""API FastAPI para servir métricas do benchmark, metadados dos modelos e trajetórias GPS/IMU."""

from __future__ import annotations

import json
from importlib.metadata import PackageNotFoundError
from importlib.metadata import version as pkg_version
from pathlib import Path
from typing import Any

import polars as pl
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles


def _default_data_dir() -> Path:
    parents = Path(__file__).resolve().parents
    if len(parents) > 4:
        return parents[4] / "data"
    return Path("/data")


def _load_json_if_exists(path: Path) -> dict[str, Any] | None:
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def _load_dataset(data_dir: Path, scenario: str = "original", methodology: str = "full") -> tuple[pl.DataFrame, str]:
    pq = data_dir / "processed" / f"{scenario}_{methodology}.parquet"
    if pq.exists():
        return pl.read_parquet(pq), pq.name
    sample = data_dir / "sample" / "sample_processed.csv"
    if sample.exists():
        return pl.read_csv(sample), sample.name
    raise HTTPException(
        status_code=404,
        detail="Nenhum dataset processado encontrado. Rode `bovine-preprocess run` primeiro.",
    )


def _read_app_version() -> str:
    parents = Path(__file__).resolve().parents
    for idx in (4, 3, 2):
        if len(parents) > idx:
            vf = parents[idx] / "VERSION"
            if vf.exists():
                return vf.read_text(encoding="utf-8").strip()
    try:
        return pkg_version("bovine-dashboard")
    except PackageNotFoundError:
        return "1.0.0"


def create_app(data_dir: Path | None = None, static_dir: Path | None = None) -> FastAPI:
    resolved_data = data_dir if data_dir is not None else _default_data_dir()
    resolved_static = static_dir or (Path(__file__).resolve().parents[2] / "static")
    app_version = _read_app_version()

    app = FastAPI(
        title="Monitoramento e Predição Bovina — Dashboard",
        version=app_version,
    )

    @app.get("/api/overview")
    def get_overview() -> dict[str, Any]:
        prep = _load_json_if_exists(resolved_data / "processed" / "preprocessing_summary.json")
        bench = _load_json_if_exists(resolved_data / "models" / "benchmark_results.json")

        # Carrega metadados do modelo salvo mais recente (para feature importances)
        meta_files = sorted((resolved_data / "models").glob("*.meta.json")) if (resolved_data / "models").exists() else []
        model_meta = _load_json_if_exists(meta_files[-1]) if meta_files else None

        return {
            "version": app_version,
            "has_preprocessing": prep is not None,
            "has_benchmark": bench is not None,
            "preprocessing": {
                "total_aligned_rows": prep.get("total_aligned_rows", 0) if prep else 0,
                "total_groups": prep.get("total_groups", 0) if prep else 0,
                "behavior_counts": prep.get("behavior_counts", {}) if prep else {},
                "datasets_count": len(prep.get("outputs", [])) if prep else 0,
            },
            "benchmark": {
                "generated_at": bench.get("generated_at") if bench else None,
                "total_runs": bench.get("total_runs", 0) if bench else 0,
                "best_run": bench.get("best_run") if bench else None,
            },
            "feature_importances": model_meta.get("top_feature_importances", []) if model_meta else [],
            "saved_model": {
                "model_name": model_meta.get("model_name"),
                "source_parquet": model_meta.get("source_parquet"),
                "fit_seconds": model_meta.get("fit_seconds"),
            }
            if model_meta
            else None,
        }

    @app.get("/api/benchmark")
    def get_benchmark(
        scenario: str | None = Query(default=None),
        methodology: str | None = Query(default=None),
    ) -> dict[str, Any]:
        bench = _load_json_if_exists(resolved_data / "models" / "benchmark_results.json")
        if not bench:
            return {"runs": [], "scenarios": [], "methodologies": []}

        all_runs = bench.get("runs", [])
        scenarios = sorted({r.get("scenario", "") for r in all_runs if r.get("scenario")})
        methodologies = sorted({r.get("methodology", "") for r in all_runs if r.get("methodology")})

        filtered = [
            r
            for r in all_runs
            if (not scenario or r.get("scenario") == scenario)
            and (not methodology or r.get("methodology") == methodology)
        ]
        return {
            "runs": filtered,
            "scenarios": scenarios,
            "methodologies": methodologies,
        }

    @app.get("/api/groups")
    def get_groups(
        scenario: str = Query(default="original"),
        methodology: str = Query(default="full"),
    ) -> dict[str, Any]:
        df, source = _load_dataset(resolved_data, scenario, methodology)
        grp_stats = (
            df.group_by("group_id")
            .agg(
                pl.len().alias("rows"),
                pl.col("behavior").n_unique().alias("behaviors"),
            )
            .sort("group_id")
        )
        return {
            "source": source,
            "groups": grp_stats.to_dicts(),
        }

    @app.get("/api/series")
    def get_series(
        group_id: str = Query(...),
        scenario: str = Query(default="original"),
        methodology: str = Query(default="full"),
        max_points: int = Query(default=1200, ge=50, le=5000),
    ) -> dict[str, Any]:
        df, source = _load_dataset(resolved_data, scenario, methodology)
        sub = df.filter(pl.col("group_id") == group_id).sort("timestamp")
        if sub.height == 0:
            raise HTTPException(status_code=404, detail=f"Grupo não encontrado: {group_id}")

        total_rows = sub.height
        step = max(1, total_rows // max_points)
        sampled = sub.gather_every(step)

        wanted = [
            "timestamp",
            "behavior",
            "lat",
            "lon",
            "speed_mps",
            "acc_mag",
            "gyro_mag",
            "odba",
        ]
        present = [c for c in wanted if c in sampled.columns]
        rows = sampled.select(present).to_dicts()
        for r in rows:
            if "timestamp" in r and r["timestamp"] is not None:
                r["timestamp"] = str(r["timestamp"])

        return {
            "source": source,
            "group_id": group_id,
            "total_rows": total_rows,
            "returned_rows": len(rows),
            "points": rows,
        }

    if resolved_static.exists():
        app.mount("/static", StaticFiles(directory=str(resolved_static)), name="static")

        @app.get("/")
        def serve_index() -> FileResponse:
            return FileResponse(resolved_static / "index.html")

    return app
