# Apis Coletor (`apps/collector`)

Evolução moderna do aplicativo **Apis** (Capítulo 5 da dissertação) como um **PWA (Progressive Web App) *offline-first* de ultrabaixo consumo de bateria**, projetado para registro rápido de comportamentos bovinos em campo (Embrapa Gado de Corte / UFMS).

## Por que consome muito menos bateria que o Apis Android legado?

Na auditoria do `Apis2` original (`MainActivity.java`), identificamos dois grandes drenos de bateria que foram eliminados aqui:

| Aspecto | Apis Android (2017–2018) | Apis Coletor PWA (Novo) |
| :--- | :--- | :--- |
| **Lembrete de 5 min** | Loop `while (total < 300000)` (*busy-wait* de 100% CPU contínuo) | `setTimeout` orientado a eventos (0% CPU; desligado por padrão e pausado em segundo plano) |
| **GPS do celular** | `requestLocationUpdates(GPS, 0, 0)` contínuo + bloqueava botões sem fix | **Desligado por padrão**; botão opcional **"Fix GPS (1x)"** sob demanda (`getCurrentPosition`) |
| **Tela / Tema** | Tema claro o tempo todo | **Modo AMOLED preto puro (`#000000`)** (poupa 30–60% da tela OLED) + **Modo Sol** de alto contraste |
| **Renderização / JS** | `MediaPlayer` + threads recorrentes | HTML/CSS/JS puro (~25 KB), zero frameworks pesados, zero `backdrop-filter`, zero animações contínuas |

## Recursos para uso em campo

- **Fluxo rápido em 2 toques:** escolha o colar (1 a 8, cores oficiais da Tabela 3 da dissertação) → toque no comportamento (até 6 configuráveis + botão **Calibração**).
- **Segurança contra perda de dados:** cada anotação é gravada imediatamente no `localStorage` + botão **Desfazer** de 1 toque.
- **100% offline:** Service Worker (`sw.js`) faz cache de todos os arquivos para funcionar no pasto sem sinal de celular.
- **Exportação compatível com ambos os pipelines:**
  - **`Apis.csv` (Legado):** mesmo formato delimitado por `;` dos experimentos da dissertação (`Colar 01;lat;lon;epoch_ms;yyyy-MM-dd HH:mm:ss GMT-04:00-0400;Azul;Em pé (parado)`).
  - **CSV v2 (ISO-8601):** cabeçalho padronizado para ingestão direta no novo `pipelines/preprocessing`.
  - **JSON:** backup completo com configurações da sessão.

## Como rodar e testar localmente

```bash
# 1. Rodar testes unitários (Node 20+)
node --test apps/collector/tests/core.test.mjs

# 2. Servir localmente para testar no navegador ou instalar como PWA no celular
python3 -m http.server 8080 --directory apps/collector
# Acesse http://localhost:8080
```

> **Dica para instalar no celular em campo:** hospede esta pasta estática (ex.: GitHub Pages / HTTPS) ou abra na rede local, toque em **"Adicionar à tela inicial"** e o app funcionará em tela cheia, 100% offline.
