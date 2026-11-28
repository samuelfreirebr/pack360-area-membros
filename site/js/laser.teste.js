// Teste: node site/js/laser.teste.js [arte.rgba largura altura pasta-saida]
// Sem argumentos, roda a checagem mínima com uma imagem sintética.
const fs = require('fs');
const assert = require('assert');
const Laser = require('./laser.js');
const tracer = require('./imagetracer.js');

// Imagem sintética 40x40: fundo branco, um anel preto fechado (o "rosto").
const w = 40, h = 40, px = new Uint8ClampedArray(w * h * 4).fill(255);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const r = Math.hypot(x - 20, y - 20);
  if (r > 10 && r < 13) px.set([0, 0, 0, 255], (y * w + x) * 4);
}
const { linhas, negativo } = Laser.mascaras(px, w, h);
assert.equal(linhas[20 * w + 31], 1, 'anel = linha');
assert.equal(negativo[20 * w + 20], 1, 'dentro do anel = gravado no negativo');
assert.equal(negativo[2 * w + 2], 0, 'fundo nunca é gravado');
assert.ok(Laser.svgDe(linhas, w, h, tracer).includes('<path'), 'svg tem caminho');
console.log('ok: checagem mínima');

const [arq, W, H, saida] = process.argv.slice(2);
if (arq) {
  const m = Laser.mascaras(fs.readFileSync(arq), +W, +H);
  for (const k of ['linhas', 'negativo']) {
    fs.writeFileSync(`${saida}/${k}.mask`, Buffer.from(m[k]));
    fs.writeFileSync(`${saida}/${k}.svg`, Laser.svgDe(m[k], +W, +H, tracer));
  }
  console.log('ok: arquivos em', saida);
}
