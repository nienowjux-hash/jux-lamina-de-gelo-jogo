/* ============ ESCURO DA CAVERNA NOVA (caverna1.html; pedido do usuario 2026-12-01: "o mapa tem que ser todo escuro, onde a aurora
   ilumina o caminho atraves da espada") ============
   O mapa inteiro fica no breu; a lamina da Aurora Gelida acende (desenhaEspadaAcesa) e abre um circulo de luz azul em volta do Jux,
   que respira de leve como chama de gelo. Os cristais so deixam um brilho fraco no escuro (sao a unica outra luz).
   Gancho em vila_motor.js: vidaDesenha('chao'|'ar'). */
'use strict';
const ESC1 = (() => {
  const K = 1.8;   // mapa 1536x1024 -> mundo (igual ao tools/caverna1_mapa.py)
  // cristais do desenho (px da imagem): [x, y, roxo]
  const CR = {caverna1: [[347,47,0], [673,27,0], [854,49,0], [920,24,0], [128,78,0], [1388,92,0], [476,104,0], [1294,140,0], [1446,150,0], [1479,151,0], [872,283,0], [585,337,0], [97,371,0], [1395,372,0], [972,369,0], [1139,429,0], [797,484,0], [1216,480,0], [163,512,0], [962,564,0], [83,573,0], [671,633,0], [1387,757,0], [492,861,0], [1094,872,0], [497,948,0], [194,184,1], [347,319,1], [412,421,1], [624,533,1], [545,676,1], [516,698,1], [1232,718,1], [158,799,1], [987,938,1]],
    caverna2: [[431,60,0], [943,54,0], [1074,67,0], [301,93,0], [342,113,0], [1347,112,0], [1388,97,0], [169,151,0], [1456,164,0], [1257,152,0], [126,153,0], [610,160,0], [412,179,0], [1411,194,0], [1508,215,0], [1143,221,0], [310,232,0], [1274,301,0], [150,338,0], [1471,350,0], [318,463,0], [1293,524,0], [102,570,0], [1034,587,0], [1393,590,0], [1247,605,0], [1468,645,0], [271,660,0], [523,802,0], [1357,858,0], [75,846,0], [1061,894,0], [1158,957,0], [987,991,0], [499,108,1], [1126,154,1], [467,139,1], [516,142,1], [1092,165,1], [248,283,1], [158,656,1], [334,763,1], [760,946,1], [719,967,1]]};
  const CRIST = (CR[REGIAO] || []).map(([x, y, r]) => [x / K, y / K, r]);
  let lx = 0, ly = 0;
  // A ESPADA DO JUX NOVO (2026-12-01, "a luz tem que ser da espada, a espada tem que ficar acesa"): acha, em cada quadro da folha,
  // os pixels da espada (aco azulado: azul > vermelho, verde >= vermelho) e fica so com os pedacos COMPRIDOS e INCLINADOS
  // (a lamina e o cabo; os oculos sao azuis mas deitados e curtos, ficam de fora). Guarda o recorte pintado de gelo claro e o centro.
  function espadaDe(S, q) {S._esp2 = S._esp2 || {}; if (S._esp2[q] !== undefined) return S._esp2[q];
    if (!S.i.complete) return null;
    const W_ = S.w, H_ = S.h, cv = document.createElement('canvas'); cv.width = W_; cv.height = H_; const g = cv.getContext('2d');
    g.drawImage(S.i, q * W_, 0, W_, H_, 0, 0, W_, H_);
    const im = g.getImageData(0, 0, W_, H_), d = im.data, m = new Uint8Array(W_ * H_), lab = new Int32Array(W_ * H_), fica = new Uint8Array(W_ * H_);
    for (let k = 0; k < W_ * H_; k++) {const r = d[k * 4], gg = d[k * 4 + 1], b = d[k * 4 + 2], a = d[k * 4 + 3]; m[k] = (a > 100 && b > 45 && b - r >= 12 && gg >= r) ? 1 : 0;}
    let id = 0, n = 0, sx = 0, sy = 0;
    for (let k = 0; k < W_ * H_; k++) {if (!m[k] || lab[k]) continue; id++; const px = [], pilha = [k]; lab[k] = id;
      while (pilha.length) {const z = pilha.pop(); px.push(z); const x = z % W_, y = (z / W_) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W_ || ny >= H_) continue;
          const j = ny * W_ + nx; if (m[j] && !lab[j]) {lab[j] = id; pilha.push(j);}}}
      if (px.length < 4) continue;
      let mx = 0, my = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (const z of px) {const x = z % W_, y = (z / W_) | 0; mx += x; my += y; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);}
      mx /= px.length; my /= px.length; let cxx = 0, cyy = 0, cxy = 0;
      for (const z of px) {const x = z % W_ - mx, y = ((z / W_) | 0) - my; cxx += x * x; cyy += y * y; cxy += x * y;}
      const ang = Math.abs(.5 * Math.atan2(2 * cxy, cxx - cyy) * 180 / Math.PI), L = Math.max(x1 - x0, y1 - y0);
      if ((L >= 7 && ang > 25) || L > 28) for (const z of px) {fica[z] = 1; n++; sx += z % W_; sy += (z / W_) | 0;}}
    if (n < 6) return S._esp2[q] = null;
    // recorte: o desenho da espada clareado para gelo aceso (mantem o desenho, so mais claro e azul)
    for (let k = 0; k < W_ * H_; k++) {if (fica[k]) {const l = (d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2]) / 3; d[k * 4] = 120 + l * .5; d[k * 4 + 1] = 200 + l * .2; d[k * 4 + 2] = 255; d[k * 4 + 3] = 255;} else d[k * 4 + 3] = 0;}
    g.putImageData(im, 0, 0);
    return S._esp2[q] = {cv, cx: sx / n, cy: sy / n};}
  function centro() {const E = hero._esp; if (E && hero.espada) {const L = espadaDe(E.S, E.q); if (L) return [E.x + (L.cx - E.S.ancora[0]) * E.s, E.y + (L.cy - E.S.ancora[1]) * E.s * E.estica, L, E];}
    return [hero.x, hero.y - 38, null, null];}
  // a espada acesa: o recorte somado em camadas borradas (o brilho) e o proprio desenho aceso por cima, respirando
  function espadaAcesa(L, E, tr) {const ox = -E.S.ancora[0], oy = -E.S.ancora[1], p = .85 + .15 * Math.sin(t * 7) + .05 * Math.sin(t * 23);
    ctx.save(); ctx.translate(E.x, E.y); ctx.rotate(E.incl); ctx.scale(E.s, E.s * E.estica); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .8 * p; ctx.filter = 'blur(22px)'; for (let k = 0; k < 3; k++) ctx.drawImage(L.cv, ox, oy);
    ctx.globalAlpha = .85 * p; ctx.filter = 'blur(10px)'; for (let k = 0; k < 3; k++) ctx.drawImage(L.cv, ox, oy);
    ctx.globalAlpha = .9 * p; ctx.filter = 'blur(4px)'; ctx.drawImage(L.cv, ox, oy); ctx.drawImage(L.cv, ox, oy);
    ctx.filter = 'blur(1.5px)'; ctx.globalAlpha = p; ctx.drawImage(L.cv, ox, oy); ctx.filter = 'none';
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .9; ctx.drawImage(L.cv, ox, oy); ctx.restore();}
  function luz(x, y, r, cor) {const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);}
  // CAMARA DO ALFA (caverna2): o raio de LUAR caindo do buraco do teto ate o circulo, e as runas roxas respirando
  function luzCamara() {const p = .5 + .5 * Math.sin(t * .9), R = .5 + .5 * Math.sin(t * 1.4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const x0 = 775 / K, yT = 0, yC = 380 / K;
    const g = ctx.createLinearGradient(0, yT, 0, yC + 40);
    g.addColorStop(0, `rgba(170,205,255,${.30 + .06 * p})`); g.addColorStop(.8, `rgba(140,180,255,${.16 + .05 * p})`); g.addColorStop(1, 'rgba(140,180,255,0)');
    ctx.fillStyle = g; ctx.filter = 'blur(14px)';   // bordas macias (o raio do desenho, nao um trapezio duro)
    for (const [w0, w1, al] of [[30, 85, .55], [18, 55, .6], [8, 28, .5]]) {ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(x0 - w0, yT); ctx.lineTo(x0 + w0, yT); ctx.lineTo(x0 + w1, yC + 30); ctx.lineTo(x0 - w1, yC + 30); ctx.closePath(); ctx.fill();}
    ctx.filter = 'none'; ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(x0, yC); ctx.scale(1, .45);
    const c = ctx.createRadialGradient(0, 0, 0, 0, 0, 130); c.addColorStop(0, `rgba(190,215,255,${.14 + .04 * p})`); c.addColorStop(1, 'rgba(190,215,255,0)');
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, 130, 0, 6.283); ctx.fill();
    const rr = ctx.createRadialGradient(0, 0, 60, 0, 0, 135); rr.addColorStop(0, 'rgba(170,80,255,0)'); rr.addColorStop(.8, `rgba(170,80,255,${.05 + .06 * R})`); rr.addColorStop(1, 'rgba(170,80,255,0)');
    ctx.fillStyle = rr; ctx.beginPath(); ctx.arc(0, 0, 135, 0, 6.283); ctx.fill();
    ctx.restore(); ctx.restore();}
  function ar() {
    const [x, y, L, E] = centro(); if (!lx && !ly) {lx = x; ly = y;} lx += (x - lx) * .5; ly += (y - ly) * .5;
    const tr = 1 + .04 * Math.sin(t * 9) + .03 * Math.sin(t * 21), r0 = 34 * tr, r1 = 150 * tr;
    // o breu, com o furo de luz da lamina
    const g = ctx.createRadialGradient(lx, ly, r0, lx, ly, r1);
    g.addColorStop(0, 'rgba(1,3,12,0)'); g.addColorStop(.45, 'rgba(1,3,12,.55)'); g.addColorStop(1, 'rgba(1,3,12,.95)');
    ctx.fillStyle = g; ctx.fillRect(lx - 3000, ly - 3000, 6000, 6000);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // tom azul-gelo no que a lamina ilumina
    luz(lx, ly, r1 * .75, 'rgba(110,190,255,.20)');
    // cristais: brilho fraco pulsando no escuro
    CRIST.forEach(([cx, cy, roxo], k) => {const p = .5 + .5 * Math.sin(t * 1.5 + k * 1.7);
      luz(cx, cy, 13 + p * 4, roxo ? `rgba(180,100,255,${.10 + .08 * p})` : `rgba(100,200,255,${.10 + .08 * p})`);});
    ctx.restore();
    if (REGIAO === 'caverna2') luzCamara();
    if (L) espadaAcesa(L, E, tr);   // a propria espada acesa (a luz sai dela)
  }
  return {chao() {}, ar};
})();
function vidaDesenha(camada) {if (REGIAO === 'caverna1' || REGIAO === 'caverna2') ESC1[camada]();}
