// Importar planilha: lê, confere e emite notas a partir de uma planilha ou de um e-mail com
// pedidos de nota (.eml, .msg ou texto colado; spec 0001).

import { $, $$, NOME_SITUACAO, chamar, esc, estado, invoke, moeda, somarValores, toast } from "./util.js";
import { detalheLinha, selecaoEmTabela } from "./tabela.js";
import { ambienteDe, celulaEmpresa, confirmarEmissao, emitirTravando } from "./lote.js";
import { editarTomador } from "./tomadores.js";
import { FILTRO_PLANILHA_EMAIL, ligarEscolhaArquivo } from "./componentes.js";

let planilhaLida = [];
let planilhaArquivo = null; // { id, nome, bytes }
// Texto colado lido por último (no lugar do arquivo), só na memória da tela; "Ler de novo" o relê como
// está, e "Editar texto…" o abre no diálogo.
let textoColado = null;
const TEXTO_COLADO = "texto colado";
const eEmail = (nome) => /\.(eml|msg)$/i.test(nome ?? "");
export let planilhaEmAndamento = false;
// Número da leitura mais recente: a do e-mail demora (consulta de CEP), e uma leitura antiga que
// termina depois (o mês ou o serviço mudou no meio) não pode sobrescrever a tabela.
let leituraAtual = 0;
// Leitura em curso: as linhas na tela são as da leitura anterior e não podem ser emitidas.
let lendo = false;
// Arquivo sendo aberto do disco (Escolher arquivo, Ler de novo, soltar): um arquivo solto nesse meio tempo só recebe
// "Espere terminar…", como durante a leitura (spec 0002).
let planilhaLendo = false;

const temOrigem = () => planilhaArquivo || textoColado !== null;
const origemEmail = () => textoColado !== null || eEmail(planilhaArquivo?.nome);
const secaoPlanilha = $('section[data-tela="planilha"]');

/**
 * Os dois estados da tela (spec 0013): sem origem, só o necessário para começar; com origem (arquivo
 * ou texto lido, mesmo com erro), a linha do arquivo e a tabela.
 */
function desenharOrigem() {
  const com = !!temOrigem();
  $("#planilha-vazia").hidden = com;
  $("#planilha-trabalho").hidden = !com;
  for (const el of $$("[data-com-origem]", secaoPlanilha)) el.hidden = !com;
  for (const el of $$("[data-sem-origem]", secaoPlanilha)) el.hidden = com;
  // O serviço só vale para o e-mail; a planilha traz o dela na coluna.
  $("#campo-servico-planilha").hidden = !com || !origemEmail();
  $("#editar-texto-email").hidden = textoColado === null;
  $("#arquivo-planilha").value = textoColado !== null ? "Texto colado" : (planilhaArquivo?.nome ?? "");
}

/** Durante a leitura e a emissão, nada muda a origem, o mês nem o serviço (R6). */
function atualizarControles() {
  const ocupada = planilhaEmAndamento || lendo || planilhaLendo;
  const controles = $$(
    "#escolher-planilha, #trocar-planilha, #arquivo-planilha, [data-colar-email], #editar-texto-email, #reler-planilha, #mes-planilha, #servico-planilha",
    secaoPlanilha,
  );
  for (const c of controles) c.disabled = ocupada;
}

function marcarLendoArquivo(sim) {
  planilhaLendo = sim;
  atualizarControles();
}

const podeEmitirDaPlanilha = (it) => !it.erros.length && (!it.anterior || it.anterior.libera);
const selecaoPlanilha = selecaoEmTabela({
  lista: "#lista-planilha",
  itens: () => planilhaLida,
  botao: "#planilha-emitir",
  rotulo: "Emitir selecionadas",
  todos: "#planilha-todos",
  marcar: "#planilha-marcar",
  emAndamento: () => planilhaEmAndamento || lendo,
});

$("#modelo-planilha").addEventListener("click", async () => {
  try {
    toast(`Modelo salvo em ${await chamar("salvar_modelo_planilha")}`);
  } catch (e) {
    toast(String(e), true);
  }
});

ligarEscolhaArquivo(
  $("#arquivo-planilha"),
  [$("#escolher-planilha"), $("#trocar-planilha")],
  // `ocupado`: um arquivo solto enquanto o escolhido é lido só recebe "Espere terminar…".
  { titulo: "Escolher planilha ou e-mail", ...FILTRO_PLANILHA_EMAIL, ocupado: marcarLendoArquivo },
  (a) => {
    planilhaArquivo = a;
    textoColado = null;
    return lerPlanilha();
  },
);

$("#mes-planilha").addEventListener("change", () => temOrigem() && lerPlanilha());
$("#servico-planilha").addEventListener("change", () => origemEmail() && lerPlanilha());

// ---------------------------------------------------------------- texto do e-mail (diálogo)

const dlgColar = $("#dlg-colar-email");

/** Abre o diálogo com `texto` (vazio para colar um novo, o lido por último para editar). */
function abrirColar(texto) {
  if (planilhaEmAndamento || lendo || planilhaLendo) return;
  $("#texto-email").value = texto;
  // Sem serviço escolhido, fica o padrão do diálogo (com um serviço só, ele mesmo).
  if ($("#servico-planilha").value) $("#servico-colar").value = $("#servico-planilha").value;
  $("#ler-texto-email").disabled = !texto.trim();
  dlgColar.returnValue = "";
  dlgColar.showModal();
  $("#texto-email").focus();
}

for (const b of $$("[data-colar-email]")) b.addEventListener("click", () => abrirColar(""));
$("#editar-texto-email").addEventListener("click", () => abrirColar(textoColado ?? ""));
$("#texto-email").addEventListener("input", () => {
  $("#ler-texto-email").disabled = !$("#texto-email").value.trim();
});
// "Cancelar" e Esc fecham sem mudar a origem; "Ler" troca a origem pelo texto.
dlgColar.addEventListener("close", () => {
  const texto = $("#texto-email").value;
  // O texto fica só em `textoColado`; o campo do diálogo não o guarda depois de fechar.
  $("#texto-email").value = "";
  if (dlgColar.returnValue !== "ler" || !texto.trim() || planilhaEmAndamento || lendo || planilhaLendo) return;
  textoColado = texto;
  planilhaArquivo = null;
  $("#servico-planilha").value = $("#servico-colar").value;
  lerPlanilha();
});

/** Serviços da empresa para o e-mail (na linha do arquivo e no diálogo); com um só, já vem escolhido. */
export function renderizarServicosPlanilha() {
  const servicos = estado.servicos ?? [];
  const opcoes =
    (servicos.length === 1 ? "" : `<option value="">Escolha o serviço</option>`) +
    servicos.map((s) => `<option value="${s.id}">${esc(s.nome)}</option>`).join("");
  for (const sel of [$("#servico-planilha"), $("#servico-colar")]) {
    const anterior = sel.value;
    sel.innerHTML = opcoes;
    if (servicos.some((s) => String(s.id) === anterior)) sel.value = anterior;
  }
}
// Abre o arquivo de novo do disco: o operador pode ter corrigido a planilha depois de escolhê-la.
$("#reler-planilha").addEventListener("click", async () => {
  if (!temOrigem() || planilhaEmAndamento || lendo || planilhaLendo) return;
  // O texto colado é relido como está (para mudá-lo, "Editar texto…").
  if (textoColado !== null) return lerPlanilha();
  marcarLendoArquivo(true);
  try {
    planilhaArquivo = await chamar("reler_arquivo_escolhido", { id: planilhaArquivo.id });
  } catch (e) {
    toast(String(e), true);
    return;
  } finally {
    marcarLendoArquivo(false);
  }
  await lerPlanilha();
});

// Arquivo solto na janela (spec 0002). O backend recebe o caminho do sistema, registra e manda só
// { id, nome } ou { erro }; aqui só se decide se vale e o conteúdo vem por `reler_arquivo_escolhido`.
const telaPlanilhaAberta = () => !secaoPlanilha.hidden;
const ouvir = window.__TAURI__.event.listen;
// Um diálogo aberto (a confirmação da emissão, o cadastro do tomador) bloqueia cliques, mas não o
// soltar, que vem do sistema: trocar a planilha por baixo dele emitiria com a origem errada.
const ocupada = () => planilhaEmAndamento || lendo || planilhaLendo || !!document.querySelector("dialog[open]");
// Sem destaque durante a emissão: soltar ali só avisa.
ouvir("tauri://drag-enter", () => secaoPlanilha.classList.toggle("soltando", telaPlanilhaAberta() && !ocupada()));
for (const fim of ["tauri://drag-leave", "tauri://drag-drop"]) ouvir(fim, () => secaoPlanilha.classList.remove("soltando"));
ouvir("arquivo-solto", async ({ payload }) => {
  if (!telaPlanilhaAberta()) return;
  if (ocupada()) return toast("Espere terminar…", true);
  if (payload.erro) return toast(payload.erro, true);
  marcarLendoArquivo(true);
  try {
    planilhaArquivo = await chamar("reler_arquivo_escolhido", { id: payload.id });
  } catch (e) {
    toast(String(e), true);
    return;
  } finally {
    marcarLendoArquivo(false);
  }
  textoColado = null;
  await lerPlanilha();
});

async function lerPlanilha() {
  // Durante a emissão a lista mostra o andamento; relê ao terminar.
  if (planilhaEmAndamento) return;
  const leitura = ++leituraAtual;
  $("#planilha-andamento").innerHTML = "";
  lendo = true;
  desenharOrigem();
  atualizarControles();
  selecaoPlanilha.atualizar();
  let lidas;
  try {
    lidas =
      textoColado !== null || eEmail(planilhaArquivo?.nome) ? await lerEmail() : await chamar("ler_planilha", {
        nome: planilhaArquivo.nome,
        bytes: planilhaArquivo.bytes,
        empresaId: estado.empresa?.id ?? null,
        mes: $("#mes-planilha").value,
      });
  } catch (e) {
    if (leitura !== leituraAtual) return;
    lidas = [];
    $("#planilha-andamento").innerHTML = `<div class="aviso erro">${esc(e)}</div>`;
  }
  if (leitura !== leituraAtual) return;
  lendo = false;
  atualizarControles();
  planilhaLida = lidas;
  desenharPlanilha();
}

/** Lê o e-mail (arquivo ou texto colado), mostrando o andamento das consultas de CEP. */
async function lerEmail() {
  const leitura = leituraAtual;
  const andamento = $("#planilha-andamento");
  const parar = await window.__TAURI__.event.listen("andamento-email", ({ payload }) => {
    if (leitura !== leituraAtual) return;
    andamento.innerHTML =
      payload.feito < payload.total
        ? `<div class="aviso">Consultando CEP ${payload.feito + 1} de ${payload.total}…</div>`
        : "";
  });
  try {
    const servico = $("#servico-planilha").value;
    return await chamar("ler_email", {
      nome: textoColado === null ? planilhaArquivo.nome : null,
      bytes: textoColado === null ? planilhaArquivo.bytes : null,
      textoColado,
      empresaId: estado.empresa?.id ?? null,
      servicoId: servico ? Number(servico) : null,
      mes: $("#mes-planilha").value,
    });
  } finally {
    parar();
    if (leitura === leituraAtual) andamento.innerHTML = "";
  }
}

/** Carimbo da situação da linha da planilha e o motivo (vai para o detalhe da linha). */
function situacaoPlanilha(it) {
  const t = it.anterior;
  if (t && !t.libera) {
    const nota = t.numero_nfse ? ` nº ${esc(t.numero_nfse)}` : "";
    return {
      selo: `<span class="selo ${esc(t.situacao)}">Já ${esc((NOME_SITUACAO[t.situacao] ?? t.situacao).toLowerCase())}${nota}</span>`,
    };
  }
  if (it.erros.length) {
    const cadastrar =
      !it.pessoa_id && it.documento_tomador && it.empresa_id
        ? `<p><button type="button" class="botao pequeno" data-cadastrar-tomador="${planilhaLida.indexOf(it)}">Cadastrar tomador</button></p>`
        : "";
    return {
      selo: `<span class="selo rejeitada">Não pode emitir</span>`,
      motivo: `<p>${it.erros.map(esc).join("<br>")}</p>${cadastrar}`,
      erro: true,
    };
  }
  const aviso = it.tomador_novo
    ? `<p>O tomador será cadastrado nesta empresa ao emitir.</p>`
    : it.vincular_tomador
      ? `<p>O tomador será vinculado a esta empresa.</p>`
      : "";
  const avisos = it.avisos?.length ? `<p>${it.avisos.map(esc).join("<br>")}</p>` : "";
  const antes = t ? `<p>Antes: ${esc(NOME_SITUACAO[t.situacao] ?? t.situacao)} — ${esc(t.erro ?? "")}</p>` : "";
  return {
    selo: `<span class="selo ${avisos ? "incerta" : "pendente"}">${avisos ? "Pronta, confira" : "Pronta"}</span>`,
    motivo: avisos + aviso + antes,
    avisos: !!avisos,
  };
}

export function desenharPlanilha() {
  const corpo = $("#lista-planilha");
  desenharOrigem();
  $("#planilha-todos").checked = false;
  if (!planilhaLida.length) {
    // Sem origem a tabela nem aparece; com origem e nada lido, diz por quê.
    corpo.innerHTML = `<tr><td colspan="8" class="vazio">Nenhuma linha para emitir.</td></tr>`;
    $("#planilha-resumo").textContent = "";
    selecaoPlanilha.atualizar();
    return;
  }
  corpo.innerHTML = planilhaLida
    .map((it, i) => {
      const s = situacaoPlanilha(it);
      const tomador = it.tomador ?? it.documento_tomador;
      const alvo = `linha ${it.linha}`;
      const det = detalheLinha({
        id: `det-planilha-${i}`,
        colunas: 8,
        alvo,
        itens: [
          ["Empresa", esc(it.empresa ?? "—")],
          ["Tomador", esc(tomador)],
          ["Descrição", esc(it.descricao)],
          ...(it.cpf_beneficiario || it.nome_beneficiario
            ? [["Beneficiário", esc(`${it.nome_beneficiario ?? ""} (${it.cpf_beneficiario ?? ""})`)]]
            : []),
          ...(it.data_pagamento ? [["Data do pagamento", esc(it.data_pagamento.split("-").reverse().join("/"))]] : []),
        ],
        motivo: s.motivo ?? "",
        erro: !!s.erro,
        aberta: !!s.erro || !!s.avisos,
      });
      return `<tr data-i="${i}">
        <td><input type="checkbox" data-i="${i}" ${podeEmitirDaPlanilha(it) ? "" : "disabled"} aria-label="${esc(`Marcar ${alvo}`)}"></td>
        <td>${det.botao}</td>
        <td class="num">${it.linha}</td>
        <td class="sec-2">${celulaEmpresa(it.empresa, it.empresa_id)}</td>
        <td title="${esc(tomador)}">${esc(tomador)}</td>
        <td class="sec-1" title="${esc(it.descricao)}">${esc(it.descricao)}</td>
        <td class="num">${it.valor ? "R$ " + moeda(it.valor) : ""}</td>
        <td data-situacao>${s.selo}</td>
      </tr>${det.linha}`;
    })
    .join("");
  const prontas = planilhaLida.filter(podeEmitirDaPlanilha);
  const total = somarValores(prontas, (it) => it.valor);
  const jaEmitidas = planilhaLida.filter((it) => it.anterior && !it.anterior.libera).length;
  const comErro = planilhaLida.length - prontas.length - jaEmitidas;
  $("#planilha-resumo").textContent =
    `${planilhaLida.length} linha(s): ${prontas.length} pronta(s) para emitir (R$ ${moeda(total)})` +
    (jaEmitidas ? `, ${jaEmitidas} já emitida(s)` : "") +
    (comErro ? `, ${comErro} com erro` : "") +
    ".";
  selecaoPlanilha.atualizar();
}

$("#lista-planilha").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-cadastrar-tomador]");
  if (!b) return;
  const it = planilhaLida[Number(b.dataset.cadastrarTomador)];
  editarTomador(null, () => lerPlanilha(), { empresaId: it.empresa_id, documento: it.documento_tomador });
});

$("#planilha-emitir").addEventListener("click", async () => {
  const itens = selecaoPlanilha.marcados();
  if (!itens.length) return;
  const producao = itens.filter((it) => ambienteDe(it.empresa_id) === "producao").length;
  const total = somarValores(itens, (it) => it.valor);
  if (!(await confirmarEmissao(itens.length, total, producao, null))) return;

  for (const c of $$("#lista-planilha input[type=checkbox]")) c.disabled = true;
  const andamento = (sim) => {
    planilhaEmAndamento = sim;
    atualizarControles();
    selecaoPlanilha.atualizar();
  };
  // Os controles da origem são travados por `atualizarControles`, pelo andamento.
  const resumo = await emitirTravando([], andamento, {
    itens,
    andamento: $("#planilha-andamento"),
    celulaDe: (it) => $(`#lista-planilha tr[data-i="${planilhaLida.indexOf(it)}"] [data-situacao]`),
    descrever: (it) => `linha ${it.linha}: ${it.tomador ?? it.documento_tomador}`,
    emitirUm: (it) => invoke("emitir_planilha", { item: it, arquivo: textoColado !== null ? TEXTO_COLADO : (planilhaArquivo?.nome ?? null) }),
  });
  await lerPlanilha();
  $("#planilha-andamento").innerHTML = resumo;
});
