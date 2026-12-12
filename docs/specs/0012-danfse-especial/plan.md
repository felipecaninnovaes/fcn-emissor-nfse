# 0012 — Plano técnico

- **Spec:** [spec.md](spec.md)
- **Status:** aprovado

## Abordagem
Tudo fica no `nfse-pdf`: `dados.rs` extrai e formata, `lib.rs` desenha. Fora dele, só o `Complemento` da prévia no `nfse-emissor` (R17). A API pública (`gerar_danfse`, `gerar_previa`, `Opcoes`, `Situacao`) não muda; o `Complemento` ganha um campo. Leiaute conferido na seção 3, no item 3.4.1 (tabela e notas 5 a 12) e no Anexo II da NT 008 v1.03, e caminhos das tags no XSD `v1.02-prodrest-20261208`.

**Questões resolvidas aqui.**
- **Altura de cada registro nos blocos de várias linhas: 0,28 cm** (`ENTRELINHA_REGISTRO`), e não os 0,30 da proposta da spec. A linha de registros tem altura `LINHA + (n − 1) × 0,28`, com n = registros + a linha "(...)". Conta do CA16 (99.05 com tomador, destinatário e intermediário completos, `cAtvSN`, PIS/COFINS de 2026, Simples em duas linhas, 5 unidades, 5 cobranças e 5 descontos, cada um com "(...)"):
  - com 0,30, os blocos fixos somam 24,25 cm dos 25,06 disponíveis (de 4,34 a 29,40). Sobram 0,81, e não cabem a Descrição da Operação (mínimo 0,63) e uma linha das Informações Complementares (mínimo 0,32);
  - com 0,28, o fixo dá 23,95 e sobram 1,11, onde as duas cabem.
  A fonte de 7 pt (cerca de 0,25 cm) continua legível, e a altura fica próxima do exemplo da nota 5.
- **Pior caso:** é o do CA16, coberto pela conta acima. O XSD admite `imovel` com `gLocacao`, `bensMoveis` e `condominios` na mesma nota, mas a Sefin só aceita `condominios` no 99.05, e o 99.05 não tem `gLocacao`. Uma combinação fora disso pode passar do rodapé (ver Riscos).

**Escolha do modelo (R1).** `fn especial(c_trib_nac: Option<&str>) -> bool`: `cTribNac` começa com `9903`, `9904` ou `9905`. `Danfse` ganha `especial: Option<Especial>`, e o desenho usa o Especial quando for `Some`. Sem `cTribNac` ou com menos de 4 dígitos, vale o padrão.

**dados.rs**
- `Sefin` ganha `x_trib_nac` e `x_nbs`, lidos de `infNFSe/xTribNac` e `infNFSe/xNBS`; na prévia, de `Complemento::descricao_trib_nac` e do campo novo `Complemento::descricao_nbs`. O `x_trib` do padrão (`xTribMun` ou `xTribNac`) não muda.
- `Especial`:
  - `codigo_tributacao`: só o nacional (`codigo_trib_nac`, `nn.nn.nn`);
  - `descricao_trib_nac` e `descricao_nbs`: `limitar(80)`, traço se ausentes;
  - `imovel: Option<ImovelEspecial>`;
  - `bens_moveis: Option<Registros<3>>`;
  - `condominio: Option<Condominio>`.
- `Registros<const N: usize> { linhas: Vec<[String; N]>, mais: bool }`: guarda os 5 (nota 5) ou 10 (nota 6) primeiros; `mais` liga a linha "(...)".
- `ImovelEspecial` (grupo `IBSCBS/imovel` da DPS):
  - `municipio`: "3304557 / Rio de Janeiro / RJ", por um `Municipios::codigo_nome_uf` novo; nome desconhecido dá "3304557 / - / RJ";
  - `vencimento`: `gLocacao/dVencOrig` com `data`, ou traço;
  - `locacao: Option<[String; 4]>` (copropriedade, `vTotOper`, `vDescIncondTot`, `vDescCondTot`): `None` sem `gLocacao` ou com os quatro ausentes (R8); campo ausente sai com traço;
  - `unidades: Registros<2>`: CIB, ou o endereço (`endereco_texto` + "CEP nn.nnn-nnn"), `limitar(80)`; `inscImobFisc` ou traço. Com CIB e endereço juntos, vale o CIB.
- `bens_moveis`: NCM `nnnn.nn.nn` (`fn ncm` nova; fora do formato, como veio), `limitar(xNCMBemMovel, 80)`, `qtdNCMBemMovel`. `None` sem `bensMoveis`.
- `Condominio`:
  - `vencimento`;
  - `cobrancas: Registros<3>`: `descricao(TP_COBRANCA, tpCobranca)` (código fora da lista sai como veio), `xTpCobranca` ou traço (`limitar(80)`), `moeda(vCobranca)`;
  - `descontos: Option<Registros<3>>`: `TP_DESCONTO`, `xTpDesconto`, `vDesconto`; `None` sem `gDesconto`.
- **Informações Complementares (R14).** `complementares` recebe `especial: bool`. No Especial, não entram o `locacao()` nem os "Inf. Imóvel - CIB/CEP" e "Insc. Imob." vindos do `imovel`; a inscrição da obra continua. No lugar do texto da locação entra "Ajustes BC Unid. N: <tipo> R$ x; <tipo> R$ y", um por unidade com `gAjusteBCLocImoveis`, de todas as unidades. A montagem de cada ajuste sai de `unidade()` para `fn ajustes_da_unidade(u) -> Vec<String>`, usada pelos dois modelos; o texto do padrão não muda.
- `Totais` não muda: o "Total das Retenções Federais" do Especial é o `vTotalRet`, que já está em `retencoes`. Só o rótulo muda.

**lib.rs**
- `cabecalho`: no Especial, "DANFSe Especial v1.0" e "Documento Auxiliar da NFS-e" (9 pt, negrito); à direita, "Operação Não Sujeita ao ISSQN" (8 pt, normal, y 0,72) e o tipo de ambiente (6 pt, y 1,15). Sem município e sem ambiente gerador. A faixa vermelha da Produção Restrita e o título da prévia continuam (R2).
- `partes` recebe os títulos e o `com_im` do modelo. No Especial: "FORNECEDOR", "ADQUIRENTE", "DESTINATÁRIO DA OPERAÇÃO" e "INTERMEDIÁRIO DA OPERAÇÃO", nenhum com IM (R4). As mensagens e a linha do Simples são as do padrão.
- `operacao`, no lugar de `servico`, com o título "OPERAÇÃO / FORNECIMENTO" (R5):
  - `c(1,2)` "Código de Tributação Nacional", `c(2,3)` "Código da NBS", `c(3,4)` "Local da Operação / Sigla UF / País";
  - linha de 0,38 sem rótulo: `xTribNac` em `c(0,2)` e `xNBS` em `c(2,4)`;
  - linha do `cAtvSN`, se houver;
  - "Descrição da Operação".
- Sem `tributacao_municipal` (R6).
- Blocos novos, nas posições do item 3.4.1, entre a operação e a tributação federal:
  - `imoveis`: título em `c(0,1)`, município em `c(1,3)`, vencimento em `c(3,4)`; linha da locação com quatro células; linha de registros "CIB(s) / Endereço(s)" em `c(0,3)` e "Inscrição(ões) Imobiliária(s)" em `c(3,4)`. A linha de registros some sem `gUnidImob`.
  - `bens_moveis`: título numa linha de largura toda (`LINHA`), depois registros NCM `c(0,1)`, Descrição `c(1,3)`, Quantidade `c(3,4)`.
  - `condominios`: título de `COL[0]` a `COL[3]`, vencimento em `c(3,4)`; linhas de registros de cobrança e de desconto em `c(0,1)`, `c(1,3)`, `c(3,4)`.
- `Pintor::linha_registros(y, celulas)`: em cada célula, o rótulo (6 pt) e um registro por linha (7 pt, `caber`); com `mais`, "(...)" em todas as colunas.
- `valor_total` com rótulos por modelo: "Valor da Oper. / Fornecimento" e "Total das Retenções Federais" no Especial (R13).
- Tributação federal, IBS/CBS, Simples, marca d'água e Informações Complementares (com `linhas_que_cabem`) são as do padrão (R12, R16).
- `renderizar`: o cálculo do `fixo` sai para `fn altura_fixa(d: &Danfse, modo: Modo) -> f32`, com os ramos do Especial (sem ISSQN, com os blocos novos), para a função não passar de ~140 linhas.

**Prévia (R17).** `Complemento::descricao_nbs: Option<String>`, preenchido em `crates/nfse-emissor/src/previa.rs` com `nfse_core::nbs::por_codigo` do `dps.servico.nbs`. O `cMun` do imóvel entra no conjunto `codigos` de lá, para o nome do município sair no bloco. A DPS gerada não muda.

## Alternativas descartadas
| Alternativa | Por que não |
|---|---|
| Registro a cada 0,30 cm (`ENTRELINHA`) | No pior caso do CA16 não sobra espaço para a Descrição da Operação e os totais aproximados (conta acima). |
| Fonte de 6 pt nos registros | O item 2.4 exige 7 pt no conteúdo dos campos. |
| Mostrar menos de 5 registros quando falta espaço | A nota 5 manda mostrar os cinco primeiros; com 0,28 cm o pior caso válido cabe. |
| Um `Danfse` separado para o Especial | Duplica a leitura de identificação, participantes, tributos e totais, que a NT manda seguir como no padrão (item 3.1). |
| Nome do município do imóvel pela tabela do `nfse-core` no `nfse-pdf` | O `nfse-pdf` não depende do `nfse-core` e não conhece as tabelas dele (por isso existe o `Complemento`); o nome vem do XML ou do `Complemento`. |

## Mudanças
| Módulo / arquivo | Mudança | Requisitos |
|---|---|---|
| `crates/nfse-pdf/src/dados.rs` | `especial`, `Especial`, `Registros`, `ImovelEspecial`, `Condominio`, `Sefin::{x_trib_nac, x_nbs}`, `Complemento::descricao_nbs`, `codigo_nome_uf`, `ncm`, `TP_COBRANCA`, `TP_DESCONTO`, `ajustes_da_unidade`, `complementares(especial)` | R1, R5, R7–R11, R14, R17 |
| `crates/nfse-pdf/src/lib.rs` | cabeçalho, participantes, `operacao`, blocos novos, `linha_registros`, rótulos dos totais, `altura_fixa`, comentário do crate | R1–R6, R12, R13, R15, R16, R18 |
| `crates/nfse-pdf/src/testes.rs` | testes dos CA, helper `nfse_especial` | todos |
| `crates/nfse-pdf/tests/fixtures/nfse-exemplo.danfse.txt` | fixação regravada (só `especial: None`) | CA19 |
| `crates/nfse-emissor/src/previa.rs`, `crates/nfse-emissor/src/testes.rs` | `descricao_nbs` e município do imóvel no `Complemento` | R17 |
| `docs/fiscal.md`, `CHANGELOG.md`, `docs/specs/README.md` | DANFSe Especial | R18 |

## Contratos alterados
- `nfse_pdf::dados::Complemento`: campo novo `descricao_nbs` (a spec permite). Quem monta o struct: `nfse-emissor/src/previa.rs` e os testes do `nfse-pdf`.
- `nfse_pdf::dados::Danfse`: campo novo `especial`. Só o crate e os testes usam a struct.
- `gerar_danfse`, `gerar_previa`, DPS, XML e banco: sem mudança.

## Estratégia de teste
| Requisito / CA | Tipo de teste | Onde |
|---|---|---|
| R1 / CA1 | unitário (`dados::ler`) | `testes` |
| R2 / CA2, CA3 | textos desenhados | `testes` |
| R4, R6 / CA4 | textos desenhados | `testes` |
| R5 / CA5 | `dados::ler` e textos desenhados | `testes` |
| R7 / CA6 | `dados::ler` e textos desenhados | `testes` |
| R8, R11 / CA7, CA8 | `dados::ler` e textos desenhados | `testes` |
| R9, R10 / CA9, CA10 | `dados::ler` e textos desenhados | `testes` |
| R11 / CA11 | `dados::ler` e textos desenhados | `testes` |
| R13 / CA12 | textos desenhados | `testes` |
| R14 / CA13 a CA15 | `dados::ler` | `testes` |
| R15 / CA16 | PDF de uma página e `Registro::fundo` ≤ `RODAPE`, totais na última linha | `testes` |
| R16 / CA17 | textos desenhados | `testes` |
| R17 / CA18 | `ler_previa` e prévia desenhada; `Complemento` montado pelo emissor | `testes`, `nfse-emissor/src/testes.rs` |
| CA19 | fixação | `dados::testes::danfse_da_nfse_exemplo_nao_muda` |

Os XMLs de teste trocam o `cTribNac` do fixture e montam os grupos de `IBSCBS` com `replacen`, como `com_no_ibscbs`. CIB, inscrições e nomes são inventados. Sem mudança na DPS, não há teste com `xmllint`.

## Riscos e mitigação
- **Combinações que a Sefin recusa** (por exemplo, condomínio com `gLocacao` e bens móveis na mesma nota) podem fazer o texto passar do rodapé. Não há tratamento: a nota real não chega assim, e o PDF continua com uma página.
- **`xNBS` na prévia:** a descrição vem da tabela embutida da NBS, que pode diferir do `xNBS` da Sefin. Vale a regra da prévia (valores estimados, spec 0006).
- **Fixação:** o campo novo muda o `Debug` do `Danfse`; o diff do `.danfse.txt` tem de ter só `especial: None`.

## Rollback
Reverter os commits da branch. Banco, DPS e API não mudam, e os PDFs já gerados não são afetados.

## Decisões que viram ADR
- Nenhuma: o modelo é imposto pela NT, e a altura dos registros se reverte sem custo.
