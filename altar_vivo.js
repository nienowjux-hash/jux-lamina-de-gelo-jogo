/* FUNDO DE LUTA VIVO do altar (luta do Ignarok; 2026-12-01, "o cenario me pareceu estatico, botar uns efeitos ali").
   Fundo: assets/batalha/fundo_ignarok.jpg. Por cima, em px do canvas da luta (960x540), com os recortes de tools/altar_luta_vivo.py
   (altar_vivo_dados.js, window.ALTAR_DADOS):
   - LAVA das rachaduras do chao pulsando numa onda lenta que anda pelo chao;
   - OLHO do sol negro no ceu respirando roxo;
   - BRASEIROS: o fogo da vila tingido de roxo, por cima das chamas pintadas, com fagulhas roxas;
   - BANDEIRAS do floco de neve ondulando no ar quente (o topo fica preso);
   - fagulhas de magma subindo das rachaduras e vapor da neve derretendo nas bordas. Tremor forte = mais fagulhas. */
'use strict';
window.ALTAR_VIVO = (function () {
  const D = window.ALTAR_DADOS;
  if (!D) return null;
  const R = (a, b) => a + Math.random() * (b - a);
  const img = u => {const i = new Image(); i.src = u; return i;};
  // 2026-12-01 ('o olho podia se movimentar, olhando pros lados, tipo o olho de Sauron'): a PUPILA (a fenda) saiu do fundo e anda
  // dentro do olho: procura devagar pelos lados, para, olha de repente para os herois; nos golpes fortes vira rapido para a luta;
  // a fenda afina e alarga um pouco (como olho de gato). Sem efeito desenhado: so o desenho da pupila movido e preso nas palpebras
  const P = D.pupila, pup = P ? img(P.url) : null;
  const olhar = {x: 0, y: 0, vx: 0, vy: 0, alvoX: 0, alvoY: 0, prox: 1.5, larg: 1, alvoL: 1};
  const lava = img(D.lava), olho = img(D.olho.url), fogo = img(D.fogo.atlas), bands = D.bandeiras.map(b => ({...b, im: img(b.url)}));
  const ok = i => i.complete && i.naturalWidth;
  const F = D.fogo, fag = [], vapor = [], roxas = [];
  // (2026-12-04) o olho agora e a folha desenhada (olho_sol.js); a pupila por codigo so fica se a folha nao carregar
  const OS = window.OLHO_SOL_ANIM && P ? OLHO_SOL_ANIM.novo() : null;
  // vapor da neve derretendo: as bordas do altar (cantos com neve e o pe das paredes)
  const VAPOR = [[18, 300, 1], [940, 268, -1], [30, 452, 1], [925, 420, -1], [120, 262, 1], [870, 258, -1]];
  function desenha(c, t, dt) {
    dt = Math.min(dt || .016, .05);
    const tr = typeof shake === 'number' ? shake : 0;
    // LAVA: o brilho da propria lava somado por cima, numa onda que anda pelo chao (faixas de 80 px com fase diferente)
    if (ok(lava)) {const iw = lava.naturalWidth, k = iw / 960; c.save(); c.globalCompositeOperation = 'lighter';
      for (let x = 0; x < 960; x += 80) {const a = .06 + .24 * Math.pow(.5 + .5 * Math.sin(t * 1.5 - x * .011), 2) + Math.min(.2, tr * .01);
        c.globalAlpha = a; c.drawImage(lava, x * k, 270 * k, 80 * k, 270 * k, x, 270, 80, 270);}
      c.restore();}
    // o olho desenhado cobre o pintado: pela amendoa pintada ou pela coroa de espinhos pintada (D.olho), o que for maior
    if (OS) OS.desenha(c, (P.olho[0] + P.olho[1]) / 2, P.olho[2], Math.max(P.olho[1] - P.olho[0], D.olho.w * 1.1 * (window.OLHO_SOL.amendoa / window.OLHO_SOL.w)), dt, tr > 9);
    // OLHO do ceu: respira devagar
    if (!OS && ok(olho)) {const O = D.olho; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .12 + .3 * Math.pow(.5 + .5 * Math.sin(t * .9), 2);
      c.drawImage(olho, O.x, O.y, O.w, O.h); c.restore();}
    // PUPILA olhando
    if (!OS && P && ok(pup)) {const O = olhar, [ox0, ox1, oy, oh] = P.olho, cx = (ox0 + ox1) / 2, meio = (ox1 - ox0) / 2;
      O.prox -= dt;
      if (tr > 9 && O.alvoX < 10) {O.alvoX = 15 + R(-2, 2); O.alvoY = 4; O.prox = R(1.2, 2); O.alvoL = .8;}   // golpe forte: olha para a luta
      else if (O.prox <= 0) {const r = Math.random();
        if (r < .3) {O.alvoX = R(-17, -9); O.alvoY = R(-2, 2); O.alvoL = 1;}          // olha para a esquerda
        else if (r < .55) {O.alvoX = R(9, 17); O.alvoY = R(1, 5); O.alvoL = .85;}      // olha para os herois (direita e um pouco para baixo)
        else if (r < .8) {O.alvoX = R(-4, 4); O.alvoY = R(-1, 2); O.alvoL = 1.12;}     // encara (a fenda alarga)
        else {O.alvoX = O.x + R(-6, 6); O.alvoY = R(-3, 3); O.alvoL = .9;}             // um tremidinho, procurando
        O.prox = R(1.4, 3.6);}
      // mola: anda rapido e para macio (sem tremer)
      const kk = 38, am = 2 * Math.sqrt(kk);
      O.vx += ((O.alvoX - O.x) * kk - O.vx * am) * dt; O.vy += ((O.alvoY - O.y) * kk - O.vy * am) * dt;
      O.x += O.vx * dt; O.y += O.vy * dt; O.larg += (O.alvoL - O.larg) * Math.min(1, dt * 3);
      c.save(); c.beginPath();   // o olho aberto (amendoa): a pupila nao sai das palpebras
      c.moveTo(ox0, oy); c.quadraticCurveTo(cx, oy - oh * 2, ox1, oy); c.quadraticCurveTo(cx, oy + oh * 2, ox0, oy); c.closePath(); c.clip();
      const px = P.cx + O.x, py = P.cy + O.y;
      c.translate(px, py); c.scale(O.larg, 1);
      c.drawImage(pup, P.x - P.cx, P.y - P.cy, P.w, P.h);
      // a borda clara da fenda brilha um pouco mais (para a pupila andando aparecer bem)
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + .15 * Math.sin(t * 2.2); c.drawImage(pup, P.x - P.cx, P.y - P.cy, P.w, P.h); c.restore();}
    // BANDEIRAS ao vento quente (fatias de 2 px que andam numa onda; o topo preso)
    for (const [n, B] of bands.entries()) {if (!ok(B.im)) continue; const iw = B.im.naturalWidth, ih = B.im.naturalHeight, sy = B.h / ih;
      const raj = .6 + .4 * Math.sin(t * .6 + n) * Math.sin(t * .27 + 2 * n);
      for (let y0 = 6; y0 < ih; y0 += 2) {const u = y0 / ih;
        const dx = Math.pow(u, 1.5) * 3 * raj * Math.sin(t * 2.6 - u * 4 + n) + Math.pow(u, 2) * 1 * Math.sin(t * 6.1 - u * 8 + n);
        c.drawImage(B.im, 0, y0, iw, 2, B.x + dx, B.y + y0 * sy, B.w, 2 * sy + .3);}}
    // BRASEIROS: fogo roxo animado por cima do pintado
    if (ok(fogo)) {c.save(); c.filter = 'hue-rotate(255deg) saturate(1.35) brightness(1.05)';
      for (const [i, [x, y, l]] of D.braseiros.entries()) {const s = l / F.larg, q = Math.floor(t * 11 + i * 3) % 8;
        c.drawImage(fogo, q * F.w, 0, F.w, F.h, x - F.base[0] * s, y - F.base[1] * s, F.w * s, F.h * s);}
      c.restore();
      for (const [x, y] of D.braseiros) if (roxas.length < 24 && Math.random() < dt * 5) roxas.push({x: x + R(-8, 8), y: y - 16, vx: R(-5, 5), vy: R(-34, -20), vida: 0, max: R(.7, 1.4)});}
    // VAPOR da neve derretendo
    for (const [x, y, d] of VAPOR) if (vapor.length < 30 && Math.random() < dt * .9) vapor.push({x: x + R(-10, 10), y, d, vida: 0, max: R(3, 5), r: R(10, 18)});
    for (let i = vapor.length - 1; i >= 0; i--) {const v = vapor[i]; v.vida += dt; if (v.vida > v.max) {vapor.splice(i, 1); continue;}
      const k = v.vida / v.max; v.y -= dt * 11; v.x += dt * v.d * 6 * (1 + k);
      const r = v.r * (1 + k * 1.8), a = Math.sin(Math.PI * k) * .16;
      const g = c.createRadialGradient(v.x, v.y, 0, v.x, v.y, r); g.addColorStop(0, `rgba(214,196,240,${a})`); g.addColorStop(1, 'rgba(214,196,240,0)');
      c.fillStyle = g; c.fillRect(v.x - r, v.y - r, r * 2, r * 2);}
    // FAGULHAS: de magma (das rachaduras) e roxas (dos braseiros); golpe forte levanta mais
    const taxa = 7 + Math.min(30, tr * 2);
    if (fag.length < 60 && Math.random() < dt * taxa) {const p = D.fagulhas[(Math.random() * D.fagulhas.length) | 0];
      if (p) fag.push({x: p[0], y: p[1], vx: R(-4, 4), vy: R(-30, -14), vida: 0, max: R(1, 2.2)});}
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const L of [fag, roxas]) for (let i = L.length - 1; i >= 0; i--) {const p = L[i]; p.vida += dt; if (p.vida > p.max) {L.splice(i, 1); continue;}
      p.x += p.vx * dt + Math.sin(t * 5 + i) * .25; p.y += p.vy * dt;
      const a = 1 - p.vida / p.max; c.fillStyle = L === fag ? `rgba(255,${150 + 70 * a | 0},70,${a})` : `rgba(210,120,255,${a})`; c.fillRect(p.x, p.y, 1.5, 1.5);}
    c.restore();
  }
  return {desenha};
})();
