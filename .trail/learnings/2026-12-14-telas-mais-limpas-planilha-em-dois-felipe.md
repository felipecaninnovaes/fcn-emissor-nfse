---
title: "Telas mais limpas: planilha em dois estados na própria tela, não em diálogo; etiquetas de variáveis ficam como estão"
author: Felipe
date: 2026-12-14
branch: claude/jovial-shamir-16077f
cost: { minutes: 12, tokens: 174341 }
id: l-c2d77515
scope: repo
status: active
src: agent
touches:
  - docs/specs/0013-telas-mais-limpas/spec.md
  - crates/app/ui/js/planilha.js
---

## Decided
- Importar planilha continua sendo tela do menu, com dois estados (sem origem / com origem lida). Colar texto de e-mail vira diálogo secundário.
- Local da prestação em Emitir atrás de uma caixa de marcar ("Prestado fora do município da empresa"); desmarcar limpa os campos, para nunca ir valor escondido.
- Menu em grupos (Dia a dia, Cadastros, Sistema) com Alt+1…9 fixos; Imóveis só aparece com serviço de locação de imóvel ou imóvel cadastrado.
- Avisos do topo: com 2+, linha-resumo com "Ver todos"; envios sem resposta da Sefin sempre inteiro.
- Diálogos de importar tomadores/serviços/empresas já estão no formato certo (escolher → prévia → importar); a prévia é a confirmação.

## Tried and ruled out
- Planilha num diálogo em etapas como o de restaurar backup: o backup é raro, linear e destrutivo; a planilha é trabalho mensal com andamento e vai-e-volta para cadastrar tomador ("Ler de novo"), que um modal bloquearia.
- Só recolher a ajuda da planilha: não resolve a tabela abaixo da dobra.
- Etiquetas de variáveis em botão "Inserir variável ▾" ou só com foco: o usuário preferiu manter a fileira visível.
- Local da prestação em bloco recolhível (details): fechar não limparia o valor digitado.
- Avisos fecháveis com × ou só na tela Emitir.

## Watch out
- Esconder Imóveis não pode renumerar os atalhos Alt (TELAS é lido dos botões do nav).

In the code: docs/specs/0013-telas-mais-limpas/spec.md; crates/app/ui/js/planilha.js, emitir.js, navegacao.js, preferencias.js (TELAS), pendencias.js, trava.js, atualizacao.js (#alertas).
