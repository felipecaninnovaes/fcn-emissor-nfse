# 0013 — Telas mais limpas: Importar planilha em dois estados, Emitir, menu e avisos

- **Status:** implementada <!-- rascunho | aprovada | implementada | abandonada -->
- **Autor:** Felipe CN
- **Data:** 2026-12-13
- **ADRs relacionados:** [0001](../../decisoes/0001-interface-sem-bundler.md)

## Contexto e problema
Uma análise de usabilidade (dez/2026), com as telas abertas em 1366×768, concluiu que a poluição visual do app é baixa no geral. Ela se concentra em poucos pontos:

1. **Importar planilha.** O cartão de entrada ocupa cerca de 60% da altura da tela, e a tabela, onde o operador trabalha, fica abaixo da dobra. Três entradas aparecem juntas: o arquivo, a caixa de 4 linhas para colar e-mail e o seletor "Serviço (pedidos por e-mail)", que só vale para e-mail. Dois parágrafos de cerca de 900 caracteres documentam as colunas e ficam sempre visíveis.
2. **Emitir nota.** "Local da prestação" ocupa uma linha inteira: CEP, município, "Não sei o CEP" e um parágrafo de ajuda. É um caso raro, o do serviço prestado fora do município da empresa. Em 1366×768, o botão "Revisar" fica abaixo da dobra.
3. **Menu lateral.** São 10 itens no mesmo nível, sem agrupamento. "Imóveis" aparece para todas as empresas, mas só serve para a nota de locação de imóvel (99.03).
4. **Avisos no topo.** Atualização, backup desligado, certificados vencendo, envios sem resposta e "Ao abrir" se empilham como cartões cheios em qualquer tela e empurram o conteúdo para baixo.

Configurações já foi reformulada na spec 0011 (frase curta e "Como funciona" recolhido). Esta spec leva o mesmo critério ao resto do app. A análise concluiu também que os diálogos de importar tomadores, serviços e empresas já estão no formato certo e não entram aqui. A planilha não vira diálogo: é trabalho mensal, com o andamento da emissão, e o operador sai da tela para cadastrar um tomador e volta ("Ler de novo").

## Objetivos
- Na tela Importar planilha, mostrar só o necessário para começar e, depois da leitura, dar a tela à tabela.
- Em Emitir, esconder o que é caso raro e deixar a ação principal sempre à vista.
- Tornar o menu legível por grupos e sem telas que não servem à empresa escolhida.
- Fazer os avisos do topo ocuparem uma linha quando forem vários.

## Fora de escopo
- Etiquetas de variáveis (`{mes_ref}`, `{tomador}`…) sob as descrições: continuam como estão, em todos os campos.
- Diálogos de importar tomadores, serviços e empresas, e o de restaurar backup.
- Comando Tauri novo ou mudança no backend.
- Correções da auditoria de UI de nov/2026 (Ctrl+Enter durante o envio, Enter duplo em diálogo, valor "1.500" etc.).
- Esconder outros itens do menu além de Imóveis.
- Mudar a faixa amarela **MODO TESTE**, que continua fora dos avisos e sempre visível em Homologação.
- Testes automatizados de interface (o projeto não tem infraestrutura de teste de JS).

## Requisitos
| ID | Requisito | Prioridade |
|---|---|---|
| R1 | A tela Importar planilha tem dois estados. **Sem origem** (nenhum arquivo nem texto lido): uma área de soltar com o botão "Escolher arquivo…" em destaque e o texto dos formatos aceitos, o botão "Colar texto de e-mail…", o campo "Mês padrão" e "Baixar modelo". A barra "Marcar prontas / Emitir selecionadas" e a tabela não aparecem. | obrigatório |
| R2 | **Com origem** (arquivo ou texto lido, inclusive com erro de leitura ou nenhuma linha): no lugar do cartão de entrada, uma linha compacta com o nome do arquivo (ou "Texto colado"), o "Mês padrão" (mudar relê, como hoje) e o "Serviço", este só quando a origem é e-mail (`.eml`, `.msg` ou texto colado; mudar relê, como hoje). Na mesma linha ficam os botões "Trocar arquivo…" (abre o seletor), "Colar texto de e-mail…", "Ler de novo" e, se a origem é texto colado, "Editar texto…". Abaixo vêm a barra com o resumo, "Marcar prontas" e "Emitir selecionadas", o andamento e a tabela, como hoje. | obrigatório |
| R3 | Os dois parágrafos de ajuda (colunas da planilha e pedidos por e-mail) vão para um bloco recolhível "Colunas da planilha e pedidos por e-mail", disponível nos dois estados, sem perder nenhuma informação. Fica no máximo uma frase de ajuda visível na tela. | obrigatório |
| R4 | "Colar texto de e-mail…" abre um diálogo com a caixa de texto, o seletor de serviço (com um serviço só, já escolhido, como hoje) e os botões "Cancelar" e "Ler". "Ler" fica desabilitado com a caixa vazia. Ao ler, o diálogo fecha e a tela passa ao estado com origem. "Cancelar" (ou Esc) fecha sem mudar a origem atual. "Editar texto…" abre o mesmo diálogo com o texto lido por último. | obrigatório |
| R5 | "Ler de novo" relê a origem atual: o arquivo é relido do disco (como hoje) e o texto colado é relido como está (para editar, "Editar texto…"). | obrigatório |
| R6 | Durante a emissão ou uma leitura, ficam desabilitados "Trocar arquivo…", "Colar texto de e-mail…", "Editar texto…", "Ler de novo", o mês e o serviço. Soltar um arquivo só mostra "Espere terminar…", como hoje. | obrigatório |
| R7 | Em Emitir, o local da prestação fica atrás da caixa "Prestado fora do município da empresa". Desmarcada, esconde o CEP, o município, "Não sei o CEP", "Usar o endereço do tomador" e a ajuda. Marcar mostra os campos e leva o foco ao CEP. Desmarcar limpa o CEP e o município e descarta a revisão aberta. | obrigatório |
| R8 | A caixa de R7 é marcada sozinha quando o formulário recebe um local da prestação (copiar, refazer, corrigir rejeitada, substituir) e quando a validação aponta erro num desses campos. "Nova nota" (Ctrl+N), limpar a emissão e trocar de empresa a desmarcam. | obrigatório |
| R9 | A barra de ações do formulário de Emitir ("Revisar") fica presa ao pé da área visível enquanto o formulário rola, dentro do cartão do formulário, sem cobrir campos nem a revisão. | obrigatório |
| R10 | O menu lateral é dividido em três grupos, na ordem atual dos itens: **Dia a dia** (Emitir nota, Notas emitidas, Lote do mês, Importar planilha), **Cadastros** (Recorrentes, Tomadores, Imóveis, Serviços, Empresas) e **Sistema** (Configurações, Bloquear). Com o menu recolhido, os títulos dos grupos viram uma linha separadora. Os títulos não recebem foco. | obrigatório |
| R11 | Os atalhos Alt+1…9 continuam com o mesmo número para cada tela, inclusive com Imóveis escondido. | obrigatório |
| R12 | O item Imóveis só aparece quando a empresa escolhida tem algum serviço de locação de imóvel (`locacao` igual a `"imovel"` no serviço) ou algum imóvel ativo (lista de `listar_imoveis` da empresa não vazia, consultada ao trocar de empresa). Escondido, o atalho dele não faz nada. A visibilidade é recalculada ao trocar de empresa e depois de salvar ou excluir serviço ou imóvel. | obrigatório |
| R13 | Se Imóveis fica escondido com a tela aberta (troca de empresa), ou se é a última tela lembrada ao abrir o sistema, o app vai para Emitir nota. | obrigatório |
| R14 | Com até um aviso no topo, ele aparece como hoje. Com dois ou mais, o aviso de envios sem resposta da Sefin (spec 0011) continua inteiro, e os demais viram uma linha-resumo: "N avisos:", os títulos curtos separados por "·" e o botão "Ver todos", que mostra os cartões completos e passa a "Recolher". Títulos curtos: "Ao abrir", "Envios verificados na Sefin", "Backup desligado", "Certificados vencendo" e "Versão X disponível". | obrigatório |
| R15 | A linha-resumo começa recolhida ao abrir o sistema. Um aviso que chega depois (atualização, envios verificados) entra na contagem e nos títulos sem expandir a linha. Ao expandir, a escolha vale até bloquear ou fechar. Quando sobra um aviso só, ele volta a aparecer como cartão. | obrigatório |
| R16 | Os botões de ação dos avisos ("Configurar backup", "Atualizar agora", "Ver") continuam funcionando com a linha expandida, e o "Ver" dos envios sem resposta, sempre. | obrigatório |

## Critérios de aceite
Não há teste automatizado de interface no projeto. Cada critério vira um passo de um roteiro manual, conferido com `just run` (ou no navegador de preview) em 1366×768. `just check` continua obrigatório.

- **CA1 (R1)**: Dado a tela Importar planilha sem arquivo nem texto lido, então aparecem a área de soltar com "Escolher arquivo…", "Colar texto de e-mail…", o mês padrão e "Baixar modelo". Não aparecem a tabela, "Marcar prontas", "Emitir selecionadas" nem a caixa de texto do e-mail.
- **CA2 (R2)**: Dado uma planilha `.xlsx` escolhida, quando a leitura termina, então a linha compacta mostra o nome do arquivo e o mês, sem o seletor de serviço, e a tabela começa na primeira metade da tela.
- **CA3 (R2)**: Dado um `.eml` solto na tela, quando a leitura termina, então a linha compacta mostra também o serviço, e trocar o serviço relê o e-mail.
- **CA4 (R2)**: Dado um arquivo que não abre (planilha corrompida), quando a leitura falha, então a tela fica no estado com origem, com o erro no andamento e "Trocar arquivo…" disponível.
- **CA5 (R3)**: Dado qualquer um dos dois estados, então o bloco "Colunas da planilha e pedidos por e-mail" está recolhido e, aberto, contém todo o texto dos dois parágrafos atuais.
- **CA6 (R4)**: Dado o diálogo de colar e-mail com a caixa vazia, então "Ler" está desabilitado. Com texto e "Ler", o diálogo fecha, a linha compacta mostra "Texto colado" e a tabela mostra as linhas.
- **CA7 (R4)**: Dado uma planilha já lida, quando o operador abre "Colar texto de e-mail…" e cancela, então a planilha e a tabela continuam as mesmas.
- **CA8 (R4, R5)**: Dado um texto colado lido, quando o operador usa "Editar texto…", então o diálogo abre com o mesmo texto. Depois de cadastrar um tomador pela linha, "Ler de novo" relê o mesmo texto sem abrir o diálogo.
- **CA9 (R6)**: Dado a emissão da planilha em andamento, então "Trocar arquivo…", "Colar texto de e-mail…", "Editar texto…", "Ler de novo", o mês e o serviço estão desabilitados, e soltar um arquivo mostra "Espere terminar…".
- **CA10 (R7)**: Dado Emitir com a caixa "Prestado fora do município da empresa" desmarcada, então os campos de local não aparecem. Ao marcar, aparecem e o foco vai ao CEP. Com um município preenchido, desmarcar limpa os campos, e a revisão mostra o município da empresa.
- **CA11 (R8)**: Dado uma nota emitida com local da prestação, quando o operador usa "Copiar" em Notas, então Emitir abre com a caixa marcada e o local preenchido. Depois de Ctrl+N, a caixa está desmarcada.
- **CA12 (R9)**: Dado Emitir em 1366×768 com o formulário maior que a tela, então "Revisar" fica visível no pé da tela sem rolar, e rolando até o fim ele volta ao lugar no fim do cartão.
- **CA13 (R10, R11)**: Dado o menu expandido, então aparecem os títulos Dia a dia, Cadastros e Sistema com os itens de R10. Com o menu recolhido, aparecem linhas separadoras. Alt+5 abre Recorrentes e Alt+8 abre Serviços, como hoje.
- **CA14 (R12, R11)**: Dado uma empresa sem serviço de locação de imóvel e sem imóvel, então Imóveis não aparece no menu e Alt+7 não faz nada. Cadastrado um serviço 99.03 nessa empresa, Imóveis aparece sem reabrir o sistema.
- **CA15 (R13)**: Dado a tela Imóveis aberta, quando o operador troca para uma empresa sem locação de imóvel, então o app vai para Emitir nota.
- **CA16 (R14, R15)**: Dado o backup desligado e um certificado vencendo, quando o sistema abre, então aparece uma linha "2 avisos: Backup desligado · Certificados vencendo" com "Ver todos". "Ver todos" mostra os dois cartões, e "Configurar backup" leva a Configurações > Backup.
- **CA17 (R14)**: Dado um envio sem resposta da Sefin e o backup desligado, então o aviso de envios aparece inteiro, com "Ver", e o de backup aparece como cartão, porque é o único restante.
- **CA18 (R15)**: Dado a linha-resumo recolhida, quando chega o aviso de versão nova, então a contagem e os títulos mudam e a linha continua recolhida.

## Casos de borda e erros
- **Planilha com zero linhas válidas:** estado com origem, a tabela mostra "Nenhuma linha para emitir." (como hoje).
- **Troca de empresa com planilha lida:** mantém o estado e a tabela como hoje. A releitura ao trocar de empresa é um achado à parte da auditoria de nov/2026 e não entra aqui.
- **Saída e volta à tela Importar planilha:** o estado (origem e tabela) continua o mesmo, como hoje.
- **Diálogo de colar e-mail durante uma leitura:** "Colar texto de e-mail…" está desabilitado (R6). Um arquivo solto com o diálogo aberto só mostra "Espere terminar…", como já acontece com qualquer diálogo aberto.
- **Leitura antiga que termina depois de uma nova:** continua descartada pela sequência de leitura (`leituraAtual`), como hoje.
- **Caixa do local marcada sem nada preenchido:** vale o município da empresa, como com os campos em branco hoje.
- **Validação com erro no local da prestação:** a caixa é marcada e o erro aparece junto do campo.
- **Empresa sem serviços e sem imóveis:** Imóveis escondido, e os primeiros passos de Emitir não mudam.
- **Falha ao carregar os serviços da empresa:** Imóveis aparece se a empresa tem imóvel cadastrado. Falha também na lista de imóveis: fica escondido.
- **Aviso removido (envio resolvido, backup configurado):** a contagem da linha-resumo diminui. Com um aviso só, volta o cartão.
- **Janela estreita e zoom de 150%:** a linha compacta da planilha e a linha-resumo quebram sem rolagem horizontal.

## Invariantes (o que não pode mudar)
- Nenhum `#[tauri::command]` muda de assinatura ou de comportamento, e nenhum é criado (`ler_planilha`, `ler_email`, `reler_arquivo_escolhido`, `emitir_planilha` e os demais).
- Soltar arquivo na tela (spec 0002): vale como escolher, nos dois estados, com o destaque "Solte para ler o arquivo".
- Pedidos por e-mail (spec 0001): o texto do e-mail não é guardado. Ele fica só na memória da tela enquanto ela está aberta.
- Reimportar a mesma planilha não emite de novo as linhas já autorizadas. Seleção, confirmação e emissão em sequência continuam como hoje.
- O local da prestação enviado só muda pelo que o operador escolhe: com a caixa desmarcada, nunca vai valor escondido.
- Ordem das telas no menu, atalhos Alt+1…9, Ctrl+N, Ctrl+Enter e F1.
- Faixa **MODO TESTE** e o aviso de envios sem resposta da Sefin sempre visíveis.
- Interface sem bundler ([ADR 0001](../../decisoes/0001-interface-sem-bundler.md)), sem estilo em linha, erros de validação junto do campo, chamadas pela função `chamar`.

## Restrições
- Só HTML, CSS e JS em `crates/app/ui/`, sem dependência nova.
- Acessível por teclado: o diálogo de colar, a caixa do local, "Ver todos" e os grupos do menu navegáveis por Tab e Enter, com foco visível. A linha-resumo com `role="status"`, e o menu com os grupos marcados para leitor de tela (`aria-labelledby` ou lista com título).
- Funciona com zoom de 90% a 150% e nas densidades confortável e compacta.
- Documentos donos atualizados: [docs/usuario.md](../../usuario.md) (lista de telas, agora com Imóveis e grupos; Importar planilha; local da prestação em Emitir; avisos). Uma linha em `CHANGELOG.md` → `## Não publicado`.

## Questões em aberto
- [ ] Nenhuma no momento.

## Histórico de mudanças
| Data | Mudança | Motivo |
|---|---|---|
| 2026-12-13 | Rascunho | Análise de usabilidade e entrevista sobre poluição visual |
| 2026-12-13 | Aprovada | Revisão do resumo pelo usuário |
| 2026-12-13 | R12 pela lista de imóveis (`listar_imoveis`) | `listar_empresas` não traz a contagem de imóveis, e o backend não muda nesta spec |
| 2026-12-13 | Implementada | Tarefas T1 a T4 do tasks.md |
