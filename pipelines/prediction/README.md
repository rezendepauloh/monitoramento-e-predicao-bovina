# Pipeline de Predição e Aprendizado de Máquina (`pipelines/prediction`)

Módulo dedicado ao treinamento, validação, ajuste de hiperparâmetros e inferência de modelos de classificação de comportamento bovino (Capítulo 7 da dissertação).

## Escopo planejado

- **Stack sugerida:** Python (`scikit-learn`, `LightGBM`/`XGBoost`, `optuna`) com exportação opcional de modelos em **ONNX**.
- **Validação rigorosa:** Validação cruzada agrupada (`GroupKFold`) por animal/experimento para evitar vazamento de dados (*data leakage*).
- **Baseline e evolução:** Reprodução dos baselines da dissertação (`LogisticRegression`, `DecisionTree`, `RandomForest`, `KNN`) e experimentação com janelamento temporal (*windowing*), engenharia de atributos e modelos modernos.
