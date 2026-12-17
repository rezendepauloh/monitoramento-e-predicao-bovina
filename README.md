🌐 **Language / Idioma:** **English** | [Português (PT-BR)](README.pt-BR.md)

# Cattle Behavior Monitoring and Prediction

End-to-end **Precision Livestock Farming** ecosystem developed from the Master's thesis *"Predição do Comportamento Bovino com Sensores de Posição e Movimentação"* (**Paulo Henrique Gonçalves Rezende**, FACOM/UFMS in partnership with **Embrapa Beef Cattle**, 2019).

The repository organizes the entire data lifecycle — from embedded collar firmware and field behavior collection to vectorized preprocessing (Polars), Machine Learning model training (scikit-learn), and interactive visualization in a web dashboard.

## Quick Start with Docker (Recommended)

With **Docker** and **Docker Compose** installed, run the interactive launcher at the project root:

```bash
./00-iniciar.sh
```

Or use flags directly:

```bash
./00-iniciar.sh --all         # Start Dashboard (http://localhost:8000) + Apis Collector (http://localhost:8080)
./00-iniciar.sh --dashboard   # Start only the Web Dashboard (:8000)
./00-iniciar.sh --collector   # Start only the Apis Collector PWA (:8080)
./00-iniciar.sh --preprocess  # Run the preprocessing pipeline (Polars)
./00-iniciar.sh --predict     # Open ML menu (1 scenario at a time or all 6)
./00-iniciar.sh --test        # Run the unified test suite (6 layers)
./00-iniciar.sh --down        # Stop all containers
```

To run the full test suite directly in the terminal (governance, `VERSION`, C++11, PWA, Polars, scikit-learn, and FastAPI):

```bash
python3 tests/run_all.py
```

> **Incremental execution and live Dashboard:** benchmarks accumulate results in `data/models/benchmark_results.json` without overwriting previous scenarios — you can run one scenario at a time (`original`, `expanded`, `reduced_5s`..`reduced_30s`) and simply press **F5** in the Dashboard to see the new results immediately.

> **Without Docker:** each Python module (`pipelines/preprocessing`, `pipelines/prediction`, and `apps/dashboard`) has its own `pyproject.toml` + `uv.lock` (just run `uv sync` or `pip install -e .`). See the `README.md` in each folder below.

## Repository Structure

```text
monitoramento-e-predicao-bovina/
├── 00-iniciar.sh               # Interactive launcher (Docker Compose + console links)
├── compose.yaml                # Docker orchestration (dashboard, collector, preprocessing, prediction)
├── apps/
│   ├── collector/              # Ultra-low-power offline-first PWA (evolution of Apis)
│   └── dashboard/              # Web Dashboard (FastAPI + Polars + GPS maps, IMU, and confusion matrix)
├── pipelines/
│   ├── preprocessing/          # Ingestion, cleaning, join_asof, and 6 Scenarios × 4 Methodologies (Polars)
│   └── prediction/             # Leakage-free benchmark & training (StratifiedGroupKFold + scikit-learn)
├── firmware/                   # Legacy firmwares (v7/v10) + refactored firmware ($BOV2 / PlatformIO)
├── data/                       # Local data (raw/interim/processed/legacy excluded from Git; sample/ versioned)
├── docs/                       # Complete Master's thesis (English + Portuguese + PDF)
├── LICENSE                     # BSD 3-Clause License
└── .gitignore
```

## Tech Stack

| Layer | Technologies & Libraries | Role in the Project |
| :--- | :--- | :--- |
| **Firmware / Hardware (`firmware/`)** | **C++11**, **Arduino Framework** (Arduino Fio / ATmega328P), **PlatformIO**, `TinyGPS++`, `Pololu LSM303` & `L3G`, `avr/wdt` | Embedded GPS + 9-DOF IMU + LDR collection with atomic `$BOV2` protocol, XOR checksum, and watchdog |
| **Field Collection (`apps/collector/`)** | **HTML5**, **CSS3** (`light-dark()`, AMOLED `#000000` / Sun Mode), **JavaScript (ES Modules)**, **PWA** (`manifest.webmanifest`, **Service Worker**, `localStorage`, one-shot Geolocation, Wake Lock API) | Ultra-low-power *offline-first* app for annotating cattle behavior in the pasture |
| **Preprocessing (`pipelines/preprocessing/`)** | **Python 3.12+**, **Polars** *(processing engine written in **Rust**)*, **NumPy**, **Apache Parquet** | NMEA/`$LAGM`/`$BOV2` log cleaning, `join_asof` temporal alignment, physical IMU features (*ODBA*, *pitch/roll*), and generation of 6 Scenarios × 4 Methodologies |
| **Machine Learning (`pipelines/prediction/`)** | **Python 3.12+**, **scikit-learn** (`StratifiedGroupKFold`, `RandomForest`, `HistGradientBoosting`, `ExtraTrees`, `DecisionTree`, `LogisticRegression`, `KNN`), **Polars**, **NumPy**, **Joblib** | Incremental leakage-free benchmark, class balancing, model serialization, and inference |
| **Web Dashboard (`apps/dashboard/`)** | **FastAPI**, **Uvicorn**, **Polars**, **HTML5 / CSS3 / JS (ES Modules)**, **Leaflet.js** *(OpenStreetMap / Satellite, downloaded locally by `00-iniciar.sh`)*, **WebGL2 (GLSL ES 3.00)**, **HTML5 Canvas 2D** | Local REST API + interactive tabs (KPIs, paginated tables, confusion matrix heatmap, GPS map with history/icons, IMU time series, and Nelore cow WebGL2 3D simulator) |
| **Environment, Containers & Quality** | **Docker**, **Docker Compose**, **Nginx Alpine**, **`uv`** *(Python package manager in **Rust**)*, **Hatchling**, **Bash** (`00-iniciar.sh`), **Pytest**, **Ruff** *(linter in **Rust**)*, **Node.js `node --test`**, **`g++`** | Container orchestration, reproducible environments (`pyproject.toml` + `uv.lock`), and automated tests across all layers |

## Module Documentation

- **Complete Thesis:** [`docs/README.md`](docs/README.md) *(browsable Markdown version with figures and TeX formulas)* · [`docs/Dissertação.pdf`](docs/Disserta%C3%A7%C3%A3o.pdf) *(original PDF)*
- **Data Organization (`raw`, `interim`, `processed`, `legacy`, `sample`):** [`data/README.md`](data/README.md)
- **Collar Firmware (Arduino Fio / PlatformIO / `$BOV2`):** [`firmware/README.md`](firmware/README.md)
- **Field Collector (Apis PWA):** [`apps/collector/README.md`](apps/collector/README.md)
- **Preprocessing (Polars):** [`pipelines/preprocessing/README.md`](pipelines/preprocessing/README.md)
- **Machine Learning (scikit-learn):** [`pipelines/prediction/README.md`](pipelines/prediction/README.md)
- **Web Dashboard (FastAPI):** [`apps/dashboard/README.md`](apps/dashboard/README.md)

## Data Policy

Raw, intermediate, trained models, and legacy experiment files from Embrapa Beef Cattle **are not versioned in Git** due to volume and institutional governance. Only a small balanced sample in `data/sample/sample_processed.csv` is kept in the repository for testing and demonstration.

## License

Distributed under the **BSD 3-Clause** license. See [`LICENSE`](LICENSE) for details.
