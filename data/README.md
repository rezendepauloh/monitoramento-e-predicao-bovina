# Dados dos Experimentos

Esta pasta armazena os dados locais utilizados pelos pipelines de pré-processamento e predição.

> **Política de versionamento:** todo o conteúdo de `data/` (exceto este `README.md` e `data/sample/`) é **ignorado pelo Git** via `.gitignore` devido ao volume (~3,7 GB) e às políticas institucionais da Embrapa Gado de Corte.

## Organização local

```text
data/
├── raw/                        # Dados brutos dos 21 experimentos (exp_01 a exp_21)
│   ├── exp_01/                 #   Apis.csv + Colar*.csv
│   ├── ...
│   └── exp_21/
├── interim/                    # Dados limpos e alinhados temporalmente (gerados pelo novo pipeline)
├── processed/                  # Datasets finais por Cenário e Metodologia em Parquet
├── legacy/                     # Artefatos originais do mestrado preservados para referência
│   ├── preprocessing_notebooks/#   Notebooks antigos de pré-processamento (exp_04, exp_05, exp_10, exp_17)
│   ├── results_exp04/          #   Saídas e gráficos legados do experimento 04
│   └── backup/                 #   Backups históricos (Marcel Tolentino, Jesus, Lomba, Egon Dadalt, Rezende)
└── sample/                     # Pequena amostra sintética/anonimizada versionada no Git para testes
```
