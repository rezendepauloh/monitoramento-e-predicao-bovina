"""Interface de linha de comando (`bovine-preprocess`)."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import polars as pl

from .scenarios import SCENARIOS, process_all_experiments


def _default_repo_root() -> Path:
    # pipelines/preprocessing/src/bovine_preprocessing/cli.py -> repo root
    return Path(__file__).resolve().parents[4]


def cmd_run(args: argparse.Namespace) -> None:
    root = Path(args.data_dir)
    summary = process_all_experiments(
        raw_dir=root / "raw",
        interim_dir=root / "interim",
        processed_dir=root / "processed",
        scenarios=args.scenarios,
        methodologies=args.methodologies,
    )
    print(f"Total alinhado: {summary['total_aligned_rows']:,} linhas em {summary.get('total_groups', 0)} grupos")
    print("Distribuição de comportamentos:")
    for beh, count in summary.get("behavior_counts", {}).items():
        print(f"  - {beh:22s}: {count:,}")
    print(f"Datasets Parquet gerados: {len(summary['outputs'])}")
    for item in summary["outputs"]:
        print(f"  - {item['scenario']:12s} | {item['methodology']:8s} | {item['rows']:7,} linhas | {item['groups']:2d} grupos")


def cmd_sample(args: argparse.Namespace) -> None:
    """Gera uma pequena amostra anonimizada em `data/sample/` para testes e CI."""
    root = Path(args.data_dir)
    src = root / "processed" / "original_full.parquet"
    if not src.exists():
        raise SystemExit(f"Arquivo não encontrado: {src}. Rode `bovine-preprocess run` primeiro.")

    df = pl.read_parquet(src)
    # Pega até N linhas por comportamento para amostra balanceada e leve (< 50 KB)
    sample = (
        df.group_by("behavior", maintain_order=True)
        .head(args.per_class)
        .sort(["group_id", "timestamp"])
    )
    out_dir = root / "sample"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_csv = out_dir / "sample_processed.csv"
    sample.write_csv(out_csv)
    print(f"Amostra salva em {out_csv} ({sample.height} linhas, {out_csv.stat().st_size / 1024:.1f} KB)")


def cmd_inspect(args: argparse.Namespace) -> None:
    summary_path = Path(args.data_dir) / "processed" / "preprocessing_summary.json"
    if not summary_path.exists():
        raise SystemExit(f"Resumo não encontrado em {summary_path}.")
    data = json.loads(summary_path.read_text(encoding="utf-8"))
    print(json.dumps(data, indent=2, ensure_ascii=False))


def main() -> None:
    default_data = _default_repo_root() / "data"
    parser = argparse.ArgumentParser(
        prog="bovine-preprocess",
        description="Pré-processamento vetorizado (Polars) dos sensores bovinos Embrapa/UFMS.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_run = sub.add_parser("run", help="Processa todos os experimentos em data/raw/exp_*")
    p_run.add_argument("--data-dir", default=str(default_data), help="Diretório base data/")
    p_run.add_argument("--scenarios", nargs="+", choices=list(SCENARIOS.keys()), default=None)
    p_run.add_argument("--methodologies", nargs="+", choices=["jesus", "lomba", "rezende", "full"], default=None)
    p_run.set_defaults(func=cmd_run)

    p_sample = sub.add_parser("sample", help="Gera amostra balanceada pequena em data/sample/")
    p_sample.add_argument("--data-dir", default=str(default_data))
    p_sample.add_argument("--per-class", type=int, default=25)
    p_sample.set_defaults(func=cmd_sample)

    p_insp = sub.add_parser("inspect", help="Exibe o JSON de resumo do último processamento")
    p_insp.add_argument("--data-dir", default=str(default_data))
    p_insp.set_defaults(func=cmd_inspect)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
