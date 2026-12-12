# 0012 — Tarefas

Cada tarefa: um commit, `just check` verde ao terminar, um teste que a prova. Toda tarefa que muda o `Debug` do `Danfse` regrava a fixação (`NFSE_PDF_REGRAVAR_FIXACAO=1 just test danfse_da_nfse_exemplo_nao_muda`) e confere o diff do `.danfse.txt` (CA19).

- [x] **T1** — Modelo Especial: escolha, cabeçalho, participantes, operação e totais
  - Requisitos: R1, R2, R3, R4, R5, R6, R12, R13, R16
  - Arquivos:
    - `crates/nfse-pdf/src/dados.rs` (`especial`, `Especial` sem os blocos, `Sefin::{x_trib_nac, x_nbs}`);
    - `crates/nfse-pdf/src/lib.rs` (`cabecalho`, `partes`, `operacao`, `valor_total`, `desenhar`, `altura_fixa`);
    - `crates/nfse-pdf/src/testes.rs` (helper `nfse_especial`), fixação;
    - `CHANGELOG.md` (linha "DANFSe Especial (NT 008 v1.03) para as notas de locação: …", completada nas tarefas seguintes).
  - Teste:
    - CA1 (990301, 990401 e 990501 no Especial; 990101 e 010101 no padrão; `cTribNac` ausente ou curto no padrão);
    - CA2, CA3 (cabeçalho e faixa vermelha);
    - CA4 (FORNECEDOR, ADQUIRENTE, sem IM, sem "TRIBUTAÇÃO MUNICIPAL" e sem "não sujeita" no corpo);
    - CA5 (código, NBS, as duas descrições e "Descrição da Operação");
    - CA12 (rótulos dos totais e `vTotalRet`);
    - CA17 (marca d'água "CANCELADA");
    - CA19 (fixação só com `especial: None`).
  - Verificar: `just test -p nfse-pdf`

- [x] **T2** — Bloco "Imóveis Objeto da Operação"
  - Requisitos: R7, R8, R9
  - Arquivos: `crates/nfse-pdf/src/dados.rs` (`Registros`, `ImovelEspecial`, `codigo_nome_uf`), `crates/nfse-pdf/src/lib.rs` (`ENTRELINHA_REGISTRO`, `linha_registros`, `imoveis`, `altura_fixa`), testes
  - Teste:
    - CA6 (município, vencimento, copropriedade, valores, "-" no desconto condicionado, CIB, endereço com CEP, inscrição e "-");
    - CA9 (7 unidades: 5 e "(...)", a sexta fora do bloco);
    - imóvel sem `gUnidImob` (sem a linha de registros), município desconhecido ("3304557 / - / RJ"), CIB e endereço juntos (CIB).
  - Verificar: `just test -p nfse-pdf`

- [x] **T3** — Bloco "Bens Móveis Objeto da Operação"
  - Requisitos: R9, R10
  - Arquivos: `crates/nfse-pdf/src/dados.rs` (`bens_moveis`, `ncm`), `crates/nfse-pdf/src/lib.rs` (`bens_moveis`, `altura_fixa`), testes
  - Teste:
    - CA8 (99.04 só com bens: sem blocos de imóveis e condomínios);
    - CA10 (12 bens: 10 e "(...)", descrição de 100 caracteres termina em "..." dentro de 80).
  - Verificar: `just test -p nfse-pdf`

- [x] **T4** — Bloco "Operações de Condomínios"
  - Requisitos: R8, R11
  - Arquivos: `crates/nfse-pdf/src/dados.rs` (`Condominio`, `TP_COBRANCA`, `TP_DESCONTO`), `crates/nfse-pdf/src/lib.rs` (`condominios`, `altura_fixa`), testes
  - Teste:
    - CA7 (99.05 com `imovel` sem `gLocacao`: sem a linha de copropriedade; bloco com vencimento, cobranças e descontos);
    - CA11 (6 cobranças, uma tipo 99 com `xTpCobranca`, sem `gDesconto`: 5 e "(...)", "Condomínio Ordinário", sem a linha de descontos);
    - código de cobrança ou desconto fora da lista sai como veio.
  - Verificar: `just test -p nfse-pdf`

- [x] **T5** — Informações Complementares do Especial
  - Requisitos: R14
  - Arquivos: `crates/nfse-pdf/src/dados.rs` (`complementares(especial)`, `ajustes_da_unidade`), testes
  - Teste:
    - CA13 ("Inf. Cont.:", "Ajustes BC Unid. 1:" e "2:", totais no fim; sem "Imóvel:", "Copropriedade:", "Unid. 1:", "Insc. Imob." e "Inf. Imóvel");
    - CA14 (7 unidades com ajuste: "Ajustes BC Unid. 7:");
    - CA15 (99.04: sem "Bens Móveis:");
    - `locacao_continua_com_o_texto_de_hoje` e `previa_locacao_mostra_imovel_unidades_e_ajustes` sem mudança (padrão).
  - Verificar: `just test -p nfse-pdf`

- [x] **T6** — Pior caso em uma página
  - Requisitos: R15
  - Arquivos: `crates/nfse-pdf/src/testes.rs` (e `lib.rs`, se o teste mostrar que falta algo)
  - Teste: CA16 (99.05 com 99 unidades, 20 cobranças, 10 descontos, tomador, destinatário, intermediário, Simples, `cAtvSN`, competência de 2026 e descrição de 2.000 caracteres: uma página, `Registro::fundo` ≤ `RODAPE`, totais aproximados inteiros).
  - Verificar: `just test -p nfse-pdf`

- [x] **T7** — Prévia no modelo Especial
  - Requisitos: R1, R17
  - Arquivos: `crates/nfse-pdf/src/dados.rs` (`Complemento::descricao_nbs`, `sefin_da_previa`, `testes::complemento`), `crates/nfse-emissor/src/previa.rs`, `crates/nfse-emissor/src/testes.rs`, testes do `nfse-pdf`
  - Teste:
    - CA18 (prévia 99.03: Especial, "PRÉVIA", descrição da NBS do `Complemento`, "-" no que só a Sefin calcula);
    - `previa_prestador_do_cadastro_e_nomes_das_tabelas`: `descricao_nbs` da tabela e o município do imóvel em `municipios`.
  - Verificar: `just test -p nfse-pdf` e `just test -p nfse-emissor`

- [x] **T8** — Documentação
  - Requisitos: R18
  - Arquivos: `docs/fiscal.md` (DANFSe e locação; sai "O DANFSe Especial ... ainda não é gerado"), comentário do crate em `crates/nfse-pdf/src/lib.rs`, `CHANGELOG.md` (conferir a linha), `docs/specs/0012-danfse-especial/spec.md` (status `implementada`), `docs/specs/README.md`
  - Teste: — (documentação)
  - Verificar: `just check`

## Notas de desvio
<!-- T#: o que mudou em relação ao plano e por quê -->
- **T1–T8 sem commit por tarefa:** a pedido do usuário, tudo foi implementado de uma vez, até a revisão, e fica para ele decidir como commitar.
- **T5 (CA13):** a spec pede que as Informações Complementares não tenham "Unid. 1:", mas o rótulo exigido pelo R14, "Ajustes BC Unid. 1:", contém esse texto. O teste confere que o texto da locação do padrão ("Unid. 1: CIB ...") não aparece.
- **T6 (CA16):** no pior caso cabe só uma linha nas Informações Complementares, e `linhas_que_cabem` só reservava os totais quando sobrava mais de uma linha. Com a reserva passando a valer também com uma linha só (`<=`), os totais aproximados, obrigatórios pela nota 10, ficam nela, precedidos de "... |" quando cabe, para o corte ficar visível. A mudança vale também para o DANFSe padrão, onde antes, nesse caso, saía o começo do texto cortado. Aceita pelo usuário na revisão e registrada no R15 da spec.
- **T7:** além do `descricao_nbs`, o município do imóvel entra nos nomes do `Complemento` (teste `previa_de_locacao_leva_o_nome_do_municipio_do_imovel`, no `nfse-emissor`).
