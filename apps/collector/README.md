# Coleta de Comportamentos (`apps/collector`)

Evolução do software **Apis** (descrito no Capítulo 5 da dissertação) para registro manual de comportamentos bovinos em campo.

## Escopo planejado

- **Formato:** PWA (Progressive Web App) *offline-first* para celulares e tablets no pasto, sem dependência de conexão com a internet.
- **Interface:** Botões grandes voltados para uso em campo, suporte a múltiplos colares (8+) e classes configuráveis de comportamento (*Andando*, *Comendo/Procurando*, *Deitado parado*, *Em pé parado*, *Ruminando deitado*, *Ruminando em pé*).
- **Exportação:** Geração de arquivos padronizados (`Apis.csv` / JSON) com timestamps sincronizados para consumo direto por `pipelines/preprocessing`.
