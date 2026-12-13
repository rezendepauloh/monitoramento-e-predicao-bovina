# Dados dos Experimentos (`data/`)

Esta pasta centraliza todo o ciclo de vida dos dados utilizados pelos pipelines de pré-processamento e predição, seguindo a convenção de projetos de Ciência de Dados (*raw → interim → processed*).

> **Política de versionamento no Git:** todo o conteúdo pesado de `data/` (`raw/`, `interim/`, `processed/` e `legacy/`) é **ignorado pelo `.gitignore`** devido ao volume (~6+ GB no total) e às políticas institucionais da Embrapa Gado de Corte. Apenas este `README.md` e a pasta `sample/` são versionados no GitHub.

## Estrutura de diretórios

```text
data/
├── raw/        # Entrada imutável (nunca editar manualmente)
├── interim/    # Dados limpos e alinhados temporalmente (gerados automaticamente)
├── processed/  # Datasets finais prontos para ML em Parquet (gerados automaticamente)
├── legacy/     # Arquivo histórico do mestrado (somente consulta)
└── sample/     # Pequena amostra balanceada versionada no Git para testes
```

## O que é cada pasta

### 1. `raw/` *(Ignorado no Git — somente leitura)*
Armazena os **dados brutos originais** coletados em campo, exatamente como saíram dos colares e do aplicativo Apis, organizados por experimento (`exp_01` a `exp_21`):
- Cada pasta `exp_XX/` contém o arquivo de anotações de comportamento (`Apis.csv`) e um ou mais arquivos de sensores (`Colar01.csv`, `Colar02.csv`, ...).
- **Regra de ouro:** nunca modifique arquivos dentro de `raw/` manualmente; qualquer limpeza ou correção deve acontecer via código em `pipelines/preprocessing/`.

### 2. `interim/` *(Ignorado no Git — regenerável)*
Armazena os **dados intermediários já higienizados e alinhados temporalmente**, gerados automaticamente pelo `pipelines/preprocessing`:
- Arquivo principal: `aligned_all.parquet` — une todos os 21 experimentos após remover lixo binário/não-ASCII, corrigir datas NMEA e alinhar cada leitura de sensor ao comportamento anotado no Apis (`join_asof`).
- Pode ser apagada e recriada a qualquer momento rodando `uv run bovine-preprocess run`.

### 3. `processed/` *(Ignorado no Git — regenerável)*
Armazena os **datasets finais prontos para treinamento e avaliação de Aprendizado de Máquina** (`pipelines/prediction`), em formato colunar **Parquet**:
- 24 arquivos no padrão `<cenario>_<metodologia>.parquet` (6 Cenários: `original`, `expanded`, `reduced_5s`, `reduced_10s`, `reduced_20s`, `reduced_30s` × 4 Metodologias: `jesus`, `lomba`, `rezende`, `full`), todos com a coluna `group_id` pronta para `GroupKFold`.
- `preprocessing_summary.json`: relatório automático com contagens por experimento, distribuição de classes e metadados da última execução.

### 4. `legacy/` *(Ignorado no Git — arquivo histórico)*
Preserva os **artefatos originais do mestrado (2013–2019)** para referência histórica e auditoria, sem misturá-los ao código novo:
- `preprocessing_notebooks/`: notebooks antigos de pré-processamento (`exp_04`, `exp_05`, `exp_10`, `exp_17`).
- `results_exp04/`: saídas e gráficos legados do experimento 04.
- `processamento_2019/`: notebooks antigos de treinamento/avaliação (`00 - Processamento`).
- `apis_android/`: binários legados do app Android (`Apis2.zip`, `app-debug.apk`).
- `arduino_refs/`: materiais de referência de módulos IMU alternativos (`GY 80/85/88`).
- `backup/`: backups históricos dos trabalhos anteriores (Marcel Tolentino, Jesus, Lomba, Egon Dadalt e Rezende).

### 5. `sample/` *(Versionado no Git)*
Contém uma **pequena amostra balanceada** (`sample_processed.csv`, ~175 linhas / < 100 KB) gerada a partir dos dados processados:
- Permite que qualquer pessoa (ou testes automatizados/CI) rode e valide os pipelines de predição e visualização sem precisar baixar gigabytes de dados brutos.
- Pode ser regenerada com `uv run bovine-preprocess sample --per-class 25` dentro de `pipelines/preprocessing/`.
