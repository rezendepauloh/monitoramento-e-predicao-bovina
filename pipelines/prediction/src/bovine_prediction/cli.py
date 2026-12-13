"""CLI `bovine-predict` para benchmark, treinamento e inferência de comportamento bovino."""

from __future__ import annotations

import argparse
from pathlib import Path

from .models import DEFAULT_FAST_MODELS, MODEL_REGISTRY
from .trainer import ALL_SCENARIOS, infer_parquet, run_benchmark, train_and_save_model


def _default_data_dir() -> Path:
    parents = Path(__file__).resolve().parents
    return (parents[4] / "data") if len(parents) > 4 else Path("/data")


def cmd_benchmark(args: argparse.Namespace) -> None:
    data_dir = Path(args.data_dir)
    payload = run_benchmark(
        processed_dir=data_dir / "processed",
        models_dir=data_dir / "models",
        scenarios=args.scenarios,
        methodologies=args.methodologies,
        models=args.models,
        n_splits=args.splits,
        balanced=not args.unbalanced,
        drop_geo_coords=args.drop_geo_coords,
        merge=not args.overwrite,
    )
    best = payload.get("best_run")
    if best:
        print(
            f"\nMelhor combinação: {best['scenario']} / {best['methodology']} / {best['model']} "
            f"-> acc={best['accuracy']:.3f}, bal_acc={best['balanced_accuracy']:.3f}, macro_f1={best['macro_f1']:.3f}"
        )


def cmd_train(args: argparse.Namespace) -> None:
    data_dir = Path(args.data_dir)
    pq_path = data_dir / "processed" / f"{args.scenario}_{args.methodology}.parquet"
    if not pq_path.exists():
        raise SystemExit(f"Dataset não encontrado: {pq_path}")

    out_path = Path(args.output) if args.output else (
        data_dir / "models" / f"{args.scenario}_{args.methodology}_{args.model}.joblib"
    )
    meta = train_and_save_model(
        parquet_path=pq_path,
        model_name=args.model,
        output_path=out_path,
        n_splits=args.splits,
        balanced=not args.unbalanced,
        drop_geo_coords=args.drop_geo_coords,
    )
    cv = meta["cv_metrics"]
    print(f"Modelo salvo em {out_path} (treino final em {meta['fit_seconds']}s)")
    print(f"CV ({cv['n_splits']}-fold StratifiedGroupKFold): acc={cv['accuracy']:.3f}, bal_acc={cv['balanced_accuracy']:.3f}, macro_f1={cv['macro_f1']:.3f}")
    if meta["top_feature_importances"]:
        print("Top 8 atributos mais importantes:")
        for item in meta["top_feature_importances"][:8]:
            print(f"  - {item['feature']:22s}: {item['importance']:.4f}")


def cmd_infer(args: argparse.Namespace) -> None:
    out_df = infer_parquet(Path(args.model_path), Path(args.input), Path(args.output))
    print(f"Inferência concluída: {out_df.height:,} linhas gravadas em {args.output}")


def main() -> None:
    default_data = _default_data_dir()
    parser = argparse.ArgumentParser(
        prog="bovine-predict",
        description="Treinamento, avaliação agrupada e inferência de comportamento bovino.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_bench = sub.add_parser("benchmark", help="Executa benchmark comparativo em data/processed/")
    p_bench.add_argument("--data-dir", default=str(default_data))
    p_bench.add_argument("--scenarios", nargs="+", default=list(ALL_SCENARIOS))
    p_bench.add_argument("--methodologies", nargs="+", default=["jesus", "lomba", "rezende", "full"])
    p_bench.add_argument("--models", nargs="+", choices=list(MODEL_REGISTRY), default=list(DEFAULT_FAST_MODELS))
    p_bench.add_argument("--splits", type=int, default=5)
    p_bench.add_argument("--unbalanced", action="store_true", help="Desativa class_weight='balanced'")
    p_bench.add_argument("--drop-geo-coords", action="store_true", help="Remove lat/lon para testar generalização fora do pasto")
    p_bench.add_argument("--overwrite", action="store_true", help="Zera benchmark_results.json em vez de acumular cenários")
    p_bench.set_defaults(func=cmd_benchmark)

    p_train = sub.add_parser("train", help="Treina e serializa (.joblib) um modelo específico")
    p_train.add_argument("--data-dir", default=str(default_data))
    p_train.add_argument("--scenario", default="original")
    p_train.add_argument("--methodology", default="full")
    p_train.add_argument("--model", choices=list(MODEL_REGISTRY), default="hist_gb")
    p_train.add_argument("--splits", type=int, default=5)
    p_train.add_argument("--unbalanced", action="store_true")
    p_train.add_argument("--drop-geo-coords", action="store_true")
    p_train.add_argument("--output", default=None)
    p_train.set_defaults(func=cmd_train)

    p_inf = sub.add_parser("infer", help="Gera predições usando um modelo .joblib salvo")
    p_inf.add_argument("--model-path", required=True)
    p_inf.add_argument("--input", required=True)
    p_inf.add_argument("--output", required=True)
    p_inf.set_defaults(func=cmd_infer)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
