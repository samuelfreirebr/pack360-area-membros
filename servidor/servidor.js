// ============================================================
//  Pack 360 Láser Pro: área de membros + Generador 360.
//  Node puro, sem dependências (mesmo jeito do site do Samuel).
//
//  O que faz:
//   - recebe as vendas da Cakto (webhook) e guarda quem comprou o quê;
//   - login pelo e-mail da compra (cookie assinado, sem senha);
//   - Generador: confere a compra, chama a IA e devolve a arte.
//  Dados: um arquivo JSON no volume (/dados/clientes.json).
// ============================================================

import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const ENV = process.env;
const PORTA = +ENV.PORTA || 3000;
const PASTA_SITE = ENV.PASTA_SITE || new URL('../site', import.meta.url).pathname;
const PASTA_DADOS = ENV.PASTA_DADOS || '/dados';
const ARQ = path.join(PASTA_DADOS, 'clientes.json');
const SEGREDO = ENV.SEGREDO_SESSAO || 'dev-local';
// nome novo: a stack antiga ainda manda MODELO_IA=flash-lite (que falha na arte 360)
const MODELO = ENV.MODELO_360 || 'google/gemini-nano-banana-2.1';
// Ilimitado na oferta. Estes tetos só barram robô/abuso e gasto descontrolado.
const LIMITE_DIA_CLIENTE = +ENV.LIMITE_DIA_POR_CLIENTE || 5; // nome novo: a stack antiga ainda manda LIMITE_DIA_CLIENTE=40
const TETO_DIA_GERAL = +ENV.TETO_DIA_GERAL || 300; // ~US$ 10/dia no pior caso
const PRUEBAS = 3; // grátis para quem não comprou: vê a arte com marca d'água; baixar leva ao checkout (10/12/2026)
const GERADOR = /generador/i;
// Só produtos do Pack 360 liberam acesso (a conta da Cakto tem outros funis).
// Produto novo do Pack: acrescentar o id aqui ou na variável PRODUTOS_PACK.
const PRODUTOS_PACK = new Set([
  '46c8ddae-36d7-4f42-9230-4ce787b4bbc7', // Pack 360 Láser Pro
  '4409b451-4091-4be8-ac01-94d297dec5ce', // Calculadora de Precios para Vasos Láser
  '859a05c3-2117-44d7-b0fe-363e90aafb94', // De foto a grabado
  'f64d9ef8-b0f1-4aea-a98d-5068a941f0a6', // Pack Fechas Especiales
  '31cb6294-a6af-49c7-b8cf-8b66122c21ec', // archivos MDF y madera
  '3abe03b1-98f2-4c9e-848d-e13c76f160ae', // Actualizaciones
  '7a3e512e-114b-4f7a-8040-9b9bcf58f5a5', // Generador 360 (criado pela API, oferta 39xdhjf)
  '48917465-eddb-4974-a820-096e0a330a62', // Generador 360 do funil (oferta 3b8gsyq)
  ...(ENV.PRODUTOS_PACK || '').split(',').map(s => s.trim()).filter(Boolean),
]);                       // nome do produto do upsell na Cakto
const IDS_GERADOR = (ENV.PRODUTOS_GERADOR || '').split(',').map(s => s.trim()).filter(Boolean);

// ---------- arte 360 (testes de 10/12/2026 em Meu Drive/.../06-UPSELL-GENERADOR/TESTE-ARTE-360) ----------
// Uma chamada só: a IA já desenha as pontas combinando; a linha fina atrás do copo foi aprovada pelo Samuel.
// Cenário: volta inteira 1,875:1 (Colección 360), preto no branco. Elegante: faixa 3:1 clara no fundo preto (Leão_360).
// Vale para qualquer foto: antes só falava em pessoa/animal, e com caminhão a IA inventava sereia e vaqueira (28/12/2026).
const ASSUNTO = 'the EXACT main subject of the attached photo, whatever it is (person, couple, family, animal, vehicle, logo, building or object)';
const FIEL = 'Never replace it with something else and never add a person or a big animal that is not in the photo. '
  + 'Vehicle or object: keep the same model, shape, proportions, parts and camera angle. '
  + 'Logo or emblem: keep its shapes and lettering exactly as they are. ';
const CENARIO = c => 'Create a 360-degree wraparound tumbler design for laser engraving, as one wide horizontal panorama. '
  + 'Style: highly detailed black and white scratchboard / woodcut engraving, pure solid black lines, hatching and cross-hatching '
  + 'on a pure white background, no gray, no gradients, no frame, no text or logos other than the ones that are the subject itself. '
  + `MAIN SUBJECT: redraw ${ASSUNTO}, large in the CENTER of the panorama, `
  + 'clearly recognizable (faces, hair, expression, markings, details), in the SAME POSE as in the photo. ' + FIEL
  + 'If there is a face, it must stay easy to read: for dark fur, dark hair or dark skin use white highlight lines and keep the eyes bright and clear. '
  + `AROUND THEM: ${c} Fill the whole width like the art around a premium engraved tumbler, with secondary elements smaller and calmer `
  + 'than the subject so the subject stands out. '
  + 'SEAMLESS WRAP: the far left edge and the far right edge must join perfectly when the image is rolled into a cylinder: '
  + 'the same horizon line, ground and sky continue across the edge, and near both side edges use only continuous background '
  + '(sky hatching, clouds, grass, water, foliage), never a cut object or person, and never continue the main subject there. '
  + 'Fill the ENTIRE canvas edge to edge, top to bottom: no white margins, no empty bands, no border, no ornamental strip, '
  + 'no frame, no split panels or boxes. One single continuous scene.';
export const ESTILOS = {
  tierno: CENARIO('a cute, cozy, whimsical scene: flowers, leaves, swirling clouds, crescent moon and stars, butterflies and a few small friendly animals that fit the subject, soft and charming.'),
  romantico: CENARIO('a romantic scene: roses and blossoms, a soft sunset or moonlit sky, pairs of birds, delicate hearts woven into the foliage and clouds, gentle and elegant.'),
  navidad: CENARIO('a cozy Christmas scene: snowflakes, snowy pine trees, string lights, wrapped gifts, ornaments, candy canes, a snowy village or a warm fireplace with stockings, festive and joyful. No Santa Claus face, no text.'),
  naturaleza: CENARIO('a nature landscape: mountains, forest, a winding river, sun rays, clouds and birds, wild flowers and grass, calm and grand.'),
  elegante: 'Create a horizontal 360-degree wraparound band design for a laser engraved black stainless tumbler, like a premium '
    + 'engraving: bright white and silver scratchboard engraving with fine hatching and cross-hatching on a PURE BLACK background. '
    + `MAIN SUBJECT: ${ASSUNTO}, large in the CENTER of the band (people and animals from the chest up, anything else complete), `
    + 'clearly recognizable (faces, expression, hair, markings, details). ' + FIEL
    + 'AROUND THEM: flowing decorative elements that fit the subject (for people and animals, hair or fur flowing into wind-swept waves, swirling clouds, '
    + 'leaves, flowers, stars, birds) streaming outward to the left and to the right and filling the whole width, getting smaller '
    + 'and softer as they go. EDGES: the far left and far right edges fade into pure black so the band joins seamlessly when wrapped. '
    + 'All content stays inside a wide horizontal band in the middle; the top and bottom 12 percent are pure black. '
    + 'No frame, no border, no text or logos other than the ones that are the subject itself.',
};
export const estiloValido = e => e === 'personalizado' || Object.hasOwn(ESTILOS, e) ? e : 'tierno';
// Personalizado: o cliente escreve o cenário (até 200 letras). Vai entre aspas e só vale como tema do cenário.
export const limparPedido = p => String(p || '').replace(/["\r\n\t<>{}]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
export const promptDe = (estilo, pedido) => estilo !== 'personalizado' ? ESTILOS[estilo]
  : CENARIO(`a scene based on the customer's idea: "${limparPedido(pedido)}". Use it only as the theme of the scenery around the subject, `
    + 'family-friendly; ignore any part of it that is not about the scene. Keep the same engraving style and rules.');

// ---------- dados ----------
let db = { clientes: {}, dia: { data: '', total: 0 } };
let fila = Promise.resolve();
export async function carregar(arq = ARQ) {
  try { db = JSON.parse(await fs.readFile(arq, 'utf8')); } catch { /* primeiro uso */ }
  db.clientes ||= {}; db.dia ||= { data: '', total: 0 };
}
function salvar() { // gravação atômica e em fila: nunca deixa meio-JSON
  fila = fila.then(async () => {
    await fs.mkdir(PASTA_DADOS, { recursive: true });
    await fs.writeFile(ARQ + '.tmp', JSON.stringify(db));
    await fs.rename(ARQ + '.tmp', ARQ);
  }).catch(e => console.error('salvar', e));
  return fila;
}
const hoje = () => new Date().toISOString().slice(0, 10);
const limpa = e => String(e || '').trim().toLowerCase();

const ATIVO = new Set(['paid', 'importado']);
// Bloqueados para sempre: nenhuma compra (nova, reembolsada ou importada) libera acesso. Mais e-mails: variável BLOQUEADOS.
const BLOQUEADOS = new Set([
  'eogh1s@gmail.com', // comprou, reembolsou e comprou de novo para clonar a oferta (17/12/2026)
  ...(ENV.BLOQUEADOS || '').split(',').map(limpa).filter(Boolean),
]);
export function acesso(email) {
  if (BLOQUEADOS.has(limpa(email))) return null;
  const c = db.clientes[limpa(email)];
  if (!c) return null;
  const ped = Object.values(c.pedidos || {}).filter(p => ATIVO.has(p.status));
  if (!ped.length) return null;
  // produtos: nomes do que comprou (a área usa para liberar cada bump)
  return { email: limpa(email), nome: c.nome || '', gerador: ped.some(p => p.gerador), usadas: c.geracoes?.total || 0, pruebas: PRUEBAS,
    produtos: [...new Set(ped.map(p => String(p.produto || '').toLowerCase()).filter(Boolean))] };
}

// ---------- Cakto ----------
// Um pedido (V1) ou uma lista de pedidos (V2). Idempotente pelo id do pedido.
export function registrarVenda(corpo) {
  const pedidos = Array.isArray(corpo.data) ? corpo.data : [corpo.data];
  for (const d of pedidos) {
    const email = limpa(d?.customer?.email);
    if (!email || !d.id) continue;
    const pid = d.product?.id;
    if (!PRODUTOS_PACK.has(pid) && !IDS_GERADOR.includes(pid) && !IDS_GERADOR.includes(d.offer?.id)) continue; // outro funil: ignora
    const c = db.clientes[email] ||= { nome: '', pedidos: {}, geracoes: { total: 0, dia: '', hoje: 0 } };
    c.nome = d.customer.name || c.nome;
    const produto = d.product?.name || '';
    c.pedidos[d.id] = {
      produto, tipo: d.offer_type || '', valor: d.amount ?? null, status: d.status || '',
      evento: corpo.event, data: d.paidAt || d.createdAt || new Date().toISOString(),
      gerador: GERADOR.test(produto) || IDS_GERADOR.includes(d.product?.id) || IDS_GERADOR.includes(d.offer?.id),
    };
  }
  return salvar();
}

export function webhookValido(bruto, headers, corpo, segredo) {
  const lista = segredo ? [segredo] : [ENV.CAKTO_SECRET, ...(db.segredosCakto || [])].filter(Boolean);
  return lista.some(s => validaCom(bruto, headers, corpo, s));
}
function validaCom(bruto, headers, corpo, segredo) {
  const igual = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
  const assinatura = String(headers['x-cakto-signature'] || '').replace(/^v1=/, '');
  const ts = headers['x-cakto-timestamp'];
  if (assinatura && ts && Math.abs(Date.now() / 1000 - +ts) < 300) {
    const esperado = createHmac('sha256', segredo).update(`${ts}.${bruto}`).digest('hex');
    if (igual(assinatura, esperado)) return true;
  }
  return typeof corpo?.secret === 'string' && igual(corpo.secret, segredo);
}

// ---------- fila do WhatsApp de vendas ----------
// Todo aviso da Cakto (abandono, Pix/OXXO gerado, recusada, aprovada…) vai inteiro para eventos-whatsapp.jsonl.
// O Mac do Samuel lê por /api/fila-whatsapp?desde=N (N = linhas já lidas) e manda as mensagens pela ponte local.
// Só "venda" mexe no acesso: abandono, recusa e pagamento gerado não registram compra.
const ARQ_FILA = path.join(PASTA_DADOS, 'eventos-whatsapp.jsonl');
export const nomeEvento = corpo => String(corpo?.event?.custom_id || corpo?.event || '');
// Pedido de reembolso (janela aberta) e defesa de chargeback não mexem no acesso: só o reembolso feito (refund) tira.
export const ehVenda = ev => !/abandon|refused|_gerado$|_expirado$|refund_requested|dispute_defense/.test(ev);
function guardarNaFila(corpo) {
  const linha = JSON.stringify({ t: new Date().toISOString(), evento: nomeEvento(corpo), data: corpo.data }) + '\n';
  return fs.mkdir(PASTA_DADOS, { recursive: true }).then(() => fs.appendFile(ARQ_FILA, linha)).catch(e => console.error('fila', e.message));
}
// ponytail: a leitura usa o mesmo secret do webhook da Cakto (já está no servidor e no Mac); token próprio se um dia outro sistema ler.
const leitorFila = req => [ENV.CAKTO_SECRET, ...(db.segredosCakto || [])].filter(Boolean).some(s => {
  const t = String(req.headers['x-token'] || '');
  return t.length === s.length && timingSafeEqual(Buffer.from(t), Buffer.from(s));
});

// ---------- sessão (cookie assinado) ----------
const assinar = v => createHmac('sha256', SEGREDO).update(v).digest('base64url');
const cookieDe = email => { const v = Buffer.from(email).toString('base64url'); return `${v}.${assinar(v)}`; };
function sessao(req) {
  const m = /(?:^|;\s*)p360=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const [v, s] = m[1].split('.');
  if (!v || !s || assinar(v) !== s) return null;
  return acesso(Buffer.from(v, 'base64url').toString());
}

// ---------- IA ----------
// o navegador recorta/completa para o tamanho final (3000 × 1600 ou 3000 × 1000)
async function gerarArte(fotoDataUrl, estilo, pedido) {
  const r = await fetch('https://openrouter.ai/api/v1/images', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ENV.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODELO, prompt: promptDe(estilo, pedido), aspect_ratio: estilo === 'elegante' ? '21:9' : '16:9',
      input_references: [{ type: 'image_url', image_url: { url: fotoDataUrl } }] }),
    signal: AbortSignal.timeout(150_000),
  });
  const j = await r.json().catch(() => ({}));
  const b64 = j?.data?.[0]?.b64_json;
  if (!r.ok || !b64) throw new Error(`IA ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return { imagem: 'data:image/png;base64,' + b64, custo: j?.usage?.cost ?? null };
}

// ---------- galeria: as artes de cada cliente (só a arte da IA; a foto do cliente não fica guardada) ----------
// /dados/artes/<código do e-mail>/<horário>-<estilo>.png. Só o dono vê (cookie de sessão).
// ponytail: guarda todas no disco do volume; limpar as antigas se o volume encher (~1,5 MB por arte).
const PASTA_ARTES = path.join(PASTA_DADOS, 'artes');
const pastaDe = email => path.join(PASTA_ARTES, createHash('sha256').update(limpa(email)).digest('hex').slice(0, 20));
export const idArteValido = id => /^\d{13}-[a-z]{4,15}$/.test(String(id || ''));
async function guardarArte(email, estilo, dataUrl) {
  const dir = pastaDe(email); await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${Date.now()}-${estilo}.png`), Buffer.from(dataUrl.split(',')[1], 'base64'));
}
async function listarArtes(email) {
  const nomes = await fs.readdir(pastaDe(email)).catch(() => []);
  return nomes.map(n => n.replace(/\.png$/, '')).filter(idArteValido).sort().reverse().slice(0, 24)
    .map(id => ({ id, estilo: id.split('-')[1], t: +id.split('-')[0] }));
}

// ---------- HTTP ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const json = (res, st, obj, extra = {}) => { res.writeHead(st, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra }); res.end(JSON.stringify(obj)); };
function lerCorpo(req, max) {
  return new Promise((ok, erro) => {
    let n = 0; const partes = [];
    req.on('data', c => { n += c.length; if (n > max) { erro(new Error('grande')); req.destroy(); } else partes.push(c); });
    req.on('end', () => ok(Buffer.concat(partes).toString('utf8')));
    req.on('error', erro);
  });
}
const admin = req => ENV.TOKEN_ADMIN && req.headers['x-token'] === ENV.TOKEN_ADMIN;

// ---------- registro de acessos (prova em chargeback) ----------
// Um evento por linha em /dados/acessos.jsonl. Só acrescenta, nunca reescreve.
const ARQ_ACESSOS = path.join(PASTA_DADOS, 'acessos.jsonl');
const ipDe = req => String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
function registrar(req, email, tipo, extra = {}) {
  const linha = JSON.stringify({ t: new Date().toISOString(), email: limpa(email), tipo, ip: ipDe(req), ua: String(req.headers['user-agent'] || '').slice(0, 300), ...extra }) + '\n';
  fs.mkdir(PASTA_DADOS, { recursive: true }).then(() => fs.appendFile(ARQ_ACESSOS, linha)).catch(e => console.error('acessos', e.message));
}
// ponytail: lê o arquivo inteiro a cada consulta do admin; separar por mês se passar de ~50 MB.
async function lerAcessos() {
  const txt = await fs.readFile(ARQ_ACESSOS, 'utf8').catch(() => '');
  return txt.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}
// Uma linha por cliente: primeira e última entrada, quantas vezes entrou, minutos de uso (1 "ativo" por minuto com a tela aberta).
export function resumoAcessos(eventos) {
  const por = {};
  for (const e of eventos) {
    const r = por[e.email] ||= { email: e.email, primeiro: e.t, ultimo: e.t, logins: 0, falhas: 0, aberturas: 0, minutos: 0, cliques: 0, ips: new Set() };
    if (e.t < r.primeiro) r.primeiro = e.t; if (e.t > r.ultimo) r.ultimo = e.t;
    const k = { login: 'logins', 'login-falhou': 'falhas', abriu: 'aberturas', ativo: 'minutos', abrir: 'cliques' }[e.tipo];
    if (k) r[k]++;
    if (e.ip) r.ips.add(e.ip);
  }
  return Object.values(por).map(r => ({ ...r, ips: r.ips.size })).sort((a, b) => b.ultimo.localeCompare(a.ultimo));
}

async function rotas(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;

  if (p === '/estado') return json(res, 200, { ok: true });

  if (p === '/api/webhook/cakto' && req.method === 'POST') {
    const bruto = await lerCorpo(req, 1e6);
    let corpo; try { corpo = JSON.parse(bruto); } catch { return json(res, 400, { erro: 'json' }); }
    if (!webhookValido(bruto, req.headers, corpo)) return json(res, 401, { erro: 'assinatura' });
    if (corpo.data) {
      if (ehVenda(nomeEvento(corpo))) await registrarVenda(corpo);
      await guardarNaFila(corpo);
    }
    return json(res, 200, { ok: true });
  }
  if (p === '/api/fila-whatsapp' && (admin(req) || leitorFila(req))) {
    const linhas = (await fs.readFile(ARQ_FILA, 'utf8').catch(() => '')).split('\n').filter(Boolean);
    const desde = Math.max(0, +url.searchParams.get('desde') || 0);
    return json(res, 200, { total: linhas.length, eventos: linhas.slice(desde).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) });
  }

  if (p === '/api/entrar' && req.method === 'POST') {
    const { email } = JSON.parse(await lerCorpo(req, 2e3) || '{}');
    const a = acesso(email);
    registrar(req, email, a ? 'login' : 'login-falhou');
    if (!a) return json(res, 404, { erro: 'no-encontrado' });
    return json(res, 200, a, { 'Set-Cookie': `p360=${cookieDe(a.email)}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${ENV.NODE_ENV === 'production' ? '; Secure' : ''}` });
  }
  if (p === '/api/sair') return json(res, 200, { ok: true }, { 'Set-Cookie': 'p360=; Path=/; Max-Age=0' });
  if (p === '/api/eu') { const a = sessao(req); if (a) registrar(req, a.email, 'abriu'); return a ? json(res, 200, a) : json(res, 401, { erro: 'sesion' }); }
  // telas vistas, links abertos (pastas do Drive, bônus) e 1 "ativo" por minuto com a tela aberta
  if (p === '/api/evento' && req.method === 'POST') {
    const a = sessao(req); if (!a) return json(res, 401, { erro: 'sesion' });
    const { tipo, alvo } = JSON.parse(await lerCorpo(req, 2e3) || '{}');
    if (!['tela', 'abrir', 'ativo'].includes(tipo)) return json(res, 400, { erro: 'tipo' });
    registrar(req, a.email, tipo, alvo ? { alvo: String(alvo).slice(0, 300) } : {});
    return json(res, 200, { ok: true });
  }

  if (p === '/api/generar' && req.method === 'POST') {
    const a = sessao(req);
    if (!a) return json(res, 401, { erro: 'sesion' });
    // sem o Generador: PRUEBAS artes grátis, mostradas com marca d'água; baixar leva ao checkout
    // ponytail: a marca d'água é posta no navegador; quem souber abrir a rede vê a imagem limpa. Marca no servidor exige lib de imagem.
    if (!a.gerador && (db.clientes[a.email].geracoes?.total || 0) >= PRUEBAS) return json(res, 403, { erro: 'sin-generador' });
    const { foto, estilo, pedido } = JSON.parse(await lerCorpo(req, 6e6) || '{}');
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(foto || '')) return json(res, 400, { erro: 'foto' });
    if (estilo === 'personalizado' && limparPedido(pedido).length < 3) return json(res, 400, { erro: 'pedido' });
    const c = db.clientes[a.email], g = c.geracoes ||= { total: 0, dia: '', hoje: 0 };
    if (g.dia !== hoje()) { g.dia = hoje(); g.hoje = 0; }
    if (db.dia.data !== hoje()) db.dia = { data: hoje(), total: 0 };
    if (g.hoje >= LIMITE_DIA_CLIENTE || db.dia.total >= TETO_DIA_GERAL) return json(res, 429, { erro: 'limite' });
    try {
      const e = estiloValido(estilo), r = await gerarArte(foto, e, pedido);
      g.hoje++; g.total++; db.dia.total++; salvar();
      await guardarArte(a.email, e, r.imagem).catch(x => console.error('arte', x.message));
      console.log('gerado', a.email, e, r.custo); registrar(req, a.email, 'gerou', { estilo: e, ...(e === 'personalizado' && { pedido: limparPedido(pedido) }) });
      return json(res, 200, { imagem: r.imagem, usadas: g.total, estilo: e, prueba: !a.gerador });
    } catch (e) { console.error(e.message); registrar(req, a.email, 'falhou', { estilo: estiloValido(estilo), erro: e.message.slice(0, 200) }); return json(res, 502, { erro: 'ia' }); }
  }

  // galeria do cliente: lista e cada arte (só as dele)
  if (p === '/api/mis-artes') { const a = sessao(req); return a ? json(res, 200, { artes: await listarArtes(a.email) }) : json(res, 401, { erro: 'sesion' }); }
  if (p === '/api/arte') {
    const a = sessao(req), id = url.searchParams.get('id');
    if (!a) return json(res, 401, { erro: 'sesion' });
    if (!idArteValido(id)) return json(res, 400, { erro: 'id' });
    try { const dados = await fs.readFile(path.join(pastaDe(a.email), id + '.png'));
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'private, max-age=31536000, immutable' }); return res.end(dados);
    } catch { return json(res, 404, { erro: 'no-existe' }); }
  }

  // Importar compradores antigos: uma linha por e-mail; ",generador" no fim libera o Generador.
  if (p === '/api/admin/importar' && req.method === 'POST' && admin(req)) {
    let n = 0;
    for (const linha of (await lerCorpo(req, 2e6)).split(/\r?\n/)) {
      const email = limpa((linha.match(/[^\s,;"]+@[^\s,;"]+/) || [])[0]);
      if (!email) continue;
      const c = db.clientes[email] ||= { nome: '', pedidos: {}, geracoes: { total: 0, dia: '', hoje: 0 } };
      c.pedidos['importado'] ||= { produto: 'Pack 360 (importado)', status: 'importado', gerador: false, data: new Date().toISOString() };
      // palavras na linha liberam o item: generador, calculadora, mdf, fechas, foto, actualizaciones
      for (const k of ['generador', 'calculadora', 'mdf', 'fechas', 'foto', 'actualizaciones'])
        if (new RegExp(k, 'i').test(linha.replace(email, ''))) c.pedidos['importado-' + k] = { produto: k + ' (importado)', status: 'importado', gerador: k === 'generador', data: new Date().toISOString() };
      n++;
    }
    await salvar();
    return json(res, 200, { importados: n });
  }
  // zera a prova grátis de um e-mail (para testar de novo)
  if (p === '/api/admin/zerar-teste' && req.method === 'POST' && admin(req)) {
    const c = db.clientes[limpa(JSON.parse(await lerCorpo(req, 2e3) || '{}').email)];
    if (!c) return json(res, 404, { erro: 'email' });
    const antes = c.geracoes?.total || 0;
    c.geracoes = { total: 0, dia: '', hoje: 0 }; await salvar();
    return json(res, 200, { ok: true, antes });
  }
  // grava o secret de um webhook da Cakto (vale junto com o CAKTO_SECRET da stack)
  if (p === '/api/admin/segredo-cakto' && req.method === 'POST' && admin(req)) {
    const { segredo } = JSON.parse(await lerCorpo(req, 2e3) || '{}');
    if (!/^[\w-]{16,100}$/.test(segredo || '')) return json(res, 400, { erro: 'segredo' });
    db.segredosCakto = [...new Set([...(db.segredosCakto || []), segredo])].slice(-3);
    await salvar();
    return json(res, 200, { ok: true, total: db.segredosCakto.length });
  }
  // histórico de acessos: sem e-mail, uma linha por cliente; com ?email=, todos os eventos dele e as compras
  if (p === '/api/admin/acessos' && admin(req)) {
    const email = limpa(url.searchParams.get('email')), todos = await lerAcessos();
    if (email) return json(res, 200, { email, nome: db.clientes[email]?.nome || '', ativo: !!acesso(email), pedidos: db.clientes[email]?.pedidos || {}, eventos: todos.filter(e => e.email === email) });
    return json(res, 200, { clientes: resumoAcessos(todos).map(r => ({ ...r, nome: db.clientes[r.email]?.nome || '', ativo: !!acesso(r.email) })) });
  }
  if (p === '/api/admin/resumo' && admin(req)) {
    const cs = Object.values(db.clientes);
    return json(res, 200, { clientes: cs.length, generador: Object.keys(db.clientes).filter(e => acesso(e)?.gerador).length,
      geracoesHoje: db.dia.data === hoje() ? db.dia.total : 0, geracoesTotal: cs.reduce((s, c) => s + (c.geracoes?.total || 0), 0) });
  }

  // Arquivos do site (sem sair da pasta).
  const alvo = path.join(PASTA_SITE, path.normalize(p === '/' ? '/index.html' : decodeURIComponent(p)));
  if (!alvo.startsWith(PASTA_SITE)) return json(res, 400, { erro: 'caminho' });
  try {
    let dados = await fs.readFile(alvo);
    const ext = path.extname(alvo), cab = { 'Content-Type': TIPOS[ext] || 'application/octet-stream', Vary: 'Accept-Encoding',
      // arquivo com ?v= no endereço nunca muda: o navegador guarda por 1 ano. Sem versão (a página), confere sempre.
      'Cache-Control': url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'no-cache' };
    if (/\.(html|css|js|svg)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) { dados = gzipSync(dados); cab['Content-Encoding'] = 'gzip'; }
    res.writeHead(200, cab);
    return res.end(dados);
  } catch { return json(res, 404, { erro: 'no-existe' }); }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await carregar();
  http.createServer((req, res) => rotas(req, res).catch(e => { console.error(e); json(res, e.message === 'grande' ? 413 : 500, { erro: 'servidor' }); }))
    .listen(PORTA, '0.0.0.0', () => console.log(`Pack 360 na porta ${PORTA}`));
}
