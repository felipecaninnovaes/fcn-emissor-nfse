# 0013 — Tarefas

Cada tarefa: um commit, `just check` verde ao terminar e o roteiro manual dos seus critérios de aceite com `just run` (não há teste automatizado de interface). Cada tarefa completa a linha da spec em `CHANGELOG.md` → `## Não publicado` e a sua parte de `docs/usuario.md`.

- [x] **T1** — Avisos do topo em linha-resumo
  - Requisitos: R14, R15, R16
  - Arquivos: `crates/app/ui/js/avisos.js` (novo), `crates/app/ui/app.js`, `crates/app/ui/js/trava.js`, `crates/app/ui/js/atualizacao.js`, `crates/app/ui/estilo.css`
  - Teste: roteiro CA16, CA17, CA18
  - Verificar: `just check`; `just run`

- [x] **T2** — Menu em grupos e Imóveis só quando serve
  - Requisitos: R10, R11, R12, R13
  - Arquivos: `crates/app/ui/index.html`, `crates/app/ui/js/navegacao.js`, `crates/app/ui/js/preferencias.js`, `crates/app/ui/js/trava.js`, `crates/app/ui/js/servicos.js`, `crates/app/ui/js/imoveis.js`, `crates/app/ui/estilo.css`
  - Teste: roteiro CA13, CA14, CA15
  - Verificar: `just check`; `just run`

- [x] **T3** — Emitir: local da prestação atrás da caixa e "Revisar" preso ao pé
  - Requisitos: R7, R8, R9
  - Arquivos: `crates/app/ui/index.html`, `crates/app/ui/js/emitir.js`, `crates/app/ui/js/notas.js`, `crates/app/ui/estilo.css`
  - Teste: roteiro CA10, CA11, CA12
  - Verificar: `just check`; `just run`

- [x] **T4** — Importar planilha em dois estados e diálogo do e-mail
  - Requisitos: R1, R2, R3, R4, R5, R6
  - Arquivos: `crates/app/ui/index.html`, `crates/app/ui/js/planilha.js`, `crates/app/ui/js/componentes.js`, `crates/app/ui/estilo.css`
  - Teste: roteiro CA1 a CA9
  - Verificar: `just check`; `just run`

## Notas de desvio
- R12: a existência de imóvel vem de `listar_imoveis` (comando existente), chamado ao trocar de empresa, e não de um campo `imoveis` em `listar_empresas`, que não existe. Assim o backend não muda.
- Verificação: os critérios CA1 a CA18 foram conferidos num navegador, com uma cópia de `crates/app/ui` servida localmente e um `window.__TAURI__` simulado (os comandos devolvem dados de teste), em 1366×768 e com zoom de 150%. Falta conferir no app de verdade (`just run`), com leitor de tela e no Windows.
