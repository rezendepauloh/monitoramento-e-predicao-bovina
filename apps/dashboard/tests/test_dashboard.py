"""Testes de API do dashboard FastAPI."""

import json
from pathlib import Path

import polars as pl
from fastapi.testclient import TestClient

from bovine_dashboard.server import create_app


def test_dashboard_endpoints_with_sample_and_benchmark(tmp_path: Path) -> None:
    (tmp_path / "processed").mkdir()
    (tmp_path / "models").mkdir()
    (tmp_path / "sample").mkdir()

    # Cria amostra processada mínima
    pl.DataFrame(
        {
            "group_id": ["exp_04_Colar04", "exp_04_Colar04", "exp_04_Colar04"],
            "timestamp": ["2015-05-15T17:11:30", "2015-05-15T17:11:31", "2015-05-15T17:11:32"],
            "behavior": ["Andando", "Comendo/Procurando", "Andando"],
            "source_format": ["lagm_nmea", "lagm_nmea", "lagm_nmea"],
            "lat": [-20.4435, -20.4436, -20.4437],
            "lon": [-54.7229, -54.7230, -54.7231],
            "distance_m": [0.0, 12.5, 8.5],
            "speed_mps": [0.0, 1.2, 0.8],
            "acc_mag": [16000.0, 16200.0, 15900.0],
            "odba": [400.0, 650.0, 380.0],
        }
    ).write_csv(tmp_path / "sample" / "sample_processed.csv")

    (tmp_path / "models" / "benchmark_results.json").write_text(
        json.dumps(
            {
                "generated_at": "2026-12-13T00:00:00Z",
                "total_runs": 1,
                "best_run": {
                    "scenario": "original",
                    "methodology": "full",
                    "model": "random_forest",
                    "accuracy": 0.754,
                    "balanced_accuracy": 0.554,
                    "macro_f1": 0.549,
                    "elapsed_seconds": 41.4,
                    "labels": ["Andando", "Comendo/Procurando"],
                    "confusion_matrix": [[10, 2], [1, 15]],
                    "per_class": {},
                },
                "runs": [
                    {
                        "scenario": "original",
                        "methodology": "full",
                        "model": "random_forest",
                        "accuracy": 0.754,
                        "balanced_accuracy": 0.554,
                        "macro_f1": 0.549,
                        "elapsed_seconds": 41.4,
                        "labels": ["Andando", "Comendo/Procurando"],
                        "confusion_matrix": [[10, 2], [1, 15]],
                        "per_class": {},
                    }
                ],
            }
        ),
        encoding="utf-8",
    )

    client = TestClient(create_app(data_dir=tmp_path))

    r_home = client.get("/")
    assert r_home.status_code == 200
    assert "Monitoramento e Predição Bovina" in r_home.text

    r_ov = client.get("/api/overview")
    assert r_ov.status_code == 200
    assert r_ov.json()["benchmark"]["best_run"]["accuracy"] == 0.754
    assert r_ov.json()["dissertation_baseline"]["year"] == 2019

    r_bm = client.get("/api/benchmark?scenario=original")
    assert r_bm.status_code == 200
    assert len(r_bm.json()["runs"]) == 1
    assert r_bm.json()["matrix"]["original"]["full"]["model"] == "random_forest"

    r_grp = client.get("/api/groups")
    assert r_grp.status_code == 200
    assert r_grp.json()["groups"][0]["group_id"] == "exp_04_Colar04"

    r_ser = client.get("/api/series?group_id=exp_04_Colar04")
    assert r_ser.status_code == 200
    ser_json = r_ser.json()
    assert ser_json["returned_rows"] == 3
    assert ser_json["stats"]["total_distance_m"] == 21.0
    assert ser_json["stats"]["behavior_breakdown"][0]["behavior"] == "Andando"
