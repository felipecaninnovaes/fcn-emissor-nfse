// Avisos do topo (spec 0013): com dois ou mais, os cartões viram uma linha-resumo com os títulos
// curtos e "Ver todos". O aviso de envios sem resposta da Sefin não entra: fica sempre inteiro.
// Cada aviso que pode ser resumido traz o título curto em `data-titulo`.

import { $, $$, esc } from "./util.js";

const alertas = $("#alertas");
// Escolha do operador; vale até bloquear (que recarrega a página) ou fechar.
let expandido = false;

function organizarAvisos() {
  const cartoes = $$(":scope > .aviso[data-titulo]", alertas);
  let resumo = $("#avisos-resumo");
  if (cartoes.length < 2) {
    resumo?.remove();
    for (const c of cartoes) c.hidden = false;
    return;
  }
  if (!resumo) {
    resumo = document.createElement("div");
    resumo.id = "avisos-resumo";
    resumo.className = "aviso atencao avisos-resumo";
    resumo.setAttribute("role", "status");
    resumo.innerHTML = `<span data-titulos></span>
      <button type="button" class="botao pequeno" data-alternar-avisos aria-controls="alertas"></button>`;
  }
  // Logo depois do aviso de envios sem resposta, se houver; senão, no início.
  const ancora = $("#aviso-pendencias");
  const lugar = ancora ? ancora.nextElementSibling : alertas.firstElementChild;
  if (lugar !== resumo) alertas.insertBefore(resumo, lugar);
  const titulos = cartoes.map((c) => esc(c.dataset.titulo)).join(" · ");
  $("[data-titulos]", resumo).innerHTML = `<strong>${cartoes.length} avisos:</strong> ${titulos}`;
  const botao = $("[data-alternar-avisos]", resumo);
  botao.textContent = expandido ? "Recolher" : "Ver todos";
  botao.setAttribute("aria-expanded", String(expandido));
  for (const c of cartoes) c.hidden = !expandido;
}

// Os avisos são postos e tirados por vários módulos (abertura, backup, atualização, pendências);
// observar #alertas reorganiza em todos os casos sem cada um ter de chamar aqui. A reorganização só
// insere a linha-resumo quando ela não está no lugar, então a chamada que ela mesma provoca não
// muda nada e não entra em laço.
new MutationObserver(organizarAvisos).observe(alertas, { childList: true });

alertas.addEventListener("click", (ev) => {
  if (!ev.target.closest("[data-alternar-avisos]")) return;
  expandido = !expandido;
  organizarAvisos();
});
