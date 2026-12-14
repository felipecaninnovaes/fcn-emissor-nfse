# 0013 — Plano técnico

- **Spec:** [spec.md](spec.md)
- **Status:** aprovado

## Abordagem
Tudo em `crates/app/ui/` (HTML, CSS e JS sem bundler), sem comando Tauri novo nem mudança no backend. Quatro partes independentes, uma por tarefa.

**Avisos (R14–R16).** Cada produtor de aviso marca o cartão com `data-titulo` (título curto): `trava.js` ("Ao abrir", "Envios verificados na Sefin", "Backup desligado", "Certificados vencendo") e `atualizacao.js` ("Versão X disponível"). O aviso de envios sem resposta (`#aviso-pendencias`) não recebe o atributo e fica sempre inteiro. Um módulo novo, `js/avisos.js`, observa `#alertas` com um `MutationObserver` (só `childList`) e reorganiza: com dois ou mais cartões marcados, uma linha `#avisos-resumo` (`role="status"`) com "N avisos:", os títulos separados por "·" e "Ver todos"/"Recolher"; os cartões ficam `hidden` enquanto a linha está recolhida. A escolha fica numa variável do módulo (o Bloquear recarrega a página e a zera). Os botões dos cartões já são tratados por delegação (`tabela.js`, `atualizacao.js`, `pendencias.js`).

**Menu (R10–R13).** Os botões de `nav` passam para três `div.nav-grupo` (`role="group"` + `aria-labelledby`) com título não focável, na mesma ordem: `TELAS` (`preferencias.js`) e Alt+1…9 não mudam. `nav button[hidden]` precisa de `display: none`, porque o `all: unset` de `nav button` anula o `hidden`. Em `navegacao.js`, `telaDisponivel` e `atualizarMenuImoveis`: Imóveis aparece com algum serviço `locacao === "imovel"` ou algum imóvel ativo. A existência de imóvel vem de `listar_imoveis`, chamado em `trocarEmpresa` e atualizado por `carregarImoveis`; `carregarServicos` recalcula. Imóveis escondido com a tela aberta, ou lembrado ao abrir, leva a Emitir nota.

**Emitir (R7–R9).** A caixa `#local-fora` controla o bloco `#bloco-local` com CEP, município, "Não sei o CEP", "Usar o endereço do tomador" e a ajuda. Desmarcar limpa os campos; `localPrestacao()` devolve `null` com a caixa desmarcada. `limparLocalPrestacao` desmarca (já roda em `limparEmissao`: Ctrl+N, limpar, troca de empresa). `preencherLocalPrestacao(codigo)` é usada por `levarParaEmissao` (copiar, refazer, substituir). Erro de validação num campo do bloco marca a caixa. A barra `.acoes` do formulário fica `position: sticky` no pé, dentro do cartão, como o `thead` das tabelas.

**Importar planilha (R1–R6).** O cartão de entrada tem dois estados alternados por `hidden` em `desenharOrigem()`: sem origem, a área de soltar com "Escolher arquivo…", "Colar texto de e-mail…", o mês e "Baixar modelo"; com origem, uma linha com o arquivo (ou "Texto colado"), o mês, o serviço (só e-mail) e "Trocar arquivo…", "Colar texto de e-mail…", "Editar texto…" (só texto colado) e "Ler de novo". A barra, o andamento e a tabela ficam em `#planilha-trabalho`, escondido sem origem. A ajuda vai para um `<details>`. O texto do e-mail é colado no diálogo `#dlg-colar-email`, com o seu próprio seletor de serviço. `atualizarControles()` desabilita os controles durante a leitura e a emissão. `ligarEscolhaArquivo` passa a aceitar mais de um botão.

## Alternativas descartadas
| Alternativa | Por que não |
|---|---|
| Contagem de imóveis em `listar_empresas`, como a spec supunha | Mudaria o backend (fora de escopo); `listar_imoveis` já existe. |
| Chamar a reorganização dos avisos em cada produtor | Cinco pontos de chamada e as remoções (backup configurado, pendências resolvidas); o observador pega todos. |
| Local da prestação num `<details>` | A spec pede a caixa, que diz o que significa e controla o que vai na nota. |
| Dois `ligarEscolhaArquivo` no mesmo campo | Ligaria o clique do campo duas vezes (dois diálogos). |

## Mudanças
| Módulo / arquivo | Mudança | Requisitos |
|---|---|---|
| `ui/js/avisos.js` (novo), `ui/app.js`, `ui/js/trava.js`, `ui/js/atualizacao.js`, `ui/estilo.css` | Linha-resumo dos avisos | R14, R15, R16 |
| `ui/index.html` (nav), `ui/js/navegacao.js`, `ui/js/preferencias.js`, `ui/js/trava.js`, `ui/js/servicos.js`, `ui/js/imoveis.js`, `ui/estilo.css` | Grupos do menu e Imóveis condicional | R10, R11, R12, R13 |
| `ui/index.html` (Emitir), `ui/js/emitir.js`, `ui/js/notas.js`, `ui/estilo.css` | Caixa do local e "Revisar" fixo | R7, R8, R9 |
| `ui/index.html` (planilha e diálogo), `ui/js/planilha.js`, `ui/js/componentes.js`, `ui/estilo.css` | Dois estados e diálogo do e-mail | R1–R6 |
| `docs/usuario.md`, `CHANGELOG.md` | Documentação | — |

## Contratos alterados
Nenhum. Nenhum comando Tauri muda nem é criado; os argumentos de `ler_planilha`, `ler_email`, `reler_arquivo_escolhido`, `emitir_planilha` e `listar_imoveis` continuam os mesmos.

## Estratégia de teste
O projeto não tem teste automatizado de interface (fora de escopo na spec). `just check` em cada tarefa; os critérios de aceite são um roteiro manual com `just run` (o build de debug usa pasta de dados própria), em 1366×768, com zoom de 90% e 150% e as duas densidades.

| Requisito / CA | Tipo de teste | Onde |
|---|---|---|
| R1–R6 / CA1–CA9 | roteiro manual | Importar planilha |
| R7–R9 / CA10–CA12 | roteiro manual | Emitir nota |
| R10–R13 / CA13–CA15 | roteiro manual | Menu lateral |
| R14–R16 / CA16–CA18 | roteiro manual | Topo das telas |

## Riscos e mitigação
- Ciclo de import entre `navegacao.js`, `servicos.js` e `imoveis.js`: as funções só são usadas em tempo de execução, nunca na avaliação do módulo.
- Valor escondido indo na nota: `localPrestacao()` confere a caixa, além de desmarcar limpar os campos.
- Laço do observador: a segunda chamada de `organizarAvisos` não insere nem remove filhos.

## Rollback
Reverter os commits da branch; nada no banco nem no backend muda.

## Decisões que viram ADR
- Nenhuma.
