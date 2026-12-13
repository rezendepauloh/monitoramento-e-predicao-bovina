# Pipeline de Pré-processamento (`pipelines/preprocessing`)

Módulo responsável por ingerir, higienizar e estruturar os dados brutos dos colares e do software de coleta de comportamentos (Capítulo 6 da dissertação).

## Escopo planejado

- **Stack sugerida:** Python + **Polars** (motor em Rust para alta performance sobre centenas de MB de CSVs) + `uv`.
- **Etapas:**
  1. Separação e padronização do `Apis.csv` por colar/animal.
  2. Leitura e limpeza dos logs dos sensores (blocos `$LAGM`, sentenças NMEA 0183 de GPS, remoção de registros corrompidos/duplicados e caracteres inválidos).
  3. Alinhamento temporal entre sensores e anotações de comportamento.
  4. Geração reproduzível dos **Cenários** (*Original*, *Expandido*, *Reduzidos em 5s, 10s, 20s, 30s*) e das **Metodologias** (*Jesus*, *Lomba*, *Rezende*) em formato colunar (Parquet).
