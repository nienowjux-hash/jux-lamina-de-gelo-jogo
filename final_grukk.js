/* FINALIZACAO BRUTAL DO GRUKK NA PROPRIA LUTA (2026-12-06, FICHA_CACA_GRUKK.md: "pensei numa finalizacao brutal mesmo").
   Folhas: ref/finalizacao_grukk/*.png -> tools/cut_final_grukk.py -> final_grukk_sprites.js (window.JUX_FIN_GRU):
   grukk (0 de joelhos, 1 ergue o machado, 2 desce e o gelo sobe, 3 bracos congelados, 4 bracos estilhacados, 5 erguido no gelo,
   6 estatua de gelo, 7 explode), jux (0 guarda, 1 apara, 2 empurra o gelo, 3 gira a espada, 4 crava, 5 olha para cima,
   6 espada no ombro, 7 pisa), bino (0 corre, 1 arma, 2 golpe de lado, 3 termina o giro, 4 agacha, 5 no ar, 6 bate no chao,
   7 mao estendida), estacas (o efeito das estacas de gelo brotando e explodindo) e coroa (a coroa que voa).
   Quando o Grukk cai (mortes() no index.html), FING.finaliza(e) toma conta (window.FIN_ATIVO = 'grukk'), como a do Bolotao.
   O bando dele foge assim que ele cai. Voz: gerada pelo proprio usuario (2026-12-06; as do AivisSpeech/VOICEVOX ficaram 'muito feias'); Jux e Bino: legenda (gravacoes do usuario depois).
   O Grukk MORRE aqui: a conversa depois da luta (chefes.js, pos) e so do Jux e do Bino; a coroa trinca mas fica (e o premio). */
'use strict';
(function () {
  const FB = window.JUX_FIN_GRU; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  // folhas ja decodificadas (ImageBitmap): a cena nao engasga quando um quadro novo entra
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  let flashA = 0, sc = null;
  const EST = {on: false, f: 0, x: 0, y: 0, frente: false, alpha: 1};   // as estacas de gelo
  const CACOS = [];     // cacos de gelo azul e vermelho (desenhados por codigo, com fisica)
  const RACHAS = [];    // a rachadura que corre da espada ate o pe do Grukk
  const COROA = {on: false, x: 0, y: 0, rot: 0, trinca: 0, alpha: 1};
  // SANGUE CONGELADO (2026-12-06, 'quando explode os bracos tem que voar sangue congelado pra tudo que e lado'): gotas vermelho-escuras
  // com brilho de gelo que voam e, ao bater na neve, viram manchas de gelo vermelho que ficam ate o fim da cena
  const GOTAS = [], MANCHAS = [];
  function sangue(x, y, n, forca, chao) {for (let k = 0; k < n; k++) {const a = R(-Math.PI * 1.05, .05), v = R(220, 820) * forca;
    GOTAS.push({x: x + R(-14, 14), y: y + R(-18, 18), vx: Math.cos(a) * v, vy: Math.sin(a) * v - R(60, 260), r: R(2.2, 6.5) * forca, chao: chao + R(-8, 46), rot: R(0, 6.28)});}}
  setTimeout(() => {if (window.preVozLuta) preVozLuta(Object.keys(DUR));}, 1500);
  // as vozes ja carregadas antes da cena (a primeira vez demorava e a fala saia atrasada)
  {const ext = (() => {try {return new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3';} catch (e) {return '.mp3';}})();
    for (const n of ['fin_gru_1_grukk', 'fin_gru_2_grukk', 'fin_gru_g1_grukk', 'fin_gru_g2_grukk', 'fin_gru_3_jux', 'fin_gru_4_bino']) {try {const a = new Audio(); a.preload = 'auto'; a.src = 'assets/voz/' + n + ext; a.load();} catch (e) {}}}
  const DUR = {fin_gru_1_grukk: 2173, fin_gru_2_grukk: 2753, fin_gru_g1_grukk: 1310, fin_gru_g2_grukk: 2222, fin_gru_3_jux: 1543, fin_gru_4_bino: 1008};   // Jux e Bino: gravacoes do usuario (2026-12-06)
  const R = (a, b) => a + Math.random() * (b - a);
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  // (2026-12-06, 'um pouco mais rapido, pouca coisa') as pausas entre os momentos a 80%; as falas continuam no tempo da voz
  const pausa = ms => espera(ms * .8);
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};

  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  function escalas() {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    const hb = (typeof BINO_D !== 'undefined' && BINO_D) ? mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true})) : 0;
    let he = 0; const DI = (typeof DESENHO_INIM !== 'undefined') && DESENHO_INIM.goblin_rei; if (DI) he = mede(k => DI[0](k, 450, 820, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 0}));
    if (!he) he = (typeof ALT_INIM !== 'undefined' && ALT_INIM.goblin_rei) || 205;
    const s = {jux: (hj || 190) / FB.jux.ref, bino: (hb || 210) / FB.bino.ref, grukk: he * 1.05 / FB.grukk.ref};
    s.estacas = he * 1.25 / FB.estacas.ref; s.coroa = s.grukk; s.hE = he; s.hJ = hj || 190; s.hB = hb || 210; return s;}
  // do ponto de apoio ate a ponta da FRENTE: o Grukk olha para a direita; o Jux e o Bino (folhas ja viradas) para a esquerda
  const frenteG = f => {const r = FB.grukk.q[f]; return (r[2] - r[4]) * sc.grukk;};
  const frenteA = (folha, f) => FB[folha].q[f][4] * sc[folha];

  function quadro(c, folha, f, x, y, s, flip, alpha, rot, sy, filtro) {const D = FB[folha], r = D.q[f], im = IMG[folha]; if (!r || !im.complete) return;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(Math.round(x), Math.round(y)); if (rot) c.rotate(rot); c.scale(flip ? -s : s, s * (sy || 1)); if (filtro) c.filter = filtro;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}
  function sombra(c, x, y, rx, a) {c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.ellipse(x, y + 4, rx, rx * .17, 0, 0, 7); c.fill(); c.restore();}
  // um caco: losango de gelo (azul ou avermelhado) com brilho
  function caco(c, k) {c.save(); c.translate(k.x, k.y); c.rotate(k.rot); c.globalAlpha = k.some ? Math.max(0, Math.min(1, k.vida * 1.6)) : 1;
    const t = k.t; c.fillStyle = k.cor; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(0, -t); c.lineTo(t * .45, 0); c.lineTo(0, t * .9); c.lineTo(-t * .45, 0); c.closePath(); c.fill(); c.stroke(); c.restore();}
  function estoura(x, y, n, forca, chao, vermelho) {for (let k = 0; k < n; k++) {const a = R(-Math.PI, 0), v = R(260, 760) * forca;
    CACOS.push({x: x + R(-20, 20), y: y + R(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, rot: R(0, 6.28), vr: R(-14, 14), t: R(5, 13) * forca,
      cor: vermelho && Math.random() < .45 ? 'rgba(255,90,110,.92)' : Math.random() < .5 ? 'rgba(150,215,255,.92)' : 'rgba(205,240,255,.95)', chao: chao + R(-10, 40), some: true, vida: R(1.2, 2.2)});}}

  function desenhaCoroa(c) {quadro(c, 'coroa', 0, COROA.x, COROA.y, COROA.s || sc.coroa, false, COROA.alpha, COROA.rot, 1, COROA.trinca > 0 ? 'brightness(.85) contrast(1.2)' : null);
    if (COROA.trinca > 0) {const s = (COROA.s || sc.coroa) * 30; c.save(); c.globalAlpha = COROA.alpha; c.strokeStyle = 'rgba(40,20,10,.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(COROA.x - s * .6, COROA.y - s * .3); c.lineTo(COROA.x - s * .1, COROA.y + s * .05); c.lineTo(COROA.x + s * .2, COROA.y - s * .2); c.lineTo(COROA.x + s * .55, COROA.y + s * .25); c.stroke(); c.restore();}}
  // onde fica a SOLA da bota que pisa no quadro 7 do Jux (medido na folha: ~65 px a frente do apoio e ~38 px acima do chao, na escala da folha)
  const PE_PISA = {dx: 68, dy: 37};
  const FING = window.FING = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; const F = e.fin, lift = F.lift || 0;
      if (F.f < 5) sombra(c, e.x, e.y, 70);
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const tremido = h > 0 ? Math.sin(performance.now() / 22) * 7 * h : 0, resp = F.f < 5 ? 1 + Math.sin(performance.now() / 300) * .014 : 1;
      quadro(c, 'grukk', F.f, e.x + (F.jx || 0) + tremido, e.y - lift, sc.grukk, false, e.alpha == null ? 1 : e.alpha, 0, resp, h > .05 ? `brightness(${1 + h * 1.6})` : null);},
    aliado(c, a) {if (!sc) return; const F = a.fin, bino = a.quem === 'bino';
      if (bino) sombra(c, F.x, F.y, 60 * Math.max(.4, 1 - (F.lift || 0) / 300));   // so o Bino tem sombra (o Jux nao tem, historia)
      const folha = bino ? 'bino' : 'jux', s = sc[folha], yy = F.y - (F.lift || 0), H = F._h || (F._h = []);
      H.push([F.x, yy, F.f]); if (H.length > 7) H.shift();
      const vel = H.length > 2 ? Math.hypot(H[H.length - 1][0] - H[H.length - 3][0], H[H.length - 1][1] - H[H.length - 3][1]) : 0;
      if (vel > 9 && F.lift > 0) for (const k of [0, 2, 4]) if (H[k]) quadro(c, folha, H[k][2], H[k][0], H[k][1], s, !!F.vira, .1 + k * .05, 0, 1, 'brightness(1.4) saturate(.6)');   // rastro no salto
      // andando de um lugar a outro: a corrida normal da luta (nada de pose parada deslizando)
      const dx = H.length > 2 ? H[H.length - 1][0] - H[H.length - 3][0] : 0;
      if (Math.abs(dx) > 3 && !(F.lift > 0) && !F.correFolha && typeof drawHero === 'function') {
        const agora = performance.now();
        if (!F._pT || agora - F._pT > 130) {F._pT = agora; const fx = window.FXC && FXC.on ? FXC : null; if (fx) fx.poChao(F.x, F.y, 2, .45);}
        try {drawHero(c, F.x, F.y, 2, {flip: dx < 0, anim: 'corrida', at: agora / 1000, bino: bino || undefined}); return;} catch (e) {}
      }
      const sq = F.sq || 0; if (sq > 0) F.sq = Math.max(0, sq - .06);
      const resp = vel < 2 && !(F.lift > 0) ? 1 + Math.sin(performance.now() / 280 + (bino ? 1.3 : 0)) * .012 : 1;
      quadro(c, folha, F.f, F.x, yy, s, !!F.vira, 1, 0, resp * (1 - sq * .12));},
    // ATRAS dos personagens: as estacas crescendo (o Grukk fica preso NELAS, na frente delas) e a rachadura no chao
    props(c, dt) {dt = Math.min(.05, dt || .016);
      for (let i = RACHAS.length - 1; i >= 0; i--) {const r = RACHAS[i]; r.t += dt * 1000; const p = Math.min(1, r.t / r.ms), a = r.t < r.ms + r.fica ? 1 : Math.max(0, 1 - (r.t - r.ms - r.fica) / 700);
        if (a <= 0) {RACHAS.splice(i, 1); continue;} const n = Math.max(2, Math.ceil(r.pts.length * p));
        for (const [larg, cor, blur] of [[22, `rgba(90,170,255,${.28 * a})`, 22], [10, `rgba(150,215,255,${.6 * a})`, 12], [4, `rgba(220,245,255,${.95 * a})`, 4]]) {
          c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = cor; c.lineWidth = larg; if (blur) {c.shadowColor = 'rgba(140,210,255,.9)'; c.shadowBlur = blur;}
          c.beginPath(); r.pts.slice(0, n).forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore();}}
      for (const m of MANCHAS) {c.save(); c.globalAlpha = m.a; c.translate(m.x, m.y); c.rotate(m.rot); c.fillStyle = 'rgba(120,10,25,.85)';
        c.beginPath(); c.ellipse(0, 0, m.r * 1.9, m.r * .6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,170,190,.55)'; c.beginPath(); c.ellipse(-m.r * .5, -m.r * .15, m.r * .6, m.r * .16, 0, 0, 7); c.fill(); c.restore();}
      if (EST.on && !EST.frente) quadro(c, 'estacas', EST.f, EST.x, EST.y, sc.estacas, false, EST.alpha, 0);
      if (COROA.on && sc && COROA.atras) desenhaCoroa(c);},   // no chao, embaixo da bota do Jux
    // NA FRENTE: as estacas explodindo, os cacos, a coroa e o clarao
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      if (EST.on && EST.frente) quadro(c, 'estacas', EST.f, EST.x, EST.y, sc.estacas, false, EST.alpha, 0);
      for (let i = CACOS.length - 1; i >= 0; i--) {const k = CACOS[i]; k.vy += 1500 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.vr * dt;
        if (k.y >= k.chao) {k.y = k.chao; if (Math.abs(k.vy) > 150) {k.vy *= -.3; k.vx *= .6; k.vr *= .5;} else {k.vy = 0; k.vx *= .8; k.vr = 0;}}
        k.vida -= dt; if (k.vida <= 0) {CACOS.splice(i, 1); continue;} caco(c, k);}
      for (let i = GOTAS.length - 1; i >= 0; i--) {const g = GOTAS[i]; g.vy += 1700 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.rot += dt * 8;
        if (g.y >= g.chao) {MANCHAS.push({x: g.x, y: g.chao, r: g.r * R(.9, 1.6), rot: R(-.25, .25), a: 1}); GOTAS.splice(i, 1); continue;}
        c.save(); c.translate(g.x, g.y); c.rotate(Math.atan2(g.vy, g.vx)); c.fillStyle = '#7a0a1c'; c.beginPath(); c.ellipse(0, 0, g.r * 1.5, g.r, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,120,140,.9)'; c.beginPath(); c.ellipse(-g.r * .3, -g.r * .3, g.r * .5, g.r * .3, 0, 0, 7); c.fill();
        c.strokeStyle = 'rgba(220,245,255,.75)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, g.r * 1.5, g.r, 0, 0, 7); c.stroke(); c.restore();}
      if (COROA.on && sc && !COROA.atras) desenhaCoroa(c);
      if (false) {quadro(c, 'coroa', 0, COROA.x, COROA.y, sc.coroa, false, COROA.alpha, COROA.rot, 1, COROA.trinca > 0 ? 'brightness(.85) contrast(1.2)' : null);
        if (COROA.trinca > 0) {const s = sc.coroa * 30; c.save(); c.globalAlpha = COROA.alpha; c.strokeStyle = 'rgba(40,20,10,.9)'; c.lineWidth = 2;   // a trinca no osso
          c.beginPath(); c.moveTo(COROA.x - s * .6, COROA.y - s * .3); c.lineTo(COROA.x - s * .1, COROA.y + s * .05); c.lineTo(COROA.x + s * .2, COROA.y - s * .2); c.lineTo(COROA.x + s * .55, COROA.y + s * .25); c.stroke(); c.restore();}}
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.8, flashA); c.fillStyle = '#eaf6ff'; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {CACOS.length = 0; RACHAS.length = 0; GOTAS.length = 0; MANCHAS.length = 0; EST.on = false; COROA.on = false; flashA = 0;},
    async finaliza(e) {
      sc = escalas(); FING.limpa(); window.FIN_ATIVO = 'grukk';
      if (window.preVozLuta) preVozLuta(Object.keys(DUR));
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) {window.FIN_ATIVO = null; return false;}
      const fx = window.FXC && FXC.on ? FXC : null, hE = sc.hE;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, ei = typeof easeIn === 'function' ? easeIn : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const abala = k => {try {if (typeof shake !== 'undefined') shake = Math.max(shake, k);} catch (_) {}};
      const imp = (x, y, ch, f) => {if (fx) {fx.impacto('neve', x, y, ch, f); if (fx.trincaGelo) fx.trincaGelo(x, ch + 4, f);}};
      const anel = (x, y, o) => {try {if (typeof fxAnel === 'function') fxAnel(x, y, o);} catch (_) {}};
      const faisca = (x, y, n, cor) => {try {if (typeof fxFaiscas === 'function') fxFaiscas(x, y, n, {cor, vel: 600});} catch (_) {}};
      const fala = (A, txt, voz, grito) => {const d = DUR[voz] || (700 + txt.length * 45); if (A && window.falaLuta) falaLuta(A, txt, d + 650, {grito, voz}); return espera(d);};
      const geme = voz => {try {if (window.vozLuta) vozLuta(voz);} catch (_) {}};
      const bate = (k, kb) => {e.fin.hit = Math.min(1, k || 1); if (kb) {e.fin.jx = kb; tween(e.fin, 'jx', 0, 380, eo);}};
      const liga = (A, f) => {if (A && A.fin) A.fin.f = f;};
      // anda ate x (e ate a linha y, se vier): na luta o Jux e o Bino ficam em linhas diferentes da do Grukk
      const vai = (A, x, ms, ease, y) => {if (!A || !A.fin) return Promise.resolve(); ms *= .85; if (y != null) tween(A.fin, 'y', y, ms, ease || eio); return tween(A.fin, 'x', x, ms, ease || eio);};   // andadas um pouco mais rapidas
      const pousa = A => {if (A && A.fin) A.fin.sq = 1;};
      // o BANDO FOGE: os saqueadores que sobraram correm para fora da tela (sem o rei, so sabem correr)
      for (const g of (typeof ENEMIES !== 'undefined' ? ENEMIES : [])) if (g !== e && !g.dead && g.hp > 0) {g.morrendo = true;
        tween(g, 'x', g.x - 520, 900, ei); tween(g, 'alpha', 0, 900).then(() => {g.dead = true; g.hp = 0; g.morrendo = false;});}
      e.fin = {f: 0, jx: 0, hit: 0, lift: 0}; e.alpha = 1;
      J.fin = {f: null, x: J.x - (J.lunge || 0), y: J.y, lift: 0}; const jx0 = J.fin.x, jy0 = J.fin.y;
      let bx0 = 0, by0 = 0; if (B) {B.fin = {f: null, x: B.x - (B.lunge || 0), y: B.y, lift: 0}; bx0 = B.fin.x; by0 = B.fin.y;}
      if (typeof banner === 'function') banner('Finalização!');

      await pausa(700);   // o banner aparece e a cena respira antes de comecar
      // 1) DE JOELHOS, ele cospe na neve e grita; depois levanta erguendo o machado duplo
      S('grukk_rosna', 1); bate(.2); await fala(e, 'O REI… NÃO CAI!', 'fin_gru_1_grukk', true); await pausa(450);
      e.fin.f = 1; S('whoosh', .6); bate(.3, -8); await fala(e, 'GRRAAAH!', 'fin_gru_g1_grukk', true); await pausa(300);
      // o Jux vai ate ele e para na frente do machado, em guarda
      const xJ = e.x + frenteG(2) * .62 + frenteA('jux', 1) * .7;
      liga(J, 0); await vai(J, xJ, 750, eo, e.y - 2); pousa(J); await pausa(450);
      // 2) o machado desce e o Jux APARA; o gelo sobe pelo cabo e congela as maos e os bracos dele
      e.fin.f = 2; liga(J, 1); S('grukk_machado', 1); S('capitao_clank', .9); flashA = .22; abala(9);
      faisca(xJ - frenteA('jux', 1) * .6, e.y - hE * .55, 16, '180,230,255'); bate(.6, 10);
      await pausa(700);
      S('magia_gelo', .9); S('gelo_quebra2', .5); bate(.3, 6);   // (2026-12-06) o quadro 2 do Jux (empurrando) tinha a ponta da espada cortada na folha: ele segura a defesa
      for (let k = 0; k < 8; k++) setTimeout(() => {estoura(e.x + frenteG(3) * .5, e.y - hE * R(.4, .7), 2, .45, e.y, false); S('caco_pequeno', .35);}, k * 90);
      await pausa(450); e.fin.f = 3; bate(.5); S('gelo_quebra', .5); await pausa(1300);   // os bracos congelados: tempo para ver
      // 3) o Jux recua e o BINO entra: o golpe de lado EXPLODE os bracos congelados (sangue congelado para todo lado)
      const xJ2 = e.x + frenteG(3) + sc.hJ * 1.1;
      liga(J, 0); vai(J, xJ2, 600, eo, e.y - 26);
      let xB = e.x + frenteG(3) * .55 + frenteA('bino', 2) * .82;
      if (B) {
        liga(B, 0); B.fin.correFolha = true; S('bino_whoosh', .7); await vai(B, xB, 750, eo, e.y + 6); pousa(B); await pausa(250);
        liga(B, 1); S('bino_rugido', .7); await pausa(650);
        liga(B, 2); S('bino_golpe_forte', 1); S('gelo_quebra', 1); S('gelo_quebra2', .8);
      } else {await pausa(400); liga(J, 3); S('whoosh2', .9); await pausa(220); xB = 0;}
      e.fin.f = 4; bate(1, -26); flashA = .35; abala(18);
      const xa = e.x + frenteG(4) * .35, ya = e.y - hE * .55;
      sangue(xa, ya, 70, 1.1, e.y); estoura(xa, ya, 34, 1.05, e.y, true); imp(e.x, e.y - hE * .5, e.y, 1.4);
      setTimeout(() => {sangue(xa - 30, ya + 10, 40, .9, e.y); S('caco_pequeno', .6);}, 140); setTimeout(() => sangue(xa + 10, ya - 10, 30, .8, e.y), 300);
      if (fx) fx.poChao(e.x + 40, e.y, 10, 1);
      const fB = fala(e, 'MEUS BRAÇOS!', 'fin_gru_2_grukk', true);
      if (B) {await pausa(350); liga(B, 3); await pausa(500); B.fin.correFolha = false; vai(B, xJ2 + sc.hB * 1.05, 800, eo, e.y + 30);}   // recua para TRAS do Jux: fica fora da rachadura
      await fB; await pausa(700);
      // 4) o Jux gira a espada e CRAVA no chao: a rachadura corre ate o Grukk e as estacas de gelo brotam e o erguem
      liga(J, 3); S('whoosh2', .9); await pausa(420);
      liga(J, 4); pousa(J); S('magia_gelo', 1); S('neve_pancada', .7); abala(8); flashA = .15;
      {const x0 = J.fin.x - frenteA('jux', 4) * .55, y0 = J.fin.y + 2, x1 = e.x + 10, y1 = e.y + 4, pts = [], N = 14;
        for (let k = 0; k <= N; k++) {const q = k / N; pts.push([x0 + (x1 - x0) * q + R(-6, 6), y0 + (y1 - y0) * q + (k && k < N ? R(-8, 8) : 0)]);}
        RACHAS.push({pts, t: 0, ms: 650, fica: 4000});}
      await pausa(700);
      EST.on = true; EST.frente = false; EST.alpha = 1; EST.x = e.x + 8; EST.y = e.y + 10;
      for (const f of [0, 1, 2]) {EST.f = f; S(f ? 'gelo_quebra2' : 'magia_raio', f ? .7 : .4); estoura(EST.x, e.y - 10, 4, .6, e.y, false); await pausa(260);}
      e.fin.f = 5; liga(J, 5); EST.f = 3; S('gelo_quebra', .9); abala(10);
      const fG = fala(e, 'Ah… f-frio…!', 'fin_gru_g2_grukk');
      tween(e.fin, 'lift', hE * .18, 800, eo); await pausa(900);
      EST.f = 4; S('magia_gelo', .7); await fG; await pausa(300);
      e.fin.f = 6; S('gelo_quebra2', .8); flashA = .12; await pausa(1300);   // a estatua de gelo com as rachaduras vermelhas: tempo para ver
      // 5) o BINO salta e desce a marreta: a estatua EXPLODE em mil cacos azuis e vermelhos; a coroa voa
      // 5) o salto (2026-12-06, 'o Bino pula de costas e bate de frente, nao entendi'): PARA A FRENTE, como nas folhas dele (sempre olhando
      //    para o Grukk). Corre ate um pouco antes da estatua, agacha, sobe num arco alto e desce a marreta EM CIMA dela, caindo na frente
      const queda = async (A, folhaSalto, folhaBate, x1, ms) => {liga(A, folhaSalto); S('bino_whoosh', .9); const x0 = A.fin.x, p = {p: 0};
        const voo = tween(p, 'p', 1, ms || 700, p => p); const segue = setInterval(() => {if (!A.fin) return clearInterval(segue);
          const q = p.p, px = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;   // anda macio para a frente
          A.fin.x = x0 + (x1 - x0) * px; A.fin.lift = Math.sin(Math.PI * q) * Math.min(230, hE * 1.05) * (q > .7 ? 1 - (q - .7) * .6 : 1);}, 16);   // desce mais rapido no fim (o peso da marreta)
        await voo; clearInterval(segue); A.fin.lift = 0; liga(A, folhaBate); pousa(A);};
      if (B) {
        // (2026-12-06, 'a marretada tem que ser bem na cabeca do goblin') o quadro 6 da folha (a marretada) esta virado para a DIREITA: aqui ele
        // e espelhado (vira) para a marreta descer na estatua. A cabeca da marreta (medida na folha: ~57 px a frente do apoio, ~37 px acima do
        // chao) acerta o TOPO da cabeca do Grukk congelado, ainda no ar; so depois o Bino cai no chao
        const sB = sc.bino, sG = sc.grukk, rG = FB.grukk.q[6], topo = e.y - (e.fin.lift || 0) - rG[5] * sG * .9, xCab = e.x + (rG[2] * .5 - rG[4]) * sG * .2;
        const xBate = xCab + 57 * sB, liftBate = Math.max(0, (e.y + 8) - (topo + 8) - 37 * sB), xPulo = xBate + sc.hB * .9;
        liga(B, 0); B.fin.correFolha = true; S('bino_whoosh', .6); await vai(B, xPulo, 520, eo, e.y + 8); B.fin.correFolha = false; pousa(B);
        liga(B, 4); S('bino_rugido2', .8); await pausa(380);
        // sobe num arco ate ACIMA da cabeca dele, com a marreta erguida
        liga(B, 5); S('bino_whoosh', .9); {const x0 = B.fin.x, p = {p: 0}; const voo = tween(p, 'p', 1, 560, p => p);
          const segue = setInterval(() => {if (!B.fin) return clearInterval(segue); const q = p.p, px = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
            B.fin.x = x0 + (xBate - x0) * px; B.fin.lift = liftBate + 70 * Math.sin(Math.PI * Math.min(1, q * 1.25)) + (1 - q) * 0;}, 16);
          await voo; clearInterval(segue);}
        // a MARRETADA na cabeca: o quadro de bater, virado para a estatua, ainda no ar
        B.fin.vira = true; liga(B, 6); B.fin.lift = liftBate;}
      else {liga(J, 6); await pausa(400); await queda(J, 3, 4, e.x + frenteA('jux', 4) * .7);}
      e.fin.f = 7; e.fin.lift = 0; EST.frente = true; EST.f = 5; flashA = .6; abala(26); bate(1);
      if (B && B.fin && B.fin.lift > 0) setTimeout(() => {if (B.fin) tween(B.fin, 'lift', 0, 260, ei).then(() => {pousa(B); S('neve_pancada', .7); if (fx) fx.poChao(B.fin.x, B.fin.y, 8, .8);});}, 180);   // despenca no chao
      S('bino_quebra', 1); S('gelo_quebra', 1); S('gelo_quebra2', 1); S('pedras', .7); setTimeout(() => S('caco_pequeno', .6), 120);
      estoura(e.x, e.y - hE * .5, 70, 1.4, e.y, true); sangue(e.x, e.y - hE * .5, 60, 1.25, e.y); imp(e.x, e.y - hE * .4, e.y, 2.6); anel(e.x, e.y + 8, {raio: 520, achata: .26, ms: 700});
      if (fx) fx.poChao(e.x, e.y, 16, 1.3);
      // a coroa sobe girando e cai aos pes do Jux
      // (2026-12-06, 'ele pisa no nada, tem que pisar na coroa') as poses finais do Jux olham para a direita na folha: ele VIRA (fica de frente
      // para o Bino) e a coroa cai exatamente embaixo da sola da bota do quadro 7
      const sCoroa = PE_PISA.dy * 1.9 * sc.jux / FB.coroa.q[0][3],   // a coroa um pouco mais alta que a sola: a bota cobre a parte de cima dela
         xc = J.fin.x - PE_PISA.dx * sc.jux, yc = J.fin.y - FB.coroa.q[0][3] * sCoroa * .5 + 2;
      COROA.on = true; COROA.alpha = 1; COROA.trinca = 0; COROA.atras = false; COROA.s = sc.coroa; tween(COROA, 's', sCoroa, 1500); const xo = e.x + 10, yo = e.y - hE * 1.05, pc = {p: 0};
      const vooC = tween(pc, 'p', 1, 1500, p => p); const segueC = setInterval(() => {COROA.x = xo + (xc - xo) * pc.p; COROA.y = yo + (yc - yo) * pc.p - Math.sin(Math.PI * pc.p) * 260; COROA.rot = pc.p * 11;}, 16);
      setTimeout(() => {EST.f = 6;}, 260); setTimeout(() => {EST.f = 7;}, 520); setTimeout(() => {estoura(e.x, e.y - hE * .3, 24, .9, e.y, true); S('caco_pequeno', .5);}, 380);
      tween(e, 'alpha', 0, 700); setTimeout(() => tween(EST, 'alpha', 0, 900), 800);
      await vooC; clearInterval(segueC); COROA.rot = 0; COROA.y = yc; COROA.x = xc; COROA.atras = true; S('lenha_baque', .7); S('caco_pequeno', .4); if (fx) fx.poChao(xc, yc, 6, .6);
      EST.on = false; await pausa(700);
      // 6) o Jux levanta, espada no ombro, PISA na coroa (ela trinca) e debocha; o Bino estende a mao
      J.fin.vira = true; liga(J, 6); await pausa(900);
      liga(J, 7); pousa(J); S('neve_pancada', .8); S('fin_madeira_racha', .7); COROA.trinca = 1; abala(6); estoura(xc, yc - 6, 6, .4, yc, false);
      await pausa(250); await fala(J, 'Rei de quê?', 'fin_gru_3_jux'); await pausa(700);
      if (B) {B.fin.vira = false; liga(B, 7); await pausa(220); await fala(B, '…Devolve o pão.', 'fin_gru_4_bino'); await pausa(1000);}   // vira para o Jux
      else await pausa(900);
      for (const m of MANCHAS) tween(m, 'a', 0, 900);
      // a coroa fica: e o premio da cacada (sai no mapa, colheChefe)
      tween(COROA, 'alpha', 0, 600); J.fin.vira = false;
      const volta = A => {if (!A || !A.fin) return null; A.lunge = A.x - A.fin.x; A.ly = A.fin.y - A.y; A.fin = null; tween(A, 'lunge', 0, 600, eio); return tween(A, 'ly', 0, 600, eio);};
      e.fin = null; const p1 = volta(J), p2 = volta(B); await Promise.all([p1, p2].filter(Boolean));
      COROA.on = false; window.FIN_ATIVO = null;
      return true;}
  };
})();
