---
title: "DANFSe Especial: só para locação de imóvel, de bens móveis e condomínio, com os ajustes de cada unidade nas informações complementares"
author: Felipe
date: 2026-12-12
branch: feat/0012-danfse-especial
cost: { minutes: 5, tokens: 161681 }
id: l-c2d58ed9
scope: repo
status: active
src: agent
touches:
  - crates/app/ui/estilo.css
  - docs/specs/0011-reformulacao-das-configuracoes/spec.md
  - docs/specs/0011-reformulacao-das-configuracoes/tasks.md
  - docs/specs/README.md
  - CHANGELOG.md
  - crates/app/ui/index.html
  - crates/app/ui/js/config_backup.js
  - docs/configuracao.md
  - docs/usuario.md
  - crates/app/ui/js/config_email.js
---

## Decided
- O DANFSe Especial (NT 008 v1.03, seção 3) sai pelo código de tributação nacional: 99.03, 99.04 e 99.05. O 99.01.01 ("sem incidência de ISSQN e ICMS") continua no padrão, porque já existia antes da reforma e não é novo fato gerador.
- O bloco "Operações de Condomínios" é lido e desenhado a partir do XML, mesmo o app ainda não emitindo 99.05: custa pouco, e a CLI gera DANFSe de qualquer XML.
- O modelo não tem quadro para os ajustes da base de cada unidade do imóvel (condomínio, IPTU...). Eles vão para as Informações Complementares ("Ajustes BC Unid. N: ..."), de todas as unidades, para o inquilino continuar vendo a composição. A NT aceita outros dados ali ("entre outros").

## Tried and ruled out
- Todo o item 99 no Especial: incluiria o 99.01.01, que não é novo fato gerador.
- Decidir pelos grupos presentes no XML (imovel/gLocacao, bensMoveis, condominios), e não pelo código: o modelo depende da operação, e o código é o que a identifica.
- Deixar condomínio fora do escopo: o bloco ficaria para depois, e o custo de fazê-lo agora é baixo.
- Não mostrar os ajustes por unidade (modelo à risca): só a soma ficaria visível, em "Ajustes da Base de Cálculo" do IBS/CBS.

## Watch out
- Unidades, cobranças e descontos de condomínio mostram até 5 registros no bloco, e bens móveis até 10, com "(...)" (notas 5 e 6). Os ajustes nas Informações Complementares cobrem todas as unidades, inclusive as que não aparecem no bloco.
- A altura de cada registro nos blocos com várias linhas não está na NT: questão em aberto da spec 0012.

In the code: docs/specs/0012-danfse-especial/spec.md; crates/nfse-pdf/src/dados.rs (locacao, unidade, complementares, municipio_cabecalho); crates/nfse-pdf/src/lib.rs (cabecalho, desenhar, renderizar).
