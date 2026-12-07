/* FINALIZACAO DO MORCEGO-REI NA PROPRIA LUTA (2026-12-07, FICHA_CACA_MORCEGO.md): "ele caca pelo SOM; o Jux e silencioso".
   Folhas: ref/finalizacao_morcego/*.png -> tools/cut_final_morcego.py -> final_morcego_sprites.js (window.JUX_FIN_MOR):
   morcego (0 pendurado no teto, 1 mergulhando, 2 rodopiando com uma asa so, 3 caido de lado, 4 o gelo sobe pela garganta,
   5 estatua de gelo de boca aberta, 6 a estatua rachando com brilho vermelho, 7 restos), jux (0 guarda, 1 'shh' agachado,
   2 salta, 3 corte no ar, 4 pousa, 5 aponta a espada (gelo), 6 de pe, 7 guarda a espada), bino (0 marreta erguida, 1 bate no chao,
   2 bracos abertos chamando, 3 passo atras, 4 gira para a parede, 5 acerta a parede, 6 protege o rosto, 7 bocejando),
   efeito (0-1 a asa girando e caida, 2 estalactite no teto, 3 rachando, 4 caindo, 5 cravada explodindo, 6-7 cravada) e parede.
   O sangue e o gelo vermelho sao por codigo (o gerador barra sangue). Quando ele cai (mortes() no index.html), FINM.finaliza(e). */
'use strict';
(function () {
  const FB = window.JUX_FIN_MOR; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  let flashA = 0, flashCor = '#eaf6ff', sc = null;
  const CACOS = [], RACHAS = [], GOTAS = [], MANCHAS = [], PO = [], CORTES = [], TELA = [], TRILHA = [];
  const PAREDE = {on: false, x: 0, y: 0, alpha: 0}, ASA = {on: false, f: 0, x: 0, y: 0, rot: 0, alpha: 1}, EST = {on: false, f: 2, x: 0, y: 0, alpha: 1, frente: false};
  const R = (a, b) => a + Math.random() * (b - a);
  const DUR = {fin_mor_1_jux: 2732, fin_mor_2_bino: 2459};   // vozes geradas pelo usuario (2026-12-07)
  setTimeout(() => {if (window.preVozLuta) preVozLuta(Object.keys(DUR));}, 1500);
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const pausa = ms => espera(ms * 1.05);
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  function sangue(x, y, n, forca, chao, roxo, dir) {for (let k = 0; k < n; k++) {
    const a = dir != null ? dir + R(-.55, .55) : R(-Math.PI * 1.05, .05), v = R(220, 820) * forca;
    GOTAS.push({x: x + R(-10, 10), y: y + R(-12, 12), vx: Math.cos(a) * v, vy: Math.sin(a) * v - R(40, 220), r: R(2, 6) * Math.min(1.4, forca), chao: chao + (forca > 1.2 ? R(-30, 90) : R(-6, 36)), roxo});}}
  // cortes das paginas: riscos vermelhos rapidos no corpo dele
  // (2026-12-07, 'quando ele puxa, voar sangue na tela inteira') respingos grudados NA TELA (por cima de tudo, que escorrem e somem)
  function respingaTela(n) {for (let k = 0; k < n; k++) TELA.push({x: R(.04, .96), y: R(.06, .75), r: R(6, 26) * (Math.random() < .15 ? 1.8 : 1), a: 1, vy: R(3, 14), t: 0, sx: R(.6, 1.5), rot: R(0, 6.28), gotas: Array.from({length: 9}, () => [R(-2.4, 2.4), R(-2.4, 2.4), R(.08, .32)])});}
  function corte(x, y) {const a = R(-.9, .9), l = R(26, 54); CORTES.push({x, y, a, l, t: 0});}

  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  function escalas() {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    const hb = (typeof BINO_D !== 'undefined' && BINO_D) ? mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true})) : 0;
    const he = (typeof ALT_INIM !== 'undefined' && ALT_INIM.morcego_rei) || 250;
    const s = {jux: (hj || 190) / FB.jux.ref, bino: (hb || 210) / FB.bino.ref, morcego: he * .9 / FB.morcego.ref, efeito: he * 1.15 / FB.efeito.ref};
    s.hE = he; s.hJ = hj || 190; s.hB = hb || 210; return s;}
  const frenteA = (folha, f) => FB[folha].q[f][4] * sc[folha];
  function quadro(c, folha, f, x, y, s, flip, alpha, rot, sy, filtro) {const D = FB[folha], r = D.q[f], im = IMG[folha]; if (!r || !im.complete) return;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(Math.round(x), Math.round(y)); if (rot) c.rotate(rot); c.scale(flip ? -s : s, s * (sy || 1)); if (filtro) c.filter = filtro;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}
  function sombra(c, x, y, rx, a) {c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.ellipse(x, y + 4, rx, rx * .17, 0, 0, 7); c.fill(); c.restore();}
  function caco(c, k) {c.save(); c.translate(k.x, k.y); c.rotate(k.rot); c.globalAlpha = Math.max(0, Math.min(1, k.vida * 1.6));
    const t = k.t; c.fillStyle = k.cor; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(0, -t); c.lineTo(t * .45, 0); c.lineTo(0, t * .9); c.lineTo(-t * .45, 0); c.closePath(); c.fill(); c.stroke(); c.restore();}
  function estoura(x, y, n, forca, chao, vermelho) {for (let k = 0; k < n; k++) {const a = R(-Math.PI, 0), v = R(260, 760) * forca;
    CACOS.push({x: x + R(-20, 20), y: y + R(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, rot: R(0, 6.28), vr: R(-14, 14), t: R(5, 12) * forca,
      cor: vermelho && Math.random() < .5 ? 'rgba(220,40,60,.92)' : Math.random() < .5 ? 'rgba(150,215,255,.92)' : 'rgba(205,240,255,.95)', chao: chao + R(-10, 40), vida: R(1.2, 2.2)});}}
  // o po cinza da casca esfarelando (sobe um pouco e cai devagar, levado pelo vento)
  function po(x, y, w, h, n) {for (let k = 0; k < n; k++) PO.push({x: x + R(-w / 2, w / 2), y: y - R(0, h), vx: R(10, 90), vy: R(-70, -10), r: R(1.2, 3.6), vida: R(1.2, 2.6), cor: Math.random() < .3 ? '#2b2a30' : '#6d6a70'});}
  // a corrente: elos alternados (de frente e de lado) ao longo da linha; congelada fica azul com brilho

  const FINM = window.FINM = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; const F = e.fin, lift = F.lift || 0;
      sombra(c, e.x + (F.jx || 0), e.y, 66, F.f < 3 ? .5 : 1);
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const vib = F.vibra ? Math.sin(performance.now() / 18) * 3.5 * F.vibra : 0;
      const tremido = (h > 0 ? Math.sin(performance.now() / 22) * 7 * h : 0) + vib, resp = 1;
      // (2026-12-07, 'ele sai do chao de cabeca para baixo e para no ar') no comeco ele voa com o PROPRIO desenho da luta (asas batendo)
      if (F.batalha) {const DI = typeof DESENHO_INIM !== 'undefined' && DESENHO_INIM.morcego_rei; if (DI) {c.save(); c.globalAlpha = e.alpha == null ? 1 : e.alpha;
        DI[0](c, e.x + (F.jx || 0) + tremido, e.y - lift, DI[1], {t: performance.now() / 1000, glow: F.glow || 0, flash: 0, lg: 0, q: F.q}); c.restore(); return;}}
      quadro(c, 'morcego', F.f, e.x + (F.jx || 0) + tremido, e.y - lift, sc.morcego, !!F.vira, e.alpha == null ? 1 : e.alpha, F.rot || 0, resp, h > .05 ? `brightness(${1 + h * 1.4})` : null);},
    aliado(c, a) {if (!sc) return; const F = a.fin, bino = a.quem === 'bino';
      if (bino) sombra(c, F.x, F.y, 60);   // so o Bino tem sombra (o Jux nao tem, historia)
      const folha = F.folha || (bino ? 'bino' : 'jux'), s = sc[folha], H = F._h || (F._h = []);
      H.push([F.x, F.y]); if (H.length > 4) H.shift();
      const dx = H.length > 2 ? H[H.length - 1][0] - H[H.length - 3][0] : 0;
      if (Math.abs(dx) > 3 && !F.correFolha && typeof drawHero === 'function') {
        const agora = performance.now();
        if (!F._pT || agora - F._pT > 130) {F._pT = agora; const fx = window.FXC && FXC.on ? FXC : null; if (fx) fx.poChao(F.x, F.y, 2, .45);}
        try {drawHero(c, F.x, F.y, 2, {flip: dx < 0, anim: 'corrida', at: agora / 1000, bino: bino || undefined}); return;} catch (e) {}
      }
      const sq = F.sq || 0; if (sq > 0) F.sq = Math.max(0, sq - .06);
      const resp = Math.abs(dx) < 2 ? 1 + Math.sin(performance.now() / 280 + (bino ? 1.3 : 0)) * .012 : 1;
      quadro(c, folha, F.f, F.x + (F.kb || 0), F.y, s, !!F.vira, 1, 0, resp * (1 - sq * .12));},
    props(c, dt) {dt = Math.min(.05, dt || .016);
      for (let i = RACHAS.length - 1; i >= 0; i--) {const r = RACHAS[i]; r.t += dt * 1000; const p = Math.min(1, r.t / r.ms), a = r.t < r.ms + r.fica ? 1 : Math.max(0, 1 - (r.t - r.ms - r.fica) / 700);
        if (a <= 0) {RACHAS.splice(i, 1); continue;} const n = Math.max(2, Math.ceil(r.pts.length * p));
        for (const [larg, cor, blur] of [[22, `rgba(90,170,255,${.28 * a})`, 22], [10, `rgba(150,215,255,${.6 * a})`, 12], [4, `rgba(220,245,255,${.95 * a})`, 4]]) {
          c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = cor; c.lineWidth = larg; if (blur) {c.shadowColor = 'rgba(140,210,255,.9)'; c.shadowBlur = blur;}
          c.beginPath(); r.pts.slice(0, n).forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore();}}
      for (const m of MANCHAS) {c.save(); c.globalAlpha = m.a; c.translate(m.x, m.y); c.rotate(m.rot); c.fillStyle = m.roxo ? 'rgba(80,10,110,.85)' : 'rgba(120,8,22,.88)';
        c.beginPath(); c.ellipse(0, 0, m.r * 1.9, m.r * .6, 0, 0, 7); c.fill(); c.fillStyle = m.roxo ? 'rgba(220,150,255,.5)' : 'rgba(255,150,170,.45)'; c.beginPath(); c.ellipse(-m.r * .5, -m.r * .15, m.r * .6, m.r * .16, 0, 0, 7); c.fill(); c.restore();}
      // o RASTRO de sangue do arrasto: uma faixa larga e escura no chao, por baixo dele
      if (TRILHA.length > 1) {c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
        for (const [larg, cor] of [[26, 'rgba(80,4,12,.8)'], [16, 'rgba(120,8,22,.9)'], [7, 'rgba(165,16,34,.95)'], [2, 'rgba(255,130,150,.35)']]) {c.lineWidth = larg; c.strokeStyle = cor;
          c.beginPath(); TRILHA.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();}
        c.restore();}
      if (PAREDE.on) quadro(c, 'parede', 0, PAREDE.x, PAREDE.y, sc.bino, false, PAREDE.alpha, 0);
      if (ASA.on) quadro(c, 'efeito', ASA.f, ASA.x, ASA.y, sc.efeito * .55, false, ASA.alpha, ASA.rot);
      if (EST.on && !EST.frente) quadro(c, 'efeito', EST.f, EST.x, EST.y, sc.efeito, false, EST.alpha, 0);},
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      if (EST.on && EST.frente) quadro(c, 'efeito', EST.f, EST.x, EST.y, sc.efeito, false, EST.alpha, 0);
      for (let i = CORTES.length - 1; i >= 0; i--) {const k = CORTES[i]; k.t += dt; if (k.t > .45) {CORTES.splice(i, 1); continue;} const p = Math.min(1, k.t / .08), a = 1 - Math.max(0, (k.t - .12) / .33);
        c.save(); c.translate(k.x, k.y); c.rotate(k.a); c.globalAlpha = a; c.strokeStyle = '#ffe9f0'; c.lineWidth = 2.4; c.shadowColor = 'rgba(255,40,70,.9)'; c.shadowBlur = 8;
        c.beginPath(); c.moveTo(-k.l / 2, 0); c.lineTo(-k.l / 2 + k.l * p, 0); c.stroke(); c.restore();}
      for (let i = CACOS.length - 1; i >= 0; i--) {const k = CACOS[i]; k.vy += 1500 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.vr * dt;
        if (k.y >= k.chao) {k.y = k.chao; if (Math.abs(k.vy) > 150) {k.vy *= -.3; k.vx *= .6; k.vr *= .5;} else {k.vy = 0; k.vx *= .8; k.vr = 0;}}
        k.vida -= dt; if (k.vida <= 0) {CACOS.splice(i, 1); continue;} caco(c, k);}
      for (let i = GOTAS.length - 1; i >= 0; i--) {const g = GOTAS[i]; g.vy += 1700 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.y >= g.chao) {MANCHAS.push({x: g.x, y: g.chao, r: g.r * R(.9, 1.6), rot: R(-.25, .25), a: 1, roxo: g.roxo}); GOTAS.splice(i, 1); continue;}
        c.save(); c.translate(g.x, g.y); c.rotate(Math.atan2(g.vy, g.vx)); c.fillStyle = g.roxo ? '#5a0f86' : '#86081c'; c.beginPath(); c.ellipse(0, 0, g.r * 1.6, g.r, 0, 0, 7); c.fill();
        c.fillStyle = g.roxo ? 'rgba(230,160,255,.85)' : 'rgba(255,110,130,.85)'; c.beginPath(); c.ellipse(-g.r * .3, -g.r * .3, g.r * .5, g.r * .3, 0, 0, 7); c.fill(); c.restore();}
      for (let i = PO.length - 1; i >= 0; i--) {const p = PO[i]; p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt; if (p.vida <= 0) {PO.splice(i, 1); continue;}
        c.save(); c.globalAlpha = Math.min(1, p.vida); c.fillStyle = p.cor; c.fillRect(p.x, p.y, p.r, p.r); c.restore();}
      if (TELA.length) {const W = c.canvas.width, H = c.canvas.height; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
        for (let i = TELA.length - 1; i >= 0; i--) {const m = TELA[i]; m.t += dt; m.y += m.vy * dt / H * 6; if (m.t > 2.6) m.a -= dt * .8; if (m.a <= 0) {TELA.splice(i, 1); continue;}
          const x = m.x * W, y = m.y * H, r = m.r * W / 1280; c.globalAlpha = m.a * .62; c.fillStyle = '#6e0512';
          c.save(); c.translate(x, y); c.rotate(m.rot); c.beginPath(); c.ellipse(0, 0, r * m.sx, r / m.sx, 0, 0, 7); c.fill(); c.restore();
          for (const [dx, dy, rr] of m.gotas) {c.beginPath(); c.arc(x + dx * r, y + dy * r, Math.max(1, r * rr), 0, 7); c.fill();}
          c.fillRect(x - r * .12, y, r * .24, r * (.8 + m.t * 1.1));   // escorrendo
          c.globalAlpha = m.a * .35; c.fillStyle = '#ff8a9c'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .25, 0, 7); c.fill();}
        c.restore();}
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.8, flashA); c.fillStyle = flashCor; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {CACOS.length = 0; RACHAS.length = 0; GOTAS.length = 0; MANCHAS.length = 0; PO.length = 0; CORTES.length = 0; TELA.length = 0; TRILHA.length = 0; PAREDE.on = false; ASA.on = false; EST.on = false; flashA = 0;},
    async finaliza(e) {
      sc = escalas(); FINM.limpa(); window.FIN_ATIVO = 'morcego';
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) {window.FIN_ATIVO = null; return false;}
      const fx = window.FXC && FXC.on ? FXC : null, hE = sc.hE;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, ei = typeof easeIn === 'function' ? easeIn : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const abala = k => {try {if (typeof shake !== 'undefined') shake = Math.max(shake, k);} catch (_) {}};
      const fala = (A, txt, voz) => {const d = DUR[voz] || (700 + txt.length * 45); if (A && window.falaLuta) falaLuta(A, txt, d + 650, {voz}); return espera(d);};
      const bate = (k, kb) => {e.fin.hit = Math.min(1, k || 1); if (kb) {e.fin.jx = (e.fin.jx || 0) + kb; tween(e.fin, 'jx', e.fin.jx - kb, 380, eo);}};
      const liga = (A, f) => {if (A && A.fin) A.fin.f = f;};
      const vai = (A, x, ms, ease, y) => {if (!A || !A.fin) return Promise.resolve(); if (y != null) tween(A.fin, 'y', y, ms, ease || eio); return tween(A.fin, 'x', x, ms, ease || eio);};
      const pousa = A => {if (A && A.fin) A.fin.sq = 1;};
      const guincho = v => S('morcego_rei_guincho', v);
      // a fala da luta some e a cena espera um pouco antes de entrar
      try {if (typeof PENS !== 'undefined') PENS.txt = '';} catch (_) {} if (window.limpaFalas) limpaFalas();
      await espera(1300);
      e.fin = {f: 0, jx: 0, hit: 0, lift: 0}; e.alpha = 1;
      J.fin = {f: 0, x: J.x - (J.lunge || 0), y: J.y}; if (B) B.fin = {f: 2, x: B.x - (B.lunge || 0), y: B.y};
      if (typeof banner === 'function') banner('Finalização!');
      // (2026-12-07, 'muito feio: pendurado no nada, parede no meio do nada, gelo caindo do nada') REFEITA so com o que existe na arena:
      // ele VOA (desenho da luta), o Bino faz barulho, ele mergulha no barulho, o Jux corta a asa em silencio, congela a garganta
      // e o GRITO PRESO estoura a estatua de gelo por dentro
      const xBn = Math.min(e.x + hE * 2.7, 860), yBn = e.y + 80;
      // 1) ferido, ele SOBE batendo as asas, abre as asas e enche o peito para o ultimo grito
      e.fin.batalha = true; e.fin.q = null; guincho(.5);
      await tween(e.fin, 'lift', hE * .55, 1000, eio); await pausa(300);
      e.fin.q = 4; e.fin.glow = .6; S('pano_mexe', .4); guincho(.3); await pausa(700);   // asas abertas, puxando o ar
      liga(J, 1); await pausa(400);   // o Jux agacha: 'shh'
      // a ISCA: o Bino vai para longe, ergue a marreta e bate no chao: BUM; depois abre os bracos chamando
      if (B) {liga(B, 0); await vai(B, xBn, 700, eio, yBn); S('bino_rugido', .6); await pausa(450);
        liga(B, 1); pousa(B); S('bino_quebra', 1); S('neve_pancada', 1); abala(12); if (fx) fx.poChao(B.fin.x - frenteA('bino', 1) * .6, B.fin.y, 12, 1.1); await pausa(350);
        liga(B, 2); S('bino_rugido2', .7);}
      else {S('neve_pancada', 1); abala(10);}
      await pausa(450);
      // 2) cego, ele vira para o BARULHO e MERGULHA na direcao do Bino
      e.fin.batalha = false; e.fin.f = 1; guincho(1); abala(6);
      const xI = e.x + ((B ? B.fin.x : J.fin.x + 200) - e.x) * .38, liftI = hE * .3;
      // 3) o Jux salta SEM BARULHO no caminho dele (para a direita do ponto do corte: nao encosta)
      liga(J, 2); const jx0 = J.fin.x, jy0 = J.fin.y, jxC = xI + sc.hJ * 1.05;
      const pJ = {p: 0}; const saltoJ = tween(pJ, 'p', 1, 560, p => p);
      const segJ = setInterval(() => {if (!J.fin) return; J.fin.x = jx0 + (jxC - jx0) * eio(pJ.p); J.fin.y = jy0 + (e.y - jy0) * pJ.p - Math.sin(Math.PI * pJ.p) * 70;}, 16);
      tween(e.fin, 'lift', liftI, 560, ei); await tween(e.fin, 'jx', xI - e.x, 560, ei);
      await saltoJ; clearInterval(segJ);
      // o CORTE no ar: a asa sai girando para tras, o sangue espirra para todo lado
      liga(J, 3); S('whoosh2', 1); S('gelo_quebra', .8); e.fin.f = 2; flashCor = '#ffe8ee'; flashA = .35; abala(18); bate(1, -10);
      const xc = e.x + e.fin.jx, yc = e.y - e.fin.lift - hE * .3;
      sangue(xc, yc, 90, 1.5, e.y, false, -2.5); sangue(xc, yc, 50, 1.1, e.y); estoura(xc, yc, 18, .8, e.y, true); respingaTela(10);
      for (let k = 1; k < 5; k++) setTimeout(() => sangue(xc - k * 10, yc + k * 6, 16, 1 - k * .12, e.y, false, -2.4), k * 90);
      ASA.on = true; ASA.f = 0; ASA.alpha = 1; ASA.x = xc; ASA.y = yc; ASA.rot = 0;
      {const pa = {p: 0}, xa0 = xc, ya0 = yc, xa1 = Math.max(60, e.x - hE * .2), ya1 = e.y + 14; tween(pa, 'p', 1, 1100, q => q);
        const segA = setInterval(() => {ASA.x = xa0 + (xa1 - xa0) * pa.p; ASA.y = ya0 + (ya1 - ya0) * pa.p - Math.sin(Math.PI * pa.p) * hE * .5; ASA.rot = -pa.p * 9;
          if (pa.p >= 1) {clearInterval(segA); ASA.rot = 0; ASA.f = 1; S('saco_cai', .7); sangue(xa1, ya1 - 10, 10, .4, e.y);}}, 16);}
      // ele despenca rodopiando na neve, um pouco para tras; o Jux pousa agachado longe dele
      J.fin.y = e.y; liga(J, 4); pousa(J); tween(e.fin, 'jx', e.fin.jx - 30, 420, eo);
      await tween(e.fin, 'lift', 0, 420, ei); e.fin.f = 3; S('neve_pancada', 1); S('saco_cai', .9); abala(12); if (fx) fx.poChao(e.x + e.fin.jx, e.y, 12, 1);
      sangue(e.x + e.fin.jx, e.y - 10, 20, .5, e.y); MANCHAS.push({x: e.x + e.fin.jx + 10, y: e.y + 4, r: 14, rot: 0, a: 1});
      await pausa(900);
      // 4) caido, ele abre a boca para o GRITO FINAL; o Jux aponta a espada e o gelo entra pela garganta: o grito fica PRESO
      const xMor = e.x + e.fin.jx;
      vai(J, Math.max(J.fin.x, xMor + sc.hJ * 1.6), 500, eio); await pausa(300);
      guincho(.35); bate(.3); await pausa(500);
      liga(J, 5); S('magia_gelo', 1); S('gelo_quebra2', .7); flashCor = '#dff4ff'; flashA = .25;
      {const x0r = J.fin.x - frenteA('jux', 5) * .9, x1r = xMor + 30, pts = [], N = 10;
        for (let k = 0; k <= N; k++) {const q = k / N; pts.push([x0r + (x1r - x0r) * q, J.fin.y - sc.hJ * .45 + (e.y - 20 - J.fin.y + sc.hJ * .45) * q + (k && k < N ? R(-5, 5) : 0)]);}
        RACHAS.push({pts, t: 0, ms: 380, fica: 1400});}
      await pausa(400); e.fin.f = 4; bate(.5); estoura(xMor, e.y - 30, 12, .5, e.y, false);
      await pausa(900); e.fin.f = 5; S('gelo_quebra', .9); flashA = .15; liga(J, 6); await pausa(700);
      // 5) o GRITO PRESO cresce dentro do gelo: ecos abafados cada vez MAIS FORTES, a estatua treme cada vez mais...
      for (let k = 0; k < 5; k++) {guincho(.12 + k * .07); e.fin.vibra = .3 + k * .3; abala(2 + k * 2); estoura(xMor + R(-30, 30), e.y - hE * R(.1, .3), 2, .25, e.y, false); await pausa(380 - k * 40);}
      // ...racha com o brilho vermelho por dentro...
      e.fin.f = 6; e.fin.vibra = 1.8; S('gelo_quebra2', 1); flashCor = '#ffd9e0'; flashA = .3; guincho(.7); await pausa(500);
      // ...e ESTOURA pelo proprio grito: gelo vermelho e sangue para todo lado; o Bino protege o rosto
      e.fin.vibra = 0; e.fin.f = 7; flashA = .6; abala(28); bate(1);
      S('gelo_quebra', 1); S('gelo_quebra2', 1); S('bino_quebra', .8); guincho(1);
      estoura(xMor, e.y - hE * .2, 70, 1.5, e.y, true); sangue(xMor, e.y - hE * .2, 100, 1.7, e.y); sangue(xMor, e.y - hE * .2, 40, 2.1, e.y, false, -1.57); respingaTela(14);
      if (fx) fx.poChao(xMor, e.y, 16, 1.4);
      if (B) liga(B, 6);
      // de dentro do que sobrou escapa um ultimo guincho fininho... e silencio
      await pausa(1200); guincho(.1); await pausa(1300);
      // 6) as falas
      liga(J, 7); S('pano_mexe', .5); await pausa(400);
      await fala(J, 'Agora sim. Silêncio.', 'fin_mor_1_jux'); await pausa(400);
      if (B) {liga(B, 7); await fala(B, '…Agora dá pra dormir aqui.', 'fin_mor_2_bino');}
      await pausa(1100);
      for (const m of MANCHAS) tween(m, 'a', 0, 900); tween(ASA, 'alpha', 0, 900); tween(e, 'alpha', 0, 900);
      const volta = A => {if (!A || !A.fin) return null; A.lunge = A.x - A.fin.x; A.ly = A.fin.y - A.y; A.fin = null; tween(A, 'lunge', 0, 600, eio); return tween(A, 'ly', 0, 600, eio);};
      await pausa(700);
      e.fin = null; const p1 = volta(J), p2 = volta(B); await Promise.all([p1, p2].filter(Boolean));
      PAREDE.on = false; ASA.on = false; EST.on = false; window.FIN_ATIVO = null;
      return true;}
  };
})();
