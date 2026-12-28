// node servidor/servidor.teste.js — confere webhook, acesso e reembolso.
import assert from 'node:assert';
import { createHmac } from 'node:crypto';
import { tmpdir } from 'node:os';
process.env.PASTA_DADOS = tmpdir() + '/p360-teste-' + Date.now();
const S = await import('./servidor.js');

const PACK = '46c8ddae-36d7-4f42-9230-4ce787b4bbc7';
const venda = (id, nome, status = 'paid', tipo = 'main', pid = PACK) => ({ secret: 'seg', event: 'purchase_approved',
  data: { id, status, offer_type: tipo, customer: { email: ' Ana@X.com ', name: 'Ana' }, product: { id: pid, name: nome }, amount: 8.9 } });

// assinatura: corpo com secret e cabeçalho HMAC
const corpo = venda('1', 'Pack 360 Láser Pro'), bruto = JSON.stringify(corpo), ts = String(Math.floor(Date.now() / 1000));
assert.ok(S.webhookValido(bruto, {}, corpo, 'seg'));
assert.ok(!S.webhookValido(bruto, {}, { ...corpo, secret: 'errado' }, 'seg'));
const sig = createHmac('sha256', 'seg').update(`${ts}.${bruto}`).digest('hex');
assert.ok(S.webhookValido(bruto, { 'x-cakto-signature': 'v1=' + sig, 'x-cakto-timestamp': ts }, {}, 'seg'));

await S.registrarVenda(corpo);
assert.deepEqual(S.acesso('ana@x.com'), { email: 'ana@x.com', nome: 'Ana', gerador: false, usadas: 0, pruebas: 3, produtos: ['pack 360 láser pro'] });
// V2: lista com o upsell
await S.registrarVenda({ event: 'purchase_approved', data: [venda('2', 'Generador 360', 'paid', 'upsell').data] });
assert.equal(S.acesso('ANA@x.com').gerador, true);
// reembolso do upsell tira só o Generador
await S.registrarVenda({ event: 'refund', data: venda('2', 'Generador 360', 'refunded').data });
assert.equal(S.acesso('ana@x.com').gerador, false);
await S.registrarVenda({ event: 'refund', data: venda('1', 'Pack 360 Láser Pro', 'refunded').data });
assert.equal(S.acesso('ana@x.com'), null);
assert.equal(S.acesso('ninguem@x.com'), null);
// e-mail bloqueado nunca entra, mesmo com compra paga
await S.registrarVenda({ ...corpo, data: { ...corpo.data, id: 'bloq', customer: { email: 'EOGH1S@gmail.com', name: 'X' } } });
assert.equal(S.acesso('eogh1s@gmail.com'), null);
// produto de outro funil não libera acesso
await S.registrarVenda(venda('9', 'Robot HackerBook', 'paid', 'main', 'outro-funil'));
assert.equal(S.acesso('ana@x.com'), null);
// histórico de acessos: contagens por cliente
const ev = (t, tipo, ip = '1.1.1.1') => ({ t, email: 'ana@x.com', tipo, ip });
const [r] = S.resumoAcessos([ev('2026-12-02T10:00:00Z', 'login'), ev('2026-12-02T10:01:00Z', 'ativo'), ev('2026-12-02T10:02:00Z', 'ativo', '2.2.2.2'),
  ev('2026-12-02T10:03:00Z', 'tela'), ev('2026-12-02T09:00:00Z', 'login-falhou'), ev('2026-12-02T10:04:00Z', 'abrir')]);
assert.deepEqual(r, { email: 'ana@x.com', primeiro: '2026-12-02T09:00:00Z', ultimo: '2026-12-02T10:04:00Z', logins: 1, falhas: 1, aberturas: 0, minutos: 2, cliques: 1, ips: 2 });
console.log('ok: servidor');

// fila do WhatsApp: abandono, recusa e pagamento gerado não viram compra
assert.ok(S.ehVenda('purchase_approved') && S.ehVenda('refund') && S.ehVenda(''));
for (const ev of ['checkout_abandonment', 'purchase_refused', 'pix_gerado', 'boleto_gerado', 'pix_expirado', 'refund_requested', 'dispute_defense_requested']) assert.ok(!S.ehVenda(ev), ev);
assert.equal(S.nomeEvento({ event: { custom_id: 'pix_gerado' } }), 'pix_gerado');


// estilos do Generador: nome desconhecido cai no "tierno"; só o elegante é a faixa no fundo preto
assert.equal(S.estiloValido('navidad'), 'navidad');
assert.equal(S.estiloValido('constructor'), 'tierno');
assert.equal(S.estiloValido(undefined), 'tierno');
assert.ok(S.ESTILOS.elegante.includes('PURE BLACK') && !S.ESTILOS.tierno.includes('PURE BLACK'));
// foto de caminhão, logo ou objeto também vale em todos os estilos
for (const p of [...Object.values(S.ESTILOS), S.promptDe('personalizado', 'montañas')]) assert.ok(/vehicle, logo/.test(p) && !/person\(s\)/.test(p));
console.log('ok: estilos');

// personalizado: o texto do cliente entra limpo (sem aspas/quebras) e cortado em 200 letras
assert.equal(S.estiloValido('personalizado'), 'personalizado');
assert.equal(S.limparPedido(' taller "mecánico"\ncon <autos> '), 'taller mecánico con autos');
assert.equal(S.limparPedido('x'.repeat(500)).length, 200);
assert.ok(S.promptDe('personalizado', 'playa con palmeras').includes('"playa con palmeras"'));
assert.equal(S.promptDe('navidad'), S.ESTILOS.navidad);
console.log('ok: personalizado');

// galeria: só aceita o nome no formato <horário>-<estilo> (nada de ../)
assert.ok(S.idArteValido('1765400000000-navidad'));
assert.ok(!S.idArteValido('../clientes') && !S.idArteValido('1765400000000-../x') && !S.idArteValido(''));
console.log('ok: galeria');
