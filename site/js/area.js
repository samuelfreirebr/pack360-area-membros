/* ============================================================
   ÁREA PACK 360: telas, menu, busca, vitrine e Generador.
   Conteúdo (links, textos, preços) fica em conteudo.js.
   ============================================================ */
const C = CONTEUDO;
const VER = 35; // subir quando trocar imagem com o mesmo nome (o navegador baixa a nova)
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
    const selo = r === "generador" ? (EU.gerador ? '<span class="selo-menu selo-menu--novo">IA</span>' : `<span class="selo-menu">${ico("cadeado")}</span>`)
      : r === "bonos" ? '<span class="selo-menu">6</span>'
      : r === "extras" ? `<span class="selo-menu">${extrasTem().length}/${C.extras.length}</span>` : "";
    return `<a class="menu__item" href="#${r}" data-rota="${r}">${ico(i)}<span>${nome}</span>${selo}</a>`;
  };
  $("#nav").innerHTML = `<div><div class="menu__titulo">Mi pack</div>${["inicio", "disenos", "generador"].map(item).join("")}</div>
    <div><div class="menu__titulo">Contenido</div>${["bonos", "extras"].map(item).join("")}</div>
    <div><div class="menu__titulo">Ayuda</div>${item("ayuda")}</div>`;
  $("#menu-criar").innerHTML = `${ico(EU.gerador ? "gerador" : "cadeado")}<span>${EU.gerador ? "Crear diseño con IA" : "Desbloquear Generador"}</span>`;
  const of = $("#menu-oferta");
  if (!EU.gerador) {
    of.hidden = false;
    of.innerHTML = `<div class="mo__visual"><img src="img/banner-generador-m.webp?v=${VER}" alt="Foto convertida en grabado en un vaso"><span class="mo__selo">${ico("coroa")}Premium · IA</span></div>
      <div class="mo__corpo"><b>Tu foto en un vaso grabado</b>
        <ul class="mo__lista"><li>${ico("raio")}Listo para tu láser en 15 s</li><li>${ico("arquivo")}PNG y SVG para LightBurn</li></ul>
        <div class="mo__preco"><s>${C.generador.precoDe}</s><b>${C.generador.preco}</b><small>pago único</small></div>
        ${podeGerar() ? `<a class="mo__btn mo__btn--ouro" href="#generador">Probar gratis${ico("dir")}</a>` : `<button class="mo__btn" data-desbloquear="gerador">¡Sí, quiero agregarlo!${ico("coroa")}</button>`}</div>`;
  } else of.hidden = true;
  const aba = (r, centro) => {
    const [nome, i] = ROTAS[r]; const curto = { generador: "Generador", extras: "Extras" }[r] || nome;
    return `<a href="#${r}" data-rota="${r}"${centro ? ' class="centro"' : ""}>${centro ? `<span class="aba__bolha">${ico(i)}</span>` : ico(i)}<span>${curto}</span></a>`;
  };
  $("#abas").innerHTML = ["inicio", "disenos", "generador", "bonos", "extras"].map(r => aba(r, r === "generador")).join("");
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
const comparar = (a, b, la = "Foto", lb = "Grabado", ar = "2/3", mw = 300) => `<div class="comparar dica-mov" style="--ar:${ar};--mw:${mw}px">
  <img src="img/${b}.webp?v=${VER}" alt="${lb}" loading="lazy"><img class="foto-topo" src="img/${a}.webp?v=${VER}" alt="${la}" loading="lazy">
  <span class="linha"></span><em class="l1">${la}</em><em class="l2">${lb}</em>
  <input type="range" min="0" max="100" value="50" aria-label="Desliza para comparar la foto con el grabado"></div>`;
const anel = t => `<div class="anel" style="--t:${t}px"><svg viewBox="0 0 100 100"><circle class="trilho" cx="50" cy="50" r="46"/><circle class="arco" cx="50" cy="50" r="46"/></svg><img src="img/emblema.webp" alt=""></div>`;
const cartaoTema = ([n, id, img]) => `<a class="cartao cartao--tema" href="${DRIVE(id)}" ${EXT}><div class="cartao__foto"><img src="img/${img}.webp?v=${VER}" alt="" loading="lazy"></div>
  <div class="cartao__corpo"><h3>${esc(n)}</h3><span class="abrir-tema">Abrir carpeta ${ico("abrir")}</span></div></a>`;
// Generador e Calculadora no meio dos temas, com selo (quem não tem cai na janela Desbloquear)
function tilesPagos() {
  const calc = C.extras.find(e => e.chave === "calculadora");
  const tile = (nome, img, selo, pago, abre) => `<${abre.startsWith("data") ? "button" : "a"} class="cartao cartao--tema tile-pago" ${abre}>
    <div class="cartao__foto"><img src="img/${img}.webp?v=${VER}" alt="" loading="lazy"><span class="selo-tile">${selo}</span>${pago ? `<span class="coroa-selo">${ico("coroa")}</span>` : ""}</div>
    <div class="cartao__corpo"><h3>${nome}</h3><span class="abrir-tema">${pago ? "Desbloquear" : "Abrir"} ${ico(pago ? "coroa" : "abrir")}</span></div></${abre.startsWith("data") ? "button" : "a"}>`;
  return tile("Generador 360 con IA", "ejemplo2-vaso", "IA", !podeGerar(), podeGerar() ? 'href="#generador"' : 'data-desbloquear="gerador"')
    + tile("Calculadora de precios", "bump-calculadora", "Para vender", !temExtra(calc), temExtra(calc) ? `href="${calc.link}" ${EXT}` : 'data-desbloquear="calculadora"');
}
// Exemplos do Generador: [nome, foto, grabado, proporção]
const EXEMPLOS = [["Mamá y bebé", "ejemplo2-foto", "ejemplo2-vaso", "2/3"], ["Pareja", "ej-pareja-foto", "ej-pareja-termo", "3/4"],
  ["Mascota", "ej-perro-foto", "ej-perro-termo", "3/4"], ["Persona", "ej-persona-foto", "ej-persona-termo", "4/5"]];
const galeria = (mw = 260) => `<div class="galeria" data-mw="${mw}">${comparar(EXEMPLOS[0][1], EXEMPLOS[0][2], "Foto", "Grabado", EXEMPLOS[0][3], mw)}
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
const podeGerar = () => EU.gerador || EU.usadas < EU.pruebas;
const valor = s => +String(s).replace(/[^\d,]/g, "").replace(",", ".") || 0;
const usd = n => "US$ " + n.toFixed(2).replace(".", ",");

/* ---------- janela Desbloquear (combo já marcado) ---------- */
function itensVenda(foco) {
  const it = [], falta = extrasFalta();
  if (!EU.gerador) it.push({ id: "gerador", titulo: "Generador 360", sub: "Convierte cualquier foto en arte lista para grabar", preco: C.generador.preco, precoDe: C.generador.precoDe, checkout: C.generador.checkout,
    img: "comparar", ben: [["gerador", "Diseños ilimitados con IA"], ["arquivo", "PNG y SVG listos para tu láser"], ["celular", "Desde el celular o la PC"]] });
  const x = falta.find(e => e.chave === foco);
  if (x) it.push({ id: x.chave, titulo: x.titulo, sub: x.texto.split(". ")[0] + ".", preco: x.preco, precoDe: x.precoDe, checkout: x.checkout, img: x.arte, ben: x.beneficios });
  const soma = (EU.gerador ? 0 : valor(C.generador.preco)) + falta.reduce((t, e) => t + valor(e.preco), 0);
  if ((EU.gerador ? 0 : 1) + falta.length > 1 && valor(C.combo.preco) < soma)
    it.push({ id: "combo", titulo: "Todo desbloqueado", sub: `${EU.gerador ? "" : "Generador 360 + "}${falta.length} extras`, preco: C.combo.preco, precoDe: usd(soma), checkout: C.combo.checkout, rec: 1,
      img: "capa-copos", ben: [["coroa", `${EU.gerador ? "" : "Generador 360 + "}todos los extras`], ["moeda", `Ahorras ${usd(soma - valor(C.combo.preco))}`], ["ok", "Acceso inmediato y para siempre"]] });
  return it;
}
function abrirDesbloquear(foco) {
  const it = itensVenda(foco); if (!it.length) return;
  const sel = (it.find(i => i.rec) || it[0]).id;
  const d = $("#desb");
  d.innerHTML = `<form method="dialog" class="desb__corpo"><button class="desb__fechar" value="x" aria-label="Cerrar">${ico("x")}</button>
    <div class="desb__esq"><h2>Desbloquea tu Kit Láser Pro</h2><p class="desb__sub">Elige qué quieres desbloquear.</p>
      <div class="desb__opcoes">${it.map(i => `<label class="desb__op${i.rec ? " rec" : ""}"><input type="radio" name="op" value="${i.id}" ${i.id === sel ? "checked" : ""}>
        <span class="desb__op-txt"><b>${esc(i.titulo)}${i.rec ? ' <span class="selo-rec">Recomendado</span>' : ""}</b><small>${esc(i.sub)}</small></span>
        <span class="desb__op-preco">${i.precoDe ? `<s>${i.precoDe}</s>` : ""}<b>${i.preco}</b></span></label>`).join("")}</div>
      <ul class="desb__lista" id="desb-ben"></ul>
      <button type="button" class="btn btn-verde btn-bloco" id="desb-ir"><span>Desbloquear ahora</span><span class="btn__ico">${ico("coroa")}</span></button>
      <p class="desb__garantia">${ico("escudo")}${C.garantia}</p></div>
    <div class="desb__dir" id="desb-img"></div></form>`;
  const mostrar = id => {
    const op = it.find(i => i.id === id);
    $("#desb-img").innerHTML = op.img === "comparar" ? comparar("ejemplo2-foto", "ejemplo2-vaso", "Foto", "Grabado", "2/3", 230)
      : `<img class="desb__arte" src="img/${op.img}.webp?v=${VER}" alt="">`;
    $("#desb-ben").innerHTML = (op.ben || []).map(([i, t]) => `<li><span>${ico(i)}</span>${esc(t)}</li>`).join("");
  };
  mostrar(sel);
  d.querySelectorAll("input[name=op]").forEach(r => r.addEventListener("change", () => mostrar(r.value)));
  $("#desb-ir").onclick = () => {
    const op = it.find(i => i.id === d.querySelector("input:checked").value);
    if (op.checkout) window.open(op.checkout, "_blank", "noopener");
    else aviso(`El enlace de compra de "${op.titulo}" estará disponible muy pronto.`);
  };
  d.showModal();
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-desbloquear]"); if (!b || !EU) return;
  e.preventDefault(); abrirDesbloquear(b.dataset.desbloquear);
});
$("#desb").addEventListener("click", e => { if (e.target === $("#desb")) $("#desb").close(); });

/* ---------- janela que abre sozinha (estilo Canva): 20 s na área, 1 vez por dia ---------- */
function agendarPopup() {
  if (!itensVenda("").length) return;
  const chave = "p360-popup-" + EU.email, hoje = new Date().toISOString().slice(0, 10);
  try { if (localStorage.getItem(chave) === hoje) return; } catch { return; }
  setTimeout(() => {
    if (gerando || $("#desb").open || $("#busca").open || document.hidden) return;
    try { localStorage.setItem(chave, hoje); } catch {}
    abrirDesbloquear(EU.gerador ? "combo" : "gerador");
  }, 20000);
}

/* ---------- pílula do topo: muda conforme o que o cliente tem ---------- */
function atualizarPilula() {
  const p = $("#pilula"), falta = extrasFalta().length, total = C.extras.length + 2, tem = total - falta - (EU.gerador ? 0 : 1);
  let txt = "", attr = "", rot = "Premium", img = "mini-ejemplo2-vaso", cta = "Ver";
  if (!EU.gerador && EU.usadas < EU.pruebas) { rot = "Gratis para ti"; txt = EU.usadas ? `Te quedan ${EU.pruebas - EU.usadas} diseños con IA` : "Tu primer diseño con IA"; cta = "Probar"; p.href = "#generador"; }
  else if (!EU.gerador) { rot = "Premium · IA"; txt = "Desbloquea el Generador 360"; attr = "gerador"; }
  else if (falta) { rot = "Premium · Kit Láser Pro"; txt = `Completa tu kit · ${tem} de ${total}`; img = "mini-extra-calculadora"; attr = "combo"; }
  p.hidden = !txt; if (!txt) return;
  p.innerHTML = `<img src="img/${img}.webp?v=${VER}" alt=""><span class="pilula__bola">${ico("gerador")}</span><span class="pilula__txt"><small>${ico("coroa")}${rot}</small><b>${txt}</b></span><span class="pilula__cta">${cta}${ico("dir")}</span>`;
  if (attr) { p.href = "#"; p.dataset.desbloquear = attr; } else delete p.dataset.desbloquear;
}

/* ---------- caixa "Tu Kit Láser Pro" ---------- */
function caixaKit() {
  const itens = [["Pack 360 · 600 diseños", true, ""], ["Generador 360", EU.gerador, "gerador"], ...C.extras.map(x => [x.titulo.split(":")[0], temExtra(x), x.chave])];
  const n = itens.filter(i => i[1]).length;
  if (n === itens.length) return "";
  return `<section class="caixa kit"><div class="caixa__topo"><h2>Tu Kit Láser Pro</h2><small>${n} de ${itens.length}</small></div>
    <div class="barra"><span style="width:${Math.round(n / itens.length * 100)}%"></span></div>
    <p class="kit__num">Tienes <b>600 diseños</b>. Con todo: <b class="destaque-verde">+10.600 diseños</b> y la IA para crear los tuyos.</p>
    <div class="kit__itens">${itens.map(([t, ok, k]) => ok ? `<span class="kit__item ok">${ico("ok")}${esc(t)}</span>`
      : `<button class="kit__item" data-desbloquear="${k}">${ico("coroa")}${esc(t)}</button>`).join("")}</div>
    <button class="btn btn-verde" data-desbloquear="combo" style="margin-top:12px"><span>Completar mi kit</span><span class="btn__ico">${ico("coroa")}</span></button></section>`;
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
    <div class="slide__acoes">${btn("Explorar diseños", "#disenos", "claro")}</div></div></article>`);
  if (!EU.gerador) s.push(`<article class="slide slide--falta"><div class="slide__img" style="background-image:url(${LQIP["banner-generador"]})"><picture><source media="(max-width: 900px)" srcset="img/banner-generador-m.webp?v=${VER}"><img src="img/banner-generador.webp?v=${VER}" alt="Foto de mamá y bebé convertida en grabado en un termo"></picture>${selos(C.generador.selos, C.generador.cor)}</div>
    <div class="slide__txt"><span class="slide__marca slide__marca--falta">${ico("cadeado")}Aún no lo tienes · Generador 360</span><h2>Convierte cualquier foto en un <em>diseño para grabar</em></h2>
    <p>Personas, parejas, familias y mascotas. Sube la foto, toca "Generar" y descarga el archivo listo para tu láser.</p>
    ${precoDePor(C.generador.precoDe, C.generador.preco, 1)}<div class="slide__acoes">${podeGerar() ? btn(EU.usadas ? "Seguir probando gratis" : "Probar gratis", "#generador", "claro", "gerador") : ""}${btnComprar(C.generador, "¡Sí, quiero agregarlo!")}</div></div></article>`);
  for (const x of extrasFalta()) s.push(`<article class="slide slide--falta"><div class="slide__img" style="background-image:url(${LQIP[x.banner] || ""})"><picture><source media="(max-width: 900px)" srcset="img/${x.banner}-m.webp?v=${VER}"><img src="img/${x.banner}.webp?v=${VER}" alt="" loading="lazy"></picture>${selos(x.selos || [], x.cor)}</div>
    <div class="slide__txt"><span class="slide__marca slide__marca--falta">${ico("cadeado")}Aún no lo tienes</span><h2 class="h2-bump">${esc(x.titulo)}</h2><p>${esc(x.texto)}</p>
    ${precoDePor(x.precoDe, x.preco, 1)}<div class="slide__acoes">${btnComprar(x, "¡Sí, quiero agregarlo!")}</div></div></article>`);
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
function caixaProgresso() {
  const p = lerProg(); p.entrar = 1;
  const t = [
    ["entrar", "Entra a tu pack", "Ya tienes acceso a todo lo que compraste.", "#inicio"],
    ["carpeta", "Abre tu primera carpeta", "Elige un tema en Mis diseños y descárgalo.", "#disenos"],
    ["guia", "Aprende a grabar en 360°", "Tamaño, rotativo y prueba de material.", "#ayuda"],
    EU.gerador ? ["gerador", "Crea tu primer diseño con IA", "Sube una foto en el Generador 360.", "#generador"]
               : ["gerador", "Conoce el Generador 360", "Tu foto convertida en diseño para grabar.", "#generador"],
  ];
  const n = t.filter(x => p[x[0]]).length;
  return `<section class="caixa"><div class="caixa__topo"><h2>${n === t.length ? "Ya dominas tu pack" : "Tus primeros pasos"}</h2><small>${n} de ${t.length}</small></div>
    <div class="barra"><span style="width:${Math.round(n / t.length * 100)}%"></span></div>
    ${t.map(([k, ti, d, h]) => `<a class="tarefa${p[k] ? " feita" : ""}" href="${h}"><span class="tarefa__caixa">${p[k] ? ico("ok") : ""}</span><span><b>${ti}</b><small>${d}</small></span>${p[k] ? "" : ico("dir")}</a>`).join("")}</section>`;
}

/* ---------- telas ---------- */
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
        <a class="numero" href="#generador"><div class="numero__topo"><span class="numero__rotulo">Generador 360</span>${ico("gerador")}</div><div class="numero__valor">${EU.gerador ? "Activo" : "IA"}</div><div class="numero__apoio">${EU.gerador ? '<span class="chip chip--ok">Sin límite</span>' : `<span class="chip chip--azul">${ico("cadeado")}Desbloquear</span>`}</div></a>
      </div>
      ${caixaKit()}
      <div class="grade grade--2">${caixaProgresso()}
        <section class="caixa"><div class="caixa__topo"><h2>Generador 360</h2><a class="caixa__link" href="#generador">${EU.gerador ? "Abrir" : "Ver más"} ${ico("dir")}</a></div>
          ${galeria(280)}
          <p style="color:var(--muted);font-size:13px;margin:10px 0 12px;text-align:center">Elige un ejemplo y desliza la imagen para comparar.</p>
          ${EU.gerador ? btn("Crear un diseño", "#generador", "escuro", "gerador") : podeGerar() ? btn(EU.usadas ? `Te quedan ${EU.pruebas - EU.usadas} gratis` : "Probar gratis", "#generador", "escuro", "gerador") : btnComprar(C.generador, "Desbloquear por " + C.generador.preco)}</section></div>
      <section><div class="caixa__topo"><h2>Temas más pedidos</h2><a class="caixa__link" href="#disenos">Ver los ${C.temas.length + C.pastas.length} temas ${ico("dir")}</a></div>
        <div class="cartoes">${C.temas.slice(0, 4).map(cartaoTema).join("")}</div></section>
      ${rodape()}`;
  },

  disenos() {
    return cab("Mis diseños", "Más de 600 diseños 360° organizados por tema. Abre la carpeta y descarga lo que necesites.",
      btn("Abrir el pack completo", C.packCompleto, "escuro", "abrir", EXT))
    + `<section><div class="caixa__topo"><h2>Temas destacados</h2></div><div class="cartoes">${tilesPagos()}${C.temas.map(cartaoTema).join("")}</div></section>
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
          <p class="nota">En el Generador 360 recibes los dos archivos. No marques "Imagen negativa" en LightBurn.</p></section></div>${rodape()}`;
  },

  generador() {
    if (!podeGerar()) return cab("Generador 360", "Ya usaste tus diseños gratis. Desbloquea el Generador y crea todos los que quieras.")
    + `<section class="oferta-escura"><div><span class="slide__marca">${ico("gerador")}Exclusivo para clientes del pack</span>
        <h2>Tu cliente te manda la foto. <em>En segundos</em> tienes el diseño.</h2>
        <p>Personas, parejas, familias y mascotas. Subes la foto, tocas "Generar" y descargas el archivo listo para tu láser.</p>
        <ul class="marcadores">${["Diseño estilo grabado en blanco y negro, sin grises", "Archivo para termo pintado y para madera o acero", "PNG con fondo transparente y SVG vectorizado", "Genera todos los que quieras, desde el celular o la PC", "Úsalo para regalar o para vender a tus clientes"].map(t => `<li>${t}</li>`).join("")}</ul>
        ${precoDePor(C.generador.precoDe, C.generador.preco, 1)}<div class="slide__preco">${btnComprar(C.generador, "¡Sí, quiero agregarlo!")}<span>Pago único · 7 días de garantía</span></div></div>
        <div>${galeria(290)}<p style="text-align:center;font-size:12.5px;color:#9fb1cc;margin-top:8px">Elige un ejemplo y desliza para comparar</p></div></section>
      <section><div class="caixa__topo"><h2>Así funciona</h2></div><div class="passos">
        <div class="passo"><div class="passo__n">01</div><h3>Sube la foto</h3><p>Desde tu celular o tu computadora.</p></div>
        <div class="passo"><div class="passo__n">02</div><h3>Toca "Generar"</h3><p>La IA dibuja la foto en estilo grabado, con alto contraste.</p></div>
        <div class="passo"><div class="passo__n">03</div><h3>Descarga y graba</h3><p>Abres el archivo en LightBurn y grabas.</p></div></div></section>
      <section><div class="caixa__topo"><h2>Más ejemplos</h2></div><div class="grade grade--3">
        ${EXEMPLOS.slice(1).map(([n, f, g, ar]) => `<div class="caixa"><div class="caixa__topo"><h2>${n}</h2></div>${comparar(f, g, "Foto", "Termo", ar, 320)}</div>`).join("")}
        <div class="caixa" style="display:flex;flex-direction:column;justify-content:center;gap:12px"><h3 style="font-size:1.2rem">¿Listo para cobrar más por cada vaso?</h3><p style="color:var(--muted);font-size:14px">Un vaso con la foto del cliente vale mucho más que un diseño genérico.</p>${btn("Desbloquear por " + C.generador.preco, C.generador.checkout, "verde", "cadeado")}</div></div></section>
      ${rodape()}`;

    return cab("Generador 360", EU.gerador ? "Sube una foto y recibe el diseño listo para grabar. Genera todos los que quieras." : "Pruébalo gratis: sube una foto y recibe el diseño listo para grabar.")
    + (EU.gerador ? "" : `<div class="prueba-faixa">${ico("coroa")}<span>Prueba gratis: te quedan <b>${EU.pruebas - EU.usadas} de ${EU.pruebas}</b> diseños. El primero sale sin marca de agua.</span><button class="btn btn-verde" data-desbloquear="gerador"><span>Desbloquear sin límite</span><span class="btn__ico">${ico("coroa")}</span></button></div>`)
    + `<div class="etapas" id="etapas"><div data-s="1"><i>1</i>Tu foto</div><hr><div data-s="2"><i>2</i>Genera</div><hr><div data-s="3"><i>3</i>Descarga</div></div>
      <div class="ferramenta" style="margin-top:14px">
        <section class="caixa"><div class="caixa__topo"><h2>Tu foto</h2></div>
          <label class="subir" id="subir" tabindex="0"><input type="file" accept="image/*" id="arquivo" hidden>${ico("subir")}
            <b>Sube o arrastra una foto</b><small>JPG o PNG · persona, pareja, familia o mascota</small></label>
          <div class="foto-sel" id="foto-sel" hidden><img id="foto-img" alt="Tu foto"><button id="btn-trocar">Cambiar</button></div>
          <button class="btn btn-escuro btn-bloco" id="btn-gerar" style="margin-top:12px" disabled><span>Generar diseño</span><span class="btn__ico">${ico("gerador")}</span></button>
          <div class="dicas">
            <div class="sim">${ico("ok")}Buena luz y la cara bien visible</div><div class="sim">${ico("ok")}La foto original del celular</div>
            <div class="nao">${ico("x")}Fotos borrosas, oscuras o muy lejos</div><div class="nao">${ico("x")}Capturas de pantalla o con filtros</div></div></section>
        <section class="caixa painel-res"><div class="caixa__topo"><h2>Tu diseño</h2><small id="res-info"></small></div>
          <div class="estado-vazio" id="vazio">${galeria(250)}
            <p><b>Así quedará tu foto.</b><br>Elige un ejemplo y desliza la imagen para comparar. Tu diseño aparece aquí en unos 15 segundos.</p></div>
          <div class="carregando" id="carregando" hidden>${anel(150)}
            <h3>Tu diseño se está creando,<br>espera unos segundos</h3><p class="sub-ia" id="etapa-txt"></p>
            <ol class="etapas-ia" id="etapas-ia">${ETAPAS.map(t => `<li>${t}</li>`).join("")}</ol><div class="pontos"><i></i><i></i><i></i></div></div>
          <div class="erro" id="erro-gen" role="alert" hidden></div>
          <div id="resultado" hidden>
            <div class="resultado">
              <figure><canvas id="c-normal" class="blanco"></canvas><figcaption><b>Madera, cuero o acero</b><br><span>el láser oscurece</span></figcaption></figure>
              <figure><canvas id="c-negativo" class="oscuro"></canvas><figcaption><b>Termo pintado, vidrio o pizarra</b><br><span>el láser aclara</span></figcaption></figure>
            </div>
            <div class="descargas" id="descargas"></div>
            <button class="btn btn-vazado btn-bloco" id="btn-outra" style="margin-top:8px"><span>Otra versión de la misma foto</span><span class="btn__ico">${ico("refazer")}</span></button>
            <p class="nota">Abre el archivo en LightBurn, ajusta el tamaño y graba. <b>No marques "Imagen negativa"</b>: el de termo pintado ya viene invertido. Haz una prueba antes de grabar la pieza del cliente.</p>
          </div></section>
      </div>
      <section class="caixa" id="hist-box" hidden><div class="caixa__topo"><h2>Creados hoy</h2><small>Se borran al cerrar la página: descarga los que te gusten.</small></div><div class="historial" id="historial"></div></section>
      ${rodape()}`;
  },
};
const rodape = () => `<p class="rodape">Pack 360 Láser Pro · <a href="#ayuda">¿Necesitas ayuda? Mira las preguntas frecuentes</a></p>`;

function irPara() {
  let r = location.hash.slice(1);
  if (!TELAS[r]) r = "inicio";
  clearInterval(timerVitrine);
  $("#conteudo").innerHTML = TELAS[r]();
  $$("[data-rota]").forEach(a => a.dataset.rota === r ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("#trilha").innerHTML = `<span>Mi pack</span>${ROTAS[r][0]}`;
  document.title = ROTAS[r][0] + " · Mi Pack 360";
  window.scrollTo(0, 0);
  if (r === "ayuda") marcarProg("guia");
  if (r === "generador" && !EU.gerador) marcarProg("gerador");
  marcarCarregadas();
  if (r === "inicio") ligarVitrine();
  if (r === "disenos") ligarFiltro();
  if (r === "generador" && EU.gerador) ligarGerador();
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
function abrirApp(eu) {
  EU = { ...eu, produtos: eu.produtos || [] };
  montarCasca(); atualizarPilula(); agendarPopup();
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
  const g = b.closest(".galeria"), [, f, gr, ar] = EXEMPLOS[+b.dataset.ex];
  g.querySelector(".comparar").outerHTML = comparar(f, gr, "Foto", "Grabado", ar, +g.dataset.mw);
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
document.addEventListener("input", e => {
  const c = e.target.closest(".comparar"); if (!c) return;
  c.classList.remove("dica-mov"); c.style.setProperty("--p", e.target.value + "%");
});
ligarBusca();
// barra de baixo escondida quando a página está no topo
const topo = () => document.body.classList.toggle("no-topo", scrollY < 40);
addEventListener("scroll", topo, { passive: true }); topo();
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
const ETAPAS = ["Analizando tu foto", "Dibujando las líneas del grabado", "Quitando el fondo", "Preparando tus archivos para el láser"];
let foto = null, formato = "3:4", res = null, gerando = false, tracer = null, timerEtapas = null;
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
function mostrarErro(t) { const e = $("#erro-gen"); if (e) { e.textContent = t; e.hidden = false; } }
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
    foto = c.toDataURL("image/jpeg", 0.88); formato = img.width > img.height * 1.15 ? "4:3" : "3:4";
    URL.revokeObjectURL(url); mostrarFoto();
  };
  img.onerror = () => { URL.revokeObjectURL(url); mostrarErro("No pudimos abrir esta foto. Prueba con una imagen JPG o PNG (en iPhone, compártela como JPG)."); };
  img.src = url;
}
function estado(q) { $("#vazio").hidden = q !== "vazio"; $("#carregando").hidden = q !== "carregando"; $("#resultado").hidden = q !== "resultado"; }
async function gerar() {
  if (!foto || gerando) return;
  gerando = true; $("#erro-gen").hidden = true; estado("carregando");
  const botoes = ["#btn-gerar", "#btn-outra", "#btn-trocar"];
  botoes.forEach(b => $(b) && ($(b).disabled = true));
  let k = 0; etapa(0); clearInterval(timerEtapas);
  timerEtapas = setInterval(() => { if (k < 2) etapa(++k); }, 4500);
  if (innerWidth < 900) $("#carregando").scrollIntoView({ behavior: "smooth", block: "center" });
  let erro = null;
  try {
    const { st, j } = await api("/api/generar", { foto, formato });
    clearInterval(timerEtapas);
    if (st === 200) {
      etapa(3); await new Promise(r => setTimeout(r, 60));
      const r = await processar(j.imagem);
      EU.usadas = j.usadas ?? EU.usadas + 1;
      r.marca = !EU.gerador && EU.usadas >= 2;   // 1º grátis limpo; 2º e 3º com marca d'água
      if (r.marca) for (const c of [r.png.normal, r.png.negativo]) marcaDagua(c, "rgba(0,0,0,.55)");
      atualizarPilula();
      etapa(4); await new Promise(r => setTimeout(r, 450));
      historico.unshift(r); if (historico.length > 12) historico.pop();
      res = r;
    } else erro = {
      401: "Tu sesión terminó. Sal y vuelve a entrar con tu correo.", 403: "Ya usaste tus diseños gratis. Desbloquea el Generador 360 para crear todos los que quieras.",
      413: "La foto es muy pesada. Prueba con otra.", 429: "Llegaste al máximo de diseños por hoy. Vuelve mañana para seguir creando.",
    }[st] || "No pudimos crear el diseño ahora. Intenta de nuevo en unos minutos (este intento no cuenta).";
  } catch { erro = "Se perdió la conexión. Revisa tu internet e intenta de nuevo."; }
  clearInterval(timerEtapas); gerando = false;
  if (!erro) marcarProg("gerador");
  if (!$("#resultado")) return;
  botoes.forEach(b => $(b) && ($(b).disabled = false));
  if (erro) { estado(res ? "resultado" : "vazio"); mostrarErro(erro); return; }
  mostrarResultado(); desenharHistorico();
  if (innerWidth < 900) $("#resultado").scrollIntoView({ behavior: "smooth", block: "start" });
}
async function processar(dataUrl) {
  const img = new Image(); img.src = dataUrl; await img.decode();
  const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement("canvas");
  c.width = w; c.height = h; const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
  const m = Laser.mascaras(ctx.getImageData(0, 0, w, h).data, w, h);
  const t = document.createElement("canvas"); t.width = 128; t.height = Math.round(128 * h / w); t.getContext("2d").drawImage(img, 0, 0, t.width, t.height);
  return { w, h, miniatura: t.toDataURL("image/jpeg", .7), mask: { normal: m.linhas, negativo: m.negativo },
    png: { normal: pintar(m.linhas, w, h), negativo: pintar(m.negativo, w, h) }, svg: {} };
}
function pintar(mask, w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").putImageData(new ImageData(Laser.rgbaDe(mask), w, h), 0, 0); return c; }
function vista(sel, mask, w, h, [r, g, b]) {
  const c = $(sel); c.width = w; c.height = h; const d = new ImageData(w, h);
  for (let i = 0; i < mask.length; i++) if (mask[i]) { const p = i * 4; d.data[p] = r; d.data[p + 1] = g; d.data[p + 2] = b; d.data[p + 3] = 255; }
  c.getContext("2d").putImageData(d, 0, 0);
}
function mostrarResultado() {
  vista("#c-normal", res.mask.normal, res.w, res.h, [0, 0, 0]);
  vista("#c-negativo", res.mask.negativo, res.w, res.h, [205, 208, 212]);
  if (res.marca) { marcaDagua($("#c-normal"), "rgba(26,143,230,.55)"); marcaDagua($("#c-negativo"), "rgba(255,255,255,.5)"); }
  desenharDescargas();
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
function marcaDagua(c, cor) {
  const x = c.getContext("2d"), t = "PACK 360 · PRUEBA";
  x.save(); x.fillStyle = cor; x.font = `800 ${Math.round(c.width / 14)}px Montserrat, sans-serif`;
  x.translate(c.width / 2, c.height / 2); x.rotate(-Math.PI / 6);
  for (let y = -c.height; y < c.height; y += c.width / 5) for (let xx = -c.width; xx < c.width; xx += c.width * 0.75) x.fillText(t, xx, y);
  x.restore();
}
function desenharDescargas() {
  const b = (q, txt, tipo) => `<button class="btn btn-${tipo}" data-baixar="${q}"><span>${txt}</span><span class="btn__ico">${ico("baixar")}</span></button>`;
  $("#descargas").innerHTML = res.marca
    ? `<button class="btn btn-verde" data-desbloquear="gerador" style="grid-column:1/-1"><span>Descargar sin marca de agua</span><span class="btn__ico">${ico("coroa")}</span></button>
       ${b("normal-png", "PNG con marca (madera)", "vazado")}${b("negativo-png", "PNG con marca (termo)", "vazado")}`
    : b("normal-png", "PNG madera / acero", "verde") + b("negativo-png", "PNG termo pintado", "verde") + b("normal-svg", "SVG madera / acero", "vazado") + b("negativo-svg", "SVG termo pintado", "vazado");
  $$("#descargas [data-baixar]").forEach(x => x.onclick = () => baixar(x));
}
async function baixar(b) {
  if (!res || b.disabled) return;
  const [qual, tipo] = b.dataset.baixar.split("-");
  const nome = `${nomeBase()}-${qual === "normal" ? "madera-acero" : "termo-pintado"}.${tipo}`;
  const rot = b.querySelector("span"), txt = rot.textContent;
  try {
    let blob;
    if (tipo === "png") blob = await new Promise(ok => res.png[qual].toBlob(ok, "image/png"));
    else {
      b.disabled = true; rot.textContent = "Preparando…";
      if (!tracer) { await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "js/imagetracer.js"; s.onload = ok; s.onerror = no; document.head.append(s); }); tracer = window.ImageTracer; }
      await new Promise(r => setTimeout(r, 30));
      res.svg[qual] ||= Laser.svgDe(res.mask[qual], res.w, res.h, tracer);
      blob = new Blob([res.svg[qual]], { type: "image/svg+xml" });
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    res.baixou = true; passos();
  } catch { mostrarErro("No pudimos preparar el archivo. Intenta de nuevo."); }
  finally { b.disabled = false; rot.textContent = txt; }
}

/* ---------- início ---------- */
const mostrarLogin = () => { $("#login").hidden = false; carga(false); };
api("/api/eu").then(({ st, j }) => st === 200 ? abrirApp(j) : mostrarLogin()).catch(mostrarLogin);
