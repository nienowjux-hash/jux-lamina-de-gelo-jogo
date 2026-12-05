/* O OLHO DO SOL NEGRO animado por IMAGEM (2026-12-04: "a animacao do olho se mexendo por codigo ta terrivel; em todos os mapas troca").
   Folha: ref/batalha/olho_sol_negro.png -> tools/cut_olho.py -> olho_sol_sprites.js (window.OLHO_SOL, 12 quadros):
   0 reto, 1-2 esquerda, 3 volta, 4-5 direita, 6 volta, 7 semicerra, 8 quase fechado, 9 fechado, 10 abrindo, 11 com raiva.
   OLHO_SOL_ANIM.novo() -> um olho com a sua propria vida: parado respirando, de tempos em tempos olha para um lado, pisca ou semicerra;
   num golpe forte (forte=true) arregala com raiva. Os quadros trocam CRUZADOS (um entra enquanto o outro sai), sem pulo. */
'use strict';
window.OLHO_SOL_ANIM = (function () {
  const D = window.OLHO_SOL;
  if (!D) return null;
  const im = new Image(); im.src = D.atlas;
  const R = (a, b) => a + Math.random() * (b - a);
  // cada acao: [quadro, segundos parado nele]; a troca entre um e outro leva TROCA segundos
  const ACOES = {
    esquerda: [[1, .35], [2, 1.3], [3, .35], [0, 0]],
    direita: [[4, .35], [5, 1.3], [6, .35], [0, 0]],
    pisca: [[8, .07], [9, .1], [10, .1], [0, 0]],
    desconfia: [[7, 1.2], [0, 0]],
    raiva: [[11, 1.1], [0, 0]],
  };
  const TROCA = .16;
  function novo() {
    const E = {f: 0, ant: 0, k: 1, fila: [], espera: 0, prox: R(1.5, 3.5), forteAntes: false};
    function proxima(nome) {E.fila = ACOES[nome].slice(); E.espera = 0; avanca();}
    function avanca() {const p = E.fila.shift(); if (!p) return; E.ant = E.f; E.f = p[0]; E.k = 0; E.espera = p[1];}
    function passo(dt, forte) {
      if (forte && !E.forteAntes) proxima('raiva');
      E.forteAntes = forte;
      E.k = Math.min(1, E.k + dt / TROCA);
      if (E.k >= 1) {E.espera -= dt; if (E.espera <= 0 && E.fila.length) avanca();}
      if (!E.fila.length && E.f === 0 && E.k >= 1) {E.prox -= dt;
        if (E.prox <= 0) {const r = Math.random();
          proxima(r < .3 ? 'esquerda' : r < .6 ? 'direita' : r < .82 ? 'pisca' : 'desconfia'); E.prox = R(2.2, 5);}}}
    function quadro(c, q, x, y, s, a) {if (a <= 0) return; c.save(); c.globalAlpha *= a;
      c.drawImage(im, q * D.w, 0, D.w, D.h, x - D.cx * s, y - D.cy * s, D.w * s, D.h * s); c.restore();}
    // cx, cy = o meio do olho no fundo; larg = a largura da amendoa (o olho aberto) no fundo
    function desenha(c, cx, cy, larg, dt, forte) {
      if (!(im.complete && im.naturalWidth)) return;
      passo(Math.min(dt || .016, .05), !!forte);
      const t = performance.now() / 1000, s = larg * 1.12 / D.amendoa * (1 + Math.sin(t * .9) * .012);
      const k = E.k * E.k * (3 - 2 * E.k);
      c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      if (k < 1) quadro(c, E.ant, cx, cy, s, 1 - k);
      quadro(c, E.f, cx, cy, s, k < 1 ? Math.min(1, .3 + k * 1.2) : 1);
      // o brilho roxo respirando por cima (luz somada, fraquinho)
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .08 + .1 * Math.pow(.5 + .5 * Math.sin(t * 1.3), 2);
      quadro(c, E.f, cx, cy, s, 1); c.restore();}
    return {desenha};
  }
  return {novo};
})();
