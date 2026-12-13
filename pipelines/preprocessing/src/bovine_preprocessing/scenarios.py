"""Alinhamento temporal (join_asof) e geração dos 6 Cenários da dissertação."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import polars as pl

from .features import add_all_features, select_methodology
from .parsers import normalize_collar_id, parse_apis_file, parse_collar_file

SCENARIOS: dict[str, int | None] = {
    "original": None,
    "expanded": None,
    "reduced_5s": 5,
    "reduced_10s": 10,
    "reduced_20s": 20,
    "reduced_30s": 30,
}

INTERPOLATABLE_COLS: list[str] = [
    "lat",
    "lon",
    "alt_m",
    "gps_speed_kmh",
    "gps_course_deg",
    "ax",
    "ay",
    "az",
    "mx",
    "my",
    "mz",
    "gx",
    "gy",
    "gz",
    "ldr",
]


@dataclass
class AlignmentInfo:
    experiment_id: str
    collar_id: str
    raw_sensor_rows: int
    apis_rows: int
    aligned_rows: int
    time_mode: str


def _pick_best_apis_time_column(collar_df: pl.DataFrame, apis_collar: pl.DataFrame) -> str:
    """
    Escolhe automaticamente entre `timestamp_wall` e `timestamp_utc` do Apis
    maximizando a sobreposição temporal com o relógio do colar.
    """
    c_min = collar_df["timestamp"].min()
    c_max = collar_df["timestamp"].max()
    if c_min is None or c_max is None:
        return "timestamp_wall"

    best_col = "timestamp_wall"
    best_overlap = -1.0
    for col in ("timestamp_wall", "timestamp_utc"):
        a_min = apis_collar[col].min()
        a_max = apis_collar[col].max()
        if a_min is None or a_max is None:
            continue
        start = max(c_min, a_min)
        end = min(c_max, a_max)
        overlap = (end - start).total_seconds()
        if overlap > best_overlap:
            best_overlap = overlap
            best_col = col
    return best_col


def align_collar_with_apis(
    collar_df: pl.DataFrame,
    apis_df: pl.DataFrame,
    experiment_id: str,
    collar_id: str,
    exclude_calibration: bool = True,
) -> tuple[pl.DataFrame, AlignmentInfo]:
    """
    Alinha leituras do colar às anotações do Apis via `join_asof` (backward),
    anexando distância temporal em segundos para as bordas de transição de comportamento.
    """
    norm_id = normalize_collar_id(collar_id)
    apis_collar = apis_df.filter(pl.col("collar_id") == norm_id)
    if exclude_calibration:
        apis_collar = apis_collar.filter(pl.col("behavior") != "Calibração")

    if collar_df.height == 0 or apis_collar.height == 0:
        return (
            pl.DataFrame(),
            AlignmentInfo(experiment_id, norm_id, collar_df.height, apis_collar.height, 0, "none"),
        )

    time_col = _pick_best_apis_time_column(collar_df, apis_collar)

    # Identifica apenas pontos reais de transição de comportamento (run-length)
    apis_sorted = (
        apis_collar.select(
            pl.col(time_col).alias("apis_ts"),
            pl.col("behavior"),
        )
        .sort("apis_ts")
        .unique(subset=["apis_ts"], keep="last", maintain_order=True)
    )

    a_start = apis_sorted["apis_ts"].min()
    a_end = apis_sorted["apis_ts"].max()

    # Calcula timestamp da transição anterior e da próxima mudança de comportamento
    transitions = (
        apis_sorted.with_columns(
            (pl.col("behavior") != pl.col("behavior").shift(1)).fill_null(True).alias("is_change")
        )
        .filter(pl.col("is_change"))
        .with_columns(
            pl.col("apis_ts").alias("prev_transition_ts"),
            pl.col("apis_ts").shift(-1).alias("next_transition_ts"),
        )
        .select(["apis_ts", "behavior", "prev_transition_ts", "next_transition_ts"])
    )

    # Mantém apenas leituras do colar dentro da janela do experimento anotado (+60s após última anotação)
    collar_in_window = collar_df.filter(
        (pl.col("timestamp") >= a_start) & (pl.col("timestamp") <= a_end + pl.duration(seconds=60))
    ).sort("timestamp")

    if collar_in_window.height == 0:
        return (
            pl.DataFrame(),
            AlignmentInfo(experiment_id, norm_id, collar_df.height, apis_collar.height, 0, time_col),
        )

    aligned = collar_in_window.join_asof(
        transitions,
        left_on="timestamp",
        right_on="apis_ts",
        strategy="backward",
    ).filter(pl.col("behavior").is_not_null())

    aligned = aligned.with_columns(
        pl.lit(experiment_id).alias("experiment_id"),
        pl.lit(f"{experiment_id}_{norm_id}").alias("group_id"),
        ((pl.col("timestamp") - pl.col("prev_transition_ts")).dt.total_milliseconds() / 1000.0).alias(
            "seconds_since_transition"
        ),
        (
            (pl.col("next_transition_ts") - pl.col("timestamp")).dt.total_milliseconds() / 1000.0
        )
        .fill_null(9999.0)
        .alias("seconds_to_next_transition"),
    ).drop(["apis_ts", "prev_transition_ts", "next_transition_ts"])

    return (
        aligned,
        AlignmentInfo(experiment_id, norm_id, collar_df.height, apis_collar.height, aligned.height, time_col),
    )


def build_scenario(aligned_df: pl.DataFrame, scenario: str) -> pl.DataFrame:
    """
    Aplica as regras do Cenário (Cap. 6.3.1 da dissertação):
    - `original`: remove linhas com coordenadas GPS ausentes (e IMU ausente quando o formato tem IMU).
    - `expanded`: interpola linearmente lacunas curtas de GPS/IMU dentro de cada `group_id`.
    - `reduced_{5,10,20,30}s`: parte do `original` e descarta registros a menos de `k` segundos
      de qualquer transição de comportamento (reduzindo atraso humano da anotação no Apis).
    """
    if scenario not in SCENARIOS:
        raise ValueError(f"Cenário inválido: {scenario!r}. Opções: {list(SCENARIOS)}")
    if aligned_df.height == 0:
        return aligned_df

    df = aligned_df.sort(["group_id", "timestamp"])

    if scenario == "expanded":
        exprs = [
            pl.col(c).interpolate().over("group_id").alias(c)
            for c in INTERPOLATABLE_COLS
            if c in df.columns
        ]
        df = df.with_columns(exprs).filter(pl.col("lat").is_not_null() & pl.col("lon").is_not_null())
        return df

    # Original e Reduzidos exigem GPS válido (e acelerômetro válido para fontes com IMU)
    has_imu = pl.col("source_format") != "nmea_2013"
    df = df.filter(
        pl.col("lat").is_not_null()
        & pl.col("lon").is_not_null()
        & (~has_imu | (pl.col("ax").is_not_null() & pl.col("ay").is_not_null() & pl.col("az").is_not_null()))
    )

    trim_sec = SCENARIOS[scenario]
    if trim_sec is not None:
        df = df.filter(
            (pl.col("seconds_since_transition") >= float(trim_sec))
            & (pl.col("seconds_to_next_transition") >= float(trim_sec))
        )
    return df


def process_all_experiments(
    raw_dir: Path,
    interim_dir: Path,
    processed_dir: Path,
    scenarios: list[str] | None = None,
    methodologies: list[str] | None = None,
) -> dict[str, Any]:
    """
    Executa o pipeline completo sobre todos os experimentos `exp_*` em `raw_dir`,
    salvando arquivos intermediários alinhados em `interim_dir` e datasets finais Parquet em `processed_dir`.
    """
    interim_dir.mkdir(parents=True, exist_ok=True)
    processed_dir.mkdir(parents=True, exist_ok=True)

    target_scenarios = scenarios or list(SCENARIOS.keys())
    target_methods = methodologies or ["jesus", "lomba", "rezende", "full"]

    aligned_frames: list[pl.DataFrame] = []
    alignment_log: list[dict[str, Any]] = []

    for exp_dir in sorted(raw_dir.glob("exp_*")):
        if not exp_dir.is_dir():
            continue
        apis_path = exp_dir / "Apis.csv"
        if not apis_path.exists():
            continue

        collar_paths = sorted(exp_dir.glob("Colar*.csv"))
        default_collar = normalize_collar_id(collar_paths[0].stem) if collar_paths else "Colar01"
        apis_df = parse_apis_file(apis_path, default_collar=default_collar)

        for colar_path in collar_paths:
            cid = normalize_collar_id(colar_path.stem)
            collar_df = parse_collar_file(colar_path, collar_id=cid)
            aligned, info = align_collar_with_apis(collar_df, apis_df, exp_dir.name, cid)
            alignment_log.append(info.__dict__)
            if aligned.height > 0:
                aligned_frames.append(aligned)

    if not aligned_frames:
        return {"total_aligned_rows": 0, "alignments": alignment_log, "outputs": []}

    combined_interim = pl.concat(aligned_frames, how="vertical_relaxed").sort(["group_id", "timestamp"])
    interim_path = interim_dir / "aligned_all.parquet"
    combined_interim.write_parquet(interim_path)

    outputs: list[dict[str, Any]] = []
    for scenario in target_scenarios:
        scen_df = build_scenario(combined_interim, scenario)
        if scen_df.height == 0:
            continue
        feat_df = add_all_features(scen_df)
        for method in target_methods:
            # Lomba / Rezende / Full requerem IMU -> filtra linhas com acelerômetro presente
            sub_df = feat_df
            if method in ("lomba", "rezende", "full"):
                sub_df = sub_df.filter(pl.col("ax").is_not_null())
            out_df = select_methodology(sub_df, method)
            out_path = processed_dir / f"{scenario}_{method}.parquet"
            out_df.write_parquet(out_path)
            outputs.append(
                {
                    "scenario": scenario,
                    "methodology": method,
                    "rows": out_df.height,
                    "groups": out_df["group_id"].n_unique(),
                    "path": str(out_path),
                }
            )

    summary = {
        "total_aligned_rows": combined_interim.height,
        "total_groups": combined_interim["group_id"].n_unique(),
        "behavior_counts": dict(
            combined_interim.group_by("behavior").len().sort("len", descending=True).iter_rows()
        ),
        "alignments": alignment_log,
        "outputs": outputs,
    }
    (processed_dir / "preprocessing_summary.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return summary
