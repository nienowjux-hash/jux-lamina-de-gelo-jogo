/* FINALIZACAO BRUTAL DO VESPER NA PROPRIA LUTA (2026-12-07, FICHA_CACA_VESPER.md: "bem brutal e sangrento").
   Folhas: ref/finalizacao_vesper/*.png -> tools/cut_final_vesper.py -> final_vesper_sprites.js (window.JUX_FIN_VES):
   vesper (0 de joelhos abrindo o livro, 1 espanto com a mao estendida, 2 a corrente do livro enrola nele e as paginas cortam,
   3 a corrente congelada, 4 arrancado no ar, 5 se arrastando, 6 virando pedra, 7 casca esfarelando), jux (0 guarda, 1 olha os
   proprios pes, 2 ergue a espada, 3 crava no chao, 4 anda, 5 pe em cima do livro, 6 crava para baixo, 7 guarda a espada),
   bino (0 corre, 1 agarra a corrente, 2 puxa, 3 cai para tras com a corrente partida, 4 sacode as maos, 5 bracos cruzados,
   6 aponta com o queixo, 7 marreta no ombro), livro (0 olho abrindo, 1 paginas-lamina, 2 corrente, 3 espada no olho, 4 sombras
   escapando, 5 ultimas sombras, 6 fechando, 7 fechado e morto).
   O gerador de imagem barrou o sangue nas folhas: o SANGUE (cortes, jato do braco, rastro, o sangue roxo do olho) e por codigo aqui.
   LORE: o Jux NAO tem sombra. O Vesper tenta roubar a dele, nao acha nada, e o proprio livro (com fome) se vira contra ele.
   Quando o Vesper cai (mortes() no index.html), FINV.finaliza(e) toma conta (window.FIN_ATIVO = 'vesper'). */
'use strict';
(function () {
  const FB = window.JUX_FIN_VES; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  let flashA = 0, flashCor = '#eaf6ff', sc = null;
  const CACOS = [], RACHAS = [], GOTAS = [], MANCHAS = [], PO = [], CORTES = [], TELA = [], TRILHA = [];
  const LIVRO = {on: false, f: 0, x: 0, y: 0, alpha: 1};
  const CORR = {on: false, x0: 0, y0: 0, x1: 0, y1: 0, gelo: false, tensa: 0};   // a corrente esticada do Vesper ate as maos do Bino
  const R = (a, b) => a + Math.random() * (b - a);
  // falas: vozes do usuario quando chegarem (VOZ_PRONTAS em falas_luta.js); ate la, so a legenda
  const DUR = {fin_ves_1_vesper: 2628, fin_ves_2_vesper: 3081, fin_ves_3_vesper: 3149, fin_ves_4_vesper: 1760, fin_ves_5_bino: 1088, fin_ves_6_jux: 2968};   // vozes geradas pelo usuario (2026-12-07)
  setTimeout(() => {if (window.preVozLuta) preVozLuta(Object.keys(DUR));}, 1500);
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const pausa = ms => espera(ms * 1.1);   // (2026-12-07, 'ta muito rapido, tem que deixar mais dramatico') as pausas mais longas
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  // gotas de sangue (vermelho do Vesper ou roxo do livro): voam e viram mancha no chao ate o fim da cena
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
    // (2026-12-07, 1o teste: ele e o livro ficaram pequenos) a altura dele em pe na luta (ALT_INIM, a medida do desenho saia baixa)
    const he = (typeof ALT_INIM !== 'undefined' && ALT_INIM.vesper) || 232;
    // o quadro de referencia do Vesper e ELE AJOELHADO (~74% da altura em pe)
    const s = {jux: (hj || 190) / FB.jux.ref, bino: (hb || 210) / FB.bino.ref, vesper: he * .74 / FB.vesper.ref};
    s.livro = he * .4 / FB.livro.ref; s.bino_corrente = (hb || 210) * .96 / FB.bino_corrente.ref;
    s.corrente = (hb || 210) * .12 / FB.corrente.ref; s.hE = he; s.hJ = hj || 190; s.hB = hb || 210; return s;}   // corrente: a grossura da corrente da folha (ref = quadro 1, a corrente reta)
  // do apoio ate a ponta da FRENTE: o Vesper olha para a direita; o Jux e o Bino (folhas ja viradas) para a esquerda
  const frenteV = f => {const r = FB.vesper.q[f]; return (r[2] - r[4]) * sc.vesper;};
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
  // (2026-12-07, 'a corrente feita por codigo nao ficou legal') a CORRENTE DA FOLHA (ref/finalizacao_vesper/corrente.png): o quadro e esticado
  // e girado para ligar a ponta da esquerda (no Vesper) ao ponto da direita (as maos do Bino ou a ponta no chao). Tensa: treme
  function corrente(c) {const {x0, y0, x1, y1} = CORR, f = CORR.f || 0, r = FB.corrente.q[f], im = IMG.corrente; if (!r || !im.complete) return;
    const L = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0), sx = L / Math.max(1, r[2] - r[4]), sy = sc.corrente * (CORR.sy || 1);
    const tr = CORR.tensa ? Math.sin(performance.now() / 16) * 1.8 * CORR.tensa : 0;
    c.save(); c.globalAlpha = CORR.alpha == null ? 1 : CORR.alpha; c.translate(x0, y0 + tr); c.rotate(CORR.gira === false ? 0 : ang); c.scale(sx, sy);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}

  const FINV = window.FINV = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; const F = e.fin, lift = F.lift || 0;
      if (F.f < 4) sombra(c, e.x + (F.jx || 0), e.y, 66);
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const tremido = h > 0 ? Math.sin(performance.now() / 22) * 7 * h : 0, resp = F.f < 2 ? 1 + Math.sin(performance.now() / 300) * .014 : 1;
      quadro(c, 'vesper', F.f, e.x + (F.jx || 0) + tremido, e.y - lift, sc.vesper, !!F.vira, e.alpha == null ? 1 : e.alpha, F.rot || 0, resp, h > .05 ? `brightness(${1 + h * 1.4})` : null);},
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
    // ATRAS dos personagens: a rachadura, as manchas de sangue e o livro no chao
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
      if (LIVRO.on) quadro(c, 'livro', LIVRO.f, LIVRO.x, LIVRO.y, sc.livro, false, LIVRO.alpha, 0);},
    // NA FRENTE: a corrente, os cortes, o sangue voando, os cacos, o po e o clarao
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      if (CORR.on) corrente(c);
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
    limpa() {CACOS.length = 0; RACHAS.length = 0; GOTAS.length = 0; MANCHAS.length = 0; PO.length = 0; CORTES.length = 0; TELA.length = 0; TRILHA.length = 0; LIVRO.on = false; CORR.on = false; flashA = 0;},
    async finaliza(e) {
      sc = escalas(); FINV.limpa(); window.FIN_ATIVO = 'vesper';
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) {window.FIN_ATIVO = null; return false;}
      const fx = window.FXC && FXC.on ? FXC : null, hE = sc.hE;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, ei = typeof easeIn === 'function' ? easeIn : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const abala = k => {try {if (typeof shake !== 'undefined') shake = Math.max(shake, k);} catch (_) {}};
      const faisca = (x, y, n, cor) => {try {if (typeof fxFaiscas === 'function') fxFaiscas(x, y, n, {cor, vel: 600});} catch (_) {}};
      const fala = (A, txt, voz, grito) => {const d = DUR[voz] || (700 + txt.length * 45); if (A && window.falaLuta) falaLuta(A, txt, d + 650, {grito, voz}); return espera(d);};
      const bate = (k, kb) => {e.fin.hit = Math.min(1, k || 1); if (kb) {e.fin.jx = (e.fin.jx || 0) + kb; tween(e.fin, 'jx', e.fin.jx - kb, 380, eo);}};
      const liga = (A, f) => {if (A && A.fin) A.fin.f = f;};
      const vai = (A, x, ms, ease, y) => {if (!A || !A.fin) return Promise.resolve(); ms *= .85; if (y != null) tween(A.fin, 'y', y, ms, ease || eio); return tween(A.fin, 'x', x, ms, ease || eio);};
      const pousa = A => {if (A && A.fin) A.fin.sq = 1;};
      e.fin = {f: 0, jx: 0, hit: 0, lift: 0}; e.alpha = 1;
      J.fin = {f: 0, x: J.x - (J.lunge || 0), y: J.y}; if (B) B.fin = {f: 5, x: B.x - (B.lunge || 0), y: B.y};
      // (2026-12-07, 'uma fala dele no jogo fica em cima da fala da finalizacao') apaga a fala da luta e espera um pouco antes de entrar
      try {if (typeof PENS !== 'undefined') PENS.txt = '';} catch (_) {} if (window.limpaFalas) limpaFalas();
      await espera(1300);
      try {if (typeof PENS !== 'undefined') PENS.txt = '';} catch (_) {}
      if (typeof banner === 'function') banner('Finalização!');
      await pausa(900);
      // 1) DE JOELHOS, sangrando, ele abre o livro e manda roubar a sombra do Jux: a mao de sombra sai debaixo dele e fecha no NADA
      const yBoca = e.y - hE * .55, xBoca = e.x + frenteV(0) * .25;
      for (let k = 0; k < 3; k++) setTimeout(() => sangue(xBoca, yBoca, 3, .25, e.y), k * 380);
      S('vesper_risada', .8); bate(.2); await fala(e, 'Livro… a sombra dele! AGORA!', 'fin_ves_1_vesper', true);
      S('vesper_sombra', .9); if (typeof fxiPlay === 'function') fxiPlay('vesper_sombra', J.fin.x - 60, J.fin.y - 70, 900, {escala: 1.1, ate: 1});
      await pausa(450); liga(J, 1); await pausa(700);   // o Jux olha para os proprios pes: ali nao tem nada
      e.fin.f = 1; S('magia_gelo', .25); await pausa(300);
      await fala(e, '…Não tem nada. Você é… VAZIO.', 'fin_ves_2_vesper'); await pausa(400);
      // 2) o LIVRO SE VIRA CONTRA ELE: a corrente enrola no pescoco e nos bracos, as paginas cortam o rosto e as maos
      // (2026-12-07, 'o Bino tira uma corrente do chao do nada') a corrente que enrola nele tem uma PONTA solta que cai no chao, para a frente:
      // e ela que o Bino vem pegar depois
      CORR.on = true; CORR.f = 0; setTimeout(() => {CORR.f = 1;}, 500); CORR.gelo = false; CORR.tensa = 0; CORR.alpha = 1; CORR.x0 = e.x + frenteV(2) * .2; CORR.y0 = e.y + 2; CORR.x1 = e.x + hE * 1.5; CORR.y1 = e.y + 60;
      e.fin.f = 2; S('vesper_corrente', 1); S('vesper_pagina', .9); flashCor = '#3a0050'; flashA = .25; abala(8); bate(.6);
      const fG = fala(e, 'Não… eu sou o seu DONO!', 'fin_ves_3_vesper', true);
      for (let k = 0; k < 9; k++) setTimeout(() => {const x = e.x + R(-.35, .45) * frenteV(2), y = e.y - hE * R(.25, .62);
        corte(x, y); sangue(x, y, 7, .55, e.y); S(k % 3 ? 'caco_pequeno' : 'vesper_pagina', k % 3 ? .25 : .45); bate(.35, R(-5, 5));}, 120 + k * 170);
      await fG; await pausa(500); flashCor = '#eaf6ff';
      // 3) o Jux ergue a espada e CRAVA no chao: o gelo corre ate a corrente e congela os elos e o sangue dele
      liga(J, 2); S('whoosh2', .8); await pausa(520);
      liga(J, 3); pousa(J); S('magia_gelo', 1); S('neve_pancada', .6); abala(8); flashA = .15;
      {const x0 = J.fin.x - frenteA('jux', 3) * .5, y0 = J.fin.y + 2, x1 = e.x + 14, y1 = e.y + 4, pts = [], N = 14;
        for (let k = 0; k <= N; k++) {const q = k / N; pts.push([x0 + (x1 - x0) * q + R(-6, 6), y0 + (y1 - y0) * q + (k && k < N ? R(-8, 8) : 0)]);}
        RACHAS.push({pts, t: 0, ms: 600, fica: 3500});}
      await pausa(620);
      e.fin.f = 3; CORR.gelo = true; CORR.f = 2; S('gelo_quebra', .9); S('gelo_quebra2', .6); bate(.5); estoura(e.x, e.y - hE * .45, 18, .7, e.y, true);
      geme('vesper_dor'); await pausa(1200);
      // 4) (2026-12-07, 'o Bino tem que pegar a corrente de fato') o BINO ANDA ate a ponta da corrente congelada (folha bino_corrente),
      //    agacha, pega, enrola no antebraco e PUXA: a corrente estica do Vesper ate as maos dele, treme e estoura; o braco sai junto
      const xPeito = () => e.x + (e.fin.jx || 0) + frenteV(3) * .35, yPeito = e.y - hE * .42;
      const sBC = sc.bino_corrente, maoB = f => {const r = FB.bino_corrente.q[f], m = r[6]; return m ? [B.fin.x + (m[0] - r[4]) * sBC, B.fin.y + (m[1] - r[5]) * sBC] : null;};
      liga(J, 0); vai(J, J.fin.x + 50, 500, eo);   // o Jux da espaco
      if (B) {
        B.fin.folha = 'bino_corrente'; B.fin.correFolha = true; liga(B, 0);
        // para onde ele anda: a ponta da corrente (CORR.x1, y1) fica exatamente na mao do quadro 3 (agachado pegando)
        const r3 = FB.bino_corrente.q[3], m3 = r3[6], xB = CORR.x1 - (m3[0] - r3[4]) * sBC, yB = CORR.y1 - (m3[1] - r3[5]) * sBC;
        const passo = setInterval(() => {if (B.fin) {B.fin.f = B.fin.f === 0 ? 1 : 0; S('fin_passo', .35);}}, 300);
        await vai(B, xB, 1500, p => p, yB); clearInterval(passo);
        liga(B, 2); await pausa(450);
        liga(B, 3); pousa(B); S('vesper_corrente', .6); S('caco_pequeno', .3); {const m = maoB(3); CORR.x1 = m[0]; CORR.y1 = m[1];} await pausa(700);
        // levanta enrolando a corrente no braco: a ponta sobe do chao
        liga(B, 4); CORR.f = 2;   // (2026-12-07, 'um pedaco fica flutuando antes de puxar') o quadro 3 da corrente tem a ponta CURVADA para cima, que ficava solta no ar: aqui a corrente reta vai direto ate a mao
        S('vesper_corrente', .5); {const m = maoB(4); CORR.x1 = m[0]; CORR.y1 = m[1];} await pausa(700);
        // PUXA: a corrente sai do corpo dele (o peito) e estica ate as maos do Bino, tremendo; o sangue ja escorre
        liga(B, 5); S('bino_rugido', .8); CORR.f = 2; CORR.tensa = 1; CORR.x0 = xPeito(); CORR.y0 = yPeito; {const m = maoB(5); CORR.x1 = m[0]; CORR.y1 = m[1];} abala(6); bate(.4);
        for (let k = 0; k < 6; k++) setTimeout(() => {sangue(xPeito(), yPeito, 6, .5, e.y); estoura((CORR.x0 + CORR.x1) / 2 + R(-40, 40), (CORR.y0 + CORR.y1) / 2, 2, .4, e.y + 60, false); S('caco_pequeno', .3);}, k * 200);
        geme('vesper_dor'); await pausa(1300);
      } else {liga(J, 2); await pausa(400); liga(J, 3); S('whoosh2', .9); await pausa(200);}
      // o PUXAO: a corrente estoura, o braco e arrancado e o sangue voa na tela inteira
      const xa = xPeito(), ya = yPeito;
      CORR.tensa = 0; CORR.f = 6; e.fin.f = 4; flashCor = '#ffe8ee'; flashA = .45; abala(22); S('gelo_quebra', 1); S('bino_quebra', .9); S('fin_madeira_racha', .6);
      setTimeout(() => {CORR.f = 7; CORR.gira = false; CORR.x0 = xa - 20; CORR.y0 = e.y + 30; CORR.x1 = xa + hE * .9; CORR.y1 = e.y + 30; tween(CORR, 'alpha', 0, 2600);}, 260);   // os pedacos no chao
      sangue(xa, ya, 120, 1.9, e.y, false, -.3); sangue(xa, ya, 80, 1.4, e.y); sangue(xa, ya, 50, 2.3, e.y, false, -1.2); estoura(xa, ya, 30, 1, e.y, true);
      respingaTela(14); setTimeout(() => respingaTela(8), 160);   // o sangue voa na TELA inteira
      for (let k = 1; k < 7; k++) setTimeout(() => sangue(xa + k * 14, ya + k * 4, 26, 1.4 - k * .12, e.y, false, -.3), k * 90);   // o jato continua
      if (B) {liga(B, 6); B.fin.kb = 0; tween(B.fin, 'kb', 30, 260, eo).then(() => tween(B.fin, 'kb', 0, 500, eio));}
      geme('vesper_dor');
      // (2026-12-07, 1o teste: ele caia colado no Bino e o Jux pisava no livro em cima do corpo dele) ele voa para a DIREITA e cai de cara;
      // o LIVRO voa junto, preso no braco arrancado, e cai MAIS A FRENTE: ele se arrasta para a frente ate o livro e o Jux chega pelo outro lado
      const xIni = e.x + frenteV(0) * .55, xQ = e.x + hE * .5, xL = Math.min(xQ + hE * 2, 660), dxV = xQ - e.x, p = {p: 0};   // (2026-12-07) o livro voa bem mais longe
      LIVRO.on = true; LIVRO.f = 2; LIVRO.alpha = 1; LIVRO.x = xIni; LIVRO.y = e.y + 6;
      const voo = tween(p, 'p', 1, 820, q => q);
      const segue = setInterval(() => {const q = eio(p.p); e.fin.jx = dxV * q; e.fin.lift = Math.sin(Math.PI * p.p) * hE * .35;
        LIVRO.x = xIni + (xL - xIni) * q; LIVRO.y = e.y + 6 - Math.sin(Math.PI * p.p) * hE * .8;
        if (Math.random() < .5) sangue(e.x + e.fin.jx + 20, e.y - e.fin.lift - hE * .35, 2, .3, e.y);}, 30);
      await voo; clearInterval(segue); e.fin.lift = 0; LIVRO.x = xL; LIVRO.y = e.y + 6; LIVRO.f = 0;
      e.fin.f = 5; S('neve_pancada', 1); S('saco_cai', .8); S('lenha_baque', .7); abala(10); if (fx) {fx.poChao(e.x + e.fin.jx, e.y, 10, 1); fx.poChao(xL, e.y, 6, .7);}
      sangue(e.x + e.fin.jx, e.y - 20, 18, .5, e.y);
      // o Bino larga a corrente e volta para tras (fora do caminho do Jux)
      if (B) {await pausa(400); liga(B, 7); S('caco_pequeno', .4); await pausa(600); B.fin.folha = null; B.fin.correFolha = false; liga(B, 4); vai(B, xL - sc.hB * .6, 1000, eio, e.y + 175);}   // volta para a fileira de baixo (nao fica na frente do Jux no livro)
      await pausa(400);
      // 5) (2026-12-07, 'fazer ele se arrastar mais, deixar um rastro de sangue') ele se ARRASTA devagar, em puxoes, ate o livro,
      //    deixando uma faixa de sangue na neve; geme a cada puxao. O olho do livro abre no meio do caminho
      let fR = null;
      {const x0 = e.fin.jx, x1 = Math.max(x0 + 10, xL - e.x - frenteV(5) - FB.livro.q[0][2] * sc.livro * .55 - 28), N = 7;   // a mao para ANTES do livro (nao encosta no Jux)
        const quadril = () => [e.x + e.fin.jx - frenteV(5) * .35, e.y + 2];
        TRILHA.length = 0; TRILHA.push(quadril());
        const rastro = setInterval(() => {const [x, y] = quadril(), u = TRILHA[TRILHA.length - 1]; if (Math.abs(x - u[0]) > 4) TRILHA.push([x, y + R(-1.5, 1.5)]);
          if (Math.random() < .35) MANCHAS.push({x: x + R(-14, 14), y: y + R(-4, 5), r: R(2, 5), rot: R(-.2, .2), a: .95});}, 40);
        for (let k = 0; k < N; k++) {
          const ini = e.fin.jx, fim = x0 + (x1 - x0) * (k + 1) / N;
          S('pano_mexe', .5); if (k % 2 === 0) geme('vesper_dor'); bate(.25);
          await tween(e.fin, 'jx', fim, 620, eio); sangue(e.x + e.fin.jx + frenteV(5) * .2, e.y - 14, 8, .4, e.y); MANCHAS.push({x: e.x + e.fin.jx - frenteV(5) * .2, y: e.y + 2, r: R(6, 10), rot: R(-.2, .2), a: 1});   // a poca de cada puxao
          if (k === 2) fR = fala(e, 'Meu… livro…', 'fin_ves_4_vesper');
          if (k === 4) {LIVRO.f = 1; S('vesper_pagina', .6); S('magia_brilho', .4);}
          await pausa(600);}
        clearInterval(rastro);}
      if (fR) await fR; await pausa(500);
      // o Jux anda ate o livro, PISA na capa e enfia a espada no OLHO
      const xPisa = LIVRO.x + frenteA('jux', 5) * .55;
      liga(J, 4); J.fin.correFolha = false; await vai(J, xPisa, 900, eio, LIVRO.y - 4); liga(J, 5); pousa(J); S('neve_pancada', .7); LIVRO.f = 0; await pausa(500);
      liga(J, 6); pousa(J); S('whoosh2', .7); S('gelo_quebra', 1); S('fin_madeira_racha', .8); abala(16); flashCor = '#d9a6ff'; flashA = .5;
      LIVRO.f = 4; sangue(LIVRO.x, LIVRO.y - 20, 50, 1, LIVRO.y, true); sangue(LIVRO.x, LIVRO.y - 20, 26, .7, LIVRO.y, true, -1.57);
      faisca(LIVRO.x, LIVRO.y - 20, 20, '210,140,255'); S('vesper_sombra', 1); S('magia_brilho', .8);
      await pausa(900);
      // as sombras roubadas voltam ao ceu; a ultima sai de DENTRO dele: o Vesper vira pedra e esfarela
      LIVRO.f = 5; e.fin.f = 6; S('vesper_risada', .3); geme('vesper_dor'); bate(.5);
      for (let k = 0; k < 6; k++) setTimeout(() => po(e.x + e.fin.jx, e.y, 90, hE * .35, 10), k * 150);
      await pausa(1200);
      e.fin.f = 7; S('pedras', .8); S('caco_pequeno', .5); po(e.x + e.fin.jx, e.y, 120, hE * .3, 60); abala(5);
      tween(e, 'alpha', 0, 1600);
      for (let k = 0; k < 8; k++) setTimeout(() => po(e.x + e.fin.jx, e.y, 110, hE * .25, 16), 200 + k * 160);
      await pausa(600); LIVRO.f = 6; S('lenha_baque', .6); await pausa(600); LIVRO.f = 7; await pausa(500);
      // 6) o Jux tira a espada; o livro fechado e morto. O Bino e o Jux falam
      liga(J, 7); S('pano_mexe', .5); await pausa(500);
      if (B) {liga(B, 5); await pausa(250); await fala(B, '…Livro ruim.', 'fin_ves_5_bino'); liga(B, 6); await pausa(500);}
      await fala(J, 'Esse aí ninguém vai ler de novo.', 'fin_ves_6_jux'); if (B) liga(B, 7); await pausa(1100);
      for (const m of MANCHAS) tween(m, 'a', 0, 900); tween(LIVRO, 'alpha', 0, 900);
      const volta = A => {if (!A || !A.fin) return null; A.lunge = A.x - A.fin.x; A.ly = A.fin.y - A.y; A.fin = null; tween(A, 'lunge', 0, 600, eio); return tween(A, 'ly', 0, 600, eio);};
      e.fin = null; const p1 = volta(J), p2 = volta(B); await Promise.all([p1, p2].filter(Boolean));
      LIVRO.on = false; window.FIN_ATIVO = null;
      return true;}
  };
  const geme = voz => {try {if (typeof som === 'function') som(voz, .9);} catch (_) {}};
})();
