/* ============ FUNDO DA LUTA QUE REAGE (PLANO_TATICO.md parte 5, 2026-12-06) ============
   O chao de neve do campo de luta guarda a marca dos golpes, por imagem (ref/caca/chao_reage.png -> tools/cut_chao_reage.py -> chao_reage.js):
   - magia de GELO do Jux num inimigo: a neve levanta, cristais saltam e fica uma placa de gelo rachada em estrela;
   - MARRETA do Bino no chao (onde antes saiam as rachaduras desenhadas por codigo): cratera com pedras e fumacinha.
   A marca fica no chao uns 6 s e some devagar. Desenhado na camada do chao (embaixo dos personagens). Carregado depois de dupla.js. */
'use strict';
(function () {
  const D = window.JUX_CHAO; if (!D) return;
  // ImageBitmap (fetch + createImageBitmap) quando der: decodifica antes do golpe, sem engasgar no primeiro uso; senao, Image comum
  const IM = {};
  for (const [k, v] of Object.entries(D)) {
    IM[k] = {pronto: false};
    const comImg = () => { const i = new Image(); i.onload = () => { IM[k] = {img: i, w: i.naturalWidth, h: i.naturalHeight, pronto: true}; }; i.src = v.src; };
    if (window.createImageBitmap && window.fetch) fetch(v.src).then(r => r.blob()).then(b => createImageBitmap(b)).then(bm => { IM[k] = {img: bm, w: bm.width, h: bm.height, pronto: true}; }).catch(comImg);
    else comImg();
  }
  const L = [], FICA = 6, SOME = 1.6;
  window.chaoReage = function (k, x, y, esc) {
    if (!D[k]) return;
    for (const m of L) if (m.k === k && m.t < .5 && Math.hypot(m.x - x, m.y - y) < 70) return;   // golpe de varios acertos: uma marca so
    L.push({k, x, y, esc: esc || 1, t: 0}); if (L.length > 10) L.shift();
  };
  window.desenhaChaoReage = function (c, dt) {
    for (let i = L.length - 1; i >= 0; i--) {
      const m = L[i], S = D[m.k], im = IM[m.k]; m.t += dt || .016;
      if (m.t > FICA + SOME) { L.splice(i, 1); continue; }
      if (!im.pronto) continue;
      const q = m.t < .08 ? 0 : m.t < .2 ? 1 : m.t < .38 ? 2 : 3, a = m.t > FICA ? 1 - (m.t - FICA) / SOME : 1;
      const k = 1.15 * m.esc, w = S.w * k, h = S.h * k;
      c.save(); c.globalAlpha = Math.max(0, a); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(im.img, q * im.w / S.n, 0, im.w / S.n, im.h, m.x - S.ancora[0] * k, m.y - S.ancora[1] * k, w, h);
      c.restore();
    }
  };
  // a marreta: troca as rachaduras desenhadas por codigo (bino_batalha.js) pela cratera desenhada
  if (typeof rachaduras === 'function') {
    window.rachaduras = function (x, y, n, larg) { chaoReage('marreta', x, y + 4, Math.max(.6, Math.min(1.35, (larg || 200) / 280))); };
  }
  // o gelo: magia do Jux (G.magia) que acerta um inimigo marca o chao embaixo dele
  const hit0 = window.hitEnemy;
  window.hitEnemy = function (n, weak, mudo) {
    try { if (typeof hero === 'object' && hero.quem === 'jux' && G.magia && enemy && !enemy.voa) chaoReage('gelo', enemy.x, enemy.y + 4, (ALT_INIM[enemy.tipo] || 150) > 250 ? 1.3 : 1); } catch (e) {}
    return hit0.apply(this, arguments);
  };
})();
