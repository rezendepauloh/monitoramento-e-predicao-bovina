"""Parsers unificados para logs de colares (2013–2018 + $BOV2) e anotações do Apis (legado + v2)."""

from __future__ import annotations

import re
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import polars as pl

# Mapeamento canônico dos comportamentos da dissertação (Cap. 5/6)
BEHAVIOR_ALIASES: dict[str, str] = {
    "andando": "Andando",
    "comendo": "Comendo/Procurando",
    "comendo/procurando": "Comendo/Procurando",
    "deitado": "Deitado (parado)",
    "deitado (parado)": "Deitado (parado)",
    "empe": "Em pé (parado)",
    "em pe": "Em pé (parado)",
    "em pe (parado)": "Em pé (parado)",
    "em pé (parado)": "Em pé (parado)",
    "bebendo agua": "Bebendo água",
    "bebendo água": "Bebendo água",
    "ruminando (deitado)": "Ruminando (Deitado)",
    "ruminando (em pe)": "Ruminando (Em pé)",
    "ruminando (em pé)": "Ruminando (Em pé)",
    "calibracao": "Calibração",
    "calibração": "Calibração",
}

_COLLAR_NUM_RE = re.compile(r"(\d+)")
_TZ_OFFSET_RE = re.compile(r"(?:GMT|VET)\s*([+-])(\d{2}):?(\d{2})", re.IGNORECASE)
_DATETIME_RE = re.compile(r"(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})")
_NMEA_TAG_RE = re.compile(r"\$(?:LAGM|GPGGA|GPRMC|GPVTG|GPGSA|BOV2),[^\r\n]*")


def _fix_mojibake(text: str) -> str:
    """Corrige texto UTF-8 lido incorretamente como Latin-1 (ex.: 'Em pÃ©' -> 'Em pé')."""
    if "Ã" in text or "Â" in text:
        try:
            return text.encode("latin-1").decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            pass
    return text


def normalize_behavior(raw: str) -> str:
    """Padroniza rótulos de comportamento corrigindo encoding e abreviações históricas."""
    cleaned = _fix_mojibake(raw).strip()
    key = cleaned.lower()
    if key in BEHAVIOR_ALIASES:
        return BEHAVIOR_ALIASES[key]
    # Fallback sem acentos simples
    ascii_key = (
        key.replace("é", "e")
        .replace("ê", "e")
        .replace("á", "a")
        .replace("ã", "a")
        .replace("ç", "c")
        .replace("í", "i")
    )
    return BEHAVIOR_ALIASES.get(ascii_key, cleaned)


def normalize_collar_id(raw: str) -> str:
    """Normaliza identificadores de colar ('Colar 04', 'Colar04', '4') para 'Colar04'."""
    m = _COLLAR_NUM_RE.search(raw.strip())
    if not m:
        return raw.strip()
    return f"Colar{int(m.group(1)):02d}"


def _safe_float(val: str | None) -> float | None:
    if val is None:
        return None
    s = val.strip()
    if not s:
        return None
    # Remove sufixo de checksum NMEA (*XX) se presente
    if "*" in s:
        s = s.split("*", 1)[0].strip()
    try:
        return float(s)
    except ValueError:
        return None


def _safe_int(val: str | None) -> int | None:
    f = _safe_float(val)
    if f is None:
        return None
    return round(f)


def _nmea_deg_to_decimal(coord_str: str, hemi: str) -> float | None:
    """Converte latitude/longitude NMEA (DDMM.MMMM / DDDMM.MMMM) para graus decimais."""
    val = _safe_float(coord_str)
    if val is None or val == 0.0:
        return None
    hemi = hemi.strip().upper()
    if hemi not in ("N", "S", "E", "W"):
        return None
    deg = int(val // 100)
    minutes = val - deg * 100
    dec = deg + minutes / 60.0
    if hemi in ("S", "W"):
        dec = -dec
    return dec


def verify_xor_checksum(line: str) -> bool:
    """Valida checksum XOR estilo NMEA (`<payload>*XX`) usado no protocolo `$BOV2`."""
    star = line.rfind("*")
    if star <= 0 or star + 3 > len(line):
        return False
    hex_str = line[star + 1 : star + 3]
    try:
        expected = int(hex_str, 16)
    except ValueError:
        return False
    cs = 0
    for ch in line[:star].encode("ascii", errors="ignore"):
        cs ^= ch
    return cs == expected


def parse_apis_file(path: Path, default_collar: str = "Colar01") -> pl.DataFrame:
    """Lê arquivos `Apis.csv` legados (2013, 2015, 2017, 2018) ou CSV v2 do novo `apps/collector`."""
    raw_bytes = path.read_bytes()
    try:
        text = raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        text = raw_bytes.decode("latin-1", errors="replace")

    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    if not lines:
        return _empty_apis_df()

    # Formato moderno v2 (`apps/collector`): cabeçalho CSV com vírgula
    if lines[0].startswith("seq,iso_timestamp,"):
        df = pl.read_csv(path)
        records: list[dict[str, Any]] = []
        for row in df.iter_rows(named=True):
            dt = datetime.fromisoformat(str(row["iso_timestamp"]))
            dt_utc = dt.astimezone(UTC).replace(tzinfo=None)
            records.append(
                {
                    "collar_id": normalize_collar_id(str(row["collar_id"])),
                    "timestamp_wall": dt_utc,
                    "timestamp_utc": dt_utc,
                    "tz_offset_min": 0,
                    "behavior": normalize_behavior(str(row["behavior"])),
                }
            )
        return _records_to_apis_df(records)

    # Formatos legados delimitados por ';'
    records = []
    for line in lines:
        parts = [p.strip() for p in line.split(";")]
        # Remove trailing vazio causado por ';' no fim da linha (2013)
        while parts and parts[-1] == "":
            parts.pop()
        if len(parts) < 3:
            continue

        collar_id = default_collar
        ts_str = ""
        behavior_raw = ""

        if len(parts) >= 7:
            # 2017 / 2018: Colar 01;lat;lon;epoch;YYYY-MM-DD HH:MM:SS GMT-04:00-0400;Cor;Comportamento
            collar_id = normalize_collar_id(parts[0])
            ts_str = parts[4]
            behavior_raw = parts[6]
        elif len(parts) == 4:
            # 2015: Colar 04;YYYY-MM-DD HH:MM:SS GMT-04:00-0400;4(azul);Comportamento
            collar_id = normalize_collar_id(parts[0])
            ts_str = parts[1]
            behavior_raw = parts[3]
        elif len(parts) == 3:
            # 2013: epoch;YYYY-MM-DD HH:MM:SS VET-0430;Comportamento
            ts_str = parts[1]
            behavior_raw = parts[2]
        else:
            continue

        m_dt = _DATETIME_RE.search(ts_str)
        if not m_dt:
            continue
        dt_wall = datetime.strptime(m_dt.group(1), "%Y-%m-%d %H:%M:%S")

        tz_min = 0
        m_tz = _TZ_OFFSET_RE.search(ts_str)
        if m_tz:
            sign = 1 if m_tz.group(1) == "+" else -1
            tz_min = sign * (int(m_tz.group(2)) * 60 + int(m_tz.group(3)))

        # Converte local -> UTC subtraindo offset (ex.: -240 min => soma 4h)
        dt_utc = datetime.fromtimestamp(dt_wall.replace(tzinfo=UTC).timestamp() - tz_min * 60, tz=UTC).replace(tzinfo=None)
        behavior = normalize_behavior(behavior_raw)
        if not behavior:
            continue

        records.append(
            {
                "collar_id": collar_id,
                "timestamp_wall": dt_wall,
                "timestamp_utc": dt_utc,
                "tz_offset_min": tz_min,
                "behavior": behavior,
            }
        )

    return _records_to_apis_df(records)


def _empty_apis_df() -> pl.DataFrame:
    return pl.DataFrame(
        schema={
            "collar_id": pl.String,
            "timestamp_wall": pl.Datetime("ms"),
            "timestamp_utc": pl.Datetime("ms"),
            "tz_offset_min": pl.Int32,
            "behavior": pl.String,
        }
    )


def _records_to_apis_df(records: list[dict[str, Any]]) -> pl.DataFrame:
    if not records:
        return _empty_apis_df()
    return (
        pl.DataFrame(
            records,
            schema={
                "collar_id": pl.String,
                "timestamp_wall": pl.Datetime("ms"),
                "timestamp_utc": pl.Datetime("ms"),
                "tz_offset_min": pl.Int32,
                "behavior": pl.String,
            },
        )
        .sort(["collar_id", "timestamp_wall"])
    )


def _empty_collar_df() -> pl.DataFrame:
    return pl.DataFrame(
        schema={
            "collar_id": pl.String,
            "timestamp": pl.Datetime("ms"),
            "lat": pl.Float64,
            "lon": pl.Float64,
            "alt_m": pl.Float64,
            "gps_speed_kmh": pl.Float64,
            "gps_course_deg": pl.Float64,
            "hdop": pl.Float64,
            "sats": pl.Int32,
            "ax": pl.Float64,
            "ay": pl.Float64,
            "az": pl.Float64,
            "mx": pl.Float64,
            "my": pl.Float64,
            "mz": pl.Float64,
            "gx": pl.Float64,
            "gy": pl.Float64,
            "gz": pl.Float64,
            "ldr": pl.Float64,
            "source_format": pl.String,
        }
    )


def _parse_hhmmss(time_str: str) -> tuple[int, int, int, int] | None:
    s = time_str.strip()
    if not s:
        return None
    whole, dot, frac = s.partition(".")
    if len(whole) < 5 or len(whole) > 6 or not whole.isdigit():
        return None
    whole = whole.zfill(6)
    try:
        hh = int(whole[0:2])
        mm = int(whole[2:4])
        ss = int(whole[4:6])
        ms = int(frac[:3].ljust(3, "0")) if dot and frac[:3].isdigit() else 0
        if not (0 <= hh <= 23 and 0 <= mm <= 59 and 0 <= ss <= 59):
            return None
        return hh, mm, ss, ms
    except ValueError:
        return None


def _parse_ddmmyy(date_str: str) -> tuple[int, int, int] | None:
    s = date_str.strip().replace("-", "").replace("/", "")
    # Excel frequentemente remove o zero à esquerda de datas NMEA DDMMYY (ex.: '010715' -> '10715')
    if len(s) == 5 and s.isdigit():
        s = s.zfill(6)
    if len(s) != 6 or not s.isdigit():
        return None
    try:
        dd = int(s[0:2])
        mm = int(s[2:4])
        yy = int(s[4:6])
        year = 2000 + yy
        # Ignora data de cold-boot padrão do SparkFun Venus GPS (28/06/2006)
        if year < 2012 or not (1 <= mm <= 12 and 1 <= dd <= 31):
            return None
        return year, mm, dd
    except ValueError:
        return None


def parse_collar_file(path: Path, collar_id: str | None = None) -> pl.DataFrame:
    """
    Lê e higieniza logs de qualquer geração de colar:
    - `$BOV2` (novo firmware refatorado em `firmware/collar/` com checksum XOR)
    - `v10_2018` (`INICIO / INFO / $GPS / $Acel / $Magn / $Giro`)
    - `lagm_2015_2017` (`$LAGM` + NMEA `$GPGGA/$GPRMC/$GPVTG`, inclusive com lixo binário antes das tags)
    - `nmea_2013` (somente sentenças NMEA GPS)
    """
    inferred_collar = normalize_collar_id(collar_id or path.stem)
    raw_bytes = path.read_bytes()
    text = raw_bytes.decode("latin-1", errors="replace")
    lines = text.splitlines()

    # Detecta formato pelo início do arquivo
    head_sample = "\n".join(lines[:40])
    if "$BOV2," in head_sample or "#BOV2," in head_sample:
        return _parse_bov2_lines(lines, inferred_collar)
    if "$Acel," in head_sample or "$GPS," in head_sample:
        return _parse_v10_2018_lines(lines, inferred_collar)
    return _parse_lagm_nmea_lines(lines, inferred_collar)


def _parse_bov2_lines(lines: list[str], default_collar: str) -> pl.DataFrame:
    rows: list[dict[str, Any]] = []
    for raw in lines:
        line = raw.strip()
        if not line.startswith("$BOV2,"):
            continue
        if not verify_xor_checksum(line):
            continue
        payload = line.rsplit("*", 1)[0]
        parts = payload.split(",")
        if len(parts) < 23:
            continue
        date_s, time_s = parts[4].strip(), parts[5].strip()
        if date_s == "0000-00-00":
            continue
        try:
            dt = datetime.strptime(f"{date_s} {time_s}", "%Y-%m-%d %H:%M:%S")
        except ValueError:
            continue
        if dt.year < 2012:
            continue

        speed_mps = _safe_float(parts[9])
        rows.append(
            {
                "collar_id": normalize_collar_id(parts[3]) or default_collar,
                "timestamp": dt,
                "lat": _safe_float(parts[6]),
                "lon": _safe_float(parts[7]),
                "alt_m": _safe_float(parts[8]),
                "gps_speed_kmh": speed_mps * 3.6 if speed_mps is not None else None,
                "gps_course_deg": None,
                "hdop": _safe_float(parts[10]),
                "sats": _safe_int(parts[11]),
                "ax": _safe_float(parts[12]),
                "ay": _safe_float(parts[13]),
                "az": _safe_float(parts[14]),
                "mx": _safe_float(parts[15]),
                "my": _safe_float(parts[16]),
                "mz": _safe_float(parts[17]),
                "gx": _safe_float(parts[18]),
                "gy": _safe_float(parts[19]),
                "gz": _safe_float(parts[20]),
                "ldr": _safe_float(parts[21]),
                "source_format": "bov2",
            }
        )
    return _rows_to_collar_df(rows)


def _parse_v10_2018_lines(lines: list[str], default_collar: str) -> pl.DataFrame:
    rows: list[dict[str, Any]] = []
    block: dict[str, Any] = {}

    def flush() -> None:
        nonlocal block
        if block.get("timestamp") is not None:
            rows.append(
                {
                    "collar_id": block.get("collar_id", default_collar),
                    "timestamp": block["timestamp"],
                    "lat": block.get("lat"),
                    "lon": block.get("lon"),
                    "alt_m": block.get("alt_m"),
                    "gps_speed_kmh": block.get("gps_speed_kmh"),
                    "gps_course_deg": None,
                    "hdop": block.get("hdop"),
                    "sats": block.get("sats"),
                    "ax": block.get("ax"),
                    "ay": block.get("ay"),
                    "az": block.get("az"),
                    "mx": block.get("mx"),
                    "my": block.get("my"),
                    "mz": block.get("mz"),
                    "gx": block.get("gx"),
                    "gy": block.get("gy"),
                    "gz": block.get("gz"),
                    "ldr": None,
                    "source_format": "v10_2018",
                }
            )
        block = {}

    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        parts = [p.strip() for p in line.split(",")]
        tag = parts[0]
        if tag == "INICIO" or tag == "FIM":
            flush()
        elif tag == "INFO" and len(parts) >= 2 and parts[1]:
            block["collar_id"] = normalize_collar_id(parts[1])
        elif tag == "$GPS" and len(parts) >= 9:
            d = _parse_ddmmyy(parts[4])
            t_parts = parts[5].split(":")
            if d is None or len(t_parts) != 3:
                continue
            try:
                dt = datetime(d[0], d[1], d[2], int(t_parts[0]), int(t_parts[1]), int(t_parts[2]))
            except ValueError:
                continue
            lat = _safe_float(parts[1])
            lon = _safe_float(parts[2])
            if lat == 0.0 and lon == 0.0:
                lat, lon = None, None
            speed_mps = _safe_float(parts[6])
            block["timestamp"] = dt
            block["lat"] = lat
            block["lon"] = lon
            block["alt_m"] = _safe_float(parts[3])
            block["gps_speed_kmh"] = speed_mps * 3.6 if speed_mps is not None else None
            block["sats"] = _safe_int(parts[7])
            block["hdop"] = _safe_float(parts[8])
        elif tag == "$Acel" and len(parts) >= 4:
            block["ax"] = _safe_float(parts[1])
            block["ay"] = _safe_float(parts[2])
            block["az"] = _safe_float(parts[3])
        elif tag == "$Magn" and len(parts) >= 4:
            block["mx"] = _safe_float(parts[1])
            block["my"] = _safe_float(parts[2])
            block["mz"] = _safe_float(parts[3])
        elif tag == "$Giro" and len(parts) >= 4:
            block["gx"] = _safe_float(parts[1])
            block["gy"] = _safe_float(parts[2])
            block["gz"] = _safe_float(parts[3])

    flush()
    return _rows_to_collar_df(rows)


def _parse_lagm_nmea_lines(lines: list[str], default_collar: str) -> pl.DataFrame:
    rows: list[dict[str, Any]] = []
    current_date: tuple[int, int, int] | None = None

    # Primeira passada rápida para descobrir a data válida do experimento (caso $GPGGA venha antes do $GPRMC)
    for raw in lines[:500]:
        idx = raw.find("$GPRMC,")
        if idx != -1:
            parts = raw[idx:].split(",")
            if len(parts) >= 10:
                d = _parse_ddmmyy(parts[9])
                if d is not None:
                    current_date = d
                    break

    pending_imu: dict[str, float | None] = {}
    pending_gps: dict[str, Any] = {}
    has_lagm = False

    def flush_record(ts: datetime) -> None:
        nonlocal pending_imu, pending_gps
        rows.append(
            {
                "collar_id": default_collar,
                "timestamp": ts,
                "lat": pending_gps.get("lat"),
                "lon": pending_gps.get("lon"),
                "alt_m": pending_gps.get("alt_m"),
                "gps_speed_kmh": pending_gps.get("gps_speed_kmh"),
                "gps_course_deg": pending_gps.get("gps_course_deg"),
                "hdop": pending_gps.get("hdop"),
                "sats": pending_gps.get("sats"),
                "ax": pending_imu.get("ax"),
                "ay": pending_imu.get("ay"),
                "az": pending_imu.get("az"),
                "mx": pending_imu.get("mx"),
                "my": pending_imu.get("my"),
                "mz": pending_imu.get("mz"),
                "gx": pending_imu.get("gx"),
                "gy": pending_imu.get("gy"),
                "gz": pending_imu.get("gz"),
                "ldr": pending_imu.get("ldr"),
                "source_format": "lagm_nmea" if has_lagm else "nmea_2013",
            }
        )
        pending_imu = {}
        pending_gps = {}

    for raw in lines:
        # Extrai todas as tags válidas mesmo se houver lixo binário na frente (comum em 2015/2017)
        matches = _NMEA_TAG_RE.findall(raw)
        if not matches:
            continue

        for seg in matches:
            parts = [p.strip() for p in seg.split(",")]
            tag = parts[0]

            if tag == "$LAGM":
                has_lagm = True
                # Se já havia GPS válido acumulado antes deste novo $LAGM, grava o bloco anterior
                if pending_gps.get("timestamp") is not None:
                    flush_record(pending_gps["timestamp"])

                # 2015: $LAGM,1,ldr1,ldr2,ldr3,ax,ay,az,mx,my,mz,gx,gy,gz,MGAL (len >= 14)
                # 2017: $LAGM,Colar03,Amarelo,ax,ay,az,mx,my,mz,gx,gy,gz,MGAL (len >= 12)
                if len(parts) >= 14 and _safe_int(parts[1]) is not None:
                    l1, l2, l3 = _safe_float(parts[2]), _safe_float(parts[3]), _safe_float(parts[4])
                    ldrs = [v for v in (l1, l2, l3) if v is not None]
                    pending_imu = {
                        "ldr": sum(ldrs) / len(ldrs) if ldrs else None,
                        "ax": _safe_float(parts[5]),
                        "ay": _safe_float(parts[6]),
                        "az": _safe_float(parts[7]),
                        "mx": _safe_float(parts[8]),
                        "my": _safe_float(parts[9]),
                        "mz": _safe_float(parts[10]),
                        "gx": _safe_float(parts[11]),
                        "gy": _safe_float(parts[12]),
                        "gz": _safe_float(parts[13]),
                    }
                elif len(parts) >= 12 and parts[1].lower().startswith("colar"):
                    pending_imu = {
                        "ldr": None,
                        "ax": _safe_float(parts[3]),
                        "ay": _safe_float(parts[4]),
                        "az": _safe_float(parts[5]),
                        "mx": _safe_float(parts[6]),
                        "my": _safe_float(parts[7]),
                        "mz": _safe_float(parts[8]),
                        "gx": _safe_float(parts[9]),
                        "gy": _safe_float(parts[10]),
                        "gz": _safe_float(parts[11]),
                    }

            elif tag == "$GPGGA" and len(parts) >= 10:
                hms = _parse_hhmmss(parts[1])
                lat = _nmea_deg_to_decimal(parts[2], parts[3])
                lon = _nmea_deg_to_decimal(parts[4], parts[5])
                if hms is not None and current_date is not None:
                    dt = datetime(current_date[0], current_date[1], current_date[2], hms[0], hms[1], hms[2], hms[3] * 1000)
                    # Em logs somente NMEA (2013), cada novo GPGGA encerra o anterior
                    if not has_lagm and pending_gps.get("timestamp") is not None and pending_gps["timestamp"] != dt:
                        flush_record(pending_gps["timestamp"])
                    pending_gps["timestamp"] = dt
                if lat is not None and lon is not None:
                    pending_gps["lat"] = lat
                    pending_gps["lon"] = lon
                sats = _safe_int(parts[7])
                hdop = _safe_float(parts[8])
                alt = _safe_float(parts[9])
                if sats is not None:
                    pending_gps["sats"] = sats
                if hdop is not None:
                    pending_gps["hdop"] = hdop
                if alt is not None:
                    pending_gps["alt_m"] = alt

            elif tag == "$GPRMC" and len(parts) >= 10:
                d = _parse_ddmmyy(parts[9])
                if d is not None:
                    current_date = d
                if parts[2] != "A":
                    continue
                hms = _parse_hhmmss(parts[1])
                if hms is not None and current_date is not None:
                    dt = datetime(current_date[0], current_date[1], current_date[2], hms[0], hms[1], hms[2], hms[3] * 1000)
                    pending_gps["timestamp"] = dt
                lat = _nmea_deg_to_decimal(parts[3], parts[4])
                lon = _nmea_deg_to_decimal(parts[5], parts[6])
                if lat is not None and lon is not None:
                    pending_gps["lat"] = lat
                    pending_gps["lon"] = lon
                knots = _safe_float(parts[7])
                if knots is not None:
                    pending_gps["gps_speed_kmh"] = knots * 1.852
                course = _safe_float(parts[8])
                if course is not None:
                    pending_gps["gps_course_deg"] = course

            elif tag == "$GPVTG" and len(parts) >= 8:
                course = _safe_float(parts[1])
                kmh = _safe_float(parts[7])
                if course is not None:
                    pending_gps["gps_course_deg"] = course
                if kmh is not None:
                    pending_gps["gps_speed_kmh"] = kmh
                # GPVTG fecha normalmente um ciclo NMEA completo
                if pending_gps.get("timestamp") is not None:
                    flush_record(pending_gps["timestamp"])

    if pending_gps.get("timestamp") is not None:
        flush_record(pending_gps["timestamp"])

    return _rows_to_collar_df(rows)


def _rows_to_collar_df(rows: list[dict[str, Any]]) -> pl.DataFrame:
    if not rows:
        return _empty_collar_df()
    return (
        pl.DataFrame(rows, schema=_empty_collar_df().schema)
        .sort("timestamp")
        .unique(subset=["collar_id", "timestamp"], keep="last", maintain_order=True)
    )
