# Pipeline de Predição e Aprendizado de Máquina (`pipelines/prediction`)

Pacote Python + **scikit-learn** + **Polars** gerenciado com **`uv`** para benchmark comparativo, validação rigorosa sem vazamento de dados, serialização de modelos (`.joblib`) e inferência sobre novos dados de colares.

## Metodologia de Validação

- **Validação cruzada agrupada:** `StratifiedGroupKFold` (5 folds por padrão) sobre `group_id` (`exp_XX_ColarYY`), garantindo que leituras do mesmo animal/experimento nunca apareçam simultaneamente no treino e no teste — evoluindo o `GroupKFold` da dissertação com balanceamento estratificado de classes entre os folds.
- **Zero vazamento (*data leakage*):** imputação (`SimpleImputer`) e padronização (`StandardScaler`) executadas estritamente dentro de um `sklearn.pipeline.Pipeline` em cada fold.
- **Combate ao desbalanceamento de classes:** `class_weight="balanced"` ativado por padrão, evitando colapso na classe majoritária (`Comendo/Procurando`).
- **6 classes canônicas da dissertação:** `Andando`, `Comendo/Procurando`, `Deitado (parado)`, `Em pé (parado)`, `Ruminando (Deitado)` e `Ruminando (Em pé)`.

## Modelos disponíveis

| Identificador (`--models`) | Descrição |
| :--- | :--- |
| `logistic_regression` | Baseline da dissertação (`StandardScaler` + `LogisticRegression`) |
| `decision_tree` | Baseline da dissertação (`DecisionTreeClassifier`) |
| `random_forest` | Baseline da dissertação (`RandomForestClassifier`, `n_jobs=-1`) |
| `knn` | Baseline da dissertação (`KNeighborsClassifier` — *opt-in*, mais lento em 250k+ linhas) |
| `extra_trees` | Upgrade moderno (`ExtraTreesClassifier`) |
| `hist_gb` | Upgrade moderno (`HistGradientBoostingClassifier`, estilo LightGBM) |

## Resultados do Benchmark (21 experimentos reais, 5-fold `StratifiedGroupKFold`)

Melhor modelo por metodologia no cenário **`original`** (vs. 48% de média na dissertação de 2019):

| Metodologia | Melhor algoritmo | Acurácia | Acurácia Balanceada | Macro F1 | Tempo (5-fold CV) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `jesus` (GPS cinemático) | `extra_trees` | 60,0% | 32,4% | 0,318 | 15,8s |
| `lomba` (GPS + IMU bruto) | `random_forest` | 66,8% | 44,0% | 0,419 | 25,5s |
| `rezende` (`jesus` + `lomba`) | `random_forest` | 67,5% | 40,6% | 0,412 | 31,4s |
| **`full`** (`rezende` + IMU físico/janelado) | **`random_forest`** | **75,4%** | **55,4%** | **0,549** | **41,4s** |

> No cenário **`reduced_10s`**, `full / random_forest` atingiu **75,7% de acurácia** (`bal_acc=52,8%`, `macro_f1=0,534`) em **38,7s**. Os 2 atributos mais importantes do modelo campeão foram justamente `gyro_mag_mean_10` e `acc_mag_std_10`.

## Como executar

```bash
cd pipelines/prediction

# 1. Instalar ambiente isolado
uv sync

# 2. Rodar testes unitários e lint
uv run pytest -v
uv run ruff check src tests

# 3. Rodar benchmark (acumula incrementalmente em data/models/benchmark_results.json)
#    Pode rodar todos os 6 cenários de uma vez ou um cenário por vez:
uv run bovine-predict benchmark --scenarios expanded
uv run bovine-predict benchmark --scenarios original expanded reduced_5s reduced_10s reduced_20s reduced_30s
#    (Use --overwrite se quiser zerar o benchmark_results.json anterior)

# (Opcional) Testar generalização fora do pasto removendo lat/lon:
uv run bovine-predict benchmark --scenarios original --methodologies full --models random_forest hist_gb --drop-geo-coords

# 4. Treinar e salvar o modelo campeão (.joblib + .meta.json em data/models/)
uv run bovine-predict train --scenario original --methodology full --model random_forest

# 5. Rodar inferência sobre novos dados (Parquet ou CSV processado)
uv run bovine-predict infer \
  --model-path ../../data/models/original_full_random_forest.joblib \
  --input ../../data/sample/sample_processed.csv \
  --output ../../data/models/sample_predictions.csv
```

## Saídas geradas (em `data/models/`, ignorado pelo Git)

- `benchmark_results.json`: ranking completo com acurácia, acurácia balanceada, Macro/Weighted F1, matrizes de confusão, métricas por classe e acurácia por grupo.
  - **Modo incremental (padrão):** rodar um cenário por vez (ex.: `--scenarios expanded`) **mescla** os novos resultados preservando os cenários já executados e grava no disco a cada modelo concluído. Passe `--overwrite` somente se quiser zerar o histórico.
  - **Integração automática com o Dashboard:** o `apps/dashboard` lê este arquivo direto do volume `./data` a cada requisição — basta recarregar a página (**F5**) no navegador após o término de qualquer cenário.
- `<cenario>_<metodologia>_<modelo>.joblib` e `.meta.json`: pipeline treinado pronto para inferência e metadados/importância de atributos.
