/* FUNDO DE LUTA VIVO do moinho (Vale, trecho 2; 2026-11-30). Fundo: assets/batalha/fundo_vale_moinho.jpg.
   Por cima (px do canvas da luta, 960x540): a AURORA cintilando e ondulando; o GELO (lagoa, cristais e a roda) com um
   brilho que corre em onda e estrelinhas piscando; NÉVOA baixa no chão. A neve que cai é a da própria luta. */
'use strict';
window.VMOI_VIVO = (function () {
  const D = window.VMOI_DADOS;
  if (!D) return null;
  const R = (a, b) => a + Math.random() * (b - a);
  const aur = new Image(); aur.src = D.aurora.url; void aur.complete;
  const gel = new Image(); gel.src = D.gelo.url; void gel.complete;
  const nevoa = [], est = [];
  for (let i = 0; i < 5; i++) nevoa.push({x: R(-200, 960), y: R(270, 320), rx: R(140, 240), ry: R(12, 22), v: R(5, 11), a: R(.05, .09)});
  function desenha(c, t, dt) {
    dt = Math.min(dt || .016, .05);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) for (let x = 150; x < 960; x += 6) {
      const y = 4 + k * 18 + Math.sin(x * .011 + t * .45 + k * 2) * 12, a = Math.max(0, .03 + .028 * Math.sin(x * .023 - t * .9 + k));
      c.fillStyle = `rgba(${k ? '150,120,255' : '90,255,190'},${a})`; c.fillRect(x, y, 6, 36 + Math.sin(t * .7 + x * .02) * 9);}
    if (aur.complete && aur.naturalWidth) {const L = D.aurora, w = aur.naturalWidth, h = aur.naturalHeight;
      for (let sx = 0; sx < w; sx += 4) {const a = .2 + .25 * Math.sin(sx * .045 - t * 1.1) * Math.sin(t * .37 + sx * .01); if (a <= 0) continue;
        c.globalAlpha = a; c.drawImage(aur, sx, 0, 4, h, L.x + sx, L.y + Math.sin(sx * .02 + t * .8) * 2.5, 4, h);}}
    // gelo: um brilho que passa em onda da esquerda para a direita
    if (gel.complete && gel.naturalWidth) {const L = D.gelo, w = gel.naturalWidth, h = gel.naturalHeight;
      for (let sx = 0; sx < w; sx += 6) {const a = Math.max(0, Math.sin((L.x + sx) * .02 - t * 1.6)) ** 3 * .55; if (a < .02) continue;
        c.globalAlpha = a; c.drawImage(gel, sx, 0, 6, h, L.x + sx, L.y, 6, h);}
      c.globalAlpha = 1;
      if (est.length < 10 && Math.random() < dt * 5) est.push({x: L.x + R(0, w), y: L.y + R(0, h), vida: 0, max: R(.5, 1)});}
    for (let i = est.length - 1; i >= 0; i--) {const s = est[i]; s.vida += dt; if (s.vida > s.max) {est.splice(i, 1); continue;}
      const a = Math.sin(Math.PI * s.vida / s.max), l = 4 * a; c.strokeStyle = `rgba(220,245,255,${a})`; c.lineWidth = 1;
      c.beginPath(); c.moveTo(s.x - l, s.y); c.lineTo(s.x + l, s.y); c.moveTo(s.x, s.y - l); c.lineTo(s.x, s.y + l); c.stroke();}
    c.restore();
    for (const n of nevoa) {n.x += n.v * dt; if (n.x - n.rx > 960) {n.x = -n.rx; n.y = R(270, 320);}
      const g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.rx); g.addColorStop(0, `rgba(200,215,245,${n.a})`); g.addColorStop(1, 'rgba(200,215,245,0)');
      c.save(); c.translate(n.x, n.y); c.scale(1, n.ry / n.rx); c.translate(-n.x, -n.y); c.fillStyle = g; c.fillRect(n.x - n.rx, n.y - n.rx, n.rx * 2, n.rx * 2); c.restore();}
  }
  return {desenha};
})();
