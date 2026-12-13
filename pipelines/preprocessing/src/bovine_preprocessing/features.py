"""Engenharia de atributos vetorizada (Polars + NumPy) para as metodologias Jesus, Lomba e Rezende."""

from __future__ import annotations

import numpy as np
import polars as pl

EARTH_RADIUS_M = 6_371_000.0

# Grupos de colunas correspondentes às Tabelas 7, 8 e 9 da dissertação
JESUS_FEATURES: list[str] = [
    "lat",
    "lon",
    "gps_speed_kmh",
    "gps_course_deg",
    "dt_s",
    "distance_m",
    "speed_mps",
    "accel_mps2",
    "heading_deg",
    "turn_angle_deg",
    "movement_type_code",
    "pct_sem_movimento",
    "pct_para_frente",
    "pct_direita",
    "pct_esquerda",
    "pct_para_tras",
    "cum_distance_m",
    "max_speed_mps",
    "min_speed_mps",
    "mean_speed_mps",
    "max_accel_mps2",
    "mean_accel_mps2",
]

LOMBA_FEATURES: list[str] = [
    "lat",
    "lon",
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
]

MODERN_IMU_FEATURES: list[str] = [
    "acc_mag",
    "gyro_mag",
    "mag_mag",
    "pitch_deg",
    "roll_deg",
    "odba",
    "acc_mag_std_10",
    "gyro_mag_mean_10",
    "speed_mps_mean_10",
]

META_COLUMNS: list[str] = [
    "experiment_id",
    "collar_id",
    "group_id",
    "timestamp",
    "behavior",
    "source_format",
]


def _compute_kinematics_numpy(
    ts_ms: np.ndarray,
    lat: np.ndarray,
    lon: np.ndarray,
) -> dict[str, np.ndarray]:
    """Calcula atributos cinemáticos (Haversine, rumo, curva, velocidade, aceleração e proporções)."""
    n = len(ts_ms)
    if n == 0:
        empty = np.array([], dtype=np.float64)
        return {
            "dt_s": empty,
            "distance_m": empty,
            "speed_mps": empty,
            "accel_mps2": empty,
            "heading_deg": empty,
            "turn_angle_deg": empty,
            "movement_type_code": np.array([], dtype=np.int32),
            "pct_sem_movimento": empty,
            "pct_para_frente": empty,
            "pct_direita": empty,
            "pct_esquerda": empty,
            "pct_para_tras": empty,
            "cum_distance_m": empty,
            "max_speed_mps": empty,
            "min_speed_mps": empty,
            "mean_speed_mps": empty,
            "max_accel_mps2": empty,
            "mean_accel_mps2": empty,
        }

    dt_s = np.zeros(n, dtype=np.float64)
    if n > 1:
        dt_s[1:] = np.maximum((ts_ms[1:] - ts_ms[:-1]) / 1000.0, 0.0)

    lat_rad = np.radians(lat)
    lon_rad = np.radians(lon)

    distance_m = np.zeros(n, dtype=np.float64)
    heading_deg = np.zeros(n, dtype=np.float64)

    if n > 1:
        dlat = lat_rad[1:] - lat_rad[:-1]
        dlon = lon_rad[1:] - lon_rad[:-1]
        valid = np.isfinite(dlat) & np.isfinite(dlon)

        a = np.sin(dlat / 2.0) ** 2 + np.cos(lat_rad[:-1]) * np.cos(lat_rad[1:]) * np.sin(dlon / 2.0) ** 2
        a = np.clip(a, 0.0, 1.0)
        dist = 2.0 * EARTH_RADIUS_M * np.arcsin(np.sqrt(a))
        # Descarta saltos absurdos de GPS (> 50 m/s para bovinos)
        dist = np.where(valid & (dist < 500.0), dist, 0.0)
        distance_m[1:] = dist

        y = np.sin(dlon) * np.cos(lat_rad[1:])
        x = np.cos(lat_rad[:-1]) * np.sin(lat_rad[1:]) - np.sin(lat_rad[:-1]) * np.cos(lat_rad[1:]) * np.cos(dlon)
        brng = (np.degrees(np.arctan2(y, x)) + 360.0) % 360.0
        heading_deg[1:] = np.where(valid & (dist > 0.05), brng, 0.0)

    speed_mps = np.where(dt_s > 0.0, distance_m / np.where(dt_s > 0.0, dt_s, 1.0), 0.0)
    # Limita outliers extremos de GPS (> 15 m/s = 54 km/h)
    speed_mps = np.clip(speed_mps, 0.0, 15.0)

    accel_mps2 = np.zeros(n, dtype=np.float64)
    if n > 1:
        dv = speed_mps[1:] - speed_mps[:-1]
        accel_mps2[1:] = np.where(dt_s[1:] > 0.0, dv / np.where(dt_s[1:] > 0.0, dt_s[1:], 1.0), 0.0)
    accel_mps2 = np.clip(accel_mps2, -15.0, 15.0)

    # Ângulo relativo de mudança de direção (-180..180)
    turn_angle_deg = np.zeros(n, dtype=np.float64)
    if n > 1:
        diff = (heading_deg[1:] - heading_deg[:-1] + 180.0) % 360.0 - 180.0
        turn_angle_deg[1:] = np.where(distance_m[1:] > 0.05, diff, 0.0)

    # Classificação direcional (Metodologia Jesus):
    # 0 = Sem movimento, 1 = Para frente, 2 = Direita, 3 = Esquerda, 4 = Para trás
    mov = np.zeros(n, dtype=np.int32)
    moving = distance_m >= 0.15
    abs_turn = np.abs(turn_angle_deg)
    mov = np.where(moving & (abs_turn <= 45.0), 1, mov)
    mov = np.where(moving & (turn_angle_deg > 45.0) & (turn_angle_deg <= 135.0), 2, mov)
    mov = np.where(moving & (turn_angle_deg < -45.0) & (turn_angle_deg >= -135.0), 3, mov)
    mov = np.where(moving & (abs_turn > 135.0), 4, mov)

    idx = np.arange(1, n + 1, dtype=np.float64)
    pct_sem = np.cumsum(mov == 0) / idx
    pct_frente = np.cumsum(mov == 1) / idx
    pct_dir = np.cumsum(mov == 2) / idx
    pct_esq = np.cumsum(mov == 3) / idx
    pct_tras = np.cumsum(mov == 4) / idx

    cum_distance_m = np.cumsum(distance_m)
    max_speed_mps = np.maximum.accumulate(speed_mps)
    min_speed_mps = np.minimum.accumulate(speed_mps)
    mean_speed_mps = np.cumsum(speed_mps) / idx
    abs_accel = np.abs(accel_mps2)
    max_accel_mps2 = np.maximum.accumulate(abs_accel)
    mean_accel_mps2 = np.cumsum(abs_accel) / idx

    return {
        "dt_s": dt_s,
        "distance_m": distance_m,
        "speed_mps": speed_mps,
        "accel_mps2": accel_mps2,
        "heading_deg": heading_deg,
        "turn_angle_deg": turn_angle_deg,
        "movement_type_code": mov,
        "pct_sem_movimento": pct_sem,
        "pct_para_frente": pct_frente,
        "pct_direita": pct_dir,
        "pct_esquerda": pct_esq,
        "pct_para_tras": pct_tras,
        "cum_distance_m": cum_distance_m,
        "max_speed_mps": max_speed_mps,
        "min_speed_mps": min_speed_mps,
        "mean_speed_mps": mean_speed_mps,
        "max_accel_mps2": max_accel_mps2,
        "mean_accel_mps2": mean_accel_mps2,
    }


def add_all_features(df: pl.DataFrame) -> pl.DataFrame:
    """
    Adiciona atributos cinemáticos (Jesus), magnitudes/orientação de IMU (Lomba + ODBA/pitch/roll)
    e estatísticas em janela deslizante (10 amostras) preservando isolamento por `group_id`.
    """
    if df.height == 0:
        return df

    df = df.sort(["group_id", "timestamp"])

    # Calcula cinemática GPS isoladamente por grupo (experimento + colar)
    parts: list[pl.DataFrame] = []
    for _, grp in df.group_by("group_id", maintain_order=True):
        ts_ms = grp["timestamp"].dt.epoch("ms").to_numpy()
        lat = grp["lat"].fill_null(np.nan).to_numpy().astype(np.float64)
        lon = grp["lon"].fill_null(np.nan).to_numpy().astype(np.float64)
        kin = _compute_kinematics_numpy(ts_ms, lat, lon)
        kin_df = pl.DataFrame(kin)
        parts.append(pl.concat([grp, kin_df], how="horizontal"))

    out = pl.concat(parts, how="vertical")

    # Atributos físicos de IMU em Polars (totalmente vetorizado em Rust)
    ax = pl.col("ax").cast(pl.Float64)
    ay = pl.col("ay").cast(pl.Float64)
    az = pl.col("az").cast(pl.Float64)
    gx = pl.col("gx").cast(pl.Float64)
    gy = pl.col("gy").cast(pl.Float64)
    gz = pl.col("gz").cast(pl.Float64)
    mx = pl.col("mx").cast(pl.Float64)
    my = pl.col("my").cast(pl.Float64)
    mz = pl.col("mz").cast(pl.Float64)

    out = out.with_columns(
        (ax.pow(2) + ay.pow(2) + az.pow(2)).sqrt().alias("acc_mag"),
        (gx.pow(2) + gy.pow(2) + gz.pow(2)).sqrt().alias("gyro_mag"),
        (mx.pow(2) + my.pow(2) + mz.pow(2)).sqrt().alias("mag_mag"),
        (pl.arctan2(-ax, (ay.pow(2) + az.pow(2)).sqrt()) * (180.0 / np.pi)).alias("pitch_deg"),
        (pl.arctan2(ay, az) * (180.0 / np.pi)).alias("roll_deg"),
    )

    # ODBA (Overall Dynamic Body Acceleration) + janelamento de 10 amostras por grupo
    out = out.with_columns(
        (
            (ax - ax.rolling_mean(window_size=10, min_samples=1).over("group_id")).abs()
            + (ay - ay.rolling_mean(window_size=10, min_samples=1).over("group_id")).abs()
            + (az - az.rolling_mean(window_size=10, min_samples=1).over("group_id")).abs()
        ).alias("odba"),
        pl.col("acc_mag")
        .rolling_std(window_size=10, min_samples=2)
        .over("group_id")
        .fill_null(0.0)
        .alias("acc_mag_std_10"),
        pl.col("gyro_mag")
        .rolling_mean(window_size=10, min_samples=1)
        .over("group_id")
        .alias("gyro_mag_mean_10"),
        pl.col("speed_mps")
        .rolling_mean(window_size=10, min_samples=1)
        .over("group_id")
        .alias("speed_mps_mean_10"),
    )

    return out


def select_methodology(df: pl.DataFrame, methodology: str) -> pl.DataFrame:
    """Seleciona o subconjunto de colunas correspondente à metodologia escolhida."""
    method = methodology.lower().strip()
    if method == "jesus":
        feature_cols = JESUS_FEATURES
    elif method == "lomba":
        feature_cols = LOMBA_FEATURES
    elif method == "rezende":
        feature_cols = list(dict.fromkeys(LOMBA_FEATURES + JESUS_FEATURES))
    elif method == "full":
        feature_cols = list(dict.fromkeys(LOMBA_FEATURES + JESUS_FEATURES + MODERN_IMU_FEATURES))
    else:
        raise ValueError(f"Metodologia desconhecida: {methodology!r}. Use jesus, lomba, rezende ou full.")

    cols = [c for c in META_COLUMNS + feature_cols if c in df.columns]
    return df.select(cols)
