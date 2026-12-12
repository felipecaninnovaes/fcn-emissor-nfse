---
title: "DANFSe Especial: cada registro dos blocos de várias linhas ocupa 0,28 cm, senão o pior caso não cabe em uma página"
author: Felipe
date: 2026-12-12
branch: claude/compassionate-napier-259ecb
cost: { minutes: 7, tokens: 224212 }
id: l-640358a6
scope: repo
status: active
src: agent
touches:
  - docs/specs/0012-danfse-especial/plan.md
  - docs/specs/0012-danfse-especial/tasks.md
  - crates/nfse-pdf/src/lib.rs
  - docs/specs/0012-danfse-especial/spec.md
  - docs/specs/0010-danfse-nt-008-v1-03/plan.md
  - crates/nfse-pdf/src/dados.rs
  - crates/nfse-emissor/src/previa.rs
---

## Decided
- Nos blocos de imóveis, bens móveis e condomínios do DANFSe Especial, cada registro ocupa 0,28 cm. A linha tem altura LINHA + (n − 1) × 0,28, com n = registros + "(...)".
- A conta do pior caso válido (99.05 com tomador, destinatário e intermediário completos, cAtvSN, PIS/COFINS de 2026, Simples em duas linhas, e 5+"(...)" unidades, cobranças e descontos):
  - com 0,30, os blocos fixos somam 24,25 cm dos 25,06 disponíveis (de 4,34 a 29,40);
  - com 0,28, somam 23,95 cm;
  - a Descrição precisa de pelo menos 0,63 cm e uma linha de Informações Complementares de 0,32 cm, então só 0,28 deixa espaço para as duas.
- Posições do item 3.4.1 que o Anexo II, em imagem, não deixa claras:
  - imóvel: título na coluna 0, município nas colunas 1–3 e vencimento na coluna 3;
  - bens móveis: título numa linha de largura toda;
  - condomínios: título nas colunas 0–3 e vencimento na coluna 3.

## Tried and ruled out
- Fonte de 6 pt nos registros: o item 2.4 exige 7 pt no conteúdo dos campos.
- Mostrar menos de 5 registros quando falta espaço: a nota 5 manda exibir os cinco primeiros.

## Watch out
- O XSD v1.02 põe imovel, bensMoveis e condominios em sequência, não em escolha, então os três podem vir juntos. Só a regra da Sefin (condominios só no 99.05, que não tem gLocacao) impede o caso que passaria do rodapé.
- O PDF da NT 008 v1.03 está em docs/referencias/ do checkout principal, que é ignorado pelo git; não aparece nas worktrees.

In the code: docs/specs/0012-danfse-especial/plan.md (contas e posições); crates/nfse-pdf/src/lib.rs (ENTRELINHA, renderizar → altura_fixa); docs/referencias/nt-008-se-cgnfse-danfse-v1-03.pdf (no checkout principal) (seção 3, item 3.4.1, Anexo II na p. 42).
