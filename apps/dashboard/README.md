# Dashboard de Monitoramento e Predição (`apps/dashboard`)

Aplicação web para visualização dos experimentos, dados dos sensores e resultados das predições comportamentais.

## Escopo planejado

- **Visualização geoespacial:** Trajetórias GPS dos animais no pasto (ex.: Mangueiro Digital — Embrapa Gado de Corte).
- **Séries temporais:** Inspeção interativa dos sinais de acelerômetro, giroscópio e magnetômetro alinhados aos rótulos de comportamento.
- **Avaliação de modelos:** Comparativo entre Cenários, Metodologias e algoritmos (matrizes de confusão, acurácia, F1-score e importância de atributos).
- **Arquitetura sugerida:** Frontend Web moderno + API backend em **FastAPI** (Python) ou **Axum** (Rust).
