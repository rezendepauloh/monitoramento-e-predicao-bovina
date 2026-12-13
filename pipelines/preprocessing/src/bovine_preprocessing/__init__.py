"""Pipeline de pré-processamento de sensores bovinos (Embrapa Gado de Corte / UFMS)."""

from .features import add_all_features, select_methodology
from .parsers import (
    normalize_behavior,
    normalize_collar_id,
    parse_apis_file,
    parse_collar_file,
)
from .scenarios import (
    SCENARIOS,
    align_collar_with_apis,
    build_scenario,
    process_all_experiments,
)

__all__ = [
    "SCENARIOS",
    "add_all_features",
    "align_collar_with_apis",
    "build_scenario",
    "normalize_behavior",
    "normalize_collar_id",
    "parse_apis_file",
    "parse_collar_file",
    "process_all_experiments",
    "select_methodology",
]
