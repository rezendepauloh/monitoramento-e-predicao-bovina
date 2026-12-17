"""Barreira automática de governança: SemVer (VERSION), Docs as Code, links e integridade."""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEMVER_RE = re.compile(r"^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$")
LINK_RE = re.compile(r"(?:!?\[[^\]]*\]\(|src=\")([^)\"#]+)")


class TestVersionGovernance(unittest.TestCase):
    def test_version_file_is_valid_semver(self) -> None:
        version_file = ROOT / "VERSION"
        self.assertTrue(version_file.exists(), "Arquivo VERSION ausente na raiz.")
        ver = version_file.read_text(encoding="utf-8").strip()
        self.assertRegex(ver, SEMVER_RE, f"VERSION inválido: {ver!r}")

    def test_all_modules_match_root_version(self) -> None:
        res = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "sync_version.py"), "--check"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(
            res.returncode,
            0,
            f"Versões dessincronizadas com VERSION:\n{res.stdout}\n{res.stderr}",
        )


class TestDocsGovernance(unittest.TestCase):
    def test_all_docs_chapters_have_h1_and_are_indexed(self) -> None:
        docs_dir = ROOT / "docs"
        en_index = (docs_dir / "README.md").read_text(encoding="utf-8")
        pt_index = (docs_dir / "README.pt-BR.md").read_text(encoding="utf-8")

        for md in sorted(docs_dir.glob("*.md")):
            text = md.read_text(encoding="utf-8")
            self.assertRegex(
                text,
                r"(?m)^#\s+\S+",
                f"Arquivo {md.relative_to(ROOT)} não possui título H1 (# ...).",
            )
            if md.name in ("README.md", "README.pt-BR.md"):
                continue
            if md.name.endswith(".pt-BR.md"):
                self.assertIn(
                    md.name,
                    pt_index,
                    f"Arquivo órfão em docs/: {md.name} não está indexado em docs/README.pt-BR.md.",
                )
            else:
                self.assertIn(
                    md.name,
                    en_index,
                    f"Arquivo órfão em docs/: {md.name} não está indexado em docs/README.md.",
                )

    def test_bilingual_docs_parity(self) -> None:
        script = ROOT / "scripts" / "check-docs-i18n.sh"
        self.assertTrue(os.access(script, os.X_OK), "scripts/check-docs-i18n.sh deve ter permissão +x.")
        res = subprocess.run([str(script)], cwd=ROOT, capture_output=True, text=True, check=False)
        self.assertEqual(res.returncode, 0, f"Falha na paridade bilíngue:\n{res.stdout}\n{res.stderr}")

    def test_no_broken_relative_markdown_links(self) -> None:
        md_files = [
            ROOT / "README.md",
            ROOT / "README.pt-BR.md",
            ROOT / "AGENTS.md",
            ROOT / "data" / "README.md",
            ROOT / "firmware" / "README.md",
            ROOT / "apps" / "collector" / "README.md",
            ROOT / "apps" / "dashboard" / "README.md",
            ROOT / "pipelines" / "preprocessing" / "README.md",
            ROOT / "pipelines" / "prediction" / "README.md",
            *sorted((ROOT / "docs").glob("*.md")),
        ]
        broken: list[str] = []
        for md in md_files:
            if not md.exists():
                broken.append(f"Arquivo esperado ausente: {md.relative_to(ROOT)}")
                continue
            text = md.read_text(encoding="utf-8")
            # Ignora trechos dentro de blocos de código cercados por ```
            clean_text = re.sub(r"```.*?```", "", text, flags=re.DOTALL)
            for match in LINK_RE.finditer(clean_text):
                raw_target = match.group(1).strip()
                if not raw_target or raw_target.startswith(("http://", "https://", "mailto:", "file://", "#")):
                    continue
                # Decodifica %20 / UTF-8 URL-encoded (ex.: Disserta%C3%A7%C3%A3o.pdf)
                from urllib.parse import unquote

                decoded = unquote(raw_target)
                target = (md.parent / decoded).resolve()
                if not target.exists():
                    broken.append(f"{md.relative_to(ROOT)} -> {raw_target}")

        self.assertEqual(broken, [], "Links relativos quebrados encontrados:\n" + "\n".join(broken))


class TestInfraAndSecurityGovernance(unittest.TestCase):
    def test_gitignore_blocks_sensitive_and_heavy_paths(self) -> None:
        gi = (ROOT / ".gitignore").read_text(encoding="utf-8")
        for required in ("data/*", ".env", ".venv/", ".pio/", "*.parquet", "*.joblib"):
            self.assertIn(required, gi, f"Regra obrigatória ausente no .gitignore: {required}")

    def test_scripts_are_executable_and_valid_syntax(self) -> None:
        launcher = ROOT / "00-iniciar.sh"
        self.assertTrue(os.access(launcher, os.X_OK), "00-iniciar.sh deve ter permissão +x.")
        res = subprocess.run(["bash", "-n", str(launcher)], capture_output=True, text=True, check=False)
        self.assertEqual(res.returncode, 0, f"Erro de sintaxe em 00-iniciar.sh:\n{res.stderr}")

        sync_script = ROOT / "scripts" / "sync_version.py"
        self.assertTrue(os.access(sync_script, os.X_OK), "scripts/sync_version.py deve ter permissão +x.")

    def test_docker_compose_file_is_valid(self) -> None:
        if not shutil.which("docker"):
            self.skipTest("Docker não disponível neste ambiente.")
        res = subprocess.run(
            ["docker", "compose", "--profile", "pipeline", "config", "--quiet"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(res.returncode, 0, f"compose.yaml inválido:\n{res.stderr}")


if __name__ == "__main__":
    unittest.main()
