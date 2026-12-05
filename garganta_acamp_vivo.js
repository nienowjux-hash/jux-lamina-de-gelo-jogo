/* FUNDO DE LUTA VIVO do acampamento do Capitão (Garganta, trecho 1; 2026-11-30). Fundo: assets/batalha/fundo_garganta_acamp.jpg
   (sem o pano do estandarte; tools/garganta_luta_vivo.py). Por cima, em px do canvas da luta (960x540):
   - FOGUEIRA: as chamas da folha do mapa (fogo_v2), um brilho laranja que pulsa no chão e nas pedras, e fagulhas subindo;
   - FUMAÇA fina saindo da fogueira e indo com o vento;
   - ESTANDARTE da Ordem ondulando (o pano recortado do desenho, em fatias que andam numa onda; o topo fica preso).
   - CORVOS (2026-12-01, desenho novo do covil com o trono e a arvore seca): os 3 pintados sairam do desenho e no lugar deles ficam 3
     corvos vivos (folha trilha1_corvos.js: olham em volta, grasnam, bicam, arrepiam) e mais 2 circulam sobre o acampamento.
     Golpe forte (tela tremendo) assusta: os do galho dao um pulo batendo asa e os que voam fogem para longe e voltam.
   A neve que cai é a da própria luta (drawBackdrop). */
'use strict';
window.GACAMP_VIVO = (function () {
  const D = window.GACAMP_DADOS;
  if (!D) return null;
  const R = (a, b) => a + Math.random() * (b - a);
  const pano = new Image(); pano.src = D.pano.url; void pano.complete;
  const fogo = new Image(); fogo.src = D.fogo.atlas; void fogo.complete;
  const F = D.fogo, [FX, FY, FL] = F.lugares[0];
  const fumos = [], fagulhas = [];
  // corvos (mesma folha do mapa e do acampamento da Trilha)
  const C = window.JUX_CORVOS, ci = C ? new Image() : null; if (ci) ci.src = C.atlas;
  const ESC = D.escCorvo || .64;
  const pousados = (D.corvos || []).map(([x, y]) => ({x, y, q: 12, t: R(0, 2), prox: R(1, 3), esq: true, pulo: 0}));
  const VOOS = [[300, 95, 170, 34], [560, 70, 210, 28]];
  const voando = VOOS.map((v, k) => ({v, a: R(0, 6.28), w: R(.25, .38) * (k ? -1 : 1), x: 0, y: 0, t: R(0, 3), bate: R(0, 1), esq: false, foge: 0, fx: 0, fy: 0}));
  let proxGrasna = R(3, 8), sustoT = 9, sustoForte = 0;
  const grasna = v => {if (typeof som === 'function') som(Math.random() < .5 ? 'corvo_0' : 'corvo_1', v);};
  function corvo(c, q, x, y, esc, esq) {if (!ci || !ci.complete || !ci.naturalWidth) return;
    c.save(); c.translate(Math.round(x), Math.round(y)); if (esq) c.scale(-1, 1);
    c.drawImage(ci, q * C.w, 0, C.w, C.h, -C.ax[q] * esc, -C.ay[q] * esc, C.w * esc, C.h * esc); c.restore();}
  let sonsProntos = false;   // grasnados do mapa (assets/vila/corvo_*) entram no banco de sons da luta na primeira vez
  const preparaSons = () => {if (sonsProntos || typeof SOM !== 'object') return; sonsProntos = true;
    for (const n of ['corvo_0', 'corvo_1', 'corvo_bando']) if (!SOM[n]) {const a = new Audio(); a.preload = 'auto';
      a.src = 'assets/vila/' + n + (a.canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3'); SOM[n] = a;}};
  function corvos(c, dt) {preparaSons();
    const tr = typeof shake === 'number' ? shake : 0; sustoT += dt;
    // SUSTO FORTE (a cota do Capitao estourando, 2026-12-01): os do galho levantam voo, rodam longe e voltam para o mesmo galho
    if (sustoForte) {sustoForte = 0; sustoT = 0; if (typeof som === 'function') som('corvo_bando', .55);
      for (const b of pousados) {b.voo = R(3.5, 5.5); b.t = 0; b.vx = R(140, 220) * (Math.random() < .5 ? -1 : 1); b.vy = -R(120, 170); b.ox = b.x; b.oy = b.y; b.px = b.x; b.py = b.y;}
      for (const b of voando) {b.foge = R(2.5, 4); b.fx = (b.x < 480 ? -1 : 1) * R(190, 260); b.fy = -R(110, 160);}}
    if (tr > 11 && sustoT > 3.5) {sustoT = 0; if (typeof som === 'function') som('corvo_bando', .45);
      for (const b of pousados) {b.pulo = .55; b.q = 16;}
      for (const b of voando) {b.foge = R(2.5, 4); b.fx = (b.x < 480 ? -1 : 1) * R(190, 260); b.fy = -R(110, 160);}}
    proxGrasna -= dt; if (proxGrasna <= 0) {proxGrasna = R(4, 10); grasna(R(.15, .28));}
    for (const b of pousados) {if (b.voo > 0) {b.voo -= dt; b.t += dt;
        // sai voando, faz uma volta e desce de novo no galho dele
        const ida = Math.min(1, b.t / 1.4), volta = b.voo < 1.6 ? 1 - b.voo / 1.6 : 0;
        const fx = b.ox + b.vx * ida * 1.6, fy = b.oy + b.vy * ida * 1.4 + Math.sin(b.t * 2) * 6;
        b.px = fx + (b.ox - fx) * volta; b.py = fy + (b.oy - fy) * volta; b.esq = volta > 0 ? b.ox < fx : b.vx < 0;
        if (b.voo <= 0) {b.voo = 0; b.q = 12; b.esq = true; b.t = 0; grasna(.25);}
        continue;}
      if (b.pulo > 0) {b.pulo -= dt; b.q = b.pulo > .25 ? 17 : 16; b.t = 0; continue;}
      b.t += dt;   // poses: 12 parado, 13 vira a cabeca, 14 grasna, 15 bica, 16 arrepia
      if (b.t > b.prox) {b.t = 0; const r = Math.random(); b.q = r < .35 ? 12 : r < .6 ? 13 : r < .75 ? 14 : r < .9 ? 15 : 16;
        b.prox = b.q === 12 ? R(1.5, 3.5) : R(.5, 1.2); if (b.q === 14) grasna(R(.2, .35));}}
    for (const b of voando) {b.t += dt;
      if (b.foge > 0) {b.foge -= dt; b.x += b.fx * dt; b.y += b.fy * dt * (b.foge > 1.4 ? 1 : -.9); b.esq = b.fx < 0;}
      else {const v = b.v, nx = v[0] + v[2] * Math.cos(b.a), ny = v[1] + v[3] * Math.sin(b.a) + Math.sin(b.t * 1.3) * 4;
        if (Math.hypot(nx - b.x, ny - b.y) > 30 && b.t > .1) {const dx = nx - b.x, dy = ny - b.y, d = Math.hypot(dx, dy), st = Math.min(d, 140 * dt); b.x += dx / d * st; b.y += dy / d * st; b.esq = dx < 0;}
        else {b.a += b.w * dt; b.esq = nx < b.x; b.x = nx; b.y = ny;}
        b.bate -= dt; if (b.bate < -R(2, 4)) b.bate = R(.7, 1.3);}
      const q = b.foge > 0 || b.bate > 0 ? Math.floor(b.t * 12) % 6 : 6 + Math.floor(b.t * 3) % 6;
      corvo(c, q, b.x, b.y, ESC * .7, b.esq);}
    for (const b of pousados) {if (b.voo > 0) {corvo(c, Math.floor(b.t * 12) % 6, b.px, b.py, ESC * .85, b.esq); continue;}
      corvo(c, b.q, b.x, b.y - (b.pulo > 0 ? Math.sin((.55 - b.pulo) / .55 * Math.PI) * 7 : 0), ESC, b.esq);}
  }
  function desenha(c, t, dt) {
    dt = Math.min(dt || .016, .05);
    const vento = 14 + Math.sin(t * .4) * 8;
    // brilho da fogueira no chão e nas pedras
    const pis = .8 + .2 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1);
    c.save(); c.globalCompositeOperation = 'lighter';
    let g = c.createRadialGradient(FX, FY, 2, FX, FY, 70 * pis);
    g.addColorStop(0, `rgba(255,150,60,${.3 * pis})`); g.addColorStop(.5, `rgba(255,110,40,${.1 * pis})`); g.addColorStop(1, 'rgba(255,110,40,0)');
    c.fillStyle = g; c.fillRect(FX - 80, FY - 80, 160, 160); c.restore();
    // fumaça (antes das chamas, que ficam na frente)
    if (fumos.length < 18 && Math.random() < dt * 5) fumos.push({x: FX + R(-4, 4), y: FY - 20, vida: 0, max: R(2.6, 4), r: R(5, 8)});
    for (let i = fumos.length - 1; i >= 0; i--) {const f = fumos[i]; f.vida += dt; if (f.vida > f.max) {fumos.splice(i, 1); continue;}
      const k = f.vida / f.max; f.y -= dt * 18; f.x += dt * (vento * .55 * k + Math.sin(t * 1.3 + i) * 3);
      const r = f.r * (1 + k * 2.6), a = Math.sin(Math.PI * k) * .22;
      g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); g.addColorStop(0, `rgba(190,196,214,${a})`); g.addColorStop(1, 'rgba(190,196,214,0)');
      c.fillStyle = g; c.fillRect(f.x - r, f.y - r, r * 2, r * 2);}
    // chamas
    if (fogo.complete && fogo.naturalWidth) {const s = FL / F.larg, q = Math.floor(t * 11) % 8;
      c.drawImage(fogo, q * F.w, 0, F.w, F.h, FX - F.base[0] * s, FY - F.base[1] * s, F.w * s, F.h * s);}
    // fagulhas
    if (fagulhas.length < 14 && Math.random() < dt * 6) fagulhas.push({x: FX + R(-6, 6), y: FY - 8, vx: R(-6, 6), vy: R(-38, -22), vida: 0, max: R(.8, 1.6)});
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = fagulhas.length - 1; i >= 0; i--) {const p = fagulhas[i]; p.vida += dt; if (p.vida > p.max) {fagulhas.splice(i, 1); continue;}
      p.x += (p.vx + vento * .3) * dt + Math.sin(t * 7 + i) * .3; p.y += p.vy * dt;
      const a = 1 - p.vida / p.max; c.fillStyle = `rgba(255,${170 + 60 * a | 0},90,${a})`; c.fillRect(p.x, p.y, 1.4, 1.4);}
    c.restore();
    // estandarte ao vento
    if (pano.complete && pano.naturalWidth) {const P = D.pano, iw = pano.naturalWidth, ih = pano.naturalHeight, sx = P.w / iw, sy = P.h / ih;
      const raj = .6 + .4 * Math.sin(t * .7) * Math.sin(t * .31 + 1);
      for (let y0 = 0; y0 < ih; y0 += 2) {const u = Math.max(0, (P.y + y0 * sy - P.topo) / Math.max(1, P.base - P.topo));
        const dx = Math.pow(u, 1.4) * 4.2 * raj * Math.sin(t * 3.1 - u * 4.2) + Math.pow(u, 2) * 1.4 * Math.sin(t * 7.3 - u * 9);
        c.drawImage(pano, 0, y0, iw, 2, P.x + dx, P.y + y0 * sy, P.w, 2 * sy + .2);}}
    if (C) corvos(c, dt);
  }
  return {desenha, assusta: () => {sustoForte = 1;}};
})();
