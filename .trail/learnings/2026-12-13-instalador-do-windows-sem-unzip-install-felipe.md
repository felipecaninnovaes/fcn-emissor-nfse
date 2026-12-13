---
title: "Instalador do Windows sem unzip: install-action fixado na v2.91.1 ou mais nova"
author: Felipe
date: 2026-12-13
branch: fix/unzip-no-instalador-windows
cost: { minutes: 16, tokens: 98996 }
id: l-ef6f0043
scope: repo
status: active
src: agent
touches:
  - CHANGELOG.md
  - Cargo.lock
  - crates/app/Cargo.toml
  - ".github/workflows/instalador.yml"
  - ".github/workflows/ci.yml"
---

## Decided
- A imagem windows-latest do GitHub deixou de trazer o `unzip`. O `taiki-e/install-action` fixado num SHA antigo baixava o zip do cargo-binstall e falhava em "unzip: command not found", derrubando o job Windows (MSI) do Instalador no push do Cargo.lock na main da 1.24.0. A v2.91.1 usa o `7z`, que a imagem traz, quando falta o `unzip`.
- O SHA foi atualizado nos dois workflows (instalador e ci), com o comentário de versão exato em vez de `# v2`, para ficar claro o mínimo.

## Tried and ruled out
- Instalar o unzip à mão no job ou baixar o cargo-binstall por script: mais passos para manter, e o próprio action já resolve na versão nova.

## Watch out
- A tag roda o workflow do commit tagueado: a correção precisa estar na main antes de criar a tag, senão a Release sai sem o Windows e o publicador não roda.
- O job do push na main (aquecimento do cache) é o primeiro a mostrar esse tipo de quebra; conferir ele antes de criar a tag.

In the code:
- .github/workflows/instalador.yml e .github/workflows/ci.yml: `taiki-e/install-action@062d82859d20a0f57c83c675991076a8024f2d02 # v2.91.1`.
- Commit upstream do fallback: "Use 7z if unzip is unavailable on Windows" (2e58b72835).
