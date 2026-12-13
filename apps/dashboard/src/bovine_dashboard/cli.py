"""CLI `bovine-dashboard` para iniciar o servidor web local."""

from __future__ import annotations

import argparse
from pathlib import Path

import uvicorn

from .server import create_app


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="bovine-dashboard",
        description="Inicia o dashboard web de monitoramento e predição bovina.",
    )
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--data-dir", default=None, help="Diretório data/ alternativo")
    args = parser.parse_args()

    app = create_app(data_dir=Path(args.data_dir) if args.data_dir else None)
    uvicorn.run(app, host=args.host, port=args.port)


if __name__ == "__main__":
    main()
