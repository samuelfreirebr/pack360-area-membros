// Transforma a arte da IA (desenho preto no fundo branco) nos arquivos do laser.
// Roda no navegador; o teste (laser.teste.js) roda no Node.
// Convenção dos arquivos: PRETO = onde o laser trabalha; o resto é transparente.
(function (g) {
  // ===== AJUSTES =====
  const LIMIAR = 140;    // 0-255: mais alto = mais traço vira preto
  const FECHAR = 4;      // px: fecha frestas do contorno antes de separar o fundo
  const ALTURA_MM = 80;  // altura do desenho no SVG (o cliente redimensiona no LightBurn)
  // ===================

  // Dilatação quadrada separável (linha e coluna) com soma acumulada: O(n).
  function dilatar(m, w, h, r) {
    const t = new Uint8Array(m.length), o = new Uint8Array(m.length);
    const pass = (src, dst, n, len, idx) => {
      const acc = new Int32Array(len + 1);
      for (let a = 0; a < n; a++) {
        for (let b = 0; b < len; b++) acc[b + 1] = acc[b] + src[idx(a, b)];
        for (let b = 0; b < len; b++) {
          const lo = Math.max(0, b - r), hi = Math.min(len, b + r + 1);
          dst[idx(a, b)] = acc[hi] - acc[lo] > 0 ? 1 : 0;
        }
      }
    };
    pass(m, t, h, w, (y, x) => y * w + x);
    pass(t, o, w, h, (x, y) => y * w + x);
    return o;
  }

  // Branco ligado à borda da imagem = fundo.
  function fundo(livre, w, h) {
    const bg = new Uint8Array(w * h), pilha = [];
    const pus = i => { if (livre[i] && !bg[i]) { bg[i] = 1; pilha.push(i); } };
    for (let x = 0; x < w; x++) { pus(x); pus((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { pus(y * w); pus(y * w + w - 1); }
    while (pilha.length) {
      const i = pilha.pop(), x = i % w;
      if (x > 0) pus(i - 1);
      if (x < w - 1) pus(i + 1);
      if (i >= w) pus(i - w);
      if (i < w * (h - 1)) pus(i + w);
    }
    return bg;
  }

  // rgba: Uint8ClampedArray (ImageData.data). Devolve as duas máscaras (1 = laser).
  function mascaras(rgba, w, h) {
    const n = w * h, linhas = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const p = i * 4, a = rgba[p + 3] / 255;
      const lum = (0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]) * a + 255 * (1 - a);
      linhas[i] = lum < LIMIAR ? 1 : 0;
    }
    const fechado = dilatar(linhas, w, h, FECHAR);
    const livre = new Uint8Array(n);
    for (let i = 0; i < n; i++) livre[i] = fechado[i] ? 0 : 1;
    const bg = dilatar(fundo(livre, w, h), w, h, FECHAR);
    const negativo = new Uint8Array(n);
    for (let i = 0; i < n; i++) negativo[i] = !linhas[i] && !bg[i] ? 1 : 0;
    return { linhas, negativo };
  }

  // Máscara -> pixels RGBA (preto onde 1, transparente no resto).
  function rgbaDe(m) {
    const d = new Uint8ClampedArray(m.length * 4);
    for (let i = 0; i < m.length; i++) d[i * 4 + 3] = m[i] ? 255 : 0;
    return d;
  }

  // Máscara -> SVG vetorial em milímetros (só os caminhos pretos).
  function svgDe(m, w, h, tracer) {
    const d = new Uint8ClampedArray(m.length * 4);
    for (let i = 0; i < m.length; i++) { const v = m[i] ? 0 : 255; d.set([v, v, v, 255], i * 4); }
    const svg = tracer.imagedataToSVG({ width: w, height: h, data: d }, {
      colorsampling: 0, numberofcolors: 2, mincolorratio: 0, colorquantcycles: 1,
      pal: [{ r: 0, g: 0, b: 0, a: 255 }, { r: 255, g: 255, b: 255, a: 255 }],
      ltres: 0.5, qtres: 0.5, pathomit: 6, roundcoords: 1, blurradius: 0, linefilter: true,
    });
    const caminhos = (svg.match(/<path[^>]*>/g) || []).filter(p => p.includes('rgb(0,0,0)'));
    const mmW = (ALTURA_MM * w / h).toFixed(1);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${mmW}mm" height="${ALTURA_MM}mm" viewBox="0 0 ${w} ${h}">${caminhos.join('')}</svg>`;
  }

  const Laser = { mascaras, rgbaDe, svgDe, LIMIAR, ALTURA_MM };
  if (typeof module !== 'undefined') module.exports = Laser; else g.Laser = Laser;
})(typeof self !== 'undefined' ? self : this);
