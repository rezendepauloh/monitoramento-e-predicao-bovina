# Pipeline de Pré-processamento (`pipelines/preprocessing`)

Pacote Python + **Polars** (motor em Rust) gerenciado com **`uv`** que substitui os notebooks legados de 2015–2019 por um pipeline reproduzível, testado e vetorizado (~15 segundos para todos os 21 experimentos da Embrapa Gado de Corte).

## Formatos suportados automaticamente

### Logs de colares (`Colar*.csv`)
1. **`nmea_2013`** (`exp_01`–`exp_03`): sentenças NMEA 0183 de GPS (`$GPGGA`, `$GPRMC`, `$GPVTG`), incluindo recuperação de datas com zero à esquerda removido pelo Excel (`10715` → `01/07/2015`).
2. **`lagm_nmea`** (`exp_04`–`exp_20`): blocos `$LAGM` (2015 com LDR e 2017 sem LDR) + NMEA, com extração resiliente mesmo quando há lixo binário/não-ASCII antes das tags.
3. **`v10_2018`** (`exp_21`): blocos `INICIO / INFO / $GPS / $Acel / $Magn / $Giro / FIM`.
4. **`bov2`** (`firmware/collar/`): novo protocolo atômico `$BOV2,...*XX` com validação de checksum XOR.

### Anotações de comportamento (`Apis.csv`)
- Todos os formatos históricos (2013 3 colunas, 2015 4 colunas, 2017–2018 7 colunas) + **CSV v2 (ISO-8601)** exportado pelo novo `apps/collector`.
- Correção automática de *mojibake* (`Em pÃ©` → `Em pé`), normalização de classes e alinhamento inteligente de fuso horário (`wall-clock` vs `UTC`) via sobreposição máxima + `join_asof`.

## Cenários e Metodologias gerados (Cap. 6 da dissertação)

- **6 Cenários:** `original`, `expanded` (interpolação linear de lacunas por grupo), `reduced_5s`, `reduced_10s`, `reduced_20s` e `reduced_30s` (recorte de borda em torno de transições de comportamento).
- **4 Metodologias:**
  - `jesus`: atributos cinemáticos de GPS (distância Haversine, velocidade, aceleração, rumo, curva, tipo de movimento e estatísticas acumuladas).
  - `lomba`: GPS + 9 eixos brutos de IMU (`ax..az`, `mx..mz`, `gx..gz`).
  - `rezende`: união completa de `jesus` + `lomba`.
  - `full`: `rezende` + atributos físicos modernos de IMU (`acc_mag`, `gyro_mag`, `mag_mag`, `pitch_deg`, `roll_deg`, `odba` e estatísticas em janela deslizante de 10 amostras).
- Cada arquivo Parquet em `data/processed/<cenario>_<metodologia>.parquet` inclui `group_id` (`exp_XX_ColarYY`) pronto para validação cruzada **`GroupKFold`** sem vazamento de dados.

## Como executar

```bash
cd pipelines/preprocessing

# Instalar ambiente isolado
uv sync

# Rodar testes unitários e lint
uv run pytest -v
uv run ruff check src tests

# Processar todos os experimentos de data/raw/exp_* -> data/interim/ e data/processed/
uv run bovine-preprocess run

# Gerar amostra balanceada versionável em data/sample/sample_processed.csv
uv run bovine-preprocess sample --per-class 25
```
