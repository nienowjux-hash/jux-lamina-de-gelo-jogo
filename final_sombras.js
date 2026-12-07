/* FINALIZACAO DAS SOMBRAS NA PROPRIA LUTA (5C-6, 2026-12-04, FICHA_SOMBRAS_FINAL.md). Mesmo encaixe do final_skoll.js
   (window.FIN_ATIVO === 'sombra'), mas cada Sombra com a SUA coreografia e folhas proprias (regra do usuario: "cada boss, cada
   finalizacao, movimentos diferentes"). Folhas: tools/cut_final_sombras.py -> final_sombras_sprites.js (window.JUX_FIN_SOM).
   OSKAR, "o lenhador racha a tora": a Sombra bate a tora de sombra no chao como tambor; o Jux corre, salta e desce a espada na
   vertical como um machado e racha a tora ao meio; encosta a palma no peito dele e puxa a fumaca, que vira neve na lamina.
   O Oskar cai sentado do lado da tora de verdade. Ninguem morre. Sem efeitos por codigo: so as folhas, zoom, tremor e sons. */
'use strict';
(function () {
  const FB = window.JUX_FIN_SOM; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  // (2026-12-06, 'as animacoes da finalizacao estao travadinhas') as folhas viram ImageBitmap ja decodificado assim que carregam: antes
  // cada folha era aberta na hora do primeiro desenho e a cena engasgava (0,07-0,13 s) quando um quadro novo entrava
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  let flashA = 0, sc = null, FJ = 'jux_oskar', FE = 'oskar', FBn = 'bino_oskar', FL = 'levanta_oskar';
  // LEV: a folha com os DOIS juntos (o Bino levantando o morador); k = quanto ela ja entrou (troca suave com os dois separados)
  const LEV = {on: false, k: 0, f: 0, x: 0, y: 0, s: 1};
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  const FUSAO = 300;   // 2026-12-04 ('tem que ser um pouquinho mais fluido'): troca de quadro mais macia (era 110, depois 190)
  // folha de cada Sombra (o Jux de cada uma tambem e proprio)
  // 2026-12-04 ('o Bino nao vai participar?'): o Bino tambem tem folha propria em cada uma
  // [sombra sozinha, Jux, Bino sozinho, os dois juntos]; null = nao tem (o Borin e o Bino ficam juntos desde o comeco: so a folha dos dois)
  const FOLHA = {sombra_oskar: ['oskar', 'jux_oskar', 'bino_oskar', 'levanta_oskar'], sombra_borin: [null, 'jux_borin', null, 'borin_bino'],
    sombra_ingrid: ['ingrid', 'jux_ingrid', 'bino_ingrid', 'abraco_ingrid']};

  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  function escalas(tipo) {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    let he = 0; const DI = (typeof DESENHO_INIM !== 'undefined') && DESENHO_INIM[tipo];
    if (DI) he = mede(k => DI[0](k, 450, 820, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 0}));
    if (!he) he = 230;
    const hb = (typeof BINO_D !== 'undefined' && BINO_D) ? mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true})) : 0;
    const s = {[FJ]: (hj || 190) / FB[FJ].ref, _hb: hb || 210, _he: he};
    if (FE) s[FE] = he / FB[FE].ref; if (FBn) s[FBn] = (hb || 210) / FB[FBn].ref;
    // QUADROS DO MEIO (2026-12-06, 'deixar bem mais fluida'): folhas <nome>_entre na MESMA escala (medido: o lenhador em pe 265 x 270 px)
    if (FE && FB[FE + '_entre']) s[FE + '_entre'] = s[FE] * .985; if (FB[FJ + '_entre']) s[FJ + '_entre'] = s[FJ];
    return s;}
  const meia = (folha, f) => {const r = FB[folha].q[f]; return Math.max(r[4], r[2] - r[4]) * sc[folha];};
  const frente = (folha, f) => {const r = FB[folha].q[f]; return (r[2] - r[4]) * sc[folha];};   // do meio ate a ponta da frente (o lado que olha)

  function quadro(c, folha, f, x, y, s, alpha, sy, flip) {const D = FB[folha], r = D.q[f], im = IMG[folha]; if (!r || !im.complete) return;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(x, y); c.scale(flip ? -s : s, s * (sy || 1));
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}
  // (2026-12-06, 'tem que deixar bem mais fluida') pose parada NUNCA fica congelada: respira (estica e encolhe de leve) e balanca um
  // pouquinho; logo depois da troca de quadro o corpo ainda 'assenta' (um quique pequeno que some), como se viesse do movimento
  function vida(F, agora) {const t = agora / 1000, desde = F._tt ? (agora - F._tt) / 1000 : 9, assenta = desde < .35 ? Math.sin(desde / .35 * Math.PI) * .03 * (1 - desde / .35) : 0;
    return {sy: 1 + .012 * Math.sin(t * 2.6 + (F._fase || 0)) - assenta, dx: .9 * Math.sin(t * 1.3 + (F._fase || 0))};}
  // f >= 100: o quadro (f - 100) da folha de QUADROS DO MEIO (<folha>_entre), quando ela existe
  const fol = (folha, f) => f >= 100 && FB[folha + '_entre'] ? [folha + '_entre', f - 100] : [folha, f];
  function pose(c, F, folha0, x, y, alpha, sy, flip) {const [folha, fq] = fol(folha0, F.f); const agora = performance.now(), V_ = vida(F, agora), chave = folha + ':' + fq;
    if (F._fa !== chave) {F._ant = F.rapido ? null : F._fa; F._tt = agora; F._fa = chave;}
    const k0 = F._ant ? Math.min(1, (agora - F._tt) / FUSAO) : 1, k = k0 * k0 * (3 - 2 * k0), al = alpha == null ? 1 : alpha;
    if (k < 1) {const [fo, ff] = F._ant.split(':'); quadro(c, fo, +ff, x + V_.dx, y, sc[fo], al * (1 - k), (sy || 1) * V_.sy, flip); quadro(c, folha, fq, x + V_.dx, y, sc[folha], al * Math.min(1, .35 + k * 1.4), (sy || 1) * V_.sy, flip); return;}
    quadro(c, folha, fq, x + V_.dx, y, sc[folha], al, (sy || 1) * V_.sy, flip);}
  // a folha dos dois juntos, com a mesma troca suave de quadro (FUSAO)
  function quadroLev(c, L, alpha) {const agora = performance.now(), chave = FL + ':' + L.f;
    if (L._fa !== chave) {L._ant = L._fa; L._tt = agora; L._fa = chave;}
    // (2026-12-04, 'suavizar melhor as trocas'): troca mais longa (~0,45 s) e cruzada de verdade: o quadro novo entra subindo e o velho
    // sai descendo, com uma curva macia (sem o quadro novo aparecer inteiro de uma vez por cima)
    // (2026-12-07, 'muito travado quando o Bino levanta ele'): troca mais curta (~0,3 s) e o par nunca fica parado: respira e balanca de leve
    const k0 = L._ant ? Math.min(1, (agora - L._tt) / (LEV.fusao || FUSAO * 1.5)) : 1, k = k0 * k0 * (3 - 2 * k0), V_ = vida(L, agora), x = LEV.x + V_.dx * 1.4;
    if (k < 1) {quadro(c, FL, +L._ant.split(':')[1], x, LEV.y, LEV.s, alpha * (1 - k), V_.sy, false); quadro(c, FL, L.f, x, LEV.y, LEV.s, alpha * Math.min(1, k * 1.7), V_.sy, false); return;}
    quadro(c, FL, L.f, x, LEV.y, LEV.s, alpha, V_.sy, false);}
  function sombra(c, x, y, rx, a) {c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.ellipse(x, y + 4, rx, rx * .17, 0, 0, 7); c.fill(); c.restore();}

  // ESTILHACOS (2026-12-04, 'quando o Jux parte o tronco, voar estilhacos para todo lado'): lascas da tora de sombra (escuras com a
  // racha roxa acesa), lascas de madeira clara, cacos de gelo e fagulhas roxas; voam, giram, quicam no chao da luta e somem
  const LASCAS = [];
  const R_ = (a, b) => a + Math.random() * (b - a);
  const COR_LASCA = {sombra: ['#231628', '#3d2943', '#b070ff'], madeira: ['#5a3c24', '#9a6e45', null], gelo: ['#8fd0ff', '#e6f6ff', null], sopa: ['#5a1f7a', '#c070f0', '#d090ff']};
  // respingos de sopa roxa voando para a frente (a onda da Ingrid ganha movimento)
  function respinga(x, y, chao, n, vx) {for (let i = 0; i < n; i++) LASCAS.push({x: x + R_(-20, 20), y: y + R_(-30, 30), vx: vx * R_(.6, 1.3), vy: R_(-260, 40), rot: 0, vr: 0,
    w: R_(4, 9), h: R_(4, 9), tp: 'sopa', chao: chao + R_(-20, 30), vida: 0, max: R_(.8, 1.6), quica: 2});}
  function estilhaca(x, y, chao, n, forca) {
    const tipos = [['sombra', .5], ['madeira', .22], ['gelo', .28]];
    for (let i = 0; i < n; i++) {let r = Math.random(), tp = 'sombra'; for (const [k, p] of tipos) {if (r < p) {tp = k; break;} r -= p;}
      const ang = R_(-Math.PI * .97, -Math.PI * .03), v = R_(160, 560) * (forca || 1);
      LASCAS.push({x: x + R_(-14, 14), y: y + R_(-10, 10), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - R_(0, 120), rot: R_(0, 6.28), vr: R_(-14, 14),
        w: (tp === 'gelo' ? R_(5, 11) : R_(7, 17)) * (Math.random() < .15 ? 1.8 : 1), h: tp === 'gelo' ? R_(3, 6) : R_(3, 8), tp, chao: chao + R_(-26, 38), vida: 0, max: R_(1.8, 3), quica: 0});}
    for (let i = 0; i < Math.round(n * .45); i++) {const ang = R_(-Math.PI, 0), v = R_(120, 420);
      LASCAS.push({x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, rot: 0, vr: 0, w: 2, h: 2, tp: 'fagulha', chao: 1e9, vida: 0, max: R_(.4, .9), quica: 0});}}
  // (2026-12-04, 'ta tudo muito rapido, nao da para entender; coloca um efeito'): ANEIS de choque (elipse que abre), BRILHOS (luz pulsando
  // num ponto: o gelo tomando o martelo) e FUMACA roxa subindo do corpo quando a sombra sai
  const ANEIS = [], BRILHOS = [], FUMOS = [];
  const anel = (x, y, cor, r1, ms, esp) => ANEIS.push({x, y, cor, r1, ms, esp: esp || 6, t: 0});
  function efeitosPasso(c, dt) {
    c.save();
    for (let i = ANEIS.length - 1; i >= 0; i--) {const A = ANEIS[i]; A.t += dt * 1000; const k = A.t / A.ms; if (k >= 1) {ANEIS.splice(i, 1); continue;}
      const r = A.r1 * (1 - Math.pow(1 - k, 3)); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - k) * .9; c.strokeStyle = A.cor; c.lineWidth = A.esp * (1 - k * .6);
      c.beginPath(); c.ellipse(A.x, A.y, r, r * .55, 0, 0, 6.283); c.stroke();}
    for (let i = BRILHOS.length - 1; i >= 0; i--) {const B_ = BRILHOS[i]; B_.t += dt * 1000; if (B_.t >= B_.ms) {BRILHOS.splice(i, 1); continue;}
      const k = B_.t / B_.ms, a = Math.min(1, k * 4) * (1 - Math.max(0, (k - .75) / .25)) * (.55 + .25 * Math.sin(B_.t / 70));
      const g = c.createRadialGradient(B_.x, B_.y, 0, B_.x, B_.y, B_.r); g.addColorStop(0, `rgba(${B_.cor},${a})`); g.addColorStop(1, `rgba(${B_.cor},0)`);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1; c.fillStyle = g; c.fillRect(B_.x - B_.r, B_.y - B_.r, B_.r * 2, B_.r * 2);}
    for (let i = FUMOS.length - 1; i >= 0; i--) {const P_ = FUMOS[i]; P_.vida += dt; if (P_.vida > P_.max) {FUMOS.splice(i, 1); continue;}
      P_.x += P_.vx * dt; P_.y += P_.vy * dt; P_.vx *= .98; const k = P_.vida / P_.max, r = P_.r * (1 + k * 1.6);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = (1 - k) * .45; c.fillStyle = k < .3 ? '#7a3cb0' : '#4a2a6a';
      c.beginPath(); c.arc(P_.x, P_.y, r, 0, 6.283); c.fill();}
    c.restore();}
  const fumaca = (x, y, larg, alt, n) => {for (let i = 0; i < n; i++) FUMOS.push({x: x + R_(-larg, larg), y: y - R_(0, alt), vx: R_(-30, 30), vy: R_(-90, -40), r: R_(6, 14), vida: 0, max: R_(.9, 1.8)});};
  const GELO = [];   // risco de gelo correndo pelo chao (do Jux ate a Sombra)
  function geloPasso(c, dt) {for (let i = GELO.length - 1; i >= 0; i--) {const G_ = GELO[i]; G_.t += dt * 1000;
    const k = Math.min(1, G_.t / G_.ms), x = G_.x0 + (G_.x1 - G_.x0) * k, a = G_.t > 2600 ? Math.max(0, 1 - (G_.t - 2600) / 600) : 1;
    if (a <= 0) {GELO.splice(i, 1); continue;}
    c.save(); c.globalAlpha = a * .9; c.fillStyle = 'rgba(150,215,255,.75)';
    const n = Math.abs(x - G_.x0) / 6;
    for (let j = 0; j < n; j++) {const xx = G_.x0 + (x - G_.x0) * j / n, h = 3 + ((j * 7) % 5);
      c.beginPath(); c.moveTo(xx - 4, G_.y); c.lineTo(xx, G_.y - h); c.lineTo(xx + 4, G_.y); c.fill();}
    c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,240,255,.6)'; c.fillRect(Math.min(G_.x0, x), G_.y - 1, Math.abs(x - G_.x0), 2); c.restore();}}
  function lascasPasso(c, dt) {
    for (let i = LASCAS.length - 1; i >= 0; i--) {const L = LASCAS[i]; L.vida += dt; if (L.vida > L.max) {LASCAS.splice(i, 1); continue;}
      if (L.tp === 'fagulha') {L.vx *= .96; L.vy = L.vy * .96 + 60 * dt;} else L.vy += 1100 * dt;
      L.x += L.vx * dt; L.y += L.vy * dt; L.rot += L.vr * dt;
      if (L.y > L.chao) {L.y = L.chao; if (L.quica < 2 && L.vy > 60) {L.vy *= -.32; L.vx *= .55; L.vr *= .5; L.quica++; if (L.quica === 1 && Math.random() < .25) S('caco_pequeno', .18);} else {L.vy = 0; L.vx *= .8; L.vr = 0;}}
      const a = Math.min(1, (L.max - L.vida) / .5);
      c.save(); c.globalAlpha = a; c.translate(L.x, L.y);
      if (L.tp === 'fagulha') {c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(205,130,255,1)'; c.fillRect(-1.5, -1.5, 3.4, 3.4); c.restore(); continue;}
      c.rotate(L.rot); const [esc, cla, brilho] = COR_LASCA[L.tp];
      c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(-L.w / 2 - 1, -L.h / 2 - 1, L.w + 2, L.h + 2);
      c.fillStyle = esc; c.fillRect(-L.w / 2, -L.h / 2, L.w, L.h);
      c.fillStyle = cla; c.fillRect(-L.w / 2, -L.h / 2, L.w, Math.max(1, L.h * .4));
      if (brilho) {c.globalCompositeOperation = 'lighter'; c.fillStyle = brilho; c.globalAlpha = a * (.5 + .5 * Math.sin(L.vida * 20)); c.fillRect(-L.w / 2, L.h / 2 - 1, L.w, 1.2);}
      c.restore();}}

  const PASSOS = new Set();
  const FINSO = window.FINSO = {
    tem: tipo => !!FOLHA[tipo],
    _lascas: () => LASCAS, _estilhaca: (...a) => estilhaca(...a),   // (para conferir no teste)
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; for (const f of PASSOS) f(); const F = e.fin, agora = performance.now();
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const tremido = (h > 0 ? Math.sin(agora / 22) * 4 * h : 0) + (F.tr ? Math.sin(agora / 38) * F.tr : 0);
      const x = e.x + (F.jx || 0), y = e.y + (F.jy || 0), a = e.alpha == null ? 1 : e.alpha;
      sombra(c, x, y, 70, a);
      const resp = F.rapido || h > .05 ? 1 : 1 + Math.sin(agora / 360) * .01;
      const solo = al => {if (FE) {pose(c, F, FE, x + tremido, y, al, resp, false); return;}   // sem folha propria: o desenho da Sombra na luta
        const DI = typeof DESENHO_INIM !== 'undefined' && DESENHO_INIM[e.tipo]; if (!DI) return; c.save(); c.globalAlpha = al;
        DI[0](c, x + tremido, y, DI[1], {t: agora / 1000, glow: 0, flash: 0, lg: 0, q: 0}); c.restore();};
      if (LEV.on && LEV.k > 0) {sombra(c, LEV.x + FB[FL].dx * LEV.s, LEV.y, 60, a * LEV.k);
        if (LEV.k < 1) solo(a * (1 - LEV.k));
        const L = LEV.F || (LEV.F = {f: 0}); L.f = LEV.f; quadroLev(c, L, a * LEV.k); return;}
      solo(a);},
    aliado(c, a) {if (!sc) return; const F = a.fin;
      if (a.quem === 'bino') {sombra(c, F.x, F.y, 60);   // so o Bino tem sombra (o Jux nao tem, historia)
        if (F.anda && typeof drawHero === 'function') {F._fa = null; drawHero(c, F.x, F.y, 2, {flip: F.anda > 0, anim: 'corrida', at: (performance.now() - F.t0) / 1000, bino: true}); return;}
        if (LEV.on && LEV.k >= 1) return;   // ja esta desenhado na folha dos dois juntos
        if (!FBn) {c.save(); c.globalAlpha = LEV.on ? 1 - LEV.k : 1; drawHero(c, F.x, F.y, 2, {flip: true, anim: 'parado', at: performance.now() / 1000, bino: true}); c.restore(); return;}
        pose(c, F, FBn, F.x, F.y + (F.dy || 0), LEV.on ? 1 - LEV.k : 1, 1 + Math.sin(performance.now() / 300 + 1.3) * .01, true); return;}
      if (LEV.on && LEV.jux && LEV.k >= 1) return;   // (Ingrid) o Jux ja esta na folha dos dois juntos: nao desenha dois Jux
      const aJ = LEV.on && LEV.jux ? 1 - LEV.k : 1;
      if (F.anda && typeof drawHero === 'function') {F._fa = null; c.save(); c.globalAlpha = aJ; drawHero(c, F.x, F.y, 2, {flip: F.anda > 0, anim: 'corrida', at: (performance.now() - F.t0) / 1000}); c.restore(); return;}
      const resp = 1 + Math.sin(performance.now() / 280) * .012, yy = F.y - (F.lift || 0) + (F.dip || 0);
      // RASTRO no salto (fluidez): copias apagadas das ultimas posicoes
      const H = F.hist || (F.hist = []); if (F.rastro) {H.push([F.x, yy, F.f]); if (H.length > 6) H.shift();} else H.length = 0;
      for (let i = 0; i < H.length - 1; i += 2) {const [fo_, fq_] = fol(FJ, H[i][2]); quadro(c, fo_, fq_, H[i][0], H[i][1], sc[fo_], .1 + .05 * i, resp, true);}
      pose(c, F, FJ, F.x, yy, aJ, resp, true);},
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      geloPasso(c, dt); efeitosPasso(c, dt); lascasPasso(c, dt);
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.4, flashA); c.fillStyle = '#e6f4ff'; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {PASSOS.clear(); flashA = 0; LASCAS.length = 0; GELO.length = 0; ANEIS.length = 0; BRILHOS.length = 0; FUMOS.length = 0; LEV.on = false; LEV.k = 0; LEV.F = null; if (window.FIN_ATIVO === 'sombra') window.FIN_ATIVO = null;},
    async finaliza(e) {
      const par = FOLHA[e.tipo]; if (!par) return false; [FE, FJ, FBn, FL] = par; LEV.on = false; LEV.k = 0; LEV.F = null; LEV.jux = false;
      sc = escalas(e.tipo);
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) return false;
      window.FIN_ATIVO = 'sombra';
      const fx = window.FXC && FXC.on ? FXC : null;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const neve = (x, y, n, f) => {if (fx) fx.poChao(x, y, n, f || .7);};
      // vozes (ROTEIRO_VOZ_GOLPES.md, 'Finalização das Sombras'): so tocam depois de gravadas (VOZ_PRONTAS); DUR = duracao em ms
      const DUR = {fin_osk_1_oskar: 2698, fin_osk_2_jux: 1331, fin_osk_3_jux: 2114, fin_osk_4_oskar: 1163, fin_osk_5_jux: 2330, fin_osk_6_bino: 510, fin_osk_7_bino: 666, fin_bor_1_borin: 2339, fin_bor_5_borin: 1836, fin_bor_2_bino: 895, fin_bor_3_jux: 1009, fin_bor_4_jux: 1245, fin_bor_6_bino: 389, fin_ing_1_ingrid: 2508, fin_ing_2_jux: 1530, fin_ing_3_bino: 710, fin_ing_4_jux: 2148, fin_ing_5_ingrid: 3308};
      const fala = (A, txt, ms, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], 350) : ms; if (A && window.falaLuta) falaLuta(A, txt, d + 650, {voz}); return espera(d);};
      const geme = voz => {if (window.vozLuta) vozLuta(voz);};
      const move = (ms, passo, ease) => {const o = {p: 0}; const pr = tween(o, 'p', 1, ms, ease || eio); const f = () => passo(o.p); PASSOS.add(f); return pr.then(() => {PASSOS.delete(f); passo(1);});};
      const C0 = typeof cam0 === 'function' ? cam0() : (typeof CAM === 'object' ? {zoom: CAM.zoom, cx: CAM.cx, cy: CAM.cy} : null);
      const zoom = (z, x, y, ms) => {if (!C0) return; ms = ms || 280;
        tween(CAM, 'cx', C0.cx + (x - C0.cx) * .5, ms, eo); tween(CAM, 'cy', C0.cy + (y - C0.cy) * .5, ms, eo); tween(CAM, 'zoom', C0.zoom * z, ms, eo);};
      const zoomVolta = ms => {if (!C0) return; ms = ms || 800; tween(CAM, 'cx', C0.cx, ms, eio); tween(CAM, 'cy', C0.cy, ms, eio); tween(CAM, 'zoom', C0.zoom, ms, eio);};
      const treme = n => {if (typeof shake !== 'undefined') shake = Math.max(shake, n);};
      // os acolitos fogem para a escuridao: a cena e so da Sombra
      for (const o of (typeof ENEMIES !== 'undefined' ? ENEMIES : [])) if (o !== e && !o.dead) {o.morrendo = true; tween(o, 'alpha', 0, 700).then(() => {o.dead = true; o.morrendo = false;});}
      e.fin = {f: 0, jx: 0, jy: 0, hit: 0, tr: 0}; e.alpha = 1;
      J.fin = {f: 0, x: J.x - (J.lunge || 0), y: J.y};
      if (B) B.fin = {f: 0, x: B.x - (B.lunge || 0), y: B.y};
      // QUADROS DO MEIO (2026-12-07): com a folha jux_<chefe>_entre, cada pose nova passa antes pelo desenho do meio (100 + n) por ~170 ms
      const liga = f => {if (!J.fin || J.fin.f === f || J.fin.f === 100 + f) return;
        if (f < 100 && FB[FJ + '_entre'] && FB[FJ + '_entre'].q[f]) {J.fin.f = 100 + f; setTimeout(() => {if (J.fin && J.fin.f === 100 + f) J.fin.f = f;}, 170);} else J.fin.f = f;}, ligaB = f => {if (B && B.fin) B.fin.f = f;};
      const anda = (A, x, y, ms, ease) => {if (!A || !A.fin) return Promise.resolve(); A.fin.anda = x < A.fin.x ? 1 : -1; A.fin.t0 = performance.now();
        return Promise.all([tween(A.fin, 'x', x, ms, ease || eio), tween(A.fin, 'y', y, ms, ease || eio)]).then(() => {if (A.fin) A.fin.anda = 0;});};
      if (typeof banner === 'function') banner('Finalização!');
      await COREO[e.tipo]({e, J, B, liga, ligaB, anda, fala, geme, move, zoom, zoomVolta, treme, neve, eo, eio});
      zoomVolta(700); await espera(700);
      // o morador fica sentado ate a luta acabar; ele some devagar (volta no mapa)
      await tween(e, 'alpha', 0, 900); LEV.on = false; LEV.k = 0;
      if (C0) {CAM.zoom = C0.zoom; CAM.cx = C0.cx; CAM.cy = C0.cy;}
      J.fin = null; if (B) B.fin = null; J.lunge = 0; J.ly = 0; if (B) {B.lunge = 0; B.ly = 0;}
      window.FIN_ATIVO = null;
      return true;}
  };

  const COREO = {
    // OSKAR: "o lenhador racha a tora"
    async sombra_oskar({e, J, B, liga, ligaB, anda, fala, geme, move, zoom, treme, neve, eo, eio}) {
      const F = e.fin, xS = e.x, yS = e.y;
      // 1) ele nao cai: grita e bate a tora de sombra no chao como tambor
      F.tr = 1.6; S('som_oskar_lamento', .9); await fala(e, 'EU NÃO CONSIGO… LARGAR…!', 1300, 'fin_osk_1_oskar'); F.tr = 0;   // (2026-12-04: no mundo novo o Oskar e lenhador; nao ha mais tambor)
      for (const [ergue, bate, forca] of [[1, 2, 8], [3, 4, 13]]) {
        // o corpo acompanha: recua um pouco ao erguer e avanca na batida (o quadro troca no meio do movimento)
        // (2026-12-07, quadros do meio) 1a: pega a tora -> no peito -> no alto; 2a: agachado com a tora nos joelhos -> o giro -> no alto
        const sobe = ergue === 1 ? [100, 101] : [104, 105];
        F.f = sobe[0]; await espera(170); F.f = sobe[1]; S('whoosh', .5); await espera(150);
        F.f = ergue; await tween(F, 'jx', -8, 300, eio);
        tween(F, 'jx', 10, 160, p => p * p); await espera(90); F.f = 103; await espera(70);
        F.f = bate; F.hit = .5; S('som_oskar_tambor', forca > 10 ? 1 : .8); treme(forca); neve(xS + 30, yS, 8, .8); await espera(240);
        await tween(F, 'jx', 0, 300, eio);}
      // 2) a tora erguida de novo; ele olha para cima. O BINO corre, agacha e junta as maos; o Jux pisa nelas e o Bino o LANCA
      F.f = 104; await espera(160); F.f = 102; await espera(170); F.f = 5; S('som_oskar_lamento', .5);
      // onde o Jux cai: a ponta do corte (quadro 7 dele) no meio da Sombra, em cima da tora; depois ele recua ate a palma (quadro 10)
      // encostar no peito dela (a frente do Jux espelhado fica a esquerda)
      const xJ = xS + frente(FJ, 6) * .78, yJ = yS + 2, xP = xS + frente(FE, 8) * .7 + frente(FJ, 9) * .92;
      let x0;
      if (B) {
        const xB = xJ + 230, yB = yJ - 6, maos = xB - frente(FBn, 2) * .85;   // as maos juntas do Bino (ele olha para a esquerda)
        S('bino_whoosh', .5); await anda(B, xB, yB, 520, eo); ligaB(1); S('fin_passo', .5); await espera(120);
        ligaB(2); S('neve_pancada', .4); neve(xB, yB, 6, .6); fala(B, '…Sobe.', 700, 'fin_osk_6_bino');   // (2026-12-04: 'e o Bino nao vai falar nada?')
        J.fin.anda = 1; J.fin.t0 = performance.now(); S('whoosh', .3);
        await Promise.all([tween(J.fin, 'x', maos + 70, 380, eo), tween(J.fin, 'y', yJ, 380, eo)]); J.fin.anda = 0;
        // o pe nas maos dele
        liga(3); await move(170, p => {J.fin.x = maos + 70 - 70 * p; J.fin.lift = 26 * Math.sin(Math.PI * p * .5);}, eo);
        ligaB(3); S('fin_passo', .7); S('neve_pancada', .5); treme(4); await espera(200);
        // o lancamento
        ligaB(4); liga(4); S('bino_whoosh', .9); S('whoosh', .8); fala(J, 'Golpe de lenhador!', 900, 'fin_osk_2_jux');
        zoom(1.12, (xS + xJ) / 2, yS - 180, 460); x0 = J.fin.x;
        setTimeout(() => ligaB(5), 200); setTimeout(() => ligaB(6), 650);
        J.fin.rastro = true;
        await move(520, p => {J.fin.x = x0 + (xJ - x0) * p; J.fin.lift = 26 + Math.sin(Math.PI * p * .62) * 210; if (p > .5) liga(5);}, p => 1 - Math.pow(1 - p, 2.2));
      } else {
        const corre = Math.max(xJ + 170, Math.min(J.fin.x, xJ + 320));
        J.fin.anda = 1; J.fin.t0 = performance.now(); S('bino_whoosh', .3);
        await Promise.all([tween(J.fin, 'x', corre, 420, eo), tween(J.fin, 'y', yJ, 420, eo)]); J.fin.anda = 0;
        liga(3); S('neve_pancada', .4); await espera(260);
        liga(4); S('whoosh', .8); fala(J, 'Golpe de lenhador!', 900, 'fin_osk_2_jux'); x0 = J.fin.x;
        zoom(1.12, (xS + xJ) / 2, yS - 160, 420);
        J.fin.rastro = true;
        await move(480, p => {J.fin.x = x0 + (xJ - x0) * p; J.fin.lift = Math.sin(Math.PI * p * .62) * 170; if (p > .45) liga(5);}, p => 1 - Math.pow(1 - p, 2));}
      // 3) desce a espada na vertical: a tora RACHA ao meio
      const l0 = J.fin.lift || 0;
      liga(6); F.f = 106; S('whoosh2', .9); await move(190, p => {J.fin.lift = l0 * (1 - p);}, p => p * p);
      J.fin.lift = 0; J.fin.rastro = false; liga(7); F.f = 6; F.hit = .8; flashA = .3; treme(14); ligaB(7);
      // o Jux assenta no pouso (afunda e volta) e a tora EXPLODE em estilhacos
      J.fin.dip = 9; tween(J.fin, 'dip', 0, 380, eio);
      estilhaca(xS + 6, yS - FB[FE].ref * sc[FE] * .9, yS, 46, 1.1); setTimeout(() => estilhaca(xS + 6, yS - FB[FE].ref * sc[FE] * .75, yS, 16, .7), 120);
      // 2026-12-04 ('faltou som quando o Jux parte o tronco'): a madeira rachando, o gelo e as lascas
      S('fin_madeira_racha', 1); S('gelo_quebra', .8); S('pedras', .6); setTimeout(() => S('caco_pequeno', .6), 80); setTimeout(() => S('lenha_baque', .7), 260); neve(xJ, yJ, 14, 1);
      zoom(1.2, (xS + xJ) / 2, yS - 120, 200); await espera(520); F.f = 107; await espera(180);
      F.f = 7; F.tr = 1.2; S('som_oskar_lamento', .8); S('magia_raio', .35); S('fin_madeira_racha', .45); estilhaca(xS - 4, yS - FB[FE].ref * sc[FE] * .85, yS, 14, .6); tween(F, 'jx', -16, 700, eo); await espera(800); F.tr = 0;
      // 4) a palma no peito: a fumaca e puxada para a lamina e vira neve
      liga(8); S('fin_passo', .45); await Promise.all([tween(J.fin, 'x', Math.max(xJ, xP - 16), 420, eio), tween(F, 'jx', 0, 420, eio)]);
      fala(J, 'Essa sombra não é sua.', 1300, 'fin_osk_3_jux');
      liga(9); F.f = 108; F.hit = .3; S('magia_gelo', .8); flashA = .15; await espera(260); F.f = 8; await espera(390);
      liga(10); F.f = 109; setTimeout(() => {if (F.f === 109) F.f = 9;}, 300); F.tr = .8; S('acolito_drenar', .5); geme('fin_osk_g1_oskar'); tween(J.fin, 'x', J.fin.x + 10, 650, eio); await espera(700);
      liga(11); F.f = 110; await espera(260); F.f = 10; await espera(390); F.tr = 0;
      liga(12); S('magia_brilho', .9); flashA = .2; await espera(500);
      F.f = 111; liga(13); await espera(400); F.f = 11; await espera(700);
      // 5) o Oskar de volta: cambaleia e cai sentado; a tora de verdade rola do lado
      F.f = 112; S('fin_passo', .5); tween(F, 'jx', -12, 420, eo); await espera(200); F.f = 12; await espera(250);
      F.f = 113; await espera(180); F.f = 13; S('saco_cai', .8); neve(xS - 12, yS, 10, .8); await espera(320);
      F.f = 114; S('neve_pancada', .5); geme('fin_osk_g2_oskar'); await espera(220); F.f = 14; await espera(200);
      // o Jux guarda a espada e da espaco; o Bino vem andando e se ajoelha do lado dele, a mao no ombro
      liga(14); S('pano_mexe', .6); tween(J.fin, 'x', J.fin.x + 120, 700, eio);
      const sLev = sc[FBn] * FB[FBn].q[10][3] / FB[FL].balt;   // a folha dos dois juntos no tamanho do Bino da luta
      if (B) {const xK = xS + F.jx + FB[FL].dx * sLev;   // o Bino ajoelha exatamente onde ele fica na folha dos dois juntos
        ligaB(8); const b0 = B.fin.x;
        const by0 = B.fin.y; await move(900, p => {B.fin.x = b0 + (xK - b0) * p; B.fin.y = by0 + (yS - by0) * p; B.fin.dy = -Math.abs(Math.sin(p * Math.PI * 4)) * 2;}, eio);
        B.fin.dy = 0; [0, 1, 2].forEach(k => setTimeout(() => S('fin_passo', .45), k * 280));
        ligaB(9); S('neve_pancada', .4); neve(xK, yS, 6, .5); await espera(350);
        ligaB(10); S('pano_mexe', .5); await espera(450);}
      else await espera(500);
      await fala({name: 'Oskar'}, '…Ficou leve.', 1500, 'fin_osk_4_oskar');
      ligaB(11);
      await fala(J, 'Acabou. Levanta, lenhador.', 1600, 'fin_osk_5_jux');
      // 6) o Bino pega na mao dele e o levanta (a folha dos dois juntos entra devagar no lugar dos dois separados)
      if (B) {await fala(B, '…Segura.', 800, 'fin_osk_7_bino');
        LEV.s = sLev; LEV.x = xS + F.jx; LEV.y = yS; LEV.f = 0; LEV.on = true; LEV.fusao = 300;
        await tween(LEV, 'k', 1, 260, eio);
        // (2026-12-07, 'mais rapido e mais fluido'): cada quadro segura ~0,38 s (era ~0,65 s); a troca de 0,3 s fica quase toda em movimento
        const SEQ = [[1, 380, () => S('pano_mexe', .4)], [2, 360, () => {S('palmas', .25); S('pano_mexe', .5);}], [3, 380, () => {S('bino_whoosh', .5); S('fin_passo', .5);}],
          [4, 340, () => S('fin_passo', .45)], [5, 420, () => {S('fin_passo', .5); S('neve_pancada', .3);}], [6, 520, () => S('palmas', .35)], [7, 800, () => {S('lenha_baque', .6); S('pano_mexe', .4);}]];
        for (const [f, ms, som_] of SEQ) {LEV.f = f; som_(); await espera(ms);}
        await espera(300); LEV.fusao = 0;}
      e.fin.f = 115; await espera(200); e.fin.f = 15;},
    // BORIN: "a ultima martelada". O Bino segura o martelo, o Jux congela o cabo pelo chao, o Bino aperta e o Jux bate a lamina
    // no martelo congelado como numa bigorna: o martelo estoura e a fumaca sai. O Bino o segura e o levanta.
    async sombra_borin({e, J, B, liga, anda, fala, geme, move, zoom, zoomVolta, treme, neve, eo, eio}) {
      const F = e.fin, xS = e.x, yS = e.y;
      // a folha dos dois juntos (v2: o Borin BEM maior). Escala no meio-termo entre o Bino da luta e a Sombra da luta
      const sB = sc._hb / FB[FL].balt, sE = (sc._he || 300) / FB[FL].ref;
      LEV.s = Math.sqrt(sB * sE); LEV.x = xS; LEV.y = yS; LEV.f = 0;
      const xB = xS + FB[FL].dx * LEV.s, hB = FB[FL].balt * LEV.s;
      // a cabeca do martelo MEDIDA na folha dos dois (o bloco de gelo, quadros 5-8: ~105 para a frente e ~210 acima dos pes do Borin);
      // antes era um chute e caia na cabeca do Bino (2026-12-04: 'o golpe ainda ta apontando pra cabeca do Bino')
      const hx = xS + 105 * LEV.s, hy = yS - 212 * LEV.s;
      // (2026-12-04, 'ta tudo muito rapido'): cada momento com mais tempo, a camera chegando perto do que importa e um efeito marcando
      // 1) ela nao cai: grita e ergue o martelo
      zoom(1.08, xS, yS - 160, 600);
      F.tr = 1.8; S('som_borin_lamento', .9); fumaca(xS, yS - 120, 60, 160, 14); await fala(e, 'O MARTELO… BATE SOZINHO!', 1400, 'fin_bor_1_borin'); F.tr = 0;
      zoomVolta(500);
      // 2) o Bino corre e entra na frente: a folha dos dois juntos entra devagar
      if (B) {S('bino_whoosh', .5); await anda(B, xB, yS, 700, eo); S('fin_passo', .5);}
      fala(B || J, '…Eu seguro.', 900, 'fin_bor_2_bino');
      LEV.on = true; await tween(LEV, 'k', 1, 520, eio); await espera(200);
      LEV.f = 1; S('whoosh2', .8); await espera(420);
      // o choque: a camera vai no martelo, anel roxo, a tela treme
      LEV.f = 2; S('capitao_clank', 1); S('som_borin_martelada', .7); treme(13); flashA = .18; neve(xB, yS, 12, .9);
      anel(hx, hy, 'rgba(200,120,255,1)', 150, 600, 7); BRILHOS.push({x: hx, y: hy, r: 70, cor: '200,120,255', ms: 600, t: 0});
      zoom(1.16, hx, hy + 60, 260); await espera(800);
      LEV.f = 3; S('neve_pancada', .7); S('fin_passo', .5); treme(6); neve(xB, yS, 10, .8); anel(xB, yS, 'rgba(220,235,255,1)', 90, 500, 4); await espera(800);
      zoomVolta(600);
      // 3) o Jux corre, salta e CRAVA a ponta da espada na cabeca do martelo: o gelo nasce ali
      const xJ = xB + 200, yJ = yS + 4;
      await anda(J, xJ, yJ, 520, eo);
      liga(3); S('neve_pancada', .4); fala(J, 'Aguenta, Bino!', 1000, 'fin_bor_3_jux'); await espera(420);
      liga(4); S('whoosh', .9); J.fin.rastro = true;
      // o ponto da estocada e o da pancada medidos na folha do Jux (a ponta da espada / o anel do golpe em relacao aos pes dele), para o golpe
      // cair EXATAMENTE na cabeca do martelo (2026-12-04: 'o efeito do Jux batendo tem que ser no martelo do Borin, nao no corpo do Bino')
      const PE = {5: [215, -174], 11: [162, -47]}, sj = sc[FJ];
      const x0 = J.fin.x, xa = hx + PE[5][0] * sj, la = Math.max(30, yJ + PE[5][1] * sj - hy);
      zoom(1.12, (hx + xa) / 2, hy + 30, 520);
      await move(520, p => {J.fin.x = x0 + (xa - x0) * p; J.fin.lift = la * Math.sin(Math.PI * p * .5);}, p => 1 - Math.pow(1 - p, 2));
      // a estocada: estrela de luz, anel azul e o gelo tomando o martelo (luz azul pulsando enquanto congela)
      liga(5); J.fin.rastro = false; LEV.f = 4; flashA = .25; treme(7);
      S('whoosh2', .7); S('magia_gelo', .9); S('gelo_quebra', .7); S('caco_pequeno', .7);
      anel(hx, hy, 'rgba(160,225,255,1)', 130, 650, 6); BRILHOS.push({x: hx, y: hy, r: 90, cor: '150,220,255', ms: 2600, t: 0});
      zoom(1.22, hx, hy + 40, 300); await espera(650);
      liga(6); LEV.f = 5; for (let k = 1; k <= 5; k++) setTimeout(() => S('caco_pequeno', .3), k * 120);
      BRILHOS.push({x: hx - 20, y: (hy + yS - hB * .55) / 2, r: 70, cor: '150,220,255', ms: 1800, t: 0}); await espera(850);
      LEV.f = 6; S('gelo_quebra', .6); S('magia_gelo', .5); BRILHOS.push({x: xS + FB[FL].dx * LEV.s * .35, y: yS - hB * .55, r: 60, cor: '150,220,255', ms: 1300, t: 0}); await espera(700);
      // solta a espada e cai para tras, de volta para o lado de fora
      liga(7); const x1 = J.fin.x, l1 = J.fin.lift; zoomVolta(600);
      await move(480, p => {J.fin.x = x1 + (xJ - x1) * p; J.fin.lift = l1 * (1 - p) + Math.sin(Math.PI * p) * 24;}, eio);
      J.fin.lift = 0; liga(8); J.fin.dip = 8; tween(J.fin, 'dip', 0, 420, eio); S('fin_passo', .6); neve(xJ, yJ, 6, .6);
      await espera(400);
      // o Bino aperta: o martelo racha (pequenos clarões nas rachaduras)
      LEV.f = 7; S('gelo_quebra', .8); treme(6); zoom(1.14, hx, hy + 60, 400);
      for (let k = 0; k < 4; k++) setTimeout(() => {BRILHOS.push({x: hx + R_(-25, 25), y: hy + R_(-20, 20), r: 30, cor: '230,245,255', ms: 260, t: 0}); S('caco_pequeno', .4);}, k * 180);
      await espera(1000); zoomVolta(500);
      // 4) a ultima martelada: o Jux salta e bate a lateral da lamina no martelo congelado, como numa bigorna
      liga(9); S('whoosh', .5); await espera(450);
      liga(10); S('whoosh', .9); fala(J, 'Última martelada!', 1000, 'fin_bor_4_jux'); J.fin.rastro = true;
      zoom(1.15, (xS + xJ) / 2, hy + 40, 520);
      const x2 = J.fin.x, xb = hx + PE[11][0] * sj, lb = Math.max(30, yJ + PE[11][1] * sj - hy);
      await move(540, p => {J.fin.x = x2 + (xb - x2) * p; J.fin.lift = lb * Math.sin(Math.PI * p * .5);}, p => 1 - Math.pow(1 - p, 2));
      liga(11); await espera(110);
      LEV.f = 8; flashA = .4; treme(18); J.fin.rastro = false;
      S('forjado_martelo', 1); S('capitao_clank', 1); S('gelo_quebra', 1); setTimeout(() => S('gelo_quebra2', .8), 90);
      anel(hx, hy, 'rgba(200,235,255,1)', 260, 900, 10); setTimeout(() => anel(hx, hy, 'rgba(210,130,255,1)', 200, 800, 6), 120);
      estilhaca(hx, hy, yS, 60, 1.25); zoom(1.25, hx, hy + 50, 160);
      await espera(500);
      liga(12); const x3 = J.fin.x, l3 = J.fin.lift; zoomVolta(800);
      await move(460, p => {J.fin.x = x3 + (xJ - x3) * p; J.fin.lift = l3 * (1 - p) + Math.sin(Math.PI * p) * 30;}, eio);
      J.fin.lift = 0; J.fin.dip = 9; tween(J.fin, 'dip', 0, 420, eio); neve(xJ, yJ, 8, .7);
      // 5) a fumaca sai (sobe do corpo dele); o Borin volta, cai de joelhos e o Bino o segura e o levanta
      LEV.f = 9; geme('fin_bor_g1_borin'); S('som_borin_lamento', .7); fumaca(xS - 20, yS - 100, 70, 200, 40); treme(5);
      zoom(1.1, xS, yS - 140, 700); await espera(1100);
      LEV.f = 10; S('magia_brilho', .8); flashA = .14; fumaca(xS - 20, yS - 120, 60, 160, 18); BRILHOS.push({x: xS, y: yS - 150, r: 140, cor: '255,230,190', ms: 1100, t: 0}); await espera(1100);
      zoomVolta(800);
      LEV.f = 11; S('saco_cai', .8); neve(xS, yS, 12, .9); treme(4); liga(13); await espera(900);
      LEV.f = 12; S('pano_mexe', .5); await espera(800);
      await fala({name: 'Borin'}, '…Que pancada, garoto.', 1500, 'fin_bor_5_borin');
      LEV.f = 13; liga(14); await espera(800);
      LEV.f = 14; S('bino_whoosh', .4); S('fin_passo', .5); await fala(B || J, '…Levanta.', 800, 'fin_bor_6_bino');
      await espera(500);
      LEV.f = 15; S('palmas', .6); treme(3); liga(15); S('pano_mexe', .4); await espera(1500);},
    // INGRID: "a lagrima congelada". Ninguem bate nela: o Jux congela a onda de sopa no ar, o Bino quebra a escultura com a marreta, o Jux
    // guarda a espada, vai ate ela e a ABRACA (o contrario do Abraco da Sombra). A lagrima roxa vira gelo, cai e se quebra; a fumaca sai.
    async sombra_ingrid({e, J, B, liga, ligaB, anda, fala, geme, move, zoom, zoomVolta, treme, neve, eo, eio}) {
      const F = e.fin, xS = e.x, yS = e.y;
      // ela e uma mulher ADULTA (2026-12-04): na finalizacao fica com 88% da altura do Jux
      sc[FE] = sc[FJ] * FB[FJ].ref * .88 / FB[FE].ref;
      const s = sc[FE], sj = sc[FJ], sb = B ? sc[FBn] : 1;
      const wx = xS + 133 * s, wy = yS - 163 * s, wd = xS + 199 * s;   // a onda (centro e a ponta da frente), medida na folha dela
      const xJ = wd + 231 * sj - 26, yJ = yS + 4;                       // de onde o sopro do Jux alcanca a ponta da onda
      // (2026-12-04, 'travado, o tempo parado, dois Jux no abraco'): as acoes agora se sobrepoem (o Jux ja corre enquanto ela ergue o
      // caldeirao; o Bino ja corre enquanto o Jux baixa a espada), a onda tem respingos voando e o Jux some quando a folha do abraco entra
      // 1) ela chora
      zoom(1.08, xS, yS - 150, 600);
      F.tr = 1.2; S('som_ingrid_lamento', .8); fumaca(xS, yS - 110, 40, 120, 10);
      await fala(e, 'ME DESCULPA… EU NÃO CONSIGO PARAR…', 1700, 'fin_ing_1_ingrid'); F.tr = 0; zoomVolta(700);
      // 2) ergue o caldeirao: o Jux ja sai correndo
      F.f = 1; S('whoosh', .5); tween(F, 'jx', -8, 500, eio);
      S('bino_whoosh', .3); const corre = anda(J, xJ, yJ, 900, eio);
      fala(J, 'Calma, Ingrid!', 900, 'fin_ing_2_jux');
      await espera(650);
      // joga: a sopa sai com respingos voando para a frente
      F.f = 2; S('som_ingrid_sopa', .9); S('whoosh2', .6); tween(F, 'jx', 6, 300, eo); respinga(xS + 90 * s, yS - 120 * s, yS, 10, 380);
      await corre; liga(2); S('fin_passo', .5);
      await espera(150);
      F.f = 3; BRILHOS.push({x: wx, y: wy, r: 90, cor: '200,110,255', ms: 600, t: 0}); respinga(wx, wy, yS, 16, 420);
      // o sopro sai na hora e congela a onda no ar
      zoom(1.1, (wx + xS) / 2, wy + 40, 400); await espera(380); respinga(wx + 30 * s, wy, yS, 12, 360);   // a onda voa um pouco antes de congelar
      liga(3); S('magia_gelo', .8); await espera(300);
      liga(4); F.f = 4; flashA = .25; treme(6); S('gelo_quebra', .7); S('caco_pequeno', .6);
      anel(wx, wy, 'rgba(160,225,255,1)', 150, 700, 6); BRILHOS.push({x: wx, y: wy, r: 110, cor: '150,220,255', ms: 1800, t: 0});
      zoom(1.15, (wx + xJ) / 2, wy + 50, 420); await espera(700);
      // 3) o Bino ja corre enquanto o Jux baixa a espada; a marreta (medida na folha dele) acerta o meio da onda
      liga(5); S('pano_mexe', .4);
      if (B) {const xB = wx + 235 * sb, yB = yS + 2;
        // (2026-12-04, 'o Jux fica na frente, nao da pra ver a marretada'): o Jux recua para tras e para o fundo enquanto o Bino passa por ele
        const recua = move(560, (() => {const jx0 = J.fin.x, jy0 = J.fin.y; return p => {J.fin.x = jx0 + 190 * p; J.fin.y = jy0 - 26 * p; J.fin.lift = Math.sin(Math.PI * p) * 16;};})(), eio);
        S('bino_whoosh', .6); fala(B, '…Deixa comigo.', 900, 'fin_ing_3_bino');
        await Promise.all([anda(B, xB, yB, 560, eo), recua]); J.fin.lift = 0; S('fin_passo', .4); ligaB(2); S('whoosh', .6); await espera(380);
        F.f = 5; S('gelo_quebra', .5); ligaB(3); S('bino_whoosh', .9); await espera(130);
        F.f = 6; ligaB(4); flashA = .3; treme(14); S('capitao_clank', .8); S('gelo_quebra', 1); setTimeout(() => S('gelo_quebra2', .8), 90);
        estilhaca(wx, wy, yS, 50, 1.1); anel(wx, wy, 'rgba(210,240,255,1)', 220, 800, 8); zoom(1.12, wx, wy + 60, 160);
        await espera(500); zoomVolta(700); ligaB(5);}
      else {F.f = 5; await espera(400); F.f = 6; S('gelo_quebra', 1); estilhaca(wx, wy, yS, 40, 1); treme(10); await espera(500);}
      // 4) ela cai de joelhos chorando enquanto o Jux guarda a espada
      F.f = 7; S('saco_cai', .6); geme('fin_ing_g1_ingrid'); liga(6); S('pano_mexe', .6); tween(F, 'jx', 0, 500, eio);
      if (B) setTimeout(() => {ligaB(6); S('pano_mexe', .4);}, 400);
      await espera(700);
      F.f = 8; BRILHOS.push({x: xS + 30 * s, y: yS - 210 * s, r: 30, cor: '210,120,255', ms: 1600, t: 0});
      // o Jux vai ate ela: corre a maior parte e chega andando devagar, e se ajoelha (o lugar de chegada = onde ele fica na folha do abraco)
      const sL = sj * FB[FJ].q[11][3] / FB[FL].balt, xIng = xS - 27 * s, xK = xIng + FB[FL].dx * sL;
      // (2026-12-04, 'o passinho do Jux esta esquisito'): ele corre ate perto, desacelerando ate parar (sem o passo de 2 quadros), e ajoelha
      for (let k = 0; k < 3; k++) setTimeout(() => S('fin_passo', .3 - k * .06), 200 + k * 260);
      await anda(J, xK + 8, yJ, 1000, p => 1 - Math.pow(1 - p, 3));
      liga(9); tween(J.fin, 'x', xK, 360, eio); J.fin.dip = 7; tween(J.fin, 'dip', 0, 480, eio); F.f = 9;
      S('neve_pancada', .35); neve(xK, yS, 5, .5); await espera(560);
      F.f = 10; liga(10); fala(J, 'Tá tudo bem. Eu tô aqui.', 1500, 'fin_ing_4_jux'); await espera(900);
      F.f = 11; liga(11); await espera(800);
      // 5) o abraco: a folha dos dois juntos entra devagar e os dois separados (ela E o Jux) somem junto
      LEV.s = sL; LEV.x = xIng; LEV.y = yS; LEV.f = 0; LEV.jux = true; LEV.on = true; await tween(LEV, 'k', 1, 650, eio);
      const cx = LEV.x + FB[FL].dx * LEV.s * .45, cy = yS - FB[FL].balt * LEV.s * .55;   // o meio do abraco
      zoom(1.12, cx, cy + 30, 900);
      const SEQ = [[1, 1000, () => S('pano_mexe', .5)],
        [2, 1000, () => {S('magia_brilho', .6); BRILHOS.push({x: cx, y: cy, r: 80, cor: '150,220,255', ms: 1800, t: 0});}],
        [3, 950, () => {S('magia_gelo', .6); BRILHOS.push({x: cx - 18 * LEV.s, y: cy - 30 * LEV.s, r: 26, cor: '170,230,255', ms: 900, t: 0});}],
        [4, 700, () => S('whoosh', .25)],
        [5, 850, () => {S('caco_pequeno', .8); S('gelo_quebra', .35); estilhaca(cx - 20 * LEV.s, yS - 12, yS, 10, .35);}],
        [6, 1200, () => {S('som_ingrid_lamento', .45); fumaca(LEV.x - 10, yS - 90 * LEV.s, 30, 90, 26);}],
        [7, 1100, () => {S('magia_brilho', .8); flashA = .12; BRILHOS.push({x: LEV.x, y: yS - 100 * LEV.s, r: 120, cor: '255,230,190', ms: 1200, t: 0});}],
        [8, 900, () => {}]];
      for (const [f, ms, fx_] of SEQ) {LEV.f = f; fx_(); await espera(ms);}
      LEV.f = 9; await fala({name: 'Ingrid'}, '…Jux? O frio… passou.', 1800, 'fin_ing_5_ingrid');
      zoomVolta(900);
      LEV.f = 10; S('pano_mexe', .35); await espera(950);
      LEV.f = 11; await espera(900);
      LEV.f = 12; await espera(850);
      LEV.f = 13; S('fin_passo', .4); await espera(850);
      LEV.f = 14; S('fin_passo', .4); await espera(850);
      LEV.f = 15; ligaB(7); S('pano_mexe', .3); await espera(1600);}
  };
})();
