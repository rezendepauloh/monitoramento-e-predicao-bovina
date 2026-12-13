#!/usr/bin/env python3
"""
Executor Unificado da Suíte de Testes — Monitoramento e Predição Bovina (Embrapa/UFMS)
Executa todas as 6 camadas de validação do monorepo com relatório colorido.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
import time
from dataclasses import dataclass
from pathlib import Path

if sys.platform == "win32":
    os.system("")

RESET = "\033[0m"
BOLD = "\033[1m"
GREEN = "\033[32m"
RED = "\033[31m"
YELLOW = "\033[33m"
CYAN = "\033[36m"
DARK_GRAY = "\033[90m"

ROOT = Path(__file__).resolve().parents[1]


@dataclass
class StepResult:
    name: str
    status: str  # PASS | FAIL | SKIP
    elapsed_ms: float
    detail: str = ""


def _run_cmd(cmd: list[str], cwd: Path = ROOT) -> tuple[bool, str]:
    proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, check=False)
    output = (proc.stdout + "\n" + proc.stderr).strip()
    return proc.returncode == 0, output


def run_step(name: str, fn) -> StepResult:
    print(f"\n{CYAN}▶ {BOLD}{name}{RESET}")
    print(f"{DARK_GRAY}{'─' * 68}{RESET}")
    t0 = time.perf_counter()
    status, detail = fn()
    elapsed = (time.perf_counter() - t0) * 1000.0
    if status == "PASS":
        print(f" {GREEN}✔ PASS{RESET} {DARK_GRAY}({elapsed:.0f}ms){RESET}")
    elif status == "SKIP":
        print(f" {YELLOW}⚡ SKIP{RESET} {DARK_GRAY}{detail}{RESET}")
    else:
        print(f" {RED}✖ FAIL{RESET} {DARK_GRAY}({elapsed:.0f}ms){RESET}")
        if detail:
            print(detail)
    return StepResult(name=name, status=status, elapsed_ms=elapsed, detail=detail)


def check_governance() -> tuple[str, str]:
    ok, out = _run_cmd([sys.executable, "-m", "unittest", "-v", "tests/test_governance.py"])
    if ok:
        for ln in out.splitlines():
            if "... ok" in ln or "Ran " in ln:
                print(f"  {DARK_GRAY}{ln}{RESET}")
        return "PASS", ""
    return "FAIL", out


def check_firmware_cpp() -> tuple[str, str]:
    if not shutil.which("g++"):
        return "SKIP", "g++ não encontrado no PATH"
    with tempfile.TemporaryDirectory() as tmp:
        bin_path = Path(tmp) / "test_collar_protocol"
        ok, out = _run_cmd(
            [
                "g++",
                "-std=c++11",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-Ifirmware/collar/lib/collar_protocol",
                "firmware/collar/lib/collar_protocol/collar_protocol.cpp",
                "firmware/collar/test/test_protocol.cpp",
                "-o",
                str(bin_path),
            ]
        )
        if not ok:
            return "FAIL", out
        ok, out = _run_cmd([str(bin_path)])
        if ok:
            for ln in out.splitlines():
                print(f"  {DARK_GRAY}{ln}{RESET}")
            return "PASS", ""
        return "FAIL", out


def check_collector_pwa() -> tuple[str, str]:
    if not shutil.which("node"):
        return "SKIP", "node não encontrado no PATH"
    for js_file in ("apps/collector/js/app.js", "apps/collector/sw.js"):
        ok, out = _run_cmd(["node", "--check", js_file])
        if not ok:
            return "FAIL", f"Erro de sintaxe em {js_file}:\n{out}"
    ok, out = _run_cmd(["node", "--test", "apps/collector/tests/core.test.mjs"])
    if ok:
        for ln in out.splitlines():
            if ln.strip().startswith(("✔", "ℹ pass", "ℹ tests")):
                print(f"  {DARK_GRAY}{ln}{RESET}")
        return "PASS", ""
    return "FAIL", out


def _check_uv_module(rel_dir: str, extra_js: str | None = None) -> tuple[str, str]:
    if not shutil.which("uv"):
        return "SKIP", "uv não encontrado no PATH"
    mod_dir = ROOT / rel_dir
    ok, out = _run_cmd(["uv", "run", "ruff", "check", "src", "tests"], cwd=mod_dir)
    if not ok:
        return "FAIL", f"[ruff] {rel_dir}:\n{out}"
    ok, out = _run_cmd(["uv", "run", "pytest", "-v"], cwd=mod_dir)
    if not ok:
        return "FAIL", f"[pytest] {rel_dir}:\n{out}"
    if extra_js and shutil.which("node"):
        ok_js, out_js = _run_cmd(["node", "--check", extra_js], cwd=mod_dir)
        if not ok_js:
            return "FAIL", f"[node --check] {rel_dir}/{extra_js}:\n{out_js}"
    for ln in out.splitlines():
        if "PASSED" in ln or "passed" in ln:
            print(f"  {DARK_GRAY}{ln}{RESET}")
    return "PASS", ""


def main() -> int:
    ver = (ROOT / "VERSION").read_text(encoding="utf-8").strip() if (ROOT / "VERSION").exists() else "dev"
    print("")
    print(f"{CYAN}╔════════════════════════════════════════════════════════════════════╗{RESET}")
    print(f"{CYAN}║   MONITORAMENTO BOVINO v{ver:<8s} — SUÍTE UNIFICADA DE TESTES       ║{RESET}")
    print(f"{CYAN}╚════════════════════════════════════════════════════════════════════╝{RESET}")

    t_start = time.perf_counter()
    results = [
        run_step("1/6 Governança, SemVer (VERSION) & Docs as Code", check_governance),
        run_step("2/6 Firmware dos Colares (C++11 / Protocolo $BOV2)", check_firmware_cpp),
        run_step("3/6 Apis Coletor PWA (apps/collector — Node test)", check_collector_pwa),
        run_step("4/6 Pipeline de Pré-processamento (Polars + Ruff + Pytest)", lambda: _check_uv_module("pipelines/preprocessing")),
        run_step("5/6 Pipeline de Predição (scikit-learn + Ruff + Pytest)", lambda: _check_uv_module("pipelines/prediction")),
        run_step("6/6 Dashboard Web (FastAPI + Ruff + Pytest + JS)", lambda: _check_uv_module("apps/dashboard", extra_js="static/app.js")),
    ]
    total_ms = (time.perf_counter() - t_start) * 1000.0

    passed = sum(1 for r in results if r.status == "PASS")
    failed = sum(1 for r in results if r.status == "FAIL")
    skipped = sum(1 for r in results if r.status == "SKIP")

    print("\n" + "=" * 70)
    print(f"{BOLD}RESUMO GERAL DA VALIDAÇÃO (v{ver}):{RESET}")
    print(f"• Camadas executadas : {BOLD}{len(results)}{RESET}")
    print(f"• Aprovadas          : {GREEN}{passed}{RESET}")
    print(f"• Falhas             : {RED if failed else GREEN}{failed}{RESET}")
    print(f"• Puladas            : {YELLOW}{skipped}{RESET}")
    print(f"• Duração total      : {YELLOW}{total_ms / 1000.0:.2f}s{RESET}")
    print("=" * 70)

    if failed == 0:
        print(f"\n{GREEN}{BOLD}🎉 100% VERDE! Todas as camadas do monorepo passaram com sucesso!{RESET}\n")
        return 0
    print(f"\n{RED}{BOLD}❌ Foram encontradas falhas na suíte de testes.{RESET}\n")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
