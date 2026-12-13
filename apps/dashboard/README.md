# Dashboard de Monitoramento e Predição (`apps/dashboard`)

Aplicação web interativa (**FastAPI + Polars + HTML/CSS/JS + Canvas nativo**) para explorar os experimentos reais da Embrapa Gado de Corte, trajetórias GPS no pasto, sinais de sensores IMU e resultados dos modelos de Aprendizado de Máquina — 100% local e sem dependência de CDNs externos.

## Funcionalidades

- **KPIs e Distribuição de Comportamentos:** total de registros alinhados, grupos (`exp_XX_ColarYY`), melhor acurácia e Macro F1 do benchmark.
- **Importância de Atributos:** ranking visual dos atributos mais relevantes do modelo campeão (`data/models/*.meta.json`).
- **Benchmark Interativo + Matriz de Confusão:** tabela filtrável por Cenário e Metodologia; ao clicar em qualquer modelo, exibe a **Matriz de Confusão em heatmap** e as métricas por comportamento (*Precision*, *Recall*, *F1-Score* e *Suporte*).
- **Explorador de Experimentos:** seletor de grupo (`exp_XX_ColarYY`) com **trajetória GPS no pasto colorida por comportamento** e **séries temporais de IMU (`acc_mag` e `odba`)**.
- **Fallback automático:** se os arquivos Parquet completos em `data/processed/` não estiverem presentes (por exemplo, em um clone limpo do GitHub), utiliza automaticamente `data/sample/sample_processed.csv`.

## Como executar

```bash
cd apps/dashboard

# 1. Instalar dependências
uv sync

# 2. Rodar testes e lint
uv run pytest -v
uv run ruff check src tests

# 3. Iniciar o servidor web local
uv run bovine-dashboard
# Acesse http://127.0.0.1:8000
```

Opções úteis:
```bash
# Mudar porta ou expor na rede local
uv run bovine-dashboard --host 0.0.0.0 --port 8080
```
