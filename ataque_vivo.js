/* FUNDO DE LUTA VIVO do ataque (5C-5d, 2026-12-03: 'aqui o cenario tem que ser vivo: fogo mexendo, as bandeirinhas balancando, as
   lampadas na arvore mexendo, a casa saindo fumaca, o olho la em cima mexendo'). Fundo: assets/batalha/fundo_ataque.jpg (sem a pupila
   e sem as 5 lanternas: elas andam por cima). Recortes e lugares de tools/ataque_luta_vivo.py (ataque_vivo_dados.js, window.ATQ_DADOS),
   em px do canvas da luta (960x540):
   - FOGO roxo animado (ref/vila2/fogo_roxo2.png) na fogueira e nos telhados, com fagulhas subindo;
   - OLHO do sol negro respirando e a PUPILA procurando pelos lados (igual ao altar do Ignarok);
   - LANTERNAS da arvore balancando como pendulo (cada uma com o seu ritmo; golpe forte balanca mais);
   - BANDEIRINHAS e panos rasgados ondulando ao vento quente (fatias, o topo preso);
   - FUMACA roxa (ref/vila2/fumaca_roxa2.png) saindo da chamine da forja; cinzas caindo. */
'use strict';
// 5C-5e (2026-12-04): um fundo vivo por luta: a praca (ATQ_DADOS), a forja e as casas (ATQ_DADOS2, tools/ataque_luta_vivo2.py;
// usam a folha do fogo e da fumaca da praca). ATQ_VIVOS[G.fundo].desenha
function atqVivoCria(D) {
  if (!D) return null;
  const R = (a, b) => a + Math.random() * (b - a);
  const img = u => {const i = new Image(); i.src = u; return i;};
  const ok = i => i.complete && i.naturalWidth;
  const P = D.pupila, F = D.fogo, M = D.fumaca, pup = img(P.url), olho = img(D.olho.url), fogo = img(D.fogo.atlas), fum = img(D.fumaca.atlas);
  const bands = D.bandeiras.map(b => ({...b, im: img(b.url)}));
  const lans = D.lanternas.map((l, i) => ({...l, im: img(l.url), ang: 0, v: 0, fase: i * 1.7, per: 2.2 + i * .23}));
  const olhar = {x: 0, y: 0, vx: 0, vy: 0, alvoX: 0, alvoY: 0, prox: 1.5, larg: 1, alvoL: 1};
  const fag = [], cinza = [];
  // (2026-12-04) o olho agora e a folha desenhada (olho_sol.js); a pupila por codigo so fica se a folha nao carregar
  const OS = window.OLHO_SOL_ANIM && P ? OLHO_SOL_ANIM.novo() : null;
  function fogoEm(c, t, x, y, l, i) {const s = l / F.larg, q = Math.floor(t * 11 + i * 3) % 8;
    c.drawImage(fogo, q * F.w, 0, F.w, F.h, x - F.base[0] * s, y - F.base[1] * s, F.w * s, F.h * s);}
  function desenha(c, t, dt) {
    dt = Math.min(dt || .016, .05);
    const tr = typeof shake === 'number' ? shake : 0;
    // o olho desenhado cobre o pintado: pela amendoa pintada ou pela coroa de espinhos pintada (D.olho), o que for maior
    if (OS) OS.desenha(c, (P.olho[0] + P.olho[1]) / 2, P.olho[2], Math.max(P.olho[1] - P.olho[0], D.olho.w * 1.1 * (window.OLHO_SOL.amendoa / window.OLHO_SOL.w)), dt, tr > 9);
    // OLHO respirando
    if (!OS && ok(olho)) {const O = D.olho; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .1 + .28 * Math.pow(.5 + .5 * Math.sin(t * .9), 2);
      c.drawImage(olho, O.x, O.y, O.w, O.h); c.restore();}
    // PUPILA procurando (mola: anda rapido e para macio); golpe forte = olha para a luta
    if (!OS && ok(pup)) {const O = olhar, [ox0, ox1, oy, oh] = P.olho, cx = (ox0 + ox1) / 2;
      O.prox -= dt;
      if (tr > 9 && O.alvoX < 8) {O.alvoX = 12 + R(-2, 2); O.alvoY = 3; O.prox = R(1.2, 2); O.alvoL = .8;}
      else if (O.prox <= 0) {const r = Math.random();
        if (r < .3) {O.alvoX = R(-14, -7); O.alvoY = R(-1, 2); O.alvoL = 1;}
        else if (r < .55) {O.alvoX = R(7, 14); O.alvoY = R(1, 4); O.alvoL = .85;}
        else if (r < .8) {O.alvoX = R(-3, 3); O.alvoY = R(-1, 2); O.alvoL = 1.12;}
        else {O.alvoX = O.x + R(-5, 5); O.alvoY = R(-2, 2); O.alvoL = .9;}
        O.prox = R(1.4, 3.6);}
      const kk = 38, am = 2 * Math.sqrt(kk);
      O.vx += ((O.alvoX - O.x) * kk - O.vx * am) * dt; O.vy += ((O.alvoY - O.y) * kk - O.vy * am) * dt;
      O.x += O.vx * dt; O.y += O.vy * dt; O.larg += (O.alvoL - O.larg) * Math.min(1, dt * 3);
      c.save(); c.beginPath();
      c.moveTo(ox0, oy); c.quadraticCurveTo(cx, oy - oh * 2, ox1, oy); c.quadraticCurveTo(cx, oy + oh * 2, ox0, oy); c.closePath(); c.clip();
      c.translate(P.cx + O.x, P.cy + O.y); c.scale(O.larg, 1);
      c.drawImage(pup, P.x - P.cx, P.y - P.cy, P.w, P.h);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + .15 * Math.sin(t * 2.2); c.drawImage(pup, P.x - P.cx, P.y - P.cy, P.w, P.h); c.restore();}
    // FUMACA da chamine (um quadro cheio + o proximo entrando)
    if (ok(fum)) for (const [k, [x, y, l]] of D.chamines.entries()) {const s = l * 1.5 / (M.w * .34), f = t * 4 + k * 2.3, q = Math.floor(f) % 8, q2 = (q + 1) % 8, m = f - Math.floor(f);
      c.save(); c.globalAlpha = .7; c.drawImage(fum, q * M.w, 0, M.w, M.h, x - M.base[0] * s, y - M.base[1] * s, M.w * s, M.h * s);
      c.globalAlpha = .7 * m; c.drawImage(fum, q2 * M.w, 0, M.w, M.h, x - M.base[0] * s, y - M.base[1] * s, M.w * s, M.h * s); c.restore();}
    // BANDEIRINHAS e panos ao vento quente
    for (const [n, B] of bands.entries()) {if (!ok(B.im)) continue; const iw = B.im.naturalWidth, ih = B.im.naturalHeight, sy = B.h / ih;
      const raj = .6 + .4 * Math.sin(t * .6 + n) * Math.sin(t * .27 + 2 * n), amp = B.h > 40 ? 3.2 : 2.2;
      for (let y0 = 4; y0 < ih; y0 += 2) {const u = y0 / ih;
        const dx = Math.pow(u, 1.4) * amp * raj * Math.sin(t * 2.6 - u * 4 + n) + Math.pow(u, 2) * 1 * Math.sin(t * 6.1 - u * 8 + n);
        c.drawImage(B.im, 0, y0, iw, 2, B.x + dx, B.y + y0 * sy, B.w, 2 * sy + .3);}}
    // LANTERNAS: pendulo preso no galho (o vento empurra de leve; golpe forte da um tranco)
    for (const L of lans) {if (!ok(L.im)) continue;
      const vento = .05 * Math.sin(t * (6.283 / L.per) + L.fase) + .025 * Math.sin(t * 1.7 + L.fase * 2);
      L.v += ((vento - L.ang) * 9 - L.v * 1.2) * dt; if (tr > 9) L.v += R(-.6, .6) * dt * 10; L.ang += L.v * dt;
      c.save(); c.translate(L.px, L.py); c.rotate(L.ang); c.drawImage(L.im, L.x - L.px, L.y - L.py, L.w, L.h);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .18 + .1 * Math.sin(t * 3 + L.fase); c.drawImage(L.im, L.x - L.px, L.y - L.py, L.w, L.h); c.restore();}
    // FOGO roxo: a fogueira e as brasas dos telhados, com fagulhas
    if (ok(fogo)) {const [fx, fy, fl] = D.fogueira, FC = D.fogueira_clip;
      // fornalha da forja (2026-12-04, 'fogo ficou errado em cima do nada'): a chama fica so dentro da boca de pedra (arco + paredes)
      if (FC) {c.save(); c.beginPath(); c.arc(FC[0], FC[1], FC[2], Math.PI, 0); c.lineTo(FC[0] + FC[2], FC[3]); c.lineTo(FC[0] - FC[2], FC[3]); c.closePath(); c.clip();}
      fogoEm(c, t, fx, fy, fl * (D.fogueira_l || .62), 0); if (FC) c.restore();
      for (const [i, [x, y, l]] of D.telhados.entries()) fogoEm(c, t, x, y, l, i + 1);
      if (!FC && fag.length < 50 && Math.random() < dt * 9) fag.push({x: fx + R(-fl * .25, fl * .25), y: fy - R(10, 40), vx: R(-6, 6), vy: R(-40, -20), vida: 0, max: R(.8, 1.8)});
      for (const [x, y] of D.telhados) if (fag.length < 50 && Math.random() < dt * 2) fag.push({x: x + R(-6, 6), y: y - 8, vx: R(-4, 4), vy: R(-28, -14), vida: 0, max: R(.6, 1.3)});}
    // CINZAS caindo do ceu (flocos cinza-lilas)
    if (cinza.length < 40 && Math.random() < dt * 6) cinza.push({x: R(0, 960), y: -6, vx: R(4, 12), vy: R(10, 22), vida: 0, max: R(14, 26), r: R(.8, 1.8), f: R(0, 6)});
    c.save();
    for (let i = cinza.length - 1; i >= 0; i--) {const p = cinza[i]; p.vida += dt; p.y += p.vy * dt; p.x += p.vx * dt + Math.sin(t * 1.3 + p.f) * .3;
      if (p.y > 540 || p.vida > p.max) {cinza.splice(i, 1); continue;}
      c.fillStyle = `rgba(190,175,210,${.55 * Math.min(1, p.vida)})`; c.fillRect(p.x, p.y, p.r * 1.6, p.r);}
    c.globalCompositeOperation = 'lighter';
    for (let i = fag.length - 1; i >= 0; i--) {const p = fag[i]; p.vida += dt; if (p.vida > p.max) {fag.splice(i, 1); continue;}
      p.x += p.vx * dt + Math.sin(t * 5 + i) * .25; p.y += p.vy * dt;
      const a = 1 - p.vida / p.max; c.fillStyle = `rgba(215,120,255,${a})`; c.fillRect(p.x, p.y, 1.5, 1.5);}
    c.restore();
  }
  return {desenha};
}
window.ATQ_VIVO = atqVivoCria(window.ATQ_DADOS);
window.ATQ_VIVOS = {ataque: window.ATQ_VIVO};
if (window.ATQ_DADOS && window.ATQ_DADOS2) for (const k in window.ATQ_DADOS2)
  window.ATQ_VIVOS['ataque_' + k] = atqVivoCria(Object.assign({fogo: window.ATQ_DADOS.fogo, fumaca: window.ATQ_DADOS.fumaca}, window.ATQ_DADOS2[k]));
