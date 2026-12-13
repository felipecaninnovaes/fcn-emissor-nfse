---
title: O app aberto pelo cargo run usa banco e pasta de notas separados do app instalado
author: Felipe
date: 2026-12-13
branch: feat/pasta-de-dados-de-desenvolvimento
cost: { minutes: 15, tokens: 92624 }
id: l-92acd627
scope: repo
status: active
src: agent
touches:
  - crates/app/src/comandos/comum.rs
  - crates/app/src/main.rs
  - crates/app/src/pasta_dados.rs
  - docs/configuracao.md
  - docs/desenvolvimento.md
---

## Decided
O build de debug (`cargo run`, `just run`) usa uma pasta de dados própria, ao lado da do instalado, com nome trocado de `.app` para `.dev`, e a pasta de notas padrão `NFS-e-dev`. O título da janela termina em "DESENVOLVIMENTO". O critério é `cfg!(debug_assertions)`, sem configuração: na máquina que desenvolve e também emite em Produção, separar não pode depender de lembrar de algo.

## Tried and ruled out
- Trocar o `identifier` no build de dev: o Tauri deriva dele o upgradeCode do MSI e a pasta de dados. Além disso, `cargo run` não junta um `tauri.dev.conf.json`; isso só vale pelo `cargo tauri dev --config`.
- Variável de ambiente própria para escolher a pasta: no Linux o `XDG_DATA_HOME` já faz isso, e um padrão automático protege melhor.

## Watch out
- `cargo test` compila em debug, então nos testes `DESENVOLVIMENTO` é sempre verdadeiro. Funções com lógica dependente disso recebem o valor por parâmetro (`resolver_em(padrao, desenvolvimento)`, `escolher_pasta_linux(.., nome)`) para os dois casos serem testáveis.
- A troca para a pasta `.dev` vem antes da migração do macOS: se viesse depois, um `cargo run` no Mac moveria os dados do instalado.
- O tamanho e a posição da janela (window-state, em `app_config_dir()`) continuam compartilhados.

In the code: `crates/app/src/pasta_dados.rs` (`DESENVOLVIMENTO`, `NOME_DESENVOLVIMENTO`, `resolver_em`), `crates/app/src/comandos/comum.rs` (`NOME_PASTA_PADRAO`), `crates/app/src/main.rs` (`marcar_desenvolvimento`).
