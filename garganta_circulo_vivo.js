/* FUNDO DE LUTA VIVO do círculo do sol negro (Garganta, trecho 2; 2026-11-30). Fundo: assets/batalha/fundo_garganta_circulo.jpg
   (sem os panos dos estandartes; tools/garganta_circulo_vivo.py). Por cima, em px do canvas da luta (960x540):
   - os 2 ESTANDARTES ondulando (o pano recortado do desenho, em fatias numa onda; o topo fica preso na travessa);
   - os CRISTAIS roxos pulsando (a camada deles somada com brilho) e soltando faíscas roxas que sobem.
   A neve que cai é a da própria luta (drawBackdrop). */
'use strict';
window.GCIRC_VIVO = (function () {
  const D = window.GCIRC_DADOS;
  if (!D) return null;
  const R = (a, b) => a + Math.random() * (b - a);
  const panos = D.panos.map((P, k) => {const i = new Image(); i.src = P.url; void i.complete; return {...P, i, k};});
  const cri = new Image(); cri.src = D.cristais.url; void cri.complete;
  const fais = [];
  function desenha(c, t, dt) {
    dt = Math.min(dt || .016, .05);
    // cristais pulsando
    if (cri.complete && cri.naturalWidth) {const p = .5 + .5 * Math.sin(t * 1.6);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .15 + .35 * p; c.drawImage(cri, D.cristais.x, D.cristais.y); c.restore();
      if (fais.length < 26 && Math.random() < dt * 9) {const x = D.cristais.x + R(0, cri.naturalWidth), y0 = D.cristais.y + cri.naturalHeight * R(.3, .9);
        fais.push({x, y: y0, vida: 0, max: R(1.2, 2.4), vx: R(-4, 4)});}}
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = fais.length - 1; i >= 0; i--) {const f = fais[i]; f.vida += dt; if (f.vida > f.max) {fais.splice(i, 1); continue;}
      f.y -= dt * 16; f.x += (f.vx + Math.sin(t * 2 + i) * 4) * dt;
      const a = Math.sin(Math.PI * f.vida / f.max) * .8, g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, 4);
      g.addColorStop(0, `rgba(220,170,255,${a})`); g.addColorStop(1, 'rgba(170,90,255,0)'); c.fillStyle = g; c.fillRect(f.x - 4, f.y - 4, 8, 8);}
    c.restore();
    // estandartes ao vento
    for (const P of panos) {if (!P.i.complete || !P.i.naturalWidth) continue;
      const iw = P.i.naturalWidth, ih = P.i.naturalHeight, sy = P.h / ih, raj = .6 + .4 * Math.sin(t * .7 + P.k * 1.9) * Math.sin(t * .31 + 1 + P.k);
      for (let y0 = 0; y0 < ih; y0 += 2) {const u = Math.max(0, (P.y + y0 * sy - P.topo) / Math.max(1, P.base - P.topo));
        const dx = Math.pow(u, 1.4) * 4.2 * raj * Math.sin(t * 3.1 - u * 4.2 + P.k) + Math.pow(u, 2) * 1.4 * Math.sin(t * 7.3 - u * 9 + P.k);
        c.drawImage(P.i, 0, y0, iw, 2, P.x + dx, P.y + y0 * sy, P.w, 2 * sy + .2);}}
  }
  return {desenha};
})();
