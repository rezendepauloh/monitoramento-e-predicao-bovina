# AGENTS.md — Diretrizes para Agentes Autônomos de Programação

Este documento centraliza as diretrizes arquiteturais, padrões de engenharia de software, regras de governança de dados e instruções operacionais para agentes autônomos de IA que colaboram no repositório **monitoramento-e-predicao-bovina**.

---

## 🎯 1. Visão Geral e Propósito do Projeto

O **Monitoramento e Predição de Comportamento Bovino** é um ecossistema ponta a ponta de **Pecuária de Precisão** desenvolvido a partir da dissertação de mestrado de **Paulo Henrique Gonçalves Rezende** (FACOM/UFMS em parceria com a **Embrapa Gado de Corte**, 2019).

### Principais Camadas do Monorepo
- **Firmware Embarcado (`firmware/`):** firmwares legados de 2016/2018 (`$LAGM` e `v10/ZigBee`) + firmware refatorado para Arduino Fio em **PlatformIO / C++11** (`firmware/collar/`, protocolo atômico `$BOV2` com checksum XOR, Watchdog Timer e timeout I2C).
- **Coleta em Campo (`apps/collector/`):** evolução do aplicativo **Apis** como **PWA *offline-first* de ultrabaixo consumo** (tema AMOLED `#000000` / Modo Sol, zero loops de CPU, GPS *one-shot* desligado por padrão, exportação `Apis.csv` legado + CSV v2 + JSON).
- **Pipeline de Pré-processamento (`pipelines/preprocessing/`):** pacote Python + **Polars** (`uv`) que higieniza logs de todas as gerações (`nmea_2013`, `lagm_nmea`, `v10_2018`, `$BOV2`), alinha anotações do Apis via `join_asof`, gera atributos físicos de IMU (*ODBA*, *pitch/roll*, janelamento) e exporta os **6 Cenários × 4 Metodologias** em Parquet.
- **Pipeline de Predição (`pipelines/prediction/`):** pacote Python + **scikit-learn** (`uv`) com validação agrupada **`StratifiedGroupKFold`** sobre `group_id` (zero *data leakage*), balanceamento de classes, benchmark incremental em `data/models/benchmark_results.json`, serialização `.joblib` e inferência CLI.
- **Dashboard Web (`apps/dashboard/`):** backend **FastAPI + Polars** e frontend 100% offline (Canvas 2D) exibindo KPIs, matrizes de confusão em heatmap, importância de atributos, trajetória GPS do pasto e séries temporais de IMU.
- **Documentação Científica (`docs/`):** dissertação original (`docs/Dissertação.pdf`) e versão completa navegável em Markdown (`docs/README.md`, capítulos `00` a `10` + figuras em `docs/img/`).

---

## 🔄 2. Ciclo de Engenharia Obrigatório por Tarefa

Todos os agentes autônomos devem seguir o fluxo estruturado:

```mermaid
flowchart TD
    A["1. Avaliar Requisitos & Código<br/>(Análise & Diagnóstico)"] --> B["2. Planejar a Implementação<br/>(Estrutura & Compatibilidade)"]
    B --> C["3. Implementar e Validar<br/>(python3 tests/run_all.py)"]
    C --> D["4. Sincronizar Versão & Docs<br/>(VERSION, READMEs, AGENTS.md)"]
```

### 1️⃣ Avaliar Requisitos & Código
- Ler atentamente os arquivos envolvidos e os `README.md` dos módulos impactados antes de editar.
- Preservar compatibilidade retroativa com os dados históricos dos 21 experimentos (`exp_01` a `exp_21`) e com os contratos de formato (`Apis.csv`, `$BOV2`, `benchmark_results.json`, Parquet).

### 2️⃣ Planejar a Implementação
- Estruturar mudanças de forma modular por camada (`firmware/`, `apps/`, `pipelines/`, `docs/`).
- Nunca misturar lógica de ML com pré-processamento nem lógica de visualização com treinamento.

### 3️⃣ Implementar e Executar a Suíte Completa
- Toda nova funcionalidade, parser, métrica ou correção deve incluir testes automatizados no respectivo módulo.
- Executar obrigatoriamente o runner unificado antes de concluir:
  ```bash
  python3 tests/run_all.py
  ```
- **Critério de Aceite:** 100% de aprovação em todas as 6 camadas (Governança/SemVer/Docs, Firmware C++11, Apis Coletor JS, Pré-processamento Polars, Predição scikit-learn e Dashboard FastAPI).

### 4️⃣ Sincronizar Versionamento & Documentação (*Docs as Code*)
- **Fonte única de versão (`VERSION`):** ao alterar a versão SemVer no arquivo raiz [`VERSION`](VERSION), executar obrigatoriamente:
  ```bash
  python3 scripts/sync_version.py
  ```
  Isso propaga a versão para `pipelines/preprocessing/pyproject.toml`, `pipelines/prediction/pyproject.toml`, `apps/dashboard/pyproject.toml`, `apps/collector/js/core.js`, `apps/collector/sw.js` e `firmware/collar/include/config.h` (e rodar `uv lock` nos pacotes Python alterados).
- **Barreira Automática (`tests/test_governance.py`):** a suíte falha automaticamente se houver:
  - Dessincronia entre `VERSION` e qualquer módulo do monorepo.
  - Arquivo `.md` órfão em `docs/` (não indexado em `docs/README.md`) ou sem título `# H1`.
  - Link Markdown relativo ou imagem (`img/...`) quebrada em `README.md`, `README.pt-BR.md`, `AGENTS.md`, `docs/*.md` ou nos `README.md` dos módulos.
  - Script `00-iniciar.sh`, `scripts/sync_version.py` ou `scripts/check-docs-i18n.sh` sem permissão de execução (`chmod +x`) ou com erro de sintaxe.
  - Regras essenciais ausentes no `.gitignore` (ex.: `data/*`, `.env`, `.venv/`).
- **Documentação Bilíngue Obrigatória (Inglês + Português PT-BR):**
  - Toda nova documentação ou alteração em arquivos `.md` (`README.md` e `docs/`) **deve ser mantida sincronizada nos dois idiomas**: **Inglês** como padrão (`README.md`, `docs/*.md`) e **Português (PT-BR)** com o sufixo `.pt-BR.md` (`README.pt-BR.md`, `docs/*.pt-BR.md`), incluindo o seletor de idioma no topo de cada par.
  - Validar a paridade bilíngue com `./scripts/check-docs-i18n.sh` (também verificado automaticamente por `tests/test_governance.py`).

### ✅ Definition of Done (DoD)
Antes de encerrar qualquer tarefa, o agente deve garantir:
- [ ] **SemVer (`VERSION`):** incrementar `VERSION` seguindo SemVer após alterações e sincronizar com `python3 scripts/sync_version.py`:
  - **Patch (`0.0.X`)**: correções de bug, ajustes de documentação ou refatorações internas.
  - **Minor (`0.X.0`)**: nova funcionalidade compatível (novo modelo, novo endpoint, novo recurso de UI).
  - **Major (`X.0.0`)**: quebra de compatibilidade de protocolo, esquema Parquet ou API.
- [ ] **Permissões executáveis:** manter `chmod +x` em `00-iniciar.sh`, `tests/run_all.py` e `scripts/sync_version.py`.
- [ ] **Suíte unificada 100% verde:** `python3 tests/run_all.py` com **0 falhas e 0 erros**.
- [ ] **Conferência Git:** verificar `git status --short` garantindo que nenhum dado pesado (`data/raw`, `data/interim`, `data/processed`, `data/models`, `data/legacy`) ou segredo (`.env`) esteja sendo rastreado.
- [ ] **Sem commit/push automático:** **nunca executar `git commit` nem `git push` automaticamente** — aguardar solicitação explícita do usuário.

---

## 🏛️ 3. Estrutura do Monorepo

```text
monitoramento-e-predicao-bovina/
├── 00-iniciar.sh               # Launcher interativo Docker Compose (exibe links no console)
├── AGENTS.md                   # Diretrizes universais para agentes autônomos (este arquivo)
├── VERSION                     # Fonte única da versão SemVer (sincronizada via scripts/sync_version.py)
├── LICENSE                     # Licença BSD 3-Clause
├── README.md                   # Documentação principal e stack tecnológica
├── compose.yaml                # Orquestração Docker (dashboard, collector, preprocessing, prediction)
├── .dockerignore               # Exclusões de contexto Docker
├── .gitignore                  # Exclusões Git (dados pesados, .venv, .pio, modelos, segredos)
│
├── scripts/
│   └── sync_version.py         # Sincronizador e verificador (--check) de VERSION nos módulos
│
├── tests/
│   ├── run_all.py              # Executor unificado colorido de todas as 6 camadas de teste
│   └── test_governance.py      # Barreira automática de SemVer, Docs as Code, links e segurança
│
├── firmware/
│   ├── README.md               # Pinagem do Arduino Fio, protocolo $BOV2 e build PlatformIO
│   ├── collar/                 # Firmware refatorado (PlatformIO, C++11, WDT, testes nativos)
│   └── legacy/                 # Firmwares originais preservados (v7_lagm_2016 e v10_pololu_zigbee_2018)
│
├── apps/
│   ├── collector/              # PWA offline-first de ultrabaixo consumo (Apis Coletor)
│   └── dashboard/              # Dashboard Web (FastAPI + Polars + Canvas 2D)
│
├── pipelines/
│   ├── preprocessing/          # Pipeline vetorizado em Polars (6 Cenários × 4 Metodologias)
│   └── prediction/             # Pipeline scikit-learn (StratifiedGroupKFold, merge incremental, .joblib)
│
├── data/                       # Dados locais (apenas README.md e sample/ versionados no Git)
│   ├── README.md               # Documentação do ciclo raw -> interim -> processed -> legacy -> sample
│   └── sample/                 # Amostra balanceada versionada (sample_processed.csv)
│
└── docs/                       # Dissertação original (PDF) + versão completa em Markdown
    ├── README.md               # Sumário navegável da dissertação
    ├── Dissertação.pdf         # PDF original (2019)
    ├── 00-elementos-pre-textuais.md .. 10-apendices.md
    └── img/                    # 48 figuras extraídas e otimizadas da dissertação
```

---

## 🧪 4. Regras Científicas, de Performance e Segurança

1. **Rigor Científico em Aprendizado de Máquina:**
   - Nunca avaliar modelos com `KFold` aleatório simples sobre leituras temporais — usar **sempre** validação agrupada (`StratifiedGroupKFold` / `GroupKFold`) por `group_id` (`exp_XX_ColarYY`) para evitar *data leakage*.
   - Imputação e padronização devem ocorrer **estritamente dentro** do `sklearn.pipeline.Pipeline`.
2. **Performance e Eficiência Energética:**
   - No pré-processamento (`pipelines/preprocessing`), preferir operações vetorizadas em **Polars / NumPy** — evitar loops `while`/`iterrows` em Python puro sobre linhas de DataFrame.
   - No `apps/collector`, manter **zero loops ativos em segundo plano**, **GPS desligado por padrão** (apenas captura *one-shot*) e suporte a tema **AMOLED preto puro (`#000000`)**.
   - No `firmware/collar`, manter **zero uso de `String` dinâmica do Arduino**, loop não-bloqueante, timeout I2C e Watchdog Timer ativo.
3. **Governança de Dados e Privacidade (Embrapa/UFMS):**
   - **Nunca versionar** `data/raw/`, `data/interim/`, `data/processed/`, `data/models/` ou `data/legacy/` no Git.
   - Nunca commitar `.env`, credenciais, chaves privadas ou artefatos binários pesados (`.apk`, `.zip`, `.rar`, `.joblib`, `.parquet`).
4. **Comunicação e Estilo:**
   - Respostas diretas, objetivas e com alta densidade técnica.
   - Toda documentação voltada ao usuário escrita em **Português (PT-BR)**.
