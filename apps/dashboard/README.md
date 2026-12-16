# Dashboard de Monitoramento e Predição (`apps/dashboard`)

Aplicação web interativa (**FastAPI + Polars + HTML/CSS/JS + Leaflet.js + WebGL2 + Canvas nativo**) para explorar os experimentos reais da Embrapa Gado de Corte, trajetórias GPS no pasto (**OpenStreetMap / Satélite**), sinais de sensores IMU, resultados dos modelos de Aprendizado de Máquina e simulador 3D WebGL2 dos comportamentos bovinos — com assets do Leaflet baixados localmente pelo `00-iniciar.sh` (sem dependência de CDNs externas em execução).

## Funcionalidades

- **Navegação por Abas no Topo:** alternância entre **Dashboard & Métricas** e **Sobre o Projeto & Simulador 3D (WebGL2)**.
- **Simulador 3D WebGL2 (Raça Nelore):** modelo procedural articulado em GLSL ES 3.00 no pasto com cocho de água e colar IMU, animando os **7 comportamentos reais do dataset** (`Andando`, `Comendo/Procurando`, `Bebendo água`, `Deitado (parado)`, `Ruminando (Deitado)`, `Em pé (parado)` e `Ruminando (Em pé)`) com câmera orbital e telemetria IMU/GPS sincronizada.
- **KPIs & Comparativo Dissertação (2019) vs. Pipeline Atual:** total de registros alinhados, grupos (`exp_XX_ColarYY`), melhor acurácia, Macro F1 e ganho direto sobre a média de 48% (17,3 dias) publicada em 2019.
- **Mapa Comparativo Cenários × Metodologias:** heatmap interativo (alternável entre Acurácia, Macro F1 e Acurácia Balanceada) que filtra a tabela ao clicar em qualquer célula.
- **Tabelas Paginadas (Benchmark e Cobertura):** seletor de itens por página (`10`, `25`, `50`, `100`, `Todos`) no topo e barra de navegação paginada no rodapé.
- **Importância de Atributos & Distribuição de Comportamentos:** ranking visual dos top atributos do modelo campeão (`data/models/*.meta.json`) e contagem global de classes.
- **Modal "Raio-X do Modelo" (`<dialog>`):** botão dedicado em cada linha do benchmark abrindo KPIs individuais, **Matriz de Confusão** (alternável entre contagens absolutas e `%` Recall), métricas por comportamento, **gráfico de acurácia por grupo (`per_group_accuracy`)**, lista de atributos e exportação JSON.
- **Explorador de Experimentos:** seletor de grupo (`exp_XX_ColarYY`) com **resumo estatístico do animal** (distância percorrida, velocidade média/máxima, barra proporcional de comportamentos), **mapa interativo OpenStreetMap / Satélite (Leaflet.js)** com histórico do trajeto, ícones por comportamento, marcadores de Início/Fim e popups, além de **séries temporais de IMU (`acc_mag` e `odba`)**.
- **Cobertura dos 21 Experimentos:** tabela paginada com todos os 36 colares alinhados e o modo de alinhamento temporal detectado (`timestamp_wall` / `timestamp_utc`).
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
