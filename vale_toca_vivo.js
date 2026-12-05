/* FUNDO DE LUTA VIVO da toca dos lobos (Vale, trecho 1; 2026-11-30). Fundo: assets/batalha/fundo_vale_toca.jpg.
   Por cima (px do canvas da luta, 960x540):
   - AURORA: o verde do céu (camada do próprio desenho) cintila em faixas que ondulam, mais umas faixas verdes e roxas por código;
   - OLHOS DE LOBO: pares de olhos que se acendem no escuro da toca, piscam e somem (azul-gelo; os da Presa-Antiga, um azul
     e um branco cego, quando é a luta dela);
   - NÉVOA baixa passando no chão.
   A neve que cai é a da própria luta (drawBackdrop). */
'use strict';
window.VTOCA_VIVO = (function () {
  const D = window.VTOCA_DADOS;
  if (!D) return null;
  const R = (a, b) => a + Math.random() * (b - a);
  const aur = new Image(); aur.src = D.aurora.url; void aur.complete;
  const [TX, TY] = D.toca;
  const olhos = [], nevoa = [];
  for (let i = 0; i < 5; i++) nevoa.push({x: R(-200, 960), y: R(265, 320), rx: R(140, 240), ry: R(12, 22), v: R(5, 11), a: R(.05, .09)});
  let prox = R(1, 3);
  const presa = () => typeof ENEMIES !== 'undefined' && ENEMIES.some(e => e && e.tipo === 'presa');
  function desenha(c, t, dt) {
    dt = Math.min(dt || .016, .05);
    // aurora
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) for (let x = 150; x < 960; x += 6) {
      const y = 4 + k * 18 + Math.sin(x * .011 + t * .45 + k * 2) * 12, a = Math.max(0, .03 + .028 * Math.sin(x * .023 - t * .9 + k));
      c.fillStyle = `rgba(${k ? '150,120,255' : '90,255,190'},${a})`; c.fillRect(x, y, 6, 36 + Math.sin(t * .7 + x * .02) * 9);}
    if (aur.complete && aur.naturalWidth) {const L = D.aurora, w = aur.naturalWidth, h = aur.naturalHeight;
      for (let sx = 0; sx < w; sx += 4) {const a = .2 + .25 * Math.sin(sx * .045 - t * 1.1) * Math.sin(t * .37 + sx * .01); if (a <= 0) continue;
        c.globalAlpha = a; c.drawImage(aur, sx, 0, 4, h, L.x + sx, L.y + Math.sin(sx * .02 + t * .8) * 2.5, 4, h);}
      c.globalAlpha = 1;}
    c.restore();
    // olhos na toca
    prox -= dt;
    if (prox <= 0 && olhos.length < (presa() ? 1 : 3)) {prox = R(1.5, 4);
      olhos.push({x: TX + R(-26, 26), y: TY + R(-8, 14), vida: 0, max: R(2.2, 4.5), sep: R(5, 7), presa: presa() && !olhos.some(o => o.presa)});}
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = olhos.length - 1; i >= 0; i--) {const o = olhos[i]; o.vida += dt; if (o.vida > o.max) {olhos.splice(i, 1); continue;}
      const k = o.vida / o.max, ab = Math.min(1, k * 6, (1 - k) * 6), pisca = ((o.vida * 1.3) % 2.2) < .12 ? 0 : 1, a = ab * pisca * .9;
      if (a <= 0) continue;
      for (const s of [-1, 1]) {const cor = o.presa && s > 0 ? '235,240,250' : '150,215,255', ex = o.x + s * o.sep / 2, g = c.createRadialGradient(ex, o.y, 0, ex, o.y, 5);
        g.addColorStop(0, `rgba(${cor},${a})`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.fillRect(ex - 5, o.y - 5, 10, 10);
        c.fillStyle = `rgba(${cor},${a})`; c.fillRect(ex - 1.5, o.y - .7, 3, 1.4);}}
    c.restore();
    // névoa no chão
    for (const n of nevoa) {n.x += n.v * dt; if (n.x - n.rx > 960) {n.x = -n.rx; n.y = R(265, 320);}
      const g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.rx); g.addColorStop(0, `rgba(200,215,245,${n.a})`); g.addColorStop(1, 'rgba(200,215,245,0)');
      c.save(); c.translate(n.x, n.y); c.scale(1, n.ry / n.rx); c.translate(-n.x, -n.y); c.fillStyle = g; c.fillRect(n.x - n.rx, n.y - n.rx, n.rx * 2, n.rx * 2); c.restore();}
  }
  return {desenha};
})();
