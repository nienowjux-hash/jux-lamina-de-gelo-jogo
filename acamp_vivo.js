/* FUNDO DE LUTA VIVO do acampamento goblin (2026-11-29, "quero que o ambiente de luta seja vivo: a bandeira do acampamento
   se mexendo e os corvos voando; um cenario de luta bem envolvente").
   Fundo: assets/batalha/fundo_trilha_acamp_vivo.jpg (sem o pano da bandeira e sem os corvos pintados; tools/acamp_luta.py).
   - BANDEIRA: o pano recortado do proprio desenho (acamp_vivo_dados.js) ondula ao vento, preso na travessa: cada linha do pano
     e deslocada por uma onda que cresce para a ponta solta; o vento vem em rajadas (mais forte e mais fraco).
   - CORVOS (folha do mapa, trilha1_corvos.js): os dois do galho ficam pousados e vivos (olham em volta, grasnam, bicam,
     arrepiam); outros tres circulam sobre o acampamento, batendo asa e planando, e um deles as vezes pousa na ponta do galho
     e depois volta a voar. Grasnado de vez em quando (assets/vila/corvo_*).
   Tudo em px do desenho (1920x1080); desenhado logo depois do fundo, atras dos personagens. */
'use strict';
window.ACAMP_VIVO = (function () {
  const D = window.ACAMP_VIVO_DADOS, C = window.JUX_CORVOS;
  if (!D) return null;
  const R = (a, b) => a + Math.random() * (b - a);
  const pano = new Image(); pano.src = D.pano.url;
  const ci = C ? new Image() : null; if (ci) ci.src = C.atlas;
  // grasnados (os mesmos do mapa) entram no banco de sons da luta
  let sonsProntos = false;   // so registra quando a luta ja carregou (o SOM da luta e criado depois deste arquivo)
  const preparaSons = () => {if (sonsProntos || typeof SOM !== 'object') return; sonsProntos = true;
    for (const n of ['corvo_0', 'corvo_1', 'corvo_bando']) if (!SOM[n]) {const a = new Audio(); a.preload = 'auto';
      a.src = 'assets/vila/' + n + (a.canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3'); SOM[n] = a;}};
  const grasna = v => {if (typeof som === 'function') som(Math.random() < .5 ? 'corvo_0' : 'corvo_1', v);};
  const ESC_POUSO = 1.12, ESC_VOO = .78;
  // pousados no galho (no lugar dos pintados; olham para a esquerda como no desenho)
  const pousados = D.corvos.map(([x, y]) => ({x, y, q: 12, t: R(0, 2), prox: R(1, 3), esq: true}));
  // a ponta do galho onde um corvo voando as vezes pousa
  const VISITA = [1580, 133];
  // voando em circulos sobre o acampamento (centro x, y, raio x, raio y)
  const VOOS = [[560, 210, 330, 70], [820, 150, 420, 60], [420, 280, 220, 55]];
  const voando = VOOS.map((v, k) => ({v: k, a: R(0, 6.28), w: R(.22, .36) * (k % 2 ? -1 : 1), x: 0, y: 0, t: R(0, 4), bate: R(0, 1), esq: false, est: 'voa', prox: R(14, 30)}));
  let prox = R(3, 8), visitante = null;
  // O CENARIO REAGE A LUTA (2026-11-29): golpe forte (tela tremendo) assusta os corvos e derruba neve das arvores;
  // vento forte dos golpes (FXC.vento: Tempestade, Nevasca, Rajada, tornado...) faz a bandeira bater forte.
  let susto = 0, sustoT = 0, bando = [], neve = [];
  const COPAS = [[0, 40, 330, 300], [330, 120, 560, 330], [560, 90, 760, 320], [1490, 40, 1900, 230]];   // copas com neve do desenho
  function assusta(forca) {susto = 1; sustoT = 0;
    if (typeof som === 'function') som('corvo_bando', Math.min(.7, .35 + forca * .02));
    for (const b of pousados) {b.pulo = .55; b.q = 16;}   // os do galho dao um pulo batendo asa (nao saem: o galho continua com eles)
    for (const b of voando) {b.foge = R(2.5, 4.5); b.fx = (b.x < 960 ? -1 : 1) * R(380, 520); b.fy = -R(220, 320);}
    const n = forca > 18 ? 5 : 3;   // um bando sai das arvores do acampamento
    for (let k = 0; k < n; k++) bando.push({x: R(120, 760), y: R(150, 300), vx: (Math.random() < .5 ? -1 : 1) * R(300, 460), vy: -R(160, 260), t: R(-.3, 0), esc: R(.55, .75)});
    derrubaNeve(forca);}
  function derrubaNeve(forca) {const n = Math.min(10, 2 + Math.round(forca / 4));
    for (let k = 0; k < n; k++) {const [x0, y0, x1, y1] = COPAS[(Math.random() * COPAS.length) | 0]; neve.push({x: R(x0, x1), y: R(y0, y1), vy: R(20, 60), t: 0, r: R(7, 14), rastro: []});}}

  function passo(dt) {
    const tr = typeof shake === 'number' ? shake : 0; sustoT += dt;
    if (tr > 11 && sustoT > 3.5) assusta(tr); else if (tr > 7 && Math.random() < dt * 2) derrubaNeve(tr);
    for (let i = bando.length - 1; i >= 0; i--) {const b = bando[i]; b.t += dt; if (b.t < 0) continue; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 40 * dt; if (b.t > 4) bando.splice(i, 1);}
    for (let i = neve.length - 1; i >= 0; i--) {const f = neve[i]; f.t += dt; f.vy += 520 * dt; f.y += f.vy * dt; f.x += Math.sin(f.t * 5) * 20 * dt;
      f.rastro.push([f.x, f.y]); if (f.rastro.length > 6) f.rastro.shift(); if (f.y > 640 || f.t > 2.2) neve.splice(i, 1);}
    prox -= dt; if (prox <= 0) {prox = R(4, 10); grasna(R(.18, .32));}
    for (const b of pousados) {if (b.pulo > 0) {b.pulo -= dt; b.q = b.pulo > .25 ? 17 : 16; b.t = 0; continue;}
      b.t += dt;   // poses: 12 parado, 13 vira a cabeca, 14 grasna, 15 bica, 16 arrepia/agacha
      if (b.t > b.prox) {b.t = 0; const r = Math.random(); b.q = r < .35 ? 12 : r < .6 ? 13 : r < .75 ? 14 : r < .9 ? 15 : 16; b.prox = b.q === 12 ? R(1.5, 3.5) : R(.5, 1.2);
        if (b.q === 14) grasna(R(.25, .4)); if (Math.random() < .15) b.esq = !b.esq;}}
    for (const b of voando) {b.t += dt;
      if (b.foge > 0) {b.foge -= dt; const k = Math.min(1, dt * 2.5); b.x += b.fx * dt; b.y += b.fy * dt * (b.foge > 1.5 ? 1 : -.9); b.esq = b.fx < 0; b.bate = 1;
        if (b.foge <= 0) {const v = VOOS[b.v]; b.a = Math.atan2(b.y - v[1], b.x - v[0]); b.est = 'sobe';} if (b === visitante) visitante = null; continue;}
      if (b.est === 'voa') {const v = VOOS[b.v]; b.a += b.w * dt; const nx = v[0] + v[2] * Math.cos(b.a), ny = v[1] + v[3] * Math.sin(b.a) + Math.sin(b.t * 1.3) * 8;
        b.esq = nx < b.x; b.x = nx; b.y = ny; b.bate -= dt; if (b.bate < -R(2, 4)) b.bate = R(.7, 1.3);
        if (!visitante && b.t > b.prox) {visitante = b; b.est = 'desce'; b.t = 0;}}
      else if (b.est === 'desce') {const dx = VISITA[0] - b.x, dy = VISITA[1] - b.y, d = Math.hypot(dx, dy), st = Math.min(d, 260 * dt);
        if (d > 1) {b.x += dx / d * st; b.y += dy / d * st; b.esq = dx < 0;} else {b.est = 'pousa'; b.t = 0; b.prox = R(5, 10); b.q = 12; b.esq = true; grasna(.3);}}
      else if (b.est === 'pousa') {if (Math.random() < dt * .8) b.q = [12, 13, 15][(Math.random() * 3) | 0]; if (b.t > b.prox) {b.est = 'sobe'; b.t = 0; grasna(.35);}}
      else if (b.est === 'sobe') {const v = VOOS[b.v], tx = v[0] + v[2] * Math.cos(b.a), ty = v[1] + v[3] * Math.sin(b.a), dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy), st = Math.min(d, 280 * dt);
        if (d > 2) {b.x += dx / d * st; b.y += dy / d * st; b.esq = dx < 0;} else {b.est = 'voa'; b.t = 0; b.prox = R(18, 35); visitante = null;}}}
  }
  function corvo(c, q, x, y, esc, esq) {if (!ci || !ci.complete) return; const s = esc, ax = C.ax[q], ay = C.ay[q];
    c.save(); c.translate(Math.round(x), Math.round(y)); if (esq) c.scale(-1, 1);
    c.drawImage(ci, q * C.w, 0, C.w, C.h, -ax * s, -ay * s, C.w * s, C.h * s); c.restore();}
  function desenha(c, t, dt, W, H) {
    preparaSons(); passo(Math.min(dt || 0, .1));
    c.save(); c.scale(W / 1920, H / 1080); c.imageSmoothingEnabled = true;
    // bandeira ondulando (presa em cima, a ponta de baixo solta)
    if (pano.complete && pano.naturalWidth) {const P = D.pano, V = window.FXC && FXC.vento && performance.now() < FXC.vento.ate ? Math.min(2.2, FXC.vento.forca) : 0;
      const rajada = .75 + .45 * Math.sin(t * .37) + .2 * Math.sin(t * 1.1) + V * 1.6, vel = 1 + V * 1.3, empurra = V * 7;
      for (let r = 0; r < P.h; r += 2) {const u = r / P.h, dx = ((Math.sin(t * 2.4 * vel - u * 4.2) * 5 + Math.sin(t * 5.1 * vel - u * 7.5) * 1.6) * rajada + empurra) * u;
        c.drawImage(pano, 0, r, P.w, 2, P.x + dx, P.y + r, P.w, 2);}}
    // corvos voando (atras da arvore da direita nao precisa: eles circulam sobre o acampamento)
    for (const b of voando) {let q;
      if (b.est === 'pousa') q = b.q; else if (b.est === 'sobe') q = b.t < .15 ? 16 : 17; else if (b.est === 'voa' && b.bate <= 0) q = 6 + Math.floor(b.t * 3) % 6; else q = Math.floor(b.t * 12) % 6;
      const esc = b.est === 'pousa' || b.est === 'sobe' ? ESC_POUSO : b.est === 'desce' ? ESC_VOO + (ESC_POUSO - ESC_VOO) * Math.min(1, 1 - Math.hypot(VISITA[0] - b.x, VISITA[1] - b.y) / 900) : ESC_VOO;
      corvo(c, q, b.x, b.y, esc, b.esq);}
    for (const b of pousados) corvo(c, b.q, b.x, b.y - (b.pulo > 0 ? Math.sin((.55 - b.pulo) / .55 * Math.PI) * 14 : 0), ESC_POUSO, b.esq);
    for (const b of bando) if (b.t >= 0) corvo(c, Math.floor(b.t * 14) % 6, b.x, b.y, b.esc, b.vx < 0);
    for (const f of neve) {c.fillStyle = 'rgba(236,242,250,.35)'; for (const [rx, ry] of f.rastro) c.fillRect(rx - f.r * .3, ry - f.r * .3, f.r * .6, f.r * .6);
      c.fillStyle = 'rgba(244,248,253,.95)'; c.beginPath(); c.ellipse(f.x, f.y, f.r, f.r * .7, 0, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(200,212,230,.9)'; c.beginPath(); c.ellipse(f.x + f.r * .25, f.y + f.r * .25, f.r * .55, f.r * .35, 0, 0, 6.283); c.fill();}
    c.restore();
  }
  return {desenha};
})();
