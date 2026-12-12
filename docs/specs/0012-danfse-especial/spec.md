# 0012 — DANFSe Especial (NT 008 v1.03)

- **Status:** implementada <!-- rascunho | aprovada | implementada | abandonada -->
- **Autor:** Felipe
- **Data:** 2026-12-12
- **ADRs relacionados:** [0019](../../decisoes/0019-cadastro-de-imoveis-e-copia-na-nota.md) (cópia do imóvel na nota)

## Contexto e problema
A NT 008 v1.03 (02/12/2026, `docs/referencias/nt-008-se-cgnfse-danfse-v1-03.pdf`) criou o **DANFSe Especial** (seção 3 e Anexo II). Ele vale para as operações que passam a ter NFS-e por serem novos fatos geradores do IBS/CBS, mas que antes não tinham documento fiscal. O modelo do Anexo II é obrigatório para essas notas (item 3.2).

O app emite locação de imóveis (99.03) e de bens móveis (99.04) desde a spec 0007. Essas notas saem hoje no DANFSe padrão (spec 0010), fora do modelo exigido:

- o cabeçalho diz "DANFSe v2.1" e mostra o município emissor e o ambiente gerador, e não "DANFSe Especial v1.0" e "Operação Não Sujeita ao ISSQN";
- o bloco "Tributação Municipal (ISSQN)" e o Indicador Municipal dos participantes aparecem, e o Especial os suprime;
- o imóvel, as unidades e os bens móveis vão como texto corrido nas Informações Complementares, e o Especial tem blocos próprios para eles ("Imóveis Objeto da Operação", "Bens Móveis Objeto da Operação" e "Operações de Condomínios").

Os grupos que o Especial lê (`IBSCBS/imovel` com `gLocacao` e `gUnidImob`, `IBSCBS/bensMoveis` e `IBSCBS/condominios`) já estão no XSD v1.02 de 08/12/2026 (`xsd/v1.02-prodrest-20261208`). O app ainda não emite condomínio (99.05; fora de escopo na spec 0007). Mas a CLI `nfse-poc` gera o DANFSe de qualquer XML, e o bloco de condomínios fica pronto para quando o 99.05 entrar.

## Objetivos
- O DANFSe da NFS-e autorizada e a prévia (spec 0006) de nota 99.03, 99.04 ou 99.05 saem no modelo do Anexo II da NT 008 v1.03.
- O DANFSe padrão (spec 0010) não muda para as demais notas.

## Fora de escopo
- Emitir nota de condomínio (99.05) pelo app: o Especial só lê o grupo `condominios` do XML.
- O detalhamento das cobranças de condomínio (`gDetCobranca`), que o modelo não tem.
- Canhoto (item 2.1.14): continua sem ser impresso (bloco opcional), como no padrão.
- Os campos do Simples Nacional que ainda não estão no XSD (`regApIBSCBSSN`, `cAtvSN`, `vReceitaBrutaSN`, `gTribSN`) continuam como na spec 0010: lidos pelos nomes da NT, com traço ou linha suprimida enquanto não vierem.
- Escolha manual do modelo pelo usuário: o modelo depende só do código da nota.
- Mudanças no DANFSe padrão, salvo a regra de corte das Informações Complementares do R15.

## Requisitos
| ID | Requisito | Prioridade |
|---|---|---|
| R1 | A NFS-e (e a prévia) cujo `cTribNac` começa por 9903, 9904 ou 9905 sai no DANFSe Especial; as demais, inclusive o 99.01.01, no padrão. | obrigatório |
| R2 | Cabeçalho do Especial (item 3.4): título "DANFSe Especial v1.0" e, abaixo, "Documento Auxiliar da NFS-e", em negrito 9 pt; à direita, "Operação Não Sujeita ao ISSQN" (normal, 8 pt) e o tipo de ambiente (6 pt), sem município emissor e sem ambiente gerador. A faixa vermelha "NFS-e SEM VALIDADE JURÍDICA" da Produção Restrita continua. Na prévia, o título é o mesmo da prévia do padrão ("Prévia da NFS-e — sem valor fiscal"). | obrigatório |
| R3 | O bloco de dados da NFS-e (chave, números, datas, emitente, situação, finalidade e QR Code) é igual ao do padrão. | obrigatório |
| R4 | Os participantes se chamam "FORNECEDOR" e "ADQUIRENTE"; "DESTINATÁRIO DA OPERAÇÃO" e "INTERMEDIÁRIO DA OPERAÇÃO" mantêm o nome. Nenhum deles mostra o Indicador Municipal (Inscrição): a coluna fica com o telefone. As mensagens de participante não identificado e de destinatário igual ao adquirente são as do padrão. A linha do Simples do fornecedor tem as três colunas do padrão. | obrigatório |
| R5 | Bloco "OPERAÇÃO / FORNECIMENTO", na ordem do Anexo II. Linha 1: "Código de Tributação Nacional" (só o nacional, `nn.nn.nn`), "Código da NBS" e "Local da Operação / Sigla UF / País". Linha 2, sem rótulo: a descrição do código de tributação nacional (`xTribNac`) nas colunas 1–2 e a descrição da NBS (`xNBS`) nas colunas 3–4. Depois, a linha "Código da Atividade do Simples Nacional" (suprimida sem `cAtvSN`, como no padrão) e a "Descrição da Operação". | obrigatório |
| R6 | Não há bloco "Tributação Municipal (ISSQN)" nem a mensagem "Operação não sujeita ao ISSQN" no corpo. | obrigatório |
| R7 | Bloco "IMÓVEIS OBJETO DA OPERAÇÃO", do grupo `imovel`. Linha 1: "Código IBGE / Município / Sigla UF" (`cMun`, ex.: `3304557 / Rio de Janeiro / RJ`) e "Data de Vencimento Original" (`gLocacao/dVencOrig`). Linha 2, de `gLocacao`: "Percentual de Copropriedade", "Valor Total da Operação com Bem Imóvel", "Valor Total do Desconto Incondicionado" e "Valor Total do Desconto Condicionado". Linha 3, uma linha de texto por `gUnidImob`: "CIB(s) / Endereço(s)" (CIB, ou endereço com "CEP nn.nnn-nnn") e "Inscrição(ões) Imobiliária(s)" (`inscImobFisc`, ou "-"). | obrigatório |
| R8 | Nota 7 nos blocos novos: o bloco some quando não há o grupo no XML. A linha que não tem dado em nenhum dos campos some; é o caso da linha 2 do imóvel sem `gLocacao` (condomínio). Campo vazio numa linha que fica sai com "-" (nota 12). | obrigatório |
| R9 | Nota 5: as unidades do imóvel, as cobranças e os descontos de condomínio mostram até 5 registros, um por linha; havendo mais, uma linha "(...)" em cada coluna. Nota 6: os bens móveis mostram até 10, com a mesma regra. | obrigatório |
| R10 | Bloco "BENS MÓVEIS OBJETO DA OPERAÇÃO", um registro por `bensMoveis`: "Código NCM do(s) Bem(ns) Móvel(is)" (`nnnn.nn.nn`), "Descrição do(s) Bem(ns) Móvel(is)" (`xNCMBemMovel`, com "..." acima de 77 caracteres) e "Quantidade do(s) Bem(ns) Móvel(is)". | obrigatório |
| R11 | Bloco "OPERAÇÕES DE CONDOMÍNIOS", do grupo `condominios`. Linha 1: "Data de Vencimento Original" (`dVencOrig`). Linha 2, por `gCobranca`: "Tipo(s) de Cobrança" (descrição do `tpCobranca`: 01 Condomínio Ordinário, 02 Condomínio Privativo, 03 Fundo de Promoção e Propaganda (FPP), 04 Impostos e Taxas, 05 Fundo de Reserva, 99 Outra Cobrança), "Descrição do(s) Tipo(s) de Cobrança" (`xTpCobranca` ou "-") e "Valor da(s) Cobrança(s)". Linha 3, por `gDesconto`: "Tipo(s) de Desconto" (1 Desconto Incondicionado, 2 Desconto Condicionado), "Descrição do(s) Tipo(s) de Desconto" (`xTpDesconto`) e "Valor do(s) Desconto(s)"; some sem `gDesconto`. | obrigatório |
| R12 | Os blocos "Tributação Federal (Exceto CBS)", "Tributação IBS / CBS" e "Simples Nacional" são os do padrão, com as mesmas regras (spec 0010), inclusive a linha de PIS/COFINS só até a competência de 2026. | obrigatório |
| R13 | "VALOR TOTAL DA NFS-E" com os rótulos do Especial: "Valor da Oper. / Fornecimento", "Desconto Incondicionado", "Desconto Condicionado", "Total das Retenções Federais" (`vTotalRet`), "Valor Líquido da NFS-e", "Total do IBS/CBS" e "Valor Líquido da NFS-e + IBS/CBS". | obrigatório |
| R14 | As Informações Complementares do Especial seguem as do padrão: mesma ordem, totais aproximados sempre inteiros no fim, só o `xInfComp` abreviado (spec 0010). Mudam três coisas. Saem o texto da locação (imóvel, copropriedade, totais, vencimento, unidades e bens móveis) e o "Inf. Imóvel" / "Insc. Imob.", que agora estão nos blocos. Entram os ajustes da base de cada unidade, no lugar do texto da locação: "Ajustes BC Unid. N: <tipo> R$ x; <tipo> R$ y", um por unidade com `gAjusteBCLocImoveis`, de todas as unidades, inclusive as que passaram das 5 do bloco. | obrigatório |
| R15 | O Especial cabe em uma página A4, como o padrão. Os blocos fixos são desenhados inteiros, e a Descrição da Operação e as Informações Complementares dividem o espaço que sobra, pela regra do padrão. Quando só cabe uma linha de Informações Complementares, ela leva os totais aproximados inteiros (obrigatórios, nota 10), precedidos de "... \|" quando couber; a regra vale também para o padrão. | obrigatório |
| R16 | Marca d'água de cancelada, substituída e prévia, e as regras de substituição do item 2.5, iguais às do padrão (item 3.5). | obrigatório |
| R17 | Na prévia, a descrição da NBS vem da tabela de NBS do `nfse-core` (pelo `Complemento`, como a descrição do código de tributação), e o que só a Sefin preenche fica com "-", como no padrão. | obrigatório |
| R18 | `docs/fiscal.md` (seção DANFSe e locação) e `CHANGELOG.md` passam a descrever o Especial; a frase "O DANFSe Especial ... ainda não é gerado" sai. | obrigatório |

## Critérios de aceite
Cada critério vira pelo menos um teste.

- **CA1 (R1)** — Dado NFS-e com `cTribNac` 990301, 990401 e 990501, quando o DANFSe é gerado, então os três saem no Especial; dado 990101 ou 010101, então saem no padrão.
- **CA2 (R2)** — Dado uma NFS-e 99.03 de Produção, quando o DANFSe é gerado, então o cabeçalho tem "DANFSe Especial v1.0", "Documento Auxiliar da NFS-e", "Operação Não Sujeita ao ISSQN" e o tipo de ambiente, e não tem o nome do município emissor nem o ambiente gerador.
- **CA3 (R2)** — Dado a mesma nota com `tpAmb` 2, quando o DANFSe é gerado, então aparece "NFS-e SEM VALIDADE JURÍDICA".
- **CA4 (R4, R6)** — Dado uma NFS-e 99.03 com prestador e tomador com inscrição municipal, quando o DANFSe é gerado, então os blocos se chamam "FORNECEDOR" e "ADQUIRENTE", nenhuma inscrição municipal aparece, e não há "TRIBUTAÇÃO MUNICIPAL" nem "não sujeita" no corpo.
- **CA5 (R5)** — Dado uma NFS-e 99.03.01 com NBS 1.1002.10.00, `xTribNac` e `xNBS`, quando o DANFSe é gerado, então aparecem "99.03.01", "1.1002.10.00", as duas descrições e o rótulo "Descrição da Operação".
- **CA6 (R7)** — Dado um imóvel de 3304557, copropriedade 100,00%, `vTotOper` 1.000,00, `vDescIncondTot` 100,00, vencimento 06/11/2026 e duas unidades, uma por CIB com inscrição e outra por endereço sem inscrição, quando o DANFSe é gerado, então o bloco mostra "3304557 / Rio de Janeiro / RJ", "06/11/2026", "100,00%", "R$ 1.000,00", "R$ 100,00", "-" no desconto condicionado, o CIB, o endereço com CEP, a inscrição e "-".
- **CA7 (R8, R11)** — Dado uma NFS-e 99.05 com `imovel` sem `gLocacao` e com `condominios`, quando o DANFSe é gerado, então a linha de copropriedade e valores não aparece, e o bloco "OPERAÇÕES DE CONDOMÍNIOS" mostra o vencimento, as cobranças com a descrição do tipo e os descontos.
- **CA8 (R8)** — Dado uma NFS-e 99.04 só com `bensMoveis`, quando o DANFSe é gerado, então não há bloco de imóveis nem de condomínios.
- **CA9 (R9)** — Dado um imóvel com 7 unidades, quando o DANFSe é gerado, então o bloco mostra as 5 primeiras e uma linha "(...)", e a sexta não aparece no bloco.
- **CA10 (R9, R10)** — Dado 12 bens móveis, um com descrição de 100 caracteres, quando o DANFSe é gerado, então aparecem os 10 primeiros, a descrição longa termina em "..." dentro de 80 caracteres, e há uma linha "(...)".
- **CA11 (R11)** — Dado `condominios` com 6 cobranças (uma tipo 99 com `xTpCobranca`) e sem `gDesconto`, quando o DANFSe é gerado, então aparecem 5 cobranças e "(...)", "Condomínio Ordinário" no tipo 01, e a linha de descontos não aparece.
- **CA12 (R13)** — Dado uma NFS-e 99.03 com retenção federal, quando o DANFSe é gerado, então os rótulos são "Valor da Oper. / Fornecimento" e "Total das Retenções Federais", e o valor é o `vTotalRet`.
- **CA13 (R14)** — Dado uma NFS-e 99.03 com `xInfComp`, duas unidades com ajustes (01 e 99 com descrição) e totais aproximados, quando o DANFSe é gerado, então as Informações Complementares têm "Inf. Cont.:", "Ajustes BC Unid. 1:", "Ajustes BC Unid. 2:" e os totais no fim, e não têm "Imóvel:", "Copropriedade:", "Unid. 1:", "Insc. Imob." nem "Inf. Imóvel".
- **CA14 (R14)** — Dado 7 unidades, todas com ajuste, quando o DANFSe é gerado, então há "Ajustes BC Unid. 7:" nas Informações Complementares.
- **CA15 (R14)** — Dado uma NFS-e 99.04 com bens móveis, quando o DANFSe é gerado, então "Bens Móveis:" não aparece nas Informações Complementares.
- **CA16 (R15)** — Dado uma NFS-e 99.05 com 99 unidades, 20 cobranças, 10 descontos, tomador, destinatário, intermediário, Simples Nacional e descrição de 2.000 caracteres, quando o DANFSe é gerado, então o PDF tem uma página e os totais aproximados aparecem inteiros.
- **CA17 (R16)** — Dado uma NFS-e 99.03 cancelada, quando o DANFSe é gerado com a situação cancelada, então aparece a marca d'água "CANCELADA".
- **CA18 (R1, R17)** — Dado a DPS de uma nota 99.03 na prévia, quando a prévia é gerada, então ela sai no Especial com a marca "PRÉVIA", a descrição da NBS da tabela do `nfse-core` e "-" nos valores que só a Sefin calcula.
- **CA19 (invariante)** — Dado a NFS-e de exemplo (`tests/fixtures/nfse-exemplo.xml`, não locação), quando o DANFSe é gerado, então a fixação `danfse_da_nfse_exemplo_nao_muda` continua igual.

## Casos de borda e erros
- `cTribNac` ausente ou com menos de 4 dígitos: modelo padrão, como hoje.
- Nota 99.03 sem `imovel` no XML (não deveria existir, `Emissor::validar` recusa): Especial sem o bloco de imóveis, sem erro.
- Unidade com CIB e endereço ao mesmo tempo (o XSD não permite): mostra o CIB.
- `tpCobranca` ou `tpDesconto` com código fora da lista: mostra o código.
- Município do imóvel sem nome conhecido (prévia sem o nome no `Complemento`): mostra o código IBGE e "-".
- XML fora do formato (números ou datas inválidos): o campo sai como veio ou com "-", sem derrubar a geração, como no padrão.

## Invariantes (o que não pode mudar)
- O DANFSe padrão de toda nota que não seja 99.03, 99.04 ou 99.05, inclusive o texto da locação nas Informações Complementares do padrão, salvo a regra de corte do R15.
- A API pública do `nfse-pdf` (`gerar_danfse`, `gerar_previa`, `Opcoes`, `Situacao`, `Complemento`), salvo os campos novos no `Complemento` que R17 exige.
- Nada é impresso que não esteja no XML da NFS-e (item 3.1); na prévia, o que vem do `Complemento`, como hoje.
- O DANFSe continua em uma página.
- A DPS gerada não muda: nenhuma alteração em `nfse-xml` ou `nfse-emissor` além do `Complemento` da prévia.

## Restrições
- Medidas, fontes e espessuras do item 2.2/2.4 e das tabelas do item 3.4.1, como o padrão já usa (`COL`, `LINHA`, `LINHA_TOTAIS`).
- Repositório público: os XMLs de teste são fictícios (CIB, inscrições e nomes inventados).

## Questões em aberto
- [x] Altura da linha de cada registro nos blocos de várias linhas (unidades, bens, cobranças, descontos). O item 3.4.1 só dá a altura mínima da linha (0,63 cm); o exemplo da nota 5 sugere uma linha de texto por registro. Proposta: 0,30 cm por registro (a `ENTRELINHA` do padrão) mais o rótulo, decidida no plano com o PDF de exemplo. **Resolvida no [plano](plan.md): 0,28 cm por registro**, porque com 0,30 o pior caso do CA16 não deixa espaço para a Descrição da Operação.
- [x] A NT não diz o que fazer quando os blocos fixos, no limite (99 unidades, 20 cobranças), não deixam espaço para a Descrição da Operação. Com os limites das notas 5 e 6 (5 e 10 registros), o pior caso calculado cabe; o plano confere a conta. **Resolvida no [plano](plan.md):** com 0,28 cm por registro, o pior caso válido cabe; combinações que a Sefin recusa ficam como risco.

## Histórico de mudanças
| Data | Mudança | Motivo |
|---|---|---|
| 2026-12-12 | Questões em aberto resolvidas no plano: 0,28 cm por registro e conta do pior caso | `/plan` |
| 2026-12-12 | R15 e invariantes: com espaço para uma linha só, as Informações Complementares mostram os totais aproximados, também no padrão | Revisão: no pior caso do CA16 os totais obrigatórios sumiam |
| 2026-12-12 | Status implementada | `/implement` |
