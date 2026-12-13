#!/usr/bin/env python3
"""Sincroniza a versão SemVer do arquivo raiz `VERSION` para todos os módulos do monorepo."""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEMVER_RE = re.compile(r"^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$")

TARGETS: list[tuple[str, str, str]] = [
    ("pipelines/preprocessing/pyproject.toml", r'(?m)^version\s*=\s*"[^"]+"', 'version = "{v}"'),
    ("pipelines/prediction/pyproject.toml", r'(?m)^version\s*=\s*"[^"]+"', 'version = "{v}"'),
    ("apps/dashboard/pyproject.toml", r'(?m)^version\s*=\s*"[^"]+"', 'version = "{v}"'),
    ("apps/collector/js/core.js", r"export const APP_VERSION = '[^']+';", "export const APP_VERSION = '{v}';"),
    ("apps/collector/sw.js", r"const CACHE_NAME = 'apis-collector-v[^']+';", "const CACHE_NAME = 'apis-collector-v{v}';"),
    ("firmware/collar/include/config.h", r'#define COLLAR_FW_VERSION "[^"]+"', '#define COLLAR_FW_VERSION "{v}"'),
]


def read_root_version() -> str:
    ver = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
    if not SEMVER_RE.match(ver):
        raise SystemExit(f"VERSION inválido (esperado SemVer X.Y.Z): {ver!r}")
    return ver


def main() -> int:
    check_only = "--check" in sys.argv
    ver = read_root_version()
    drifted: list[str] = []

    for rel_path, pattern, replacement_tpl in TARGETS:
        path = ROOT / rel_path
        content = path.read_text(encoding="utf-8")
        expected = replacement_tpl.format(v=ver)
        new_content, count = re.subn(pattern, expected, content, count=1)
        if count == 0:
            print(f"[ERRO] Padrão de versão não encontrado em {rel_path}")
            return 1
        if new_content != content:
            drifted.append(rel_path)
            if not check_only:
                path.write_text(new_content, encoding="utf-8")
                print(f"[SYNC] {rel_path} -> {ver}")

    if check_only:
        if drifted:
            print(f"[DESINCRONIZADO] Versão esperada {ver}, divergente em: {', '.join(drifted)}")
            return 1
        print(f"[OK] Todos os módulos sincronizados com VERSION={ver}")
    elif not drifted:
        print(f"[OK] Todos os módulos já estavam em VERSION={ver}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
