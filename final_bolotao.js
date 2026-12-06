/* FINALIZACAO DO BOLOTAO NA PROPRIA LUTA (2026-11-29, "nao em cutscene: o Jux e o Bino agindo juntos para destruir ele,
   arrancando o nariz, cortando os bracos; ele jogando um poder e a gente desviando").
   Folhas: ref/finalizacao_bolotao/*.png -> tools/cut_final_bolotao.py -> final_bolotao_sprites.js (window.JUX_FIN_BOL).
   Quando o Bolotao cai (mortes() no batalha.html), FINB.finaliza(e) toma conta: cada um ganha 'fin' = {f: quadro, x, y,
   lift} e o desenho normal dele e trocado pelo quadro da folha (drawInimigo / itemAliado chamam FINB.inimigo / FINB.aliado).
   Os pedacos (bola de neve, bracos, nariz, balde, blocos) sao objetos com fisica simples (FINB.props).
   A escala de cada folha e medida na hora: a altura do boneco normal parado na luta / a altura do quadro de referencia. */
'use strict';
(function () {
  const FB = window.JUX_FIN_BOL; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  // (2026-12-06, 'as animacoes da finalizacao estao travadinhas') as folhas viram ImageBitmap ja decodificado assim que carregam: antes
  // cada folha era aberta na hora do primeiro desenho e a cena engasgava (0,07-0,13 s) quando um quadro novo entrava
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  for (const k in IMG) void IMG[k].naturalWidth;   // carga sob demanda (carrega.js): ja pede as folhas agora
  const PROPS = []; let flashA = 0, sc = null;
  // RACHADURA DA MARRETADA (2026-12-05, 'quando o Bino bate no chao tem que sair um efeito trincando o chao e dando efeito no boss'):
  // uma linha quebrada que CORRE pelo gelo do Bino ate o Bolotao, brilhando azul, com galhinhos; depois apaga devagar
  const RACHAS = [];
  // a folha de objetos e desenhada bem maior que o Bolotao: cada objeto volta ao tamanho que ele tem no corpo do Bolotao
  const OBJ_K = [.62, .5, .4, .4, .25, .5, .45, .45];
  // ESTILHACOS (2026-12-05, 'botar uns estilhacos de madeira voando pra tudo que e lado' quando arrancam os bracos): folha 'lascas'
  // (ref/finalizacao_bolotao/lascas.png): 0-3 o galho estourando (no toco do braco), 4-7 lascas soltas que voam e quicam no gelo
  const LASCA_K = [.5, .5, .5, .5, .3, .3, .3, .3];
  const escP = p => (sc ? sc.objetos : 1) * (p.folha === 'lascas' ? LASCA_K[p.i] : OBJ_K[p.i]) * (p.s || 1);
  // duracao das vozes da finalizacao (ms; medida dos arquivos assets/voz/fin_bol_*): a acao encaixa no fim de cada fala
  const DUR = {fin_bol_10_bino: 1019, fin_bol_1_bolotao: 3349, fin_bol_2_jux: 1308, fin_bol_2b_jux: 2078, fin_bol_3_bino: 635, fin_bol_4_jux: 762, fin_bol_5_jux: 1611, fin_bol_6_bolotao: 3163, fin_bol_7_bino: 537, fin_bol_8_jux: 729, fin_bol_9_jux: 1883};
  // flocos que correm para a bola (ou saem da explosao): pontinhos de neve com brilho
  const FLOCOS = [];
  const R = (a, b) => a + Math.random() * (b - a);
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};

  // altura (px do mundo) do que uma funcao desenha num canvas a parte
  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  function escalas(e) {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    const hb = (typeof BINO_D !== 'undefined' && BINO_D) ? mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true})) : 0;
    let he = 0; const DI = (typeof DESENHO_INIM !== 'undefined') && DESENHO_INIM.bolotao; if (DI) he = mede(k => DI[0](k, 450, 820, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 0}));
    if (!he) he = (typeof ALT_INIM !== 'undefined' && ALT_INIM.bolotao) || 200;
    const s = {jux: (hj || 190) / FB.jux.ref, bino: (hb || 210) / FB.bino.ref * 1.04, bolotao: he / FB.bolotao.ref};   // o quadro de ref do Bino tem o balde na cabeca: um pouco mais alto
    s.objetos = s.bolotao; s.hE = he; s.hJ = hj || 190; s.hB = hb || 210; return s;}

  function quadro(c, folha, f, x, y, s, flip, alpha, rot, sy, filtro) {const D = FB[folha], r = D.q[f], im = IMG[folha]; if (!r || !im.complete) return;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(Math.round(x), Math.round(y)); if (rot) c.rotate(rot); c.scale(flip ? -s : s, s * (sy || 1)); if (filtro) c.filter = filtro;
    c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}
  function sombra(c, x, y, rx) {c.save(); c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.ellipse(x, y + 4, rx, rx * .17, 0, 0, 7); c.fill(); c.restore();}

  const FINB = window.FINB = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; const F = e.fin; if (F.f < 7) sombra(c, e.x, e.y, 150);
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const tremido = h > 0 ? Math.sin(performance.now() / 22) * 7 * h : 0, resp = F.f < 7 ? 1 + Math.sin(performance.now() / 300) * .012 : 1;
      quadro(c, 'bolotao', F.f, e.x + (F.jx || 0) + tremido, e.y, sc.bolotao, false, e.alpha == null ? 1 : e.alpha, 0, resp, h > .05 ? `brightness(${1 + h * 1.6})` : null);},
    aliado(c, a) {if (!sc) return; const F = a.fin, bino = a.quem === 'bino';
      if (bino) sombra(c, F.x, F.y, 60 * Math.max(.4, 1 - (F.lift || 0) / 300));   // so o Bino tem sombra (o Jux nao tem, historia)
      const folha = bino ? 'bino' : 'jux', s = bino ? sc.bino : sc.jux, yy = F.y - (F.lift || 0), H = F._h || (F._h = []);
      H.push([F.x, yy, F.f]); if (H.length > 7) H.shift();
      const vel = H.length > 2 ? Math.hypot(H[H.length - 1][0] - H[H.length - 3][0], H[H.length - 1][1] - H[H.length - 3][1]) : 0;
      if (vel > 9 && (F.lift > 0 || F.f === 0)) for (const k of [0, 2, 4]) if (H[k]) quadro(c, folha, H[k][2], H[k][0], H[k][1], s, true, .1 + k * .05, 0, 1, 'brightness(1.4) saturate(.6)');   // rastro (fantasmas) quando corre ou salta
      // CORRENDO DE VERDADE (2026-12-05, usuario: 'o Jux parece que ta flutuando, tem que deixar mais fluido'): andando de um
      // lugar a outro numa pose parada ele DESLIZAVA. Agora, no chao e se mexendo (fora a cambalhota do Jux e o deslize do Bino,
      // quadro 0), desenha a corrida normal da luta virada para onde vai, com poeirinha de neve nos pes a cada passo
      const dx = H.length > 2 ? H[H.length - 1][0] - H[H.length - 3][0] : 0;
      if (Math.abs(dx) > 3 && !(F.lift > 0) && F.f !== 0 && typeof drawHero === 'function') {
        const agora = performance.now();
        if (!F._pT || agora - F._pT > 130) {F._pT = agora; const fx = window.FXC && FXC.on ? FXC : null; if (fx) fx.poChao(F.x, F.y, 2, .45);}
        try {drawHero(c, F.x, F.y, 2, {flip: dx < 0, anim: 'corrida', at: agora / 1000, bino: bino || undefined}); return;} catch (e) {}
      }
      const sq = F.sq || 0; if (sq > 0) F.sq = Math.max(0, sq - .06);
      const resp = vel < 2 && !(F.lift > 0) ? 1 + Math.sin(performance.now() / 280 + (bino ? 1.3 : 0)) * .012 : 1;
      quadro(c, folha, F.f, F.x, yy, s, true, 1, 0, resp * (1 - sq * .12));},
    // pedacos voando: com alvo (arco ate um ponto) ou soltos (gravidade e quique no chao)
    props(c, dt) {dt = Math.min(.05, dt || .016);
      for (let i = RACHAS.length - 1; i >= 0; i--) {const r = RACHAS[i]; r.t += dt * 1000; const p = Math.min(1, r.t / r.ms), a = r.t < r.ms + r.fica ? 1 : Math.max(0, 1 - (r.t - r.ms - r.fica) / 700);
        if (a <= 0) {RACHAS.splice(i, 1); continue;} const n = Math.max(2, Math.ceil(r.pts.length * p));
        for (const [larg, cor, blur] of [[26, `rgba(90,170,255,${.28 * a})`, 26], [13, `rgba(150,215,255,${.6 * a})`, 14], [6, `rgba(215,245,255,${.95 * a})`, 6], [2.4, `rgba(255,255,255,${a})`, 0]]) {
          c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = cor; c.lineWidth = larg; if (blur) {c.shadowColor = 'rgba(140,210,255,.9)'; c.shadowBlur = blur;}
          c.beginPath(); r.pts.slice(0, n).forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); for (const g of r.galhos) if (g.k < n) {c.moveTo(g.x0, g.y0); c.lineTo(g.x1, g.y1);} c.stroke(); c.restore();}
        if (p < 1) {const [tx, ty] = r.pts[n - 1], gr = c.createRadialGradient(tx, ty, 2, tx, ty, 70); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.3, 'rgba(160,225,255,.6)'); gr.addColorStop(1, 'rgba(120,200,255,0)');
          c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.beginPath(); c.ellipse(tx, ty, 70, 30, 0, 0, 7); c.fill(); c.restore();}}
      for (let i = PROPS.length - 1; i >= 0; i--) {const p = PROPS[i]; if (p.estoura) continue;   // o estouro e desenhado na frente (frente())
        if (p.alvo && p.rastro && sc) {const H2 = p._h || (p._h = []); H2.push([p.x, p.y, p.rot]); if (H2.length > 6) H2.shift(); H2.forEach((h, k) => quadro(c, p.folha || 'objetos', p.i, h[0], h[1], escP(p), false, .06 + k * .04, h[2]));}
        if (p.alvo) {p.t += dt * 1000; const q = Math.min(1, p.t / p.ms); p.x = p.x0 + (p.x1 - p.x0) * q; p.y = p.y0 + (p.y1 - p.y0) * q - Math.sin(Math.PI * q) * p.h; p.rot += p.vr * dt;
          if (q >= 1) {PROPS.splice(i, 1); if (p.fim) p.fim(p); continue;}}
        else {p.vy += (p.g || 1500) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (p.y >= p.chao) {p.y = p.chao; if (Math.abs(p.vy) > 160) {p.vy *= -.32; p.vx *= .6; p.vr *= .5; if (window.FXC && FXC.poChao) FXC.poChao(p.x, p.chao, 6, .6);} else {p.vy = 0; p.vx *= .8; p.vr = 0; p.rot = Math.round(p.rot / Math.PI) * Math.PI;}}   // parado: deitado no chao
          if (p.some) {p.vida -= dt; if (p.vida <= 0) {PROPS.splice(i, 1); continue;}}}
        if (!p.frente) quadro(c, p.folha || 'objetos', p.i, p.x, p.y, escP(p), p.flip, p.some ? Math.min(1, p.vida * 2) : 1, p.rot);}
    },
    // CAMADA DA FRENTE (2026-11-29, "os pedacos ficam em cima do Bino e nao da para ver o balde"): os pedacos e blocos sao
    // desenhados ATRAS dos personagens (props, antes da lista do campo); na frente so o que precisa aparecer por cima:
    // a bola gigante voando, o balde voando, os flocos brilhando e o clarao
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      for (let i = PROPS.length - 1; i >= 0; i--) {const p = PROPS[i]; if (!p.estoura) continue;   // o galho estourando: 4 quadros, por cima de tudo
        p.t += dt; const f = Math.floor(p.t / .075); if (f > 3) {PROPS.splice(i, 1); continue;} quadro(c, 'lascas', f, p.x, p.y, escP(Object.assign({}, p, {i: f})), p.flip, 1, p.rot || 0);}
      for (const p of PROPS) if (p.frente && !p.estoura) quadro(c, p.folha || 'objetos', p.i, p.x, p.y, escP(p), p.flip, p.some ? Math.min(1, p.vida * 2) : 1, p.rot);
      for (let i = FLOCOS.length - 1; i >= 0; i--) {const f = FLOCOS[i]; f.t += dt * 1000; const q = Math.min(1, f.t / f.ms), e2 = f.sai ? 1 - Math.pow(1 - q, 3) : q * q;
        const x = f.x + (f.tx - f.x) * e2, y = f.y + (f.ty - f.y) * e2 + (f.sai ? q * q * 60 : 0); if (q >= 1) {FLOCOS.splice(i, 1); continue;}
        c.save(); c.globalAlpha = f.sai ? 1 - q : Math.min(1, q * 3) * (1 - Math.max(0, q - .85) / .15); c.fillStyle = '#f4fbff'; c.shadowColor = 'rgba(160,220,255,.9)'; c.shadowBlur = 6;
        c.beginPath(); c.arc(x, y, f.r, 0, 6.283); c.fill(); c.restore();}
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.8, flashA); c.fillStyle = '#eaf6ff'; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {PROPS.length = 0; FLOCOS.length = 0; RACHAS.length = 0; flashA = 0;},
    async finaliza(e) {
      sc = escalas(e); PROPS.length = 0; FLOCOS.length = 0; RACHAS.length = 0;
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) return false;
      const fx = window.FXC && FXC.on ? FXC : null, hE = sc.hE;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, ei = typeof easeIn === 'function' ? easeIn : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const imp = (x, y, ch, f) => {if (fx) {fx.impacto('neve', x, y, ch, f); if (fx.trincaGelo) fx.trincaGelo(x, ch + 4, f);}};
      const lascas = (x, y, lado, chao) => {PROPS.push({estoura: true, folha: 'lascas', i: 0, x, y, t: 0, s: 1, flip: lado > 0, rot: R(-.3, .3)});
        for (let k = 0; k < 12; k++) PROPS.push({folha: 'lascas', i: 4 + (k % 4), x: x + R(-10, 10), y: y + R(-10, 10), vx: R(-560, 560) + lado * 160, vy: R(-950, -280), rot: R(0, 6.28), vr: R(-16, 16),
          chao: chao + R(-15, 45), s: R(.55, 1.15), some: true, vida: R(1.3, 2.2), flip: Math.random() < .5});
        S('cacos', .7); S('pedras', .5);};
      // golpes com mais peso: tremor da tela, estouro, anel no chao e corte (os efeitos que a luta ja tem)
      const abala = k => {try {if (typeof shake !== 'undefined') shake = Math.max(shake, k);} catch (_) {}};
      const FX2 = {imp: (x, y, o) => {try {if (typeof fxImpacto === 'function') fxImpacto(x, y, o);} catch (_) {}}, anel: (x, y, o) => {try {if (typeof fxAnel === 'function') fxAnel(x, y, o);} catch (_) {}},
        golpe: (x, y, k) => {try {if (typeof fxGolpe === 'function') fxGolpe(x, y, k);} catch (_) {}}, corte: (x0, y0, x1, y1, o) => {try {if (typeof fxCorte === 'function') fxCorte(x0, y0, x1, y1, o);} catch (_) {}}};
      const racha = (x0, y0, x1, y1, ms) => {const pts = [], galhos = [], N = 18; for (let k = 0; k <= N; k++) {const q = k / N; pts.push([x0 + (x1 - x0) * q + R(-6, 6), y0 + (y1 - y0) * q + (k && k < N ? R(-9, 9) : 0)]);}
        for (let k = 2; k < N; k += 2) {const [x, y] = pts[k], a = R(-2.6, -.5) * (Math.random() < .5 ? 1 : -1); galhos.push({k, x0: x, y0: y, x1: x + Math.cos(a) * R(14, 34), y1: y + Math.sin(a) * R(5, 12)});}
        RACHAS.push({pts, galhos, t: 0, ms, fica: 1500});};
      const bate = (k, kb) => {e.fin.hit = Math.min(1, k || 1); if (kb) {e.fin.jx = kb; tween(e.fin, 'jx', 0, 380, eo);}};
      // FALA SINCRONIZADA (2026-11-29, "encaixar o tempo da fala da voz com a acao"): legenda + voz, e a promessa termina
      // quando a voz termina (DUR = duracao de cada gravacao); a acao seguinte comeca ali (ou antes, sem esperar: sem await)
      const fala = (A, txt, voz, grito) => {const d = DUR[voz] || (700 + txt.length * 40); if (A && window.falaLuta) falaLuta(A, txt, d + 650, {grito, voz}); return espera(d);};
      // tremor do Bolotao (panico/raiva): balanca sozinho enquanto 'tremor' > 0
      let tremor = 0; const treme = setInterval(() => {if (!e.fin) return clearInterval(treme); if (tremor > 0 && !(e.fin.hit > .3)) e.fin.jx = Math.sin(performance.now() / 38) * tremor;}, 16);
      e.fin = {f: 0, jx: 0, hit: 0}; e.alpha = 1;
      J.fin = {f: null, x: J.x - (J.lunge || 0), y: J.y, lift: 0}; const jx0 = J.fin.x, jy0 = J.fin.y;
      let bx0 = 0, by0 = 0; if (B) {B.fin = {f: null, x: B.x - (B.lunge || 0), y: B.y, lift: 0}; bx0 = B.fin.x; by0 = B.fin.y;}
      // enquanto f e null o heroi aparece normal: so liga o quadro quando entra na cena
      const liga = (A, f) => {if (A && A.fin) A.fin.f = f;};
      const vai = (A, x, ms, ease) => A && A.fin ? tween(A.fin, 'x', x, ms, ease || eio) : Promise.resolve();
      const pousa = A => {if (A && A.fin) A.fin.sq = 1;};
      if (typeof banner === 'function') banner('Finalização!');

      // 1) ELE GRITA E JUNTA A NEVE: os flocos do lago todo correm para a bola em cima da cabeca enquanto ele fala; o chao
      //    treme cada vez mais; quando a fala acaba, arremessa
      S('bolotao_rosna', 1);
      const bx = e.x + 10, by = e.y - hE * 1.18;
      let juntando = true; const junta = setInterval(() => {if (!juntando) return clearInterval(junta);
        for (let k = 0; k < 3; k++) {const a = R(0, 6.283), d = R(260, 520); FLOCOS.push({x: bx + Math.cos(a) * d, y: by + Math.sin(a) * d * .6 + 120, tx: bx, ty: by, t: 0, ms: R(500, 900), r: R(2, 4.5)});}
        if (fx && Math.random() < .35) fx.poChao(e.x + R(-120, 120), e.y, 5, .6);
        tremor = Math.min(5, tremor + .06);}, 60);
      await fala(e, 'CHEGA! VOCÊS VÃO VIRAR BONECO!', 'fin_bol_1_bolotao', true);
      juntando = false; tremor = 0; e.fin.jx = 0;
      e.fin.f = 1; S('bolotao_bola', 1); bate(.4, 18);
      const mx = B ? (jx0 + bx0) / 2 : jx0, my = B ? (jy0 + by0) / 2 : jy0;
      PROPS.push({alvo: true, i: 0, x0: e.x + 40, y0: e.y - hE * 1.05, x1: mx + 40, y1: my - 40, h: 120, ms: 680, t: 0, rot: 0, vr: 5, s: 1.1, rastro: true, frente: true,
        fim: p => {imp(p.x1, p.y1 - 30, my, 2.2); S('neve_pancada', 1); S('gelo_quebra', .8); flashA = .25;
          for (let k = 0; k < 6; k++) PROPS.push({i: 1, x: p.x1, y: p.y1 - 20, vx: R(-340, 340), vy: R(-640, -300), rot: 0, vr: R(-8, 8), chao: my + R(-10, 20), s: R(.35, .6), some: true, vida: 1.6});}});
      await espera(150);
      // 2) os dois mergulham por baixo; mal levantam e o Jux ja chama o Bino
      liga(J, 0); S('salto', .7); vai(J, jx0 - 110, 520, eo);
      if (B) {liga(B, 0); S('bino_whoosh', .7); vai(B, bx0 - 140, 520, eo);}
      await espera(540);
      liga(J, 1); liga(B, 1); pousa(J); pousa(B); e.fin.f = 2;
      const bracoX = e.x + 70, bracoY = e.y - hE * .45;
      if (B) {
        await fala(J, 'Bino! O braço!', 'fin_bol_2_jux', true);
        // o Bino responde ja saindo para cima dele
        fala(B, '…Deixa comigo.', 'fin_bol_3_bino'); liga(B, 2); S('bino_rugido', .7);
        await vai(B, e.x + 165, 460, ei); liga(B, 3); S('bino_golpe', 1); await espera(90);
      } else {await fala(J, 'Errou, bola de neve!', 'fin_bol_2b_jux', true); liga(J, 3); S('corte', 1); await espera(140);}
      // 3) o braco da frente sai voando
      e.fin.f = 3; bate(1, -26); imp(bracoX, bracoY, e.y, 1.4); S('pedras', .7); lascas(bracoX, bracoY, 1, e.y); abala(9); FX2.golpe(bracoX, bracoY, 1.2);
      PROPS.push({i: 2, x: bracoX, y: bracoY, vx: -260, vy: -820, rot: 0, vr: -9, chao: e.y + 30, flip: true});
      if (B) {liga(B, 4); vai(B, e.x + 290, 520, eo);}
      // 4) "Minha vez!": o salto sai junto com a fala; corta o outro braco no alto
      fala(J, 'Minha vez!', 'fin_bol_4_jux', true); await espera(220);
      liga(J, 2); S('salto', .8); const pj = {p: 0}; const xa = J.fin.x, xb = e.x + 55;
      const voo = tween(pj, 'p', 1, 660, eio); const segue = setInterval(() => {if (!J.fin) return clearInterval(segue); J.fin.x = xa + (xb - xa) * pj.p; J.fin.lift = Math.sin(Math.PI * pj.p) * Math.min(260, hE * .9);
        if (pj.p > .45 && J.fin.f === 2) {J.fin.f = 3; S('corte', 1); e.fin.f = 4; bate(1, -22); imp(e.x - 40, e.y - hE * .45, e.y, 1.3);
          PROPS.push({i: 3, x: e.x - 30, y: e.y - hE * .45, vx: -380, vy: -700, rot: 0, vr: 10, chao: e.y + 10}); lascas(e.x - 40, e.y - hE * .45, -1, e.y); abala(8); FX2.corte(e.x + 10, e.y - hE * .75, e.x - 80, e.y - hE * .2, {ms: 260, esp: 18});}}, 16);
      await voo; clearInterval(segue); J.fin.lift = 0; liga(J, 1); pousa(J); S('queda', .6); if (fx) fx.poChao(J.fin.x, J.fin.y, 10, .8);
      await espera(160);
      // 5) o nariz: os puxoes acompanham a fala e ele sai no fim da frase
      // (2026-12-05) o Jux para com a mao na ponta do nariz (antes: e.x + 120 fixo; o Bolotao novo e mais largo e ele ficava na frente do corpo)
      const rb = FB.bolotao.q[4], rj = FB.jux.q[4], xNariz = e.x + (rb[2] - rb[4]) * sc.bolotao * .9;
      const xJ = xNariz + (rj[2] - rj[4]) * sc.jux * .8; if (B) vai(B, Math.max(B.fin.x, xJ + sc.hB * .75), 320);   // (2026-12-05) 'o Bino ficou na frente': ele recua
      await vai(J, xJ, 260); liga(J, 4);
      e.fin.f = 5;   // (2026-12-05, 'o Bolotao ta com a cenoura e o Jux ja ta com a cenoura na mao'): a cenoura agora e UMA so, a da mao do Jux, no lugar do nariz
      const fN = fala(J, 'Isso aqui é do Tico!', 'fin_bol_5_jux', true), dN = DUR.fin_bol_5_jux || 1600;
      for (let k = 0; k < 4; k++) {e.fin.jx = k % 2 ? -7 : 7; e.fin.hit = .25; S('neve', .35); if (fx) fx.poChao(e.x + 60, e.y - hE * .55, 4, .5); await espera(dN / 4);}
      await fN; e.fin.jx = 0;
      e.fin.f = 5; liga(J, 5); bate(.7, 10); S('magia_brilho', .6); S('bolotao_bruf', .8); flashA = .15;
      // 6) o panico dele enche a fala longa: treme cada vez mais, solta pedacos de neve e o gelo vai trincando em volta;
      //    o Bino ja ergue a marreta e grita "Agora!" no fim da frase dele
      const fP = fala(e, 'MEU… NARIZ?!', 'fin_bol_6_bolotao', true), dP = DUR.fin_bol_6_bolotao || 3000;
      tremor = 2; const panico = setInterval(() => {tremor = Math.min(9, tremor + .25);
        if (Math.random() < .5) PROPS.push({i: 1, x: e.x + R(-60, 60), y: e.y - hE * R(.4, .9), vx: R(-160, 160), vy: R(-260, -60), rot: 0, vr: R(-6, 6), chao: e.y + R(0, 30), s: R(.18, .32), some: true, vida: 1.2});
        if (fx && fx.trincaGelo && Math.random() < .35) fx.trincaGelo(e.x + R(-140, 140), e.y + R(-4, 10), .6);}, 160);
      if (B) {await espera(Math.max(0, dP - 650)); liga(B, 4); fala(B, 'Agora!', 'fin_bol_7_bino', true); await espera(DUR.fin_bol_7_bino || 500);}
      else await fP;
      clearInterval(panico);
      // 7) a marreta no gelo: a rachadura corre ate ele; o Jux grita e desce o corte no fim da palavra
      if (B) {liga(B, 5); S('bino_golpe', 1); S('gelo_quebra', .9); imp(B.fin.x - 30, B.fin.y - 20, B.fin.y, 1.6);
        const xb = B.fin.x - 40, yb = B.fin.y + 4, CORRE = 420; abala(14); FX2.anel(xb, yb, {raio: 300, achata: .26, ms: 520}); if (fx) fx.poChao(xb, yb, 14, 1.2);
        racha(xb, yb, e.x + 30, e.y + 6, CORRE);
        for (let k = 1; k <= 7; k++) setTimeout(() => {const q = k / 7, xx = xb + (e.x + 30 - xb) * q; if (fx && fx.trincaGelo) fx.trincaGelo(xx, e.y + 4 + R(-6, 6), 1.2); S('cacos', .35);
          for (let m = 0; m < 2; m++) PROPS.push({i: m ? 6 : 7, x: xx + R(-14, 14), y: e.y + 4, vx: R(-140, 140), vy: R(-720, -380), rot: 0, vr: R(-9, 9), chao: e.y + R(0, 25), s: R(.32, .5), some: true, vida: 1.1, frente: true});}, k * CORRE / 7);
        setTimeout(() => {bate(1, -34); tremor = 12; abala(20); flashA = Math.max(flashA, .35); S('impacto', 1); S('gelo_quebra', 1);   // chegou nele: o gelo explode embaixo
          FX2.imp(e.x, e.y - hE * .45, {ms: 320, n: 44}); FX2.anel(e.x, e.y + 8, {raio: 460, achata: .26, ms: 640}); imp(e.x, e.y - hE * .3, e.y, 2);
          for (let k = 0; k < 14; k++) PROPS.push({i: k % 2 ? 6 : 7, x: e.x + R(-110, 110), y: e.y + 6, vx: R(-320, 320), vy: R(-1100, -600), rot: 0, vr: R(-10, 10), chao: e.y + R(-10, 40), s: R(.4, .7), some: true, vida: 1.5, frente: true});}, CORRE);}
      await espera(B ? 520 : 120);
      e.fin.f = 6; S('gelo_quebra', 1);
      const fA = fala(J, 'Acabou!', 'fin_bol_8_jux', true);
      await vai(J, e.x + 85, Math.max(160, (DUR.fin_bol_8_jux || 700) * .6), ei); await fA; tremor = 0;
      liga(J, 6); S('corte', 1); flashA = .45; bate(1); imp(e.x, e.y - hE * .5, e.y, 1.6); abala(14); FX2.corte(e.x + 60, e.y - hE * .95, e.x - 40, e.y - hE * .05, {ms: 320, esp: 26});
      await espera(300);
      // 8) EXPLODE: blocos voando, o balde cai na cabeca do Bino; o Jux debocha e o Bino tira o balde emburrado
      e.fin.f = 7; e.fin.jx = 0; S('neve_pancada', 1); S('impacto', 1); flashA = .6; imp(e.x, e.y - hE * .45, e.y, 2.6); abala(24); FX2.anel(e.x, e.y + 10, {raio: 560, achata: .26, ms: 760}); FX2.imp(e.x, e.y - hE * .5, {ms: 380, n: 60});
      for (let k = 0; k < 8; k++) PROPS.push({i: k % 3 === 0 ? 6 : k % 3 === 1 ? 7 : 1, x: e.x + R(-40, 40), y: e.y - hE * R(.3, .7), vx: R(-620, 60), vy: R(-760, -360), rot: 0, vr: R(-7, 7), chao: e.y + R(-25, 45), s: R(.55, .95)});
      for (let k = 0; k < 40; k++) {const a = R(0, 6.283), d = R(80, 420); FLOCOS.push({x: e.x, y: e.y - hE * .5, tx: e.x + Math.cos(a) * d * (Math.cos(a) > 0 ? .45 : 1), ty: e.y - hE * .5 + Math.sin(a) * d * .6, t: 0, ms: R(450, 850), r: R(2, 5), sai: true});}
      const balde = B ? {x: B.fin.x, y: B.fin.y - sc.hB * .92} : {x: e.x - 220, y: e.y};
      let baldeCaiu = !B; const cai = new Promise(res => PROPS.push({alvo: true, i: 5, x0: e.x + 30, y0: e.y - hE * 1.1, x1: balde.x, y1: balde.y, h: 260, ms: 900, t: 0, rot: 0, vr: 9, s: .8, frente: true,
        fim: () => {if (B) {liga(B, 6); pousa(B); S('bolotao_pancada', .9); S('cacos', .6); flashA = Math.max(flashA, .12);
          for (let k = 0; k < 10; k++) {const a = R(-3, -.1); FLOCOS.push({x: balde.x, y: balde.y, tx: balde.x + Math.cos(a) * R(40, 90), ty: balde.y + Math.sin(a) * R(30, 70), t: 0, ms: R(350, 600), r: R(2, 3.5), sai: true});}} else PROPS.push({i: 5, x: balde.x, y: balde.y, vx: 0, vy: 0, rot: 0, vr: 0, chao: balde.y}); baldeCaiu = true; res();}}));
      tween(e, 'alpha', 0, 700); await espera(450);
      if (B) for (const p of PROPS) if (!p.alvo && Math.abs(p.x - B.fin.x) < 130) {p.vx = (p.x < B.fin.x ? -1 : 1) * R(260, 420); p.vy = Math.min(p.vy, -120);}
      liga(J, 7); S('whoosh', .5);
      if (B) {await cai; await espera(900); await fala(J, 'Combinou com você, grandão.', 'fin_bol_9_jux'); await espera(200);
        liga(B, 7); S('cacos', .3); await fala(B, '…Não fala nada.', 'fin_bol_10_bino'); await espera(450);}
      else await espera(1000);
      // volta ao normal deslizando no gelo ate o lugar de cada um (sem pulo de posicao)
      clearInterval(treme);
      const volta = A => {if (!A || !A.fin) return null; A.lunge = A.x - A.fin.x; A.ly = A.fin.y - A.y; A.fin = null; tween(A, 'lunge', 0, 600, eio); return tween(A, 'ly', 0, 600, eio);};
      e.fin = null; const p1 = volta(J), p2 = volta(B); await Promise.all([p1, p2].filter(Boolean));
      return true;}
  };
})();
