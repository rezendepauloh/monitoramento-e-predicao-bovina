# Monitoramento e Predição de Comportamento Bovino

Ecossistema ponta a ponta de **Pecuária de Precisão** desenvolvido a partir da dissertação de mestrado *"Predição do Comportamento Bovino com Sensores de Posição e Movimentação"* (**Paulo Henrique Gonçalves Rezende**, FACOM/UFMS em parceria com a **Embrapa Gado de Corte**, 2019).

O repositório organiza todo o ciclo de dados — da coleta de comportamentos em campo até o pré-processamento de sensores (GPS, acelerômetro, giroscópio e magnetômetro), treinamento de modelos de Aprendizado de Máquina e visualização interativa dos resultados.

## Estrutura do Repositório

```text
monitoramento-e-predicao-bovina/
├── apps/
│   ├── collector/          # Software de coleta de comportamentos em campo (evolução do Apis / PWA offline)
│   └── dashboard/          # Aplicação web de visualização (mapas GPS, sensores, métricas e predições)
├── pipelines/
│   ├── preprocessing/      # Ingestão, limpeza ($LAGM/GPS), alinhamento com Apis e geração de Cenários (Python + Polars)
│   └── prediction/         # Treinamento (GroupKFold), validação e inferência de modelos de ML (scikit-learn / ONNX)
├── firmware/               # Código embarcado e documentação dos colares de sensores (Arduino/IMU/GPS)
├── data/                   # Dados locais (brutos/processados ignorados no Git; apenas data/sample/ é versionado)
├── docs/                   # Dissertação de mestrado e documentação técnica do projeto
├── LICENSE                 # Licença BSD 3-Clause
└── .gitignore
```

## Documentação Científica

- Dissertação completa: [`docs/Dissertação - Texto final.pdf`](docs/Disserta%C3%A7%C3%A3o%20-%20Texto%20final.pdf)

## Política de Dados

Os arquivos brutos e intermediários dos experimentos da Embrapa Gado de Corte (centenas de MB de registros dos colares e do Apis) **não são versionados neste repositório** por questões de tamanho e governança institucional. Apenas pequenas amostras sintéticas/anonimizadas em `data/sample/` são mantidas no Git para testes automatizados do pipeline.

## Licença

Distribuído sob a licença **BSD 3-Clause**. Consulte o arquivo [`LICENSE`](LICENSE) para mais detalhes.
