---
title: "A interface pode ser conferida no navegador com o Tauri simulado, sem abrir o app"
author: Felipe
date: 2026-12-14
branch: feat/telas-mais-limpas
cost: { minutes: 17, tokens: 308537 }
id: l-ab9a4748
scope: repo
status: active
src: agent
touches:
  - CHANGELOG.md
  - crates/app/ui/estilo.css
  - crates/app/ui/index.html
  - crates/app/ui/js/componentes.js
  - crates/app/ui/js/planilha.js
  - docs/usuario.md
  - crates/app/ui/js/emitir.js
  - crates/app/ui/js/notas.js
  - crates/app/ui/js/imoveis.js
  - crates/app/ui/js/navegacao.js
---

## Decided
Para conferir os critérios de aceite de interface (spec 0013), a pasta crates/app/ui foi copiada para o scratchpad, com um script que define `window.__TAURI__` (`core.invoke` com dados de teste por comando e `event.listen`/`emitir` para simular eventos como `arquivo-solto`). A cópia foi servida com `python3 -m http.server` e aberta no navegador do app em 1366×768. Assim os fluxos de tela (estados, diálogos, travas durante leitura e emissão, atalhos Alt) são testados sem banco e sem janela nativa, e o repositório não muda.

## Watch out
- O `index.html` da cópia precisa carregar o script simulado antes de `app.js`, porque `util.js` lê `window.__TAURI__.core.invoke` ao ser importado.
- Comando sem simulação vira toast de erro; os erros não atrapalham, mas tampam a tela nas capturas.
- O localStorage do navegador guarda a última tela (`emissor.tela`) entre execuções.
- Isso não substitui o `just run`: leitor de tela, WebView2 no Windows e os comandos reais ficam de fora.
- `[hidden] { display: none !important }` é global em estilo.css; `nav button[hidden]` não precisa de regra própria, apesar do `all: unset`.

In the code: crates/app/ui/js/util.js:3 (invoke), crates/app/ui/estilo.css:101 ([hidden]).
