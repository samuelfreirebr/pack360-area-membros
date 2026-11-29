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
assert.deepEqual(S.acesso('ana@x.com'), { email: 'ana@x.com', nome: 'Ana', gerador: false, usadas: 0, pruebas: 1, produtos: ['pack 360 láser pro'] });
// V2: lista com o upsell
await S.registrarVenda({ event: 'purchase_approved', data: [venda('2', 'Generador 360', 'paid', 'upsell').data] });
assert.equal(S.acesso('ANA@x.com').gerador, true);
// reembolso do upsell tira só o Generador
await S.registrarVenda({ event: 'refund', data: venda('2', 'Generador 360', 'refunded').data });
assert.equal(S.acesso('ana@x.com').gerador, false);
await S.registrarVenda({ event: 'refund', data: venda('1', 'Pack 360 Láser Pro', 'refunded').data });
assert.equal(S.acesso('ana@x.com'), null);
assert.equal(S.acesso('ninguem@x.com'), null);
// produto de outro funil não libera acesso
await S.registrarVenda(venda('9', 'Robot HackerBook', 'paid', 'main', 'outro-funil'));
assert.equal(S.acesso('ana@x.com'), null);
console.log('ok: servidor');
