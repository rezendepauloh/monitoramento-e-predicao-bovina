"""Testes unitários e de integração do pipeline de pré-processamento."""

from pathlib import Path

from bovine_preprocessing.features import add_all_features, select_methodology
from bovine_preprocessing.parsers import (
    normalize_behavior,
    normalize_collar_id,
    parse_apis_file,
    parse_collar_file,
    verify_xor_checksum,
)
from bovine_preprocessing.scenarios import align_collar_with_apis, build_scenario


def _with_checksum(payload: str) -> str:
    cs = 0
    for b in payload.encode("ascii"):
        cs ^= b
    return f"{payload}*{cs:02X}"


def test_normalizers_handle_mojibake_and_aliases() -> None:
    assert normalize_behavior("Em pÃ© (parado)") == "Em pé (parado)"
    assert normalize_behavior("EmPe") == "Em pé (parado)"
    assert normalize_behavior("Bebendo Agua") == "Bebendo água"
    assert normalize_behavior("Comendo") == "Comendo/Procurando"
    assert normalize_behavior("Deitado") == "Deitado (parado)"
    assert normalize_collar_id("Colar 04") == "Colar04"
    assert normalize_collar_id("4") == "Colar04"


def test_parse_excel_stripped_leading_zero_nmea_date(tmp_path: Path) -> None:
    content = "$LAGM,1,278,278,278,6370,11427,-9754,-2,201,-1585,789,844,-861,MGAL\n$GPRMC,115706.975,A,2026.6064,S,5443.3872,W,0,129,10715,,,A*6C\n$GPVTG,129,T,,M,0,N,0,K,A*01"
    p = tmp_path / "Colar01.csv"
    p.write_text(content, encoding="latin-1")
    df = parse_collar_file(p)
    assert df.height == 1
    assert df["timestamp"][0].year == 2015
    assert df["timestamp"][0].month == 7
    assert df["timestamp"][0].day == 1


def test_parse_bov2_with_valid_and_corrupted_checksum(tmp_path: Path) -> None:
    good = _with_checksum(
        "$BOV2,1,1000,Colar04,2026-12-13,15:30:05,-20.44352,-54.64781,532.40,1.25,1.40,9,"
        "-1024,512,16384,120,-45,310,15,-22,4,789,31"
    )
    bad = good[:-2] + "FF"
    p = tmp_path / "Colar04.csv"
    p.write_text(f"#BOV2,header\n{good}\n{bad}\n", encoding="utf-8")

    assert verify_xor_checksum(good)
    assert not verify_xor_checksum(bad)

    df = parse_collar_file(p)
    assert df.height == 1
    assert df["collar_id"][0] == "Colar04"
    assert df["source_format"][0] == "bov2"
    assert abs(df["lat"][0] - (-20.44352)) < 1e-5
    assert df["ax"][0] == -1024.0


def test_parse_lagm_with_binary_prefix_and_nmea(tmp_path: Path) -> None:
    content = "lixo_binario_Ã±$LAGM,4,300,300,300,-1000,500,16000,10,20,30,1,2,3,MGAL\n$GPGGA,171130.000,2026.6212,S,5443.3937,W,1,10,0.8,526.9,M,4.8,M,,0000*63\n$GPRMC,171130.000,A,2026.6212,S,5443.3937,W,1.0,297.0,150515,,,A*65\n$GPVTG,297.0,T,,M,1.0,N,1.85,K,A*01"
    p = tmp_path / "Colar04.csv"
    p.write_text(content, encoding="latin-1")

    df = parse_collar_file(p)
    assert df.height == 1
    assert df["ax"][0] == -1000.0
    assert df["ldr"][0] == 300.0
    assert df["lat"][0] < -20.44
    assert df["lon"][0] < -54.72


def test_parse_v10_2018_and_apis_v2_end_to_end(tmp_path: Path) -> None:
    collar_p = tmp_path / "Colar01.csv"
    blocks = []
    for sec in range(25):
        lat = -20.45777 + sec * 0.00001
        blocks.append(
            f"INICIO\nINFO,Colar01,Azul\n"
            f"$GPS,{lat:.6f},-54.731944,520,04-07-18,09:04:{sec:02d},0.5,8,1.2,0\n"
            f"$Acel,1000,2000,16000\n$Magn,10,20,30\n$Giro,5,-5,10,MGAL\nFIM"
        )
    collar_p.write_text("\n".join(blocks), encoding="utf-8")

    apis_p = tmp_path / "Apis.csv"
    apis_p.write_text(
        "Colar 01;-20.44;-54.72;1530709440000;2018-07-04 09:04:00 GMT-04:00-0400;Azul;Andando\nColar 01;-20.44;-54.72;1530709452000;2018-07-04 09:04:12 GMT-04:00-0400;Azul;Comendo/Procurando",
        encoding="utf-8",
    )

    c_df = parse_collar_file(collar_p)
    a_df = parse_apis_file(apis_p)
    aligned, info = align_collar_with_apis(c_df, a_df, "exp_test", "Colar01")

    assert info.aligned_rows == 25
    orig = build_scenario(aligned, "original")
    red5 = build_scenario(aligned, "reduced_5s")
    assert red5.height < orig.height

    feat = add_all_features(orig)
    assert "odba" in feat.columns
    assert "distance_m" in feat.columns
    assert "cum_distance_m" in feat.columns

    jesus_df = select_methodology(feat, "jesus")
    lomba_df = select_methodology(feat, "lomba")
    rezende_df = select_methodology(feat, "rezende")
    assert "ax" not in jesus_df.columns
    assert "ax" in lomba_df.columns
    assert "distance_m" in rezende_df.columns and "ax" in rezende_df.columns
