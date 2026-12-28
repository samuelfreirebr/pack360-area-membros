/* ============================================================
   ÁREA PACK 360: telas, menu, busca, vitrine e Generador.
   Conteúdo (links, textos, preços) fica em conteudo.js.
   ============================================================ */
const C = CONTEUDO;
const VER = 62; // subir quando trocar imagem com o mesmo nome. Subir JUNTO os ?v= do index.html (cache de 1 ano)
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const EXT = 'target="_blank" rel="noopener"';
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
let EU = null;

/* ---------- ícones (uma família só: traço 1.6) ---------- */
const P = {
  inicio: '<path d="M4 10.5 12 4l8 6.5V20h-5v-5.5H9V20H4z"/>',
  gerador: '<rect x="5.6" y="3.2" width="10.8" height="2.6" rx="1"/><path d="M6.2 5.8h9.6l-1.2 14a1.3 1.3 0 0 1-1.3 1.2H8.7a1.3 1.3 0 0 1-1.3-1.2z"/><path d="M6.6 9.2h8.8M7.4 18h7.2"/><path d="M11 11.4l1.1 1.9-1.1 1.9-1.1-1.9z"/><path d="M19.6 2.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"/>',
  disenos: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h3.8l1.7 1.8h7.5A1.5 1.5 0 0 1 20 9.3v8.2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/>',
  bonos: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M12 9v11M4 13h16M12 9s-1.4-4.5-3.8-4.5a2.2 2.2 0 0 0 0 4.5M12 9s1.4-4.5 3.8-4.5a2.2 2.2 0 0 1 0 4.5"/>',
  extras: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
  whats: '<path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.6z"/>',
  ayuda: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.4 2.4 0 1 1 3.3 2.2c-.6.3-.9.8-.9 1.4v.5M12 16.6v.1"/>',
  sair: '<path d="M14 4.5h3.5A1.5 1.5 0 0 1 19 6v12a1.5 1.5 0 0 1-1.5 1.5H14M9.5 16.5 5 12l4.5-4.5M5 12h10"/>',
  seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', abrir: '<path d="M8 16 16 8M9.5 8H16v6.5"/>',
  esq: '<path d="m14.5 6-6 6 6 6"/>', dir: '<path d="m9.5 6 6 6-6 6"/>',
  subir: '<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 15v3a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 18v-3"/>',
  baixar: '<path d="M12 4.5v11M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14"/>', ok: '<path d="M5.5 12.5 10 17l8.5-9.5"/>', x: '<path d="M7 7l10 10M17 7 7 17"/>',
  cadeado: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  busca: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>', mais: '<path d="M12 5v14M5 12h14"/>',
  refazer: '<path d="M19.5 11.5a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v5h-5"/>', copo: '<path d="M7 4.5h10l-1.3 15h-7.4z"/><path d="M7.4 9h9.2"/>',
  raio: '<path d="M13 3.5 6 13h5l-1 7.5L17 11h-5z"/>', escudo: '<path d="M12 3.5 5 6.5v5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9v-5z"/><path d="m9 12 2 2 4-4.5"/>',
  coroa: '<path d="M4 17.5 3.2 8.2l4.9 3.6L12 5.5l3.9 6.3 4.9-3.6-.8 9.3z"/><path d="M4.5 20.5h15"/>',
  relogio: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.8M9.5 3.5h5"/>',
  moeda: '<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.5-.8-1.5-1.2-2.6-1.2-1.6 0-2.7.8-2.7 2s1 1.6 2.7 2c1.7.4 2.8.9 2.8 2.1s-1.2 2-2.8 2c-1.2 0-2.3-.5-2.8-1.3M12 6.5v1.5M12 16v1.5"/>',
  pata: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M8.5 17.5c0-2.5 1.6-5 3.5-5s3.5 2.5 3.5 5c0 1.5-1.5 2-3.5 2s-3.5-.5-3.5-2z"/>',
  passos: '<path d="M5 18.5h4v-4h4v-4h4v-4h3"/>',
  calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  coracao: '<path d="M12 19.5s-7.5-4.4-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.5c0 5-7.5 9.4-7.5 9.4z"/>',
  arquivo: '<path d="M14 3.5H7.5A1.5 1.5 0 0 0 6 5v14a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V7.5z"/><path d="M14 3.5v4h4M9 13h6M9 16.5h4"/>',
  corte: '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M8.3 15.7 18 4M15.7 15.7 6 4"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  celular: '<rect x="7" y="3.5" width="10" height="17" rx="2"/><path d="M11 17.5h2"/>',
};
const ico = (n, cls = "") => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const btn = (txt, href, tipo = "verde", icone = "seta", extra = "") =>
  `<a class="btn btn-${tipo}" href="${href}" ${extra}><span>${txt}</span><span class="btn__ico">${ico(icone)}</span></a>`;

/* ---------- o que o cliente tem ---------- */
const temExtra = x => EU.produtos.some(p => new RegExp(x.chave, "i").test(p));
const extrasTem = () => C.extras.filter(temExtra);
const extrasFalta = () => C.extras.filter(x => !temExtra(x));

/* ---------- menu, abas e busca ---------- */
const ROTAS = {
  inicio: ["Inicio", "inicio"], generador: ["Generador 360", "gerador"], disenos: ["Mis diseños", "disenos"],
  bonos: ["Bonos", "bonos"], extras: ["Extras", "extras"], ayuda: ["Cómo grabar", "ayuda"],
};
function montarCasca() {
  const item = r => {
    const [nome, i] = ROTAS[r];
    const selo = r === "generador" ? (EU.gerador ? '<span class="selo-menu selo-menu--novo">IA</span>' : gratisRestam() ? '<span class="selo-menu selo-menu--novo">Gratis</span>' : `<span class="selo-menu">${ico("cadeado")}</span>`)
      : r === "bonos" ? '<span class="selo-menu">6</span>'
      : r === "extras" ? `<span class="selo-menu">${extrasTem().length}/${C.extras.length}</span>` : "";
    return `<a class="menu__item" href="#${r}" data-rota="${r}">${ico(i)}<span>${nome}</span>${selo}</a>`;
  };
  $("#nav").innerHTML = `<div><div class="menu__titulo">Mi pack</div>${["inicio", "disenos", "generador"].map(item).join("")}</div>
    <div><div class="menu__titulo">Contenido</div>${["bonos", "extras"].map(item).join("")}</div>
    <div><div class="menu__titulo">Ayuda</div>${item("ayuda")}<a class="menu__item" href="${C.suporte.link}" ${EXT}>${ico("whats")}<span>Soporte WhatsApp</span></a></div>`;
  atualizarMenuCriar();
  const aba = (r, centro) => {
    const [nome, i] = ROTAS[r]; const curto = { generador: "Generador", extras: "Extras" }[r] || nome;
    return `<a href="#${r}" data-rota="${r}"${centro ? ' class="destaque"' : ""}>${ico(i)}<span>${curto}</span></a>`;
  };
  $("#abas").innerHTML = ["inicio", "generador", "bonos", "extras"].map(r => aba(r, r === "generador")).join("");
  $$("[data-sair]").forEach(b => { b.innerHTML = ico("sair"); b.onclick = sair; });
  $$("[data-ico]").forEach(e => e.innerHTML = ico(e.dataset.ico));
  $$("[data-email]").forEach(e => e.textContent = EU.email);
  $$("[data-nome]").forEach(e => e.textContent = EU.nome || "Mi cuenta");
  $$("[data-inicial]").forEach(e => e.textContent = (EU.nome || EU.email)[0].toUpperCase());
}

function itensBusca() {
  const it = [];
  for (const [r, [nome, i]] of Object.entries(ROTAS)) it.push({ grupo: "Secciones", nome, i, href: "#" + r });
  for (const [n, id] of [...C.temas, ...C.pastas]) it.push({ grupo: "Temas de diseños", nome: n, i: "disenos", href: DRIVE(id), ext: 1, info: "Abrir carpeta" });
  for (const b of C.bonos) it.push({ grupo: "Bonos", nome: b.titulo, i: "bonos", href: b.link, ext: 1, info: "Bono " + b.n });
  for (const x of C.extras) { const tem = temExtra(x); it.push({ grupo: "Herramientas", nome: x.titulo, i: tem ? "extras" : "cadeado", href: tem && x.link ? x.link : "#extras", ext: tem && x.link ? 1 : 0, info: tem ? "Abrir" : "Desbloquear " + x.preco }); }
  return it;
}
let buscaSel = 0;
function desenharBusca() {
  const q = norm($("#busca-input").value.trim());
  const lista = itensBusca().filter(x => !q || norm(x.nome + " " + x.grupo).includes(q)).slice(0, 40);
  buscaSel = Math.min(buscaSel, Math.max(lista.length - 1, 0));
  let g = "", h = "";
  lista.forEach((x, k) => {
    if (x.grupo !== g) { g = x.grupo; h += `<li class="busca__grupo">${g}</li>`; }
    h += `<li><a href="${x.href}" ${x.ext ? EXT : ""} role="option" aria-selected="${k === buscaSel}" data-k="${k}">${ico(x.i)}<span>${esc(x.nome)}</span>${x.info ? `<small>${esc(x.info)}</small>` : ""}</a></li>`;
  });
  $("#busca-lista").innerHTML = h || `<li class="vazio" style="padding:14px 10px">No encontramos "${esc($("#busca-input").value)}". Prueba con otra palabra, por ejemplo: fútbol, Navidad, calculadora.</li>`;
  $$("#busca-lista a").forEach(a => a.addEventListener("click", () => $("#busca").close()));
}
function abrirBusca() { const d = $("#busca"); if (d.open) return; $("#busca-input").value = ""; buscaSel = 0; desenharBusca(); d.showModal(); $("#busca-input").focus(); }
function ligarBusca() {
  $("#abrir-busca").onclick = abrirBusca;
  $("#fechar-busca").onclick = () => $("#busca").close();
  $("#busca").addEventListener("click", e => { if (e.target === $("#busca")) $("#busca").close(); });
  $("#busca-input").addEventListener("input", () => { buscaSel = 0; desenharBusca(); });
  $("#busca-input").addEventListener("keydown", e => {
    const n = $$("#busca-lista a").length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); buscaSel = (buscaSel + (e.key === "ArrowDown" ? 1 : -1) + n) % Math.max(n, 1); desenharBusca(); $(`#busca-lista a[data-k="${buscaSel}"]`)?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter") { e.preventDefault(); $(`#busca-lista a[data-k="${buscaSel}"]`)?.click(); }
  });
  document.addEventListener("keydown", e => {
    if (!EU) return;
    const digitando = /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
    if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !digitando)) { e.preventDefault(); abrirBusca(); }
  });
}

/* ---------- peças reutilizáveis ---------- */
const cab = (t, p, acoes = "") => `<div class="cab"><div><h1>${t}</h1><p>${p}</p></div>${acoes ? `<div class="cab__acoes">${acoes}</div>` : ""}</div>`;
const anel = t => `<div class="anel" style="--t:${t}px"><svg viewBox="0 0 100 100"><circle class="trilho" cx="50" cy="50" r="46"/><circle class="arco" cx="50" cy="50" r="46"/></svg><img src="img/emblema.webp" alt=""></div>`;
const cartaoTema = ([n, id, img]) => `<a class="cartao cartao--tema" href="${DRIVE(id)}" ${EXT}><div class="cartao__foto"><img src="img/${img}.webp?v=${VER}" alt="" loading="lazy"></div>
  <div class="cartao__corpo"><h3>${esc(n)}</h3><span class="abrir-tema">Abrir carpeta ${ico("abrir")}</span></div></a>`;
// Exemplos do Generador: [nome, foto, grabado, proporção]
const EXEMPLOS = [["Mamá e hijo", "var-mama-hijo-foto", "var-mama-hijo-vaso"], ["Pareja", "var-pareja-foto", "var-pareja-vaso"],
  ["Mascota", "var-mascota-foto", "var-mascota-vaso"], ["Familia", "var-familia-foto", "var-familia-vaso"], ["Abuelos", "var-abuelos-foto", "var-abuelos-vaso"], ["Graduado", "var-graduado-foto", "var-graduado-vaso"]];
// antes e depois parado: o vaso grande e a foto original no canto (igual ao banner)
const antesDepois = (f, v, mw = 300) => `<figure class="ad" style="--mw:${mw}px"><img class="ad__vaso" src="img/${v}.webp?v=${VER}" alt="Foto grabada en el vaso" loading="lazy" decoding="async"><span class="ad__foto"><img src="img/${f}.webp?v=${VER}" alt="Foto original" loading="lazy"><em>Foto</em></span></figure>`;
const galeria = (mw = 260) => `<div class="galeria" data-mw="${mw}">${antesDepois(EXEMPLOS[0][1], EXEMPLOS[0][2], mw)}
  <div class="exemplos" style="margin-top:12px">${EXEMPLOS.map(([n, f], k) => `<button type="button" data-ex="${k}" aria-pressed="${k === 0}"><img src="img/${f}.webp?v=${VER}" alt="">${n}</button>`).join("")}</div></div>`;
function cartaoExtra(x) {
  if (temExtra(x)) return `<div class="cartao extra extra--tem"><div class="cartao__foto"><img src="img/${x.arte || x.banner + "-m"}.webp?v=${VER}" alt="" loading="lazy"><span class="etq etq--ok selo-foto">${ico("ok")}Es tuyo</span></div>
    <div class="cartao__corpo"><h3>${esc(x.titulo)}</h3><p class="texto">${esc(x.texto)}</p>
    ${x.link ? btn("Abrir", x.link, "escuro", "abrir", EXT) : '<p class="preco-bloco"><span>Llega a tu correo cada mes</span></p>'}</div></div>`;
  return `<div class="cartao extra extra--falta" data-desbloquear="${x.chave}" role="button" tabindex="0"><div class="cartao__foto"><img src="img/${x.arte || x.banner + "-m"}.webp?v=${VER}" alt="" loading="lazy"><span class="coroa-selo">${ico("coroa")}No lo tienes</span></div>
    <div class="cartao__corpo"><h3>${esc(x.titulo)}</h3><p class="texto">${esc(x.texto)}</p>
    <div class="preco-bloco">${precoDePor(x.precoDe, x.preco)}</div>
    ${btnComprar(x, "¡Sí, quiero agregarlo!")}</div></div>`;
}

const precoDePor = (de, por, claro) => `<span class="preco${claro ? " preco--claro" : ""}">${de ? `<s class="preco__de">${de}</s>` : ""}<span class="preco__por">por solo <b>${por}</b></span></span>`;
// Botão de compra: vai direto ao checkout; sem link ainda, avisa (não quebra).
const btnComprar = (x, txt) => `<button class="btn btn-verde" data-desbloquear="${x.chave || "gerador"}"><span>${txt}</span><span class="btn__ico">${ico("coroa")}</span></button>`;
const gratisRestam = () => Math.max(0, (EU.pruebas || 0) - (EU.usadas || 0));
const podeGerar = () => EU.gerador || gratisRestam() > 0; // quem não comprou: as pruebas grátis
const valor = s => +String(s).replace(/[^\d,]/g, "").replace(",", ".") || 0;
const usd = n => "US$ " + n.toFixed(2).replace(".", ",");

// botão de compra: vai direto para o checkout da Cakto (sem janela no meio).
// UTMs: a Cakto grava no pedido e o aviso do WhatsApp mostra "Área de membros" (utm_content = o que comprou).
function irCheckout(foco) {
  const x = C.extras.find(e => e.chave === foco), alvo = x || C.generador;
  const utm = "utm_source=area_miembros&utm_medium=upsell&utm_campaign=area_miembros&utm_content=" + (x ? x.chave : "generador");
  if (alvo.checkout) location.href = alvo.checkout + (alvo.checkout.includes("?") ? "&" : "?") + utm;
  else aviso(`El enlace de compra de "${x ? x.titulo : "Generador 360"}" estará disponible muy pronto.`);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-desbloquear]"); if (!b || !EU) return;
  e.preventDefault(); irCheckout(b.dataset.desbloquear);
});

/* ---------- pílula do topo: muda conforme o que o cliente tem ---------- */
function atualizarPilula() {
  const p = $("#pilula"), gratis = gratisRestam();
  p.hidden = EU.gerador; atualizarMenuCriar(); if (EU.gerador) return;
  p.innerHTML = `<img src="img/mini-ejemplo2-vaso.webp?v=${VER}" alt=""><span class="pilula__bola">${ico("gerador")}</span><span class="pilula__txt"><small>${ico("coroa")}Generador 360 · IA</small><b>${gratis ? "Crea tu diseño 360° gratis" : "Crea diseños con tu propia foto"}</b></span><span class="pilula__cta">${gratis ? "Probar gratis" : "Desbloquear"}${ico("dir")}</span>`;
  if (gratis) { p.href = "#generador"; delete p.dataset.desbloquear; } else { p.href = "#"; p.dataset.desbloquear = "gerador"; }
}
// botão do menu: quem comprou cria; quem tem grátis testa; quem usou tudo desbloqueia (vai para a tela do Generador, que mostra a oferta)
function atualizarMenuCriar() {
  const m = $("#menu-criar"); if (!m) return;
  m.innerHTML = `${ico(EU.gerador || gratisRestam() ? "gerador" : "cadeado")}<span>${EU.gerador ? "Crear diseño con IA" : gratisRestam() ? "Prueba gratis" : "Desbloquear Generador"}</span>`;
}

const calculadora = () => `<div class="calc-mock" aria-hidden="true"><div class="calc-mock__topo">${ico("raio")}¿Cuánto cobrar?</div>
  <div class="calc-mock__linha"><span>Costo del vaso</span><b>$ 4,50</b></div><div class="calc-mock__linha"><span>Grabado · 15 min</span><b>$ 2,00</b></div>
  <div class="calc-mock__linha"><span>Diseño</span><b>$ 1,50</b></div><div class="calc-mock__preco"><span>Tu precio</span><b>$ 18,00</b></div>
  <div class="calc-mock__ganho">Ganancia <b>+ $ 10,00</b> por vaso</div><div class="calc-mock__botoes"><span>Recalcular</span><span class="ok">Aceptar precio</span></div></div>`;

const selos = (lista, cor = "#5fd3ff") => `<div class="slide__selos" style="--acc:${cor}">${lista.map(([i, t]) => `<span>${ico(i)}${esc(t)}</span>`).join("")}</div>`;

/* ---------- vitrine (banners que vendem o que falta) ---------- */
function slides() {
  const s = [];
  s.push(`<article class="slide slide--capa"><div class="slide__img" style="background-image:url(${LQIP["capa-copos"]})"><picture><source media="(max-width: 900px)" srcset="img/capa-copos-m.webp?v=${VER}"><img src="img/capa-copos.webp?v=${VER}" alt="Vasos grabados con diseños del pack" fetchpriority="high" decoding="async"></picture></div>
    <div class="slide__txt"><span class="slide__marca">${ico("copo")}Pack 360 Láser Pro</span><h2>Más de 600 diseños listos para <em>grabar hoy</em></h2>
    <p>Elige un tema, descarga y graba. Todo en SVG y PNG para LightBurn, xTool y CorelDRAW.</p>
    <div class="slide__acoes">${btn("Explorar diseños", C.packCompleto, "claro", "seta", EXT)}</div></div></article>`);
  if (!EU.gerador) s.push(`<article class="slide slide--falta"><div class="slide__img" style="background-image:url(${LQIP["banner-generador"]})"><picture><source media="(max-width: 900px)" srcset="img/banner-generador-m.webp?v=${VER}"><img src="img/banner-generador.webp?v=${VER}" alt="Foto de mamá y bebé convertida en grabado en un termo"></picture>${selos(C.generador.selos, C.generador.cor)}</div>
    <div class="slide__txt"><span class="slide__marca slide__marca--falta">${ico("cadeado")}Aún no lo tienes · Generador 360</span><h2>Convierte cualquier foto en un <em>diseño para grabar</em></h2>
    <p>Personas, parejas, familias y mascotas. Sube la foto, toca "Generar" y descarga el archivo listo para tu láser.</p>
    ${precoDePor(C.generador.precoDe, C.generador.preco, 1)}<div class="slide__acoes">${btnComprar(C.generador, "¡Sí, quiero agregarlo!")}</div></div></article>`);
  return s;
}
function vitrine() {
  const s = slides();
  return `<section class="vitrine" aria-roledescription="carrusel" aria-label="Novedades">
    <div class="vitrine__trilho" id="trilho">${s.join("")}</div>
    ${s.length > 1 ? `<div class="vitrine__setas"><button data-v="-1" aria-label="Anterior">${ico("esq")}</button><button data-v="1" aria-label="Siguiente">${ico("dir")}</button></div>
    <div class="vitrine__pontos">${s.map((_, k) => `<button data-p="${k}" aria-label="Banner ${k + 1}"></button>`).join("")}</div>` : ""}</section>`;
}
let timerVitrine = null;
function ligarVitrine() {
  const t = $("#trilho"); if (!t) return;
  const n = t.children.length, atual = () => Math.round(t.scrollLeft / (t.children[0].offsetWidth + 12));
  const ir = k => t.scrollTo({ left: ((k + n) % n) * (t.children[0].offsetWidth + 12), behavior: "smooth" });
  const marcar = () => $$(".vitrine__pontos button").forEach((b, k) => b.toggleAttribute("aria-current", k === atual()));
  marcar();
  t.addEventListener("scroll", () => requestAnimationFrame(marcar), { passive: true });
  $$(".vitrine__setas button").forEach(b => b.onclick = () => { ir(atual() + +b.dataset.v); reiniciar(); });
  $$(".vitrine__pontos button").forEach(b => b.onclick = () => { ir(+b.dataset.p); reiniciar(); });
  let parado = false;
  const v = $(".vitrine");
  ["mouseenter", "focusin", "touchstart"].forEach(e => v.addEventListener(e, () => parado = true, { passive: true }));
  ["mouseleave", "focusout"].forEach(e => v.addEventListener(e, () => parado = false));
  const reiniciar = () => { clearInterval(timerVitrine); if (n > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) timerVitrine = setInterval(() => { if (!parado && !document.hidden) ir(atual() + 1); }, 6000); };
  reiniciar();
}

/* ---------- progresso do cliente (neste aparelho) ---------- */
const chaveProg = () => "p360-prog-" + EU.email;
function lerProg() { try { return JSON.parse(localStorage.getItem(chaveProg())) || {}; } catch { return {}; } }
function marcarProg(k) { const p = lerProg(); if (p[k]) return; p[k] = 1; try { localStorage.setItem(chaveProg(), JSON.stringify(p)); } catch {} }

/* ---------- telas ---------- */
// painel azul do Generador (quem ainda não comprou)
const ofertaGera = () => `<section class="oferta-escura oferta-gera"><div class="oferta-gera__txt">
    <span class="gera-hero__marca">${ico("coroa")}Generador 360 · IA</span>
    <h2>Tu cliente manda la foto. <em>En segundos</em> tienes el diseño.</h2>
    <p>Desbloquéalo y crea todos los diseños que quieras con las fotos de tus clientes.</p>
    <ul class="beneficios">${[["gerador", "Ilimitado", "Todos los diseños que quieras"], ["arquivo", "Arte 360°", "PNG listo para LightBurn"], ["raio", "En 15 segundos", "Desde el celular o la PC"], ["moeda", "Vende más", "Cobra más por cada vaso"]]
      .map(([i, t, s]) => `<li><span class="beneficios__ico">${ico(i)}</span><span><b>${t}</b><small>${s}</small></span></li>`).join("")}</ul>
    <div class="oferta-gera__compra">${precoDePor(C.generador.precoDe, C.generador.preco, 1)}<div class="gera-hero__botoes">${btnComprar(C.generador, "¡Sí, quiero agregarlo!")}</div><small>${ico("escudo")}Pago único · 7 días de garantía</small></div></div>
    <div class="oferta-gera__vis">${galeria(260)}</div></section>`;

const TELAS = {
  inicio() {
    const nome = (EU.nome || "").split(" ")[0];
    const tem = extrasTem().length;
    return vitrine()
    + cab(`Hola${nome ? ", " + esc(nome) : ""}`, "Este es tu panel. Todo lo que compraste está aquí, organizado y listo para descargar.")
    + `<div class="numeros">
        <a class="numero numero--destaque" href="#disenos"><div class="numero__topo"><span class="numero__rotulo">Diseños 360°</span>${ico("disenos")}</div><div class="numero__valor">+600</div><div class="numero__apoio">en ${C.temas.length + C.pastas.length} temas listos para grabar</div></a>
        <a class="numero" href="#bonos"><div class="numero__topo"><span class="numero__rotulo">Bonos</span>${ico("bonos")}</div><div class="numero__valor">6<small>/6</small></div><div class="numero__apoio"><span class="chip chip--ok">${ico("ok")}Incluidos</span></div></a>
        <a class="numero" href="#extras"><div class="numero__topo"><span class="numero__rotulo">Extras</span>${ico("extras")}</div><div class="numero__valor">${tem}<small>/${C.extras.length}</small></div><div class="numero__apoio">${tem < C.extras.length ? `<span class="chip chip--falta">${ico("cadeado")}Faltan ${C.extras.length - tem}</span>` : '<span class="chip chip--ok">Completo</span>'}</div></a>
        <a class="numero" href="#generador"><div class="numero__topo"><span class="numero__rotulo">Generador 360</span>${ico("gerador")}</div><div class="numero__valor">${EU.gerador ? "Activo" : "IA"}</div><div class="numero__apoio">${EU.gerador ? '<span class="chip chip--ok">Sin límite</span>' : gratisRestam() ? `<span class="chip chip--azul">${gratisRestam()} gratis</span>` : `<span class="chip chip--azul">${ico("cadeado")}Desbloquear</span>`}</div></a>
      </div>
      <div class="inicio-pilha">
        <section class="caixa gera-home"><div>${galeria(260)}</div>
          <div class="gera-home__txt"><span class="slide__marca">${ico("gerador")}Generador 360</span><h2>Crea diseños con tu propia foto</h2>
          <p>Sube la foto de tu cliente y recibe el diseño listo para grabar en el vaso. Mira algunos ejemplos.</p>
          ${EU.gerador ? btn("Crear un diseño", "#generador", "escuro", "gerador") : gratisRestam() ? btn(`Probar gratis (${gratisRestam()} diseños)`, "#generador", "escuro", "gerador") : btnComprar(C.generador, "Desbloquear por " + C.generador.preco)}</div></section>
        <section class="temas-home"><div class="caixa__topo"><h2>Temas más pedidos</h2><a class="caixa__link" href="#disenos">Ver los ${C.temas.length + C.pastas.length} temas ${ico("dir")}</a></div>
          <div class="cartoes">${C.temas.slice(0, 4).map(cartaoTema).join("")}</div></section>
      </div>
      ${rodape()}`;
  },

  disenos() {
    return cab("Mis diseños", "Más de 600 diseños 360° organizados por tema. Abre la carpeta y descarga lo que necesites.",
      btn("Abrir el pack completo", C.packCompleto, "escuro", "abrir", EXT))
    + `<section><div class="caixa__topo"><h2>Temas destacados</h2></div><div class="cartoes">${C.temas.map(cartaoTema).join("")}</div></section>
      <section class="caixa"><div class="caixa__topo"><h2>Todas las carpetas</h2><small id="conta-pastas">${C.temas.length + C.pastas.length} temas</small></div>
        <div class="filtro">${ico("busca")}<input type="search" id="filtro" placeholder="Filtrar: fútbol, Marvel, infantil…" aria-label="Filtrar temas"></div>
        <div class="pastas" id="pastas" style="margin-top:8px">${[...C.temas, ...C.pastas].map(([n, id]) => `<a class="pasta" href="${DRIVE(id)}" ${EXT} data-nome="${esc(norm(n))}">${ico("disenos")}<span>${esc(n)}</span>${ico("abrir")}</a>`).join("")}</div>
        <p class="vazio" id="sem-pastas" hidden>No hay un tema con ese nombre. Prueba con otra palabra o abre el pack completo.</p></section>
      <p class="nota"><b>¿Cómo descargo?</b> En el celular, abre la carpeta, toca los 3 puntos y "Descargar". En la computadora, clic derecho en la carpeta y "Descargar". Drive la entrega en un archivo ZIP.</p>
      ${rodape()}`;
  },

  bonos() {
    return cab("Tus bonos", 'Valen <span class="destaque-txt">US$ 33,40</span> por separado y hoy son <span class="destaque-verde">tuyos gratis</span>, incluidos en tu compra.')
    + `<div class="cartoes cartoes--3">${C.bonos.map(b => `<a class="cartao" href="${b.link}" ${EXT}><div class="cartao__foto"><img src="img/${b.img}.webp?v=${VER}" alt="" loading="lazy"></div>
        <div class="cartao__corpo"><h3>${esc(b.titulo)}</h3><p>${esc(b.texto)}</p>
        <div class="cartao__pe"><span style="display:flex;align-items:center;gap:8px"><span class="valor-riscado"><s>${b.valor}</s></span><span class="gratis">GRATIS</span></span><span class="abrir">Abrir ${ico("abrir")}</span></div></div></a>`).join("")}</div>${rodape()}`;
  },

  extras() {
    const falta = extrasFalta();
    return cab("Extras", falta.length ? `Tienes <span class="destaque-txt">${extrasTem().length} de ${C.extras.length}</span>. Desbloquea las que faltan desde <span class="destaque-verde">US$ 2,90</span> y vende más con tu láser.` : "Tienes todas las herramientas. Ábrelas cuando quieras.")
    + `<div class="cartoes cartoes--5">${[...extrasTem(), ...falta].map(cartaoExtra).join("")}</div>${rodape()}`;
  },

  ayuda() {
    const passo = (n, t, d) => `<div class="passo"><div class="passo__n">0${n}</div><h3>${t}</h3><p>${d}</p></div>`;
    return cab("Cómo grabar tus diseños", "La guía rápida para pasar del archivo al vaso sin desperdiciar piezas.")
    + `<div class="passos">${passo(1, "Descarga y descomprime", "Abre el ZIP en tu computadora. Usa SVG si tu programa lo acepta; si no, PNG.")}
        ${passo(2, "Importa en tu programa", "En LightBurn: Archivo, Importar. Mantén el candado de proporción activado.")}
        ${passo(3, "Ajusta el ancho al vaso", "Ancho del diseño = diámetro del vaso × 3,1416. Vaso de 7,5 cm: 23,6 cm.")}
        ${passo(4, "Configura el rotativo", "Pon el diámetro real del vaso, medido con regla.")}
        ${passo(5, "Haz una prueba", "Graba un cuadrito en una pieza de prueba antes del vaso del cliente.")}</div>
      <div class="grade grade--2"><section class="caixa"><div class="caixa__topo"><h2>Preguntas frecuentes</h2></div>
        ${[["No puedo descargar la carpeta de Drive", "Si Drive dice que hay muchas descargas, espera unos minutos o descarga por subcarpetas. En el celular, usa la app de Google Drive."],
           ["¿Qué formato uso: SVG, PNG o DXF?", "SVG es el mejor: es vector y no pierde calidad al cambiar el tamaño. PNG sirve para cualquier programa. DXF es para corte en MDF."],
           ["¿Puedo vender los vasos grabados?", "Sí. Los diseños son para que grabes y vendas tus vasos y termos. Lo que no puedes es revender los archivos."],
           ["El grabado sale muy oscuro o empastado", "Baja los DPI (empieza en 254), sube la velocidad y aclara la imagen 10 a 20 %. Haz una prueba de material."],
           ["¿Qué foto sirve para el Generador 360?", "Una foto clara, con buena luz y la cara bien visible. Mejor la original del celular que una captura de pantalla."]]
          .map(([q, r]) => `<details><summary>${q}${ico("mais")}</summary><p>${r}</p></details>`).join("")}</section>
        <section class="caixa"><div class="caixa__topo"><h2>¿Termo pintado o acero?</h2></div>
          <p style="color:var(--muted);font-size:13.5px;margin-bottom:12px">Mira si el láser deja la marca más clara o más oscura que el material.</p>
          <div class="regra"><div style="background:var(--termo);color:#fff"><b>Más clara</b><span style="color:#b9c6da">Termo pintado, vidrio, pizarra. El láser quita la pintura y aparece el metal.</span></div>
            <div style="background:#f6efe3"><b>Más oscura</b><span style="color:var(--ink-2)">Madera, MDF, cuero, acero con láser de fibra.</span></div></div>
          <p class="nota">El Generador 360 entrega un PNG 360° que da la vuelta completa al vaso. Haz una prueba antes de grabar la pieza del cliente.</p></section></div>${rodape()}`;
  },

  generador() {
    if (!podeGerar()) return gratisBarra() + galeriaBox("Tus diseños") + ofertaGera()
      + `      <section><div class="caixa__topo"><h2>Así funciona</h2></div><div class="passos">
        <div class="passo"><div class="passo__n">01</div><h3>Sube la foto</h3><p>Desde tu celular o tu computadora.</p></div>
        <div class="passo"><div class="passo__n">02</div><h3>Toca "Generar"</h3><p>La IA dibuja la foto en estilo grabado, con alto contraste.</p></div>
        <div class="passo"><div class="passo__n">03</div><h3>Descarga y graba</h3><p>Abres el archivo en LightBurn y grabas.</p></div></div></section>
      <section><div class="caixa__topo"><h2>Más ejemplos</h2></div><div class="grade grade--3">
        ${EXEMPLOS.slice(1, 6).map(([n, f, g]) => `<div class="caixa"><div class="caixa__topo"><h2>${n}</h2></div>${antesDepois(f, g, 320)}</div>`).join("")}
        <div class="caixa" style="display:flex;flex-direction:column;justify-content:center;gap:12px"><h3 style="font-size:1.2rem">¿Listo para cobrar más por cada vaso?</h3><p style="color:var(--muted);font-size:14px">Un vaso con la foto del cliente vale mucho más que un diseño genérico.</p>${btnComprar(C.generador, "Desbloquear por " + C.generador.preco)}</div></div></section>
      ${rodape()}`;

    return (EU.gerador ? `<section class="gera-hero"><img class="gera-hero__img" src="img/carga-copo.webp?v=${VER}" alt="">
      <div class="gera-hero__txt"><span class="gera-hero__marca">${ico("coroa")}Generador 360 · IA</span><h1>Tu foto, grabada en un vaso</h1>
        <p>Sube una foto, elige el estilo y recibe el diseño 360° listo para tu láser. Crea todos los que quieras.</p></div></section>` : gratisBarra())
    + `    <div class="etapas" id="etapas"><div data-s="1"><i>1</i>Tu foto</div><hr><div data-s="2"><i>2</i>Genera</div><hr><div data-s="3"><i>3</i>${EU.gerador ? "Descarga" : "Míralo"}</div></div>
      <div class="ferramenta${res || gerando ? "" : " vazia"}" id="ferramenta" style="margin-top:14px">
        <section class="caixa"><div class="caixa__topo"><h2>Tu foto</h2></div>
          <label class="subir" id="subir" tabindex="0"><input type="file" accept="image/*" id="arquivo" hidden>${ico("subir")}
            <b>Sube o arrastra una foto</b><small>JPG o PNG · persona, pareja, familia o mascota</small></label>
          <div class="foto-sel" id="foto-sel" hidden><img id="foto-img" alt="Tu foto"><button id="btn-trocar">Cambiar</button></div>
          <div class="estilos" role="radiogroup" aria-label="Estilo del diseño"><b>Elige el estilo</b>
            ${ESTILOS.map(([k, n, d]) => `<button role="radio" data-estilo="${k}" aria-checked="${k === estilo}">${k === "personalizado" ? "" : `<img src="img/estilo-${k}.webp?v=${VER}" alt="" loading="lazy">`}<span><b>${n}</b><small>${d}</small></span></button>`).join("")}
            <label class="pedido" id="pedido-box" ${estilo === "personalizado" ? "" : "hidden"}><span>¿Qué escenario quieres alrededor de la foto?</span>
              <textarea id="pedido" maxlength="200" rows="3" placeholder="Ej.: un taller mecánico con herramientas y autos clásicos">${esc(pedido)}</textarea></label></div>
          <button class="btn btn-escuro btn-bloco" id="btn-gerar" style="margin-top:12px" disabled><span>Generar diseño</span><span class="btn__ico">${ico("gerador")}</span></button>
          <div class="erro" id="erro-gen" role="alert" hidden></div>
          <div class="dicas">
            <div class="sim">${ico("ok")}Buena luz y la cara bien visible</div><div class="sim">${ico("ok")}La foto original del celular</div>
            <div class="nao">${ico("x")}Fotos borrosas, oscuras o muy lejos</div><div class="nao">${ico("x")}Capturas de pantalla o con filtros</div></div></section>
        <section class="caixa painel-res"><div class="caixa__topo"><h2>Tu diseño</h2><small id="res-info"></small></div>
          <div class="estado-vazio" id="vazio"><p><b>Tu diseño 360° aparece aquí.</b><br>Sube la foto, elige el estilo y toca "Generar diseño".</p></div>
          <div class="carregando" id="carregando" hidden>${anel(150)}
            <h3>Tu diseño se está creando,<br>espera unos segundos</h3><p class="sub-ia" id="etapa-txt"></p>
            <ol class="etapas-ia" id="etapas-ia">${ETAPAS.map(t => `<li>${t}</li>`).join("")}</ol><div class="pontos"><i></i><i></i><i></i></div></div>
          <div id="resultado" hidden>
            <div class="res360"><figure class="mock360"><div class="copo3d" id="copo3d" aria-label="Tu diseño en un vaso girando en 3D"></div><figcaption>Así queda en el vaso · arrastra para girar</figcaption></figure>
              <figure class="arte360"><canvas id="c-arte"></canvas><figcaption>Diseño 360°: da la vuelta completa al vaso</figcaption></figure></div>
            <div class="descargas" id="descargas"></div>
            <button class="btn btn-vazado btn-bloco" id="btn-outra" style="margin-top:8px"><span>Otra versión de la misma foto</span><span class="btn__ico">${ico("refazer")}</span></button>
            <p class="nota">Abre el PNG en LightBurn, ajusta el ancho a la vuelta de tu vaso y graba. Haz una prueba antes de grabar la pieza del cliente.</p>
          </div></section>
      </div>
      ${galeriaBox("Tus diseños")}
      ${rodape()}`;
  },
};
const rodape = () => `<p class="rodape">Pack 360 Láser Pro · ¿Necesitas ayuda? <a href="${C.suporte.link}" ${EXT}>Escríbenos por WhatsApp: ${C.suporte.numero}</a></p>`;

function irPara() {
  let r = location.hash.slice(1);
  if (!TELAS[r]) r = "inicio";
  clearInterval(timerVitrine);
  $("#conteudo").innerHTML = TELAS[r]();
  evento("tela", r);
  $$("[data-rota]").forEach(a => a.dataset.rota === r ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("#trilha").innerHTML = `<span>Mi pack</span>${ROTAS[r][0]}`;
  document.title = ROTAS[r][0] + " · Mi Pack 360";
  window.scrollTo(0, 0);
  if (r === "ayuda") marcarProg("guia");
  if (r === "generador" && !EU.gerador) marcarProg("gerador");
  marcarCarregadas();
  if (r === "inicio") ligarVitrine();
  if (r === "disenos") ligarFiltro();
  if (r === "generador" && $("#subir")) ligarGerador();   // vale também para a prova grátis
  if (r === "generador") carregarGaleria();              // galeria das artes do cliente (com ou sem grátis)
}
function ligarFiltro() {
  $("#filtro").addEventListener("input", e => {
    const q = norm(e.target.value.trim()); let n = 0;
    $$("#pastas [data-nome]").forEach(a => { const ok = a.dataset.nome.includes(q); a.hidden = !ok; n += ok; });
    $("#sem-pastas").hidden = n > 0; $("#conta-pastas").textContent = n + " temas";
  });
}

/* ---------- sessão ---------- */
async function api(url, corpo) {
  const r = await fetch(url, corpo ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) } : {});
  return { st: r.status, j: await r.json().catch(() => ({})) };
}
function carga(mostrar, txt) { if (txt) $("#carga-txt").textContent = txt; $("#carga").classList.toggle("some", !mostrar); }
/* ---------- registro de uso (histórico de acessos no admin) ---------- */
const evento = (tipo, alvo) => fetch("/api/evento", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo, alvo }) }).catch(() => {});
// 1 "ativo" por minuto só com a tela aberta e visível = tempo de uso
setInterval(() => { if (EU && document.visibilityState === "visible") evento("ativo"); }, 60000);
// links que saem do painel (pastas do Drive, bônus, checkout, WhatsApp)
document.addEventListener("click", e => {
  const a = e.target.closest("a[href^='http']"); if (!a || !EU) return;
  evento("abrir", `${a.textContent.trim().replace(/\s+/g, " ").slice(0, 80)} | ${a.href}`);
}, true);
// Microsoft Clarity: grava a sessão (vídeo da tela, cliques) com o e-mail do cliente. ID em conteudo.js.
// Carrega já na tela de login (grava a tentativa também); depois do login, marca a gravação com o e-mail.
function ligarClarity(email) {
  if (!C.clarity) return;
  if (!window.clarity) (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, "clarity", "script", C.clarity);
  if (email) { window.clarity("identify", email); window.clarity("set", "email", email); }
}
function abrirApp(eu) {
  EU = { ...eu, produtos: eu.produtos || [] };
  ligarClarity(EU.email);
  montarCasca(); atualizarPilula();
  $("#login").hidden = true; $("#app").hidden = false;
  irPara(); setTimeout(() => carga(false), 300);
  setTimeout(() => (window.requestIdleCallback || setTimeout)(preCarregar), 1500);
}
async function sair() { await api("/api/sair").catch(() => {}); location.hash = ""; location.reload(); }
$("#selos-login").innerHTML = `<span>${ico("escudo")}Acceso seguro</span><span>${ico("celular")}Celular y PC</span>`;
$("#btn-entrar").insertAdjacentHTML("beforeend", `<span class="btn__ico">${ico("seta")}</span>`);
$("#form-login").addEventListener("submit", async e => {
  e.preventDefault();
  const email = $("#email").value.trim(), b = $("#btn-entrar"), er = $("#erro-login");
  er.hidden = true;
  if (!/^\S+@\S+\.\S+$/.test(email)) { er.textContent = "Escribe un correo válido, por ejemplo: maria@gmail.com"; er.hidden = false; return; }
  b.disabled = true;
  try {
    const { st, j } = await api("/api/entrar", { email });
    if (st === 200) { carga(true, "Abriendo tu pack…"); return setTimeout(() => abrirApp(j), 600); }
    er.textContent = st === 404
      ? "No encontramos una compra con este correo. Revisa que sea el mismo del pago (mira el correo de confirmación). Si acabas de comprar, espera 2 minutos y vuelve a intentar."
      : "No pudimos entrar ahora. Intenta de nuevo en un momento.";
  } catch { er.textContent = "Sin conexión. Revisa tu internet e intenta de nuevo."; }
  er.hidden = false; b.disabled = false;
});
window.addEventListener("hashchange", () => EU && irPara());
document.addEventListener("click", e => { if (EU && e.target.closest('a[href*="drive.google.com"]')) marcarProg("carpeta"); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ex]"); if (!b) return;
  const g = b.closest(".galeria"), [, f, gr] = EXEMPLOS[+b.dataset.ex];
  g.querySelector(".ad").outerHTML = antesDepois(f, gr, +g.dataset.mw);
  g.querySelectorAll("[data-ex]").forEach(x => x.setAttribute("aria-pressed", x === b));
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-pendente]"); if (!b) return;
  aviso(`El enlace de compra de "${b.dataset.pendente}" estará disponible muy pronto.`);
});
function aviso(t) {
  let a = $("#aviso"); if (!a) { a = document.createElement("div"); a.id = "aviso"; a.className = "aviso"; a.setAttribute("role", "status"); document.body.append(a); }
  a.textContent = t; a.classList.add("on"); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove("on"), 3200);
}
// baixa em segundo plano as imagens das outras telas (depois o clique abre na hora)
function preCarregar() {
  const lista = [...C.bonos.map(b => b.img), ...C.extras.map(x => x.arte || x.banner + "-m"), ...C.temas.map(t => t[2]),
    ...EXEMPLOS.flatMap(e => [e[1], e[2]]), "banner-generador-m"].map(n => `img/${n}.webp?v=${VER}`);
  let i = 0;
  const proximo = () => { if (i >= lista.length) return; const im = new Image(); im.onload = im.onerror = proximo; im.src = lista[i++]; };
  for (let k = 0; k < 3; k++) proximo();   // 3 por vez para não travar a tela atual
}

// imagem aparece suave quando termina de baixar (até lá fica a prévia desfocada)
document.addEventListener("load", e => { if (e.target.tagName === "IMG") e.target.classList.add("ok"); }, true);
function marcarCarregadas() { $$("img").forEach(i => i.complete && i.naturalWidth && i.classList.add("ok")); }
// sem zoom no celular (pinça e toque duplo)
["gesturestart", "gesturechange"].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
let ultimoToque = 0;
document.addEventListener("touchend", e => {
  const t = Date.now();
  if (t - ultimoToque < 300 && !e.target.closest("input, textarea")) e.preventDefault();
  ultimoToque = t;
}, { passive: false });

/* ---------- Generador ---------- */
const ETAPAS = ["Analizando tu foto", "Dibujando el escenario 360°", "Cerrando la vuelta del vaso", "Preparando tu archivo para el láser"];
// [chave, nome, descrição]. Os textos que vão para a IA ficam no servidor (ESTILOS em servidor.js).
const ESTILOS = [["tierno", "Tierno", "Flores, luna y estrellas"], ["romantico", "Romántico", "Rosas, corazones y pájaros"],
  ["navidad", "Navidad", "Nieve, pinos y regalos"], ["naturaleza", "Naturaleza", "Montañas, bosque y río"], ["elegante", "Elegante", "Franja sobre fondo negro"],
  ["personalizado", "Personalizado", "Escribe tu idea y la IA crea el escenario"]];
// tamanho final do PNG: cenário = volta inteira (Colección 360); elegante = faixa 3:1 (Leão_360)
const FINAL = { elegante: [3000, 1000], outro: [3000, 1600] };
let foto = null, estilo = "tierno", pedido = "", res = null, gerando = false, timerEtapas = null;
// barra das pruebas grátis (quem ainda não comprou)
const gratisBarra = () => { const n = EU.pruebas || 0, u = Math.min(n, EU.usadas || 0);
  return `<section class="pruebas" id="gratis"><div class="pruebas__topo"><span class="gera-hero__marca">${ico("coroa")}Generador 360 · Prueba gratis</span>
    <b>${n - u > 0 ? `Te quedan ${n - u} de ${n} diseños gratis` : "Usaste tus diseños gratis"}</b></div>
    <div class="pruebas__barra" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${u}">${Array.from({ length: n }, (_, k) => `<i${k < u ? ' class="usada"' : ""}></i>`).join("")}</div>
    <p>${n - u > 0 ? "Crea tu diseño gratis y míralo girando en el vaso. Si te gusta, lo desbloqueas y descargas el PNG listo para tu láser, <b>con diseños ilimitados</b>."
      : "Tus diseños están guardados aquí abajo. Desbloquea el Generador 360 para descargarlos en PNG y crear <b>todos los que quieras</b>."}</p></section>`; };
// galeria das artes do cliente (guardadas no servidor). Quem não comprou vê com marca d'água; baixar leva ao checkout.
const galeriaBox = titulo => `<section class="caixa galeria360" id="galeria360" hidden><div class="caixa__topo"><h2>${titulo}</h2><small id="galeria-info"></small></div><div class="galeria360__grade" id="galeria-grade"></div></section>`;
async function carregarGaleria() {
  const box = $("#galeria360"); if (!box) return;
  const { st, j } = await api("/api/mis-artes").catch(() => ({}));
  if (st !== 200 || !j.artes.length) return;
  const nome = Object.fromEntries(ESTILOS.map(([k, n]) => [k, n]));
  $("#galeria-grade").innerHTML = j.artes.map(a => `<figure><canvas data-arte="${a.id}"></canvas><figcaption><span><b>${nome[a.estilo] || "Diseño"}</b><small>${new Date(a.t).toLocaleDateString()}</small></span>
    <button class="btn btn-verde" ${EU.gerador ? `data-baixar-arte="${a.id}"` : 'data-desbloquear="gerador"'}><span>Descargar PNG</span><span class="btn__ico">${ico("baixar")}</span></button></figcaption></figure>`).join("");
  $("#galeria-info").textContent = `${j.artes.length} ${j.artes.length === 1 ? "diseño" : "diseños"}`;
  box.hidden = false;
  for (const a of j.artes) { // miniatura leve (900 px) com a mesma marca d'água da tela
    const r = await processar(`/api/arte?id=${a.id}`, a.estilo, !EU.gerador, 900);
    const c = $(`[data-arte="${a.id}"]`); if (c) desenharArte(c, r);
  }
  $$("[data-baixar-arte]").forEach(b => b.onclick = async () => {
    const id = b.dataset.baixarArte, r = await processar(`/api/arte?id=${id}`, id.split("-")[1], false);
    const blob = await new Promise(ok => r.png.toBlob(ok, "image/png")), x = document.createElement("a");
    x.href = URL.createObjectURL(blob); x.download = `pack360-diseno-360-${id}.png`; document.body.append(x); x.click(); x.remove();
  });
}
const historico = [];
const nomeBase = () => "pack360-diseno-" + new Date().toISOString().slice(0, 16).replace(/\D/g, "");

function ligarGerador() {
  const zona = $("#subir"), inp = $("#arquivo");
  zona.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inp.click(); } });
  ["dragenter", "dragover"].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.add("arrastando"); }));
  ["dragleave", "drop"].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.remove("arrastando"); }));
  zona.addEventListener("drop", e => carregarFoto(e.dataTransfer.files[0]));
  inp.addEventListener("change", e => { carregarFoto(e.target.files[0]); e.target.value = ""; });
  $("#btn-trocar").onclick = () => inp.click();
  $("#btn-gerar").onclick = gerar;
  $("#btn-outra").onclick = gerar;
  $$("[data-estilo]").forEach(b => b.onclick = () => {
    estilo = b.dataset.estilo; $$("[data-estilo]").forEach(x => x.setAttribute("aria-checked", x === b));
    $("#pedido-box").hidden = estilo !== "personalizado"; if (estilo === "personalizado") $("#pedido").focus();
  });
  $("#pedido").oninput = e => { pedido = e.target.value; };
  if (foto) mostrarFoto();
  if (res) mostrarResultado();
  if (gerando) { estado("carregando"); etapa(2); }
  desenharHistorico(); passos();
}
function passos() {
  const p = !foto ? 1 : !res ? 2 : 3;
  $$("#etapas [data-s]").forEach(d => { const n = +d.dataset.s; d.className = n < p || (n === 3 && res?.baixou) ? "feito" : n === p ? "atual" : ""; });
}
function etapa(k) {
  const lis = $$("#etapas-ia li"); if (!lis.length) return;
  lis.forEach((li, i) => li.className = i < k ? "feita" : i === k ? "ativa" : "");
  $("#etapa-txt").textContent = k < ETAPAS.length ? ETAPAS[k] + "…" : "¡Listo!";
}
function mostrarErro(t) { const e = $("#erro-gen"); if (e) { e.textContent = t; e.hidden = false; e.scrollIntoView({ behavior: "smooth", block: "center" }); } }
function mostrarFoto() { $("#foto-img").src = foto; $("#foto-sel").hidden = false; $("#subir").hidden = true; $("#btn-gerar").disabled = gerando; passos(); }
function carregarFoto(f) {
  if (!f) return;
  $("#erro-gen").hidden = true;
  if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)) return mostrarErro("Ese archivo no es una foto. Usa una imagen JPG o PNG.");
  const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => {
    const k = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    foto = c.toDataURL("image/jpeg", 0.88);
    URL.revokeObjectURL(url); mostrarFoto();
  };
  img.onerror = () => { URL.revokeObjectURL(url); mostrarErro("No pudimos abrir esta foto. Prueba con una imagen JPG o PNG (en iPhone, compártela como JPG)."); };
  img.src = url;
}
function estado(q) { $("#ferramenta")?.classList.toggle("vazia", q === "vazio"); $("#vazio").hidden = q !== "vazio"; $("#carregando").hidden = q !== "carregando"; $("#resultado").hidden = q !== "resultado"; }
async function gerar() {
  if (!foto || gerando) return;
  if (estilo === "personalizado" && pedido.trim().length < 3) { $("#pedido-box").hidden = false; $("#pedido").focus(); return mostrarErro("Escribe qué escenario quieres alrededor de la foto."); }
  gerando = true; $("#erro-gen").hidden = true; estado("carregando");
  const botoes = ["#btn-gerar", "#btn-outra", "#btn-trocar"];
  botoes.forEach(b => $(b) && ($(b).disabled = true));
  let k = 0; etapa(0); clearInterval(timerEtapas);
  timerEtapas = setInterval(() => { if (k < 2) etapa(++k); }, 4500);
  if (innerWidth < 900) $("#carregando").scrollIntoView({ behavior: "smooth", block: "center" });
  let erro = null;
  try {
    const { st, j } = await api("/api/generar", { foto, estilo, pedido });
    clearInterval(timerEtapas);
    if (st === 200) {
      etapa(3); await new Promise(r => setTimeout(r, 60));
      const r = await processar(j.imagem, j.estilo, j.prueba);
      EU.usadas = j.usadas ?? EU.usadas + 1;
      atualizarPilula(); if ($("#gratis")) $("#gratis").outerHTML = gratisBarra();
      etapa(4); await new Promise(r => setTimeout(r, 450));
      historico.unshift(r); if (historico.length > 12) historico.pop();
      res = r;
    } else erro = {
      400: "Revisa la foto y, si elegiste Personalizado, escribe tu idea.", 401: "Tu sesión terminó. Sal y vuelve a entrar con tu correo.", 403: "Usaste tus diseños gratis. Desbloquea el Generador 360 para crear y descargar todos los que quieras.",
      413: "La foto es muy pesada. Prueba con otra.", 429: "Llegaste al máximo de diseños por hoy. Vuelve mañana para seguir creando.",
    }[st] || "No pudimos crear el diseño ahora. Intenta de nuevo en unos minutos (este intento no cuenta).";
  } catch { erro = "Se perdió la conexión. Revisa tu internet e intenta de nuevo."; }
  clearInterval(timerEtapas); gerando = false;
  if (!erro) marcarProg("gerador");
  if (!$("#resultado")) return;
  botoes.forEach(b => $(b) && ($(b).disabled = false));
  if (erro) { estado(res ? "resultado" : "vazio"); mostrarErro(erro); return; }
  mostrarResultado(); carregarGaleria();
  if (innerWidth < 900) $("#resultado").scrollIntoView({ behavior: "smooth", block: "start" });
}
// Arte da IA -> PNG final. Cenário: recorta o meio até 1,875:1. Elegante: completa as laterais com preto até 3:1 (nunca corta).
async function processar(dataUrl, est, prueba, largura = 3000) {
  const img = new Image(); img.src = dataUrl; await img.decode();
  const [W, H] = (FINAL[est] || FINAL.outro).map(v => Math.round(v * largura / 3000)), iw = img.naturalWidth, ih = img.naturalHeight;
  const c = document.createElement("canvas"); c.width = W; c.height = H; const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  const k = est === "elegante" ? H / ih : Math.max(W / iw, H / ih);
  ctx.fillStyle = est === "elegante" ? "#000" : "#fff"; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(img, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
  const t = document.createElement("canvas"); t.width = 128; t.height = Math.round(128 * H / W); t.getContext("2d").drawImage(c, 0, 0, t.width, t.height);
  return { w: W, h: H, png: c, prueba, estilo: est, miniatura: t.toDataURL("image/jpeg", .7) };
}
// prueba grátis: a tela mostra a arte com marca d'água; o PNG limpo só depois da compra
const vistaArte = () => desenharArte($("#c-arte"), res);
function desenharArte(c, res) {
  c.width = res.w; c.height = res.h; const ctx = c.getContext("2d");
  ctx.drawImage(res.png, 0, 0);
  if (!res.prueba) return;
  ctx.save(); ctx.translate(res.w / 2, res.h / 2); ctx.rotate(-0.35);
  // branco com contorno preto: aparece no desenho preto e branco e no fundo preto do elegante
  ctx.font = `900 ${Math.round(res.h / 9)}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineJoin = "round"; ctx.lineWidth = res.h / 90; ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.fillStyle = "rgba(255,255,255,.75)";
  const T = "PRUEBA · PACK 360", passo = ctx.measureText(T).width * 1.35;
  for (let y = -res.h, k = 0; y <= res.h; y += res.h / 2.6, k++)
    for (let x = -res.w + (k % 2) * passo / 2; x <= res.w; x += passo) { ctx.strokeText(T, x, y); ctx.fillText(T, x, y); }
  ctx.restore();
}
// Copo 3D girando (o mesmo copo 473 ml do site de vendas: Three.js r128 + RoomEnvironment, carregados só quando a arte aparece).
// A arte vira a textura: claro = aço (o laser tira a tinta), escuro = tinta preta. Dá a volta inteira; a emenda fica atrás.
// A arte mantém a proporção: largura = volta do copo; o que passa da altura do corpo é cortado (igual no copo de verdade).
const TRES = ["https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/environments/RoomEnvironment.js"];
const COPO3D = { rTopo: .985, rBase: .82, altura: 2.3, giro: .008 }; // medidas do corpo (iguais às do site) e velocidade
let copo3d = null;
const carregarScript = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
async function vistaCopo3d() {
  const box = $("#copo3d"); if (!box) return;
  try { if (!window.THREE) await carregarScript(TRES[0]); if (!THREE.RoomEnvironment) await carregarScript(TRES[1]); }
  catch { box.closest("figure").hidden = true; return; }
  if (!copo3d || !box.contains(copo3d.canvas)) copo3d = montarCopo3d(box);
  if (!copo3d) { box.closest("figure").hidden = true; return; }
  copo3d.arte(res.png);
}
function montarCopo3d(box) {
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return null; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  box.append(R.domElement);
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(R);
  scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 60);
  const luz = (cor, i, x, y, z) => { const l = new THREE.DirectionalLight(cor, i); l.position.set(x, y, z); scene.add(l); };
  luz(0xffffff, 1.2, 3, 4, 6); luz(0x1fa2ff, 1.6, -5, 1.5, -3); luz(0x1fa2ff, .9, 5, 0, -2);
  const seg = 128, TAU = Math.PI * 2, { rTopo, rBase, altura } = COPO3D;
  const aco = new THREE.MeshStandardMaterial({ color: 0x9aa1aa, metalness: 1, roughness: .16, envMapIntensity: .95 });
  const tampa = new THREE.MeshStandardMaterial({ color: 0x101216, metalness: .2, roughness: .35 });
  const corpo = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .72, envMapIntensity: .3 });
  const g = new THREE.Group(), add = (geo, mat, y) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; g.add(o); return o; };
  add(new THREE.CylinderGeometry(rTopo, rBase, altura, seg, 1, true, -Math.PI, TAU), corpo, 0); // -π: o meio da arte fica de frente
  add(new THREE.CylinderGeometry(rBase, .8, .34, seg), aco, -1.32); add(new THREE.CylinderGeometry(1.0, rTopo, .3, seg), aco, 1.3);
  add(new THREE.CylinderGeometry(.99, 1.0, .1, seg), tampa, 1.5); add(new THREE.CylinderGeometry(.18, .18, .03, 40), aco, 1.56).position.z = .6;
  scene.add(g);
  const tam = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h;
    cam.position.set(0, .15, Math.max(7.4, 2.6 / (2 * Math.tan(14 * Math.PI / 180) * cam.aspect))); cam.lookAt(0, .05, 0); cam.updateProjectionMatrix(); };
  new ResizeObserver(tam).observe(box); tam();
  let arrasto = false, lx = 0, visivel = true, vel = COPO3D.giro;
  box.addEventListener("pointerdown", e => { arrasto = true; lx = e.clientX; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointermove", e => { if (!arrasto) return; g.rotation.y += (e.clientX - lx) * .012; lx = e.clientX; });
  const solta = () => { arrasto = false; }; box.addEventListener("pointerup", solta); box.addEventListener("pointercancel", solta);
  new IntersectionObserver(([e]) => visivel = e.isIntersecting).observe(box);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) vel = 0;
  const loop = () => { if (!box.isConnected) return R.dispose(); requestAnimationFrame(loop); if (!visivel) return;
    if (!arrasto) g.rotation.y += vel; R.render(scene, cam); };
  loop();
  // textura na proporção da volta do copo; a arte ocupa a largura toda e fica centralizada na altura
  const volta = Math.PI * (rTopo + rBase), tw = 2048, th = Math.round(tw * altura / volta);
  return { canvas: R.domElement, arte(fonte) {
    const c = document.createElement("canvas"); c.width = tw; c.height = th; const x = c.getContext("2d");
    x.fillStyle = "#000"; x.fillRect(0, 0, tw, th); const h = tw * fonte.height / fonte.width; x.drawImage(fonte, 0, (th - h) / 2, tw, h);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy();
    corpo.map?.dispose(); corpo.map = t; corpo.metalnessMap = t; corpo.needsUpdate = true; g.rotation.y = 0;
  } };
}
function mostrarResultado() {
  vistaArte(); vistaCopo3d(); desenharDescargas();
  estado("resultado"); $("#btn-outra").disabled = !foto; $("#res-info").textContent = `${res.w} × ${res.h} px`;
  if (!podeGerar()) { $("#btn-outra").removeAttribute("disabled"); $("#btn-outra").dataset.desbloquear = "gerador"; $("#btn-outra").querySelector("span").textContent = "Crear más diseños"; }
  passos();
}
function desenharHistorico() {
  const box = $("#hist-box"); if (!box) return;
  box.hidden = historico.length < 2;
  $("#historial").innerHTML = historico.map((x, k) => `<button data-k="${k}" aria-pressed="${x === res}" aria-label="Diseño ${k + 1}"><img src="${x.miniatura}" alt=""></button>`).join("");
  $$("#historial button").forEach(b => b.onclick = () => { res = historico[+b.dataset.k]; mostrarResultado(); desenharHistorico(); });
}
function desenharDescargas() {
  // prueba: o mesmo botão de baixar leva direto ao checkout do Generador
  $("#descargas").innerHTML = res.prueba
    ? `<button class="btn btn-verde" data-desbloquear="gerador" style="grid-column:1/-1"><span>Descargar PNG 360°</span><span class="btn__ico">${ico("baixar")}</span></button>`
    : `<button class="btn btn-verde" data-baixar="png" style="grid-column:1/-1"><span>Descargar PNG 360°</span><span class="btn__ico">${ico("baixar")}</span></button>`;
  $$("#descargas [data-baixar]").forEach(x => x.onclick = () => baixar(x));
}
async function baixar(b) {
  if (!res || res.prueba || b.disabled) return;
  const nome = `${nomeBase()}-360-${res.estilo}.png`;
  try {
    const blob = await new Promise(ok => res.png.toBlob(ok, "image/png"));
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    res.baixou = true; passos();
  } catch { mostrarErro("No pudimos preparar el archivo. Intenta de nuevo."); }
}

/* ---------- início ---------- */
ligarClarity();
const mostrarLogin = () => { $("#login").hidden = false; carga(false); };
api("/api/eu").then(({ st, j }) => st === 200 ? abrirApp(j) : mostrarLogin()).catch(mostrarLogin);
