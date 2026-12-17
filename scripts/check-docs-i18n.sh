#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
errors=0

check_pair() {
  local en_file="$1"
  local pt_file="${en_file%.md}.pt-BR.md"
  if [[ ! -f "$pt_file" ]]; then
    echo "MISSING PT-BR translation: ${pt_file#$ROOT_DIR/}" >&2
    errors=$((errors + 1))
  fi
}

check_reverse_pair() {
  local pt_file="$1"
  local en_file="${pt_file%.pt-BR.md}.md"
  if [[ ! -f "$en_file" ]]; then
    echo "MISSING English source: ${en_file#$ROOT_DIR/}" >&2
    errors=$((errors + 1))
  fi
}

# 1. Root README pair
check_pair "$ROOT_DIR/README.md"
if [[ -f "$ROOT_DIR/README.pt-BR.md" ]]; then
  check_reverse_pair "$ROOT_DIR/README.pt-BR.md"
fi

# 2. docs/ pairs
if [[ -d "$ROOT_DIR/docs" ]]; then
  while IFS= read -r -d '' file; do
    if [[ "$file" == *.pt-BR.md ]]; then
      check_reverse_pair "$file"
    else
      check_pair "$file"
    fi
  done < <(find "$ROOT_DIR/docs" -maxdepth 1 -type f -name '*.md' -print0 | sort -z)
fi

if [[ "$errors" -gt 0 ]]; then
  echo "Bilingual documentation check failed with $errors error(s)." >&2
  exit 1
fi

echo "Bilingual documentation check passed: all English and PT-BR pairs are present."
