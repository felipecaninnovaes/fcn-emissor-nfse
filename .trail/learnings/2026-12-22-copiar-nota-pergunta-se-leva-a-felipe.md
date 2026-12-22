---
title: Copiar nota pergunta se leva a descrição antiga em vez de trocar o mês sozinho
author: Felipe
date: 2026-12-22
branch: feat/copiar-descricao-da-nota
cost: { minutes: 1, tokens: 0 }
id: l-05fd5965
scope: repo
status: active
src: agent
touches:
  - crates/app/ui/js/notas.js
---

## Decided
- Ao copiar nota autorizada ou cancelada, a descrição vem do modelo do serviço e um diálogo oferece a da nota antiga quando as duas diferem, porque o texto antigo traz detalhes do cliente que o modelo não tem, mas também o mês de referência velho; o aviso pede para revisar antes de emitir.
- Corrigir e emitir e Substituir continuam com a descrição enviada, sem perguntar, porque nelas o mês da nota original é o certo.
## Tried and ruled out
- Copiar a descrição antiga sempre: descartado porque repete o mês de referência velho sem aviso.
- Copiar trocando o mês dentro do texto: descartado porque depende de achar o mês num texto livre, o que nem sempre dá certo.
## Watch out
- O campo da descrição guarda o modelo com as variáveis ({mes_ref}, {tomador}), porque a troca é feita no backend ao emitir. A comparação "diferente" é então com o modelo cru: com variável no modelo, a pergunta aparece mesmo se o texto final fosse igual. Não repetir a troca em JS, senão a regra fica em dois lugares (convenção: regras no backend).

In the code: crates/app/ui/js/notas.js, `levarParaEmissao` com `manterDescricao: "perguntar"` (usado por `copiarNota`); diálogo por `confirmar` de formularios.js.
