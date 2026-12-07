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
import { createHmac, timingSafeEqual } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const ENV = process.env;
const PORTA = +ENV.PORTA || 3000;
const PASTA_SITE = ENV.PASTA_SITE || new URL('../site', import.meta.url).pathname;
const PASTA_DADOS = ENV.PASTA_DADOS || '/dados';
const ARQ = path.join(PASTA_DADOS, 'clientes.json');
const SEGREDO = ENV.SEGREDO_SESSAO || 'dev-local';
const MODELO = ENV.MODELO_IA || 'google/gemini-3.1-flash-lite-image';
// Ilimitado na oferta. Estes tetos só barram robô/abuso e gasto descontrolado.
const LIMITE_DIA_CLIENTE = +ENV.LIMITE_DIA_POR_CLIENTE || 5; // nome novo: a stack antiga ainda manda LIMITE_DIA_CLIENTE=40
const TETO_DIA_GERAL = +ENV.TETO_DIA_GERAL || 300; // ~US$ 10/dia no pior caso
const PRUEBAS = 0; // sem teste grátis desde 01/12/2026: só gera quem comprou o Generador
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

export const PROMPT = 'Redraw the person(s) or animal(s) in this photo as a black and white scratchboard / woodcut engraving illustration for laser engraving on a tumbler. Use ONLY pure solid black lines and hatching on a pure white background: no gray tones, no gradients, no soft shading, no background scenery, no text, no frame. Thick, clean, well separated lines (no tiny details that would blur), strong contrast, eyes and facial features crisp. Dark clothing and dark hair are drawn with dense black hatching or solid black. Keep the faces, hair, expression, objects and markings exactly like the photo so they are clearly recognizable. The subject has a closed continuous outline and fades out cleanly at the bottom. Subject centered, isolated on white.';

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
export function acesso(email) {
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
// prova grátis: a IA já devolve a foto gravada no vaso (igual aos exemplos), sem o arquivo do laser
// (sem imagem de exemplo junto: com ela a IA copiava as pessoas do exemplo)
export const PROMPT_MOCKUP = 'Product photo of a stainless steel tumbler, front view, polished mirror steel top and bottom bands, matte black body, dark navy background with soft blue rim light and a subtle reflection below. On the black body, laser engrave the EXACT people or animals from the attached photo as a highly detailed silver-white scratchboard engraving with fine hatching and cross-hatching, a softly hatched background circle behind them, filling most of the black body and fading softly at the edges. Keep their faces, expressions, hair, clothes and pose exactly like the photo so they are clearly recognizable. No text, no logo, no watermark.';
async function gerarArte(fotoDataUrl, formato, mockup = false) {
  const r = await fetch('https://openrouter.ai/api/v1/images', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ENV.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODELO, prompt: mockup ? PROMPT_MOCKUP : PROMPT, aspect_ratio: mockup ? '3:4' : formato,
      input_references: [{ type: 'image_url', image_url: { url: fotoDataUrl } }] }),
    signal: AbortSignal.timeout(150_000),
  });
  const j = await r.json().catch(() => ({}));
  const b64 = j?.data?.[0]?.b64_json;
  if (!r.ok || !b64) throw new Error(`IA ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return { imagem: 'data:image/png;base64,' + b64, custo: j?.usage?.cost ?? null };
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
    return json(res, 200, { total: linhas.length, eventos: linhas.slice(desde).map(l => JSON.parse(l)) });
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
    // sem o Generador: só os diseños de prueba (o 1º limpo; os outros a área mostra com marca d'água)
    // ponytail: a marca d'água é posta no navegador; quem souber abrir a rede vê a imagem limpa. Marca no servidor exige lib de imagem.
    if (!a.gerador && (db.clientes[a.email].geracoes?.total || 0) >= PRUEBAS) return json(res, 403, { erro: 'sin-generador' });
    const { foto, formato } = JSON.parse(await lerCorpo(req, 6e6) || '{}');
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(foto || '')) return json(res, 400, { erro: 'foto' });
    const c = db.clientes[a.email], g = c.geracoes ||= { total: 0, dia: '', hoje: 0 };
    if (g.dia !== hoje()) { g.dia = hoje(); g.hoje = 0; }
    if (db.dia.data !== hoje()) db.dia = { data: hoje(), total: 0 };
    if (g.hoje >= LIMITE_DIA_CLIENTE || db.dia.total >= TETO_DIA_GERAL) return json(res, 429, { erro: 'limite' });
    try {
      const r = await gerarArte(foto, formato === '4:3' ? '4:3' : '3:4', !a.gerador);
      g.hoje++; g.total++; db.dia.total++; salvar();
      console.log('gerado', a.email, r.custo); registrar(req, a.email, 'gerou');
      return json(res, 200, { imagem: r.imagem, usadas: g.total, mockup: !a.gerador });
    } catch (e) { console.error(e.message); return json(res, 502, { erro: 'ia' }); }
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
