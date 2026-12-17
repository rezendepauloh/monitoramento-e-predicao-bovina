🌐 **Idioma / Language:** [English](README.md) | **Português (PT-BR)**

# Monitoramento e Predição de Comportamento Bovino

Ecossistema ponta a ponta de **Pecuária de Precisão** desenvolvido a partir da dissertação de mestrado *"Predição do Comportamento Bovino com Sensores de Posição e Movimentação"* (**Paulo Henrique Gonçalves Rezende**, FACOM/UFMS em parceria com a **Embrapa Gado de Corte**, 2019).

O repositório organiza todo o ciclo de dados — do firmware embarcado nos colares e coleta de comportamentos em campo até o pré-processamento vetorizado (Polars), treinamento de modelos de Aprendizado de Máquina (scikit-learn) e visualização interativa em dashboard web.

## Início Rápido com Docker (Recomendado)

Com **Docker** e **Docker Compose** instalados, basta rodar o launcher interativo na raiz do projeto:

```bash
./00-iniciar.sh
```

Ou usar diretamente via flags:

```bash
./00-iniciar.sh --all         # Sobe Dashboard (http://localhost:8000) + Apis Coletor (http://localhost:8080)
./00-iniciar.sh --dashboard   # Sobe somente o Dashboard Web (:8000)
./00-iniciar.sh --collector   # Sobe somente o Apis Coletor PWA (:8080)
./00-iniciar.sh --preprocess  # Executa o pipeline de pré-processamento (Polars)
./00-iniciar.sh --predict     # Abre menu de ML (1 cenário por vez ou todos os 6)
./00-iniciar.sh --test        # Executa a suíte unificada de testes (6 camadas)
./00-iniciar.sh --down        # Para todos os containers
```

Para executar a suíte completa de testes diretamente no terminal (governança, `VERSION`, C++11, PWA, Polars, scikit-learn e FastAPI):

```bash
python3 tests/run_all.py
```

> **Execução incremental e Dashboard ao vivo:** os benchmarks acumulam resultados em `data/models/benchmark_results.json` sem sobrescrever cenários anteriores — você pode rodar um cenário por vez (`original`, `expanded`, `reduced_5s`..`reduced_30s`) e apenas pressionar **F5** no Dashboard para ver os novos resultados imediatamente.

> **Sem Docker:** cada módulo Python (`pipelines/preprocessing`, `pipelines/prediction` e `apps/dashboard`) possui seu próprio `pyproject.toml` + `uv.lock` (basta `uv sync` ou `pip install -e .`). Consulte o `README.md` de cada pasta abaixo.

## Estrutura do Repositório

```text
monitoramento-e-predicao-bovina/
├── 00-iniciar.sh               # Launcher interativo (Docker Compose + links no console)
├── compose.yaml                # Orquestração Docker (dashboard, collector, preprocessing, prediction)
├── apps/
│   ├── collector/              # PWA offline-first de ultrabaixo consumo (evolução do Apis)
│   └── dashboard/              # Dashboard Web (FastAPI + Polars + mapas GPS, IMU e matriz de confusão)
├── pipelines/
│   ├── preprocessing/          # Ingestão, limpeza, join_asof e 6 Cenários × 4 Metodologias (Polars)
│   └── prediction/             # Benchmark e treino sem leakage (StratifiedGroupKFold + scikit-learn)
├── firmware/                   # Firmwares legados (v7/v10) + firmware refatorado ($BOV2 / PlatformIO)
├── data/                       # Dados locais (raw/interim/processed/legacy fora do Git; sample/ versionado)
├── docs/                       # Dissertação de mestrado completa (Inglês + Português + PDF)
├── LICENSE                     # Licença BSD 3-Clause
└── .gitignore
```

## Tecnologias Utilizadas

| Camada | Tecnologias e Bibliotecas | Papel no Projeto |
| :--- | :--- | :--- |
| **Firmware / Hardware (`firmware/`)** | **C++11**, **Arduino Framework** (Arduino Fio / ATmega328P), **PlatformIO**, `TinyGPS++`, `Pololu LSM303` & `L3G`, `avr/wdt` | Coleta embarcada de GPS + IMU 9-DOF + LDR com protocolo atômico `$BOV2`, checksum XOR e watchdog |
| **Coleta em Campo (`apps/collector/`)** | **HTML5**, **CSS3** (`light-dark()`, tema AMOLED `#000000` / Modo Sol), **JavaScript (ES Modules)**, **PWA** (`manifest.webmanifest`, **Service Worker**, `localStorage`, Geolocation one-shot, Wake Lock API) | Aplicativo *offline-first* de ultrabaixo consumo para anotação de comportamentos no pasto |
| **Pré-processamento (`pipelines/preprocessing/`)** | **Python 3.12+**, **Polars** *(motor de processamento escrito em **Rust**)*, **NumPy**, **Apache Parquet** | Limpeza de logs NMEA/`$LAGM`/`$BOV2`, alinhamento temporal `join_asof`, atributos físicos de IMU (*ODBA*, *pitch/roll*) e geração dos 6 Cenários × 4 Metodologias |
| **Aprendizado de Máquina (`pipelines/prediction/`)** | **Python 3.12+**, **scikit-learn** (`StratifiedGroupKFold`, `RandomForest`, `HistGradientBoosting`, `ExtraTrees`, `DecisionTree`, `LogisticRegression`, `KNN`), **Polars**, **NumPy**, **Joblib** | Benchmark incremental sem *data leakage*, balanceamento de classes, serialização de modelos e inferência |
| **Dashboard Web (`apps/dashboard/`)** | **FastAPI**, **Uvicorn**, **Polars**, **HTML5 / CSS3 / JS (ES Modules)**, **Leaflet.js** *(OpenStreetMap / Satélite, baixado localmente pelo `00-iniciar.sh`)*, **WebGL2 (GLSL ES 3.00)**, **HTML5 Canvas 2D** | API REST local + abas interativas (KPIs, tabelas paginadas, matriz de confusão heatmap, mapa GPS com histórico/ícones, séries IMU e simulador 3D WebGL2 de vaca Nelore) |
| **Ambiente, Containers & Qualidade** | **Docker**, **Docker Compose**, **Nginx Alpine**, **`uv`** *(gerenciador de pacotes Python em **Rust**)*, **Hatchling**, **Bash** (`00-iniciar.sh`), **Pytest**, **Ruff** *(linter em **Rust**)*, **Node.js `node --test`**, **`g++`** | Orquestração em containers, ambientes reproduzíveis (`pyproject.toml` + `uv.lock`) e testes automatizados em todas as camadas |

## Documentação por Módulo

- **Dissertação completa:** [`docs/README.pt-BR.md`](docs/README.pt-BR.md) *(versão navegável em Markdown com figuras e fórmulas TeX)* · [`docs/Dissertação.pdf`](docs/Disserta%C3%A7%C3%A3o.pdf) *(PDF original)*
- **Organização de dados (`raw`, `interim`, `processed`, `legacy`, `sample`):** [`data/README.md`](data/README.md)
- **Firmware dos colares (Arduino Fio / PlatformIO / `$BOV2`):** [`firmware/README.md`](firmware/README.md)
- **Coletor em campo (Apis PWA):** [`apps/collector/README.md`](apps/collector/README.md)
- **Pré-processamento (Polars):** [`pipelines/preprocessing/README.md`](pipelines/preprocessing/README.md)
- **Aprendizado de Máquina (scikit-learn):** [`pipelines/prediction/README.md`](pipelines/prediction/README.md)
- **Dashboard Web (FastAPI):** [`apps/dashboard/README.md`](apps/dashboard/README.md)

## Política de Dados

Os dados brutos, intermediários, modelos treinados e arquivos legados dos experimentos da Embrapa Gado de Corte **não são versionados no Git** por questões de volume e governança institucional. Apenas uma pequena amostra balanceada em `data/sample/sample_processed.csv` é mantida no repositório para testes e demonstração.

## Licença

Distribuído sob a licença **BSD 3-Clause**. Consulte o arquivo [`LICENSE`](LICENSE) para mais detalhes.
