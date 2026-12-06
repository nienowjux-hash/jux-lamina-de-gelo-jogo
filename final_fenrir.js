/* FINALIZACAO DO FENRIR NA PROPRIA LUTA (2026-11-30, "nao e pra mutilar ele, e so pra vencer ele, porque no final ele fala
   com nos"). FICHA_FENRIR_FINAL.md. Folhas: ref/finalizacao_fenrir/*.png -> tools/cut_final_fenrir.py -> final_fenrir_sprites.js
   (window.JUX_FIN_FEN). Mesmo esquema do final_bolotao.js: cada um ganha 'fin' e o desenho normal e trocado pelo quadro da folha
   (drawInimigo / itemAliado chamam FINF quando window.FIN_ATIVO === 'fenrir').
   REFEITO (2026-11-30, "nao da pra entender o que acontece"): tudo na linha do chao do Bino, sem ninguem embolado:
   1) o Fenrir uiva; 2) GALOPA ate o Bino (folha fenrir_galope); 3) o CHOQUE e uma folha com os DOIS juntos (choque: o Bino agarra
   o lobo, escorrega, segura e empurra; o lobo cai de lado e levanta); 4) o Bino recua, o Jux salta por cima, desliza e crava a
   espada: o gelo prende as patas; 5) o lobo se debate preso, cansa e deita (fenrir_galope 4..7); o Jux estende a mao.
   Direcao: fenrir, fenrir_galope, jux e bino olham para o lado contrario da luta e sao desenhados espelhados; o choque ja esta na
   direcao da luta (lobo a esquerda, Bino a direita) e a ancora dele e o pe do Bino. Ninguem e ferido. */
'use strict';
(function () {
  const FB = window.JUX_FIN_FEN; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  // (2026-12-06, 'as animacoes da finalizacao estao travadinhas') as folhas viram ImageBitmap ja decodificado assim que carregam: antes
  // cada folha era aberta na hora do primeiro desenho e a cena engasgava (0,07-0,13 s) quando um quadro novo entrava
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  for (const k in IMG) void IMG[k].naturalWidth;
  const FLOCOS = []; let flashA = 0, sc = null, deitado = null;
  const R = (a, b) => a + Math.random() * (b - a);
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  const ESPELHA = {fenrir: true, fenrir_galope: true, jux: true, bino: true, choque: false};

  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  function escalas() {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    const hb = (typeof BINO_D !== 'undefined' && BINO_D) ? mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true})) : 0;
    let he = 0; const DI = (typeof DESENHO_INIM !== 'undefined') && DESENHO_INIM.fenrir_prova; if (DI) he = mede(k => DI[0](k, 450, 820, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 0}));
    if (!he) he = 230;
    const s = {jux: (hj || 190) / FB.jux.ref, bino: (hb || 210) / FB.bino.ref, fenrir: he / FB.fenrir.ref};
    s.fenrir_galope = he / FB.fenrir_galope.ref;
    s.choque = (hb || 210) / FB.choque.ref;
    s.hE = he; s.hJ = hj || 190; s.hB = hb || 210; return s;}
  // meia largura (px da tela) do quadro f da folha
  const meia = (folha, f) => {const r = FB[folha].q[f]; return r ? r[2] * sc[folha] / 2 : 60;};
  // no choque: distancia (px da tela) do pe do Bino ate o meio do lobo
  const dLobo = f => {const r = FB.choque.q[f]; return (r[4] - r[6]) * sc.choque;};

  function quadro(c, folha, f, x, y, s, alpha, sy, filtro) {const D = FB[folha], r = D.q[f], im = IMG[folha]; if (!r || !im.complete) return;
    const flip = ESPELHA[folha];
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(x, y); c.scale(flip ? -s : s, s * (sy || 1)); if (filtro) c.filter = filtro;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}
  // TROCA DE POSE SUAVE: a antiga some por tras em ~140 ms e a nova fica inteira por cima (no galope nao: e um ciclo rapido)
  function pose(c, F, folha, x, y, s, alpha, sy, filtro) {const agora = performance.now(), chave = folha + ':' + F.f;
    if (F._fa !== chave) {F._ant = F.rapido ? null : F._fa; F._tt = agora; F._fa = chave;}
    const k = F._ant ? Math.min(1, (agora - F._tt) / 180) : 1;
    if (k < 1) {const [fo, ff] = F._ant.split(':'); quadro(c, fo, +ff, x, y, sc[fo], (alpha == null ? 1 : alpha) * (1 - k) * .8, sy, filtro);}
    quadro(c, folha, F.f, x, y, s, alpha == null ? 1 : alpha, sy, filtro);}
  function sombra(c, x, y, rx) {c.save(); c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.ellipse(x, y + 4, rx, rx * .17, 0, 0, 7); c.fill(); c.restore();}

  const PASSOS = new Set();   // movimentos em andamento: atualizados a cada quadro desenhado
  // POLIMENTO (2026-12-01, "consegue fazer essas melhorias na finalizacao do Fenrir?", as mesmas do Capitao): na troca entre o
  // desenho dos dois juntos (choque) e os separados, o que sai some devagar por tras (antes era corte seco)
  const FANT = [];
  const fantasma = (folha, f, x, y, ms) => FANT.push({folha, f, x, y, t0: performance.now(), ms: ms || 220});
  const FINF = window.FINF = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; for (const f of PASSOS) f(); const F = e.fin, agora = performance.now();
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const filtro = h > .05 ? `brightness(${1 + h * .55})` : null;
      const tremido = (h > 0 ? Math.sin(agora / 22) * 5 * h : 0) + (F.tr ? Math.sin(agora / 40) * F.tr : 0);
      for (let i = FANT.length - 1; i >= 0; i--) {const g = FANT[i], k = (agora - g.t0) / g.ms; if (k >= 1) {FANT.splice(i, 1); continue;}
        quadro(c, g.folha, g.f, g.x, g.y, sc[g.folha], (1 - k) * .9);}
      // o CHOQUE: os dois juntos num desenho so (o Bino some do lugar dele enquanto isso)
      if (F.par) {const P = F.par; sombra(c, P.x - dLobo(P.f) * .5, P.y, 150);
        pose(c, P, 'choque', P.x + tremido, P.y, sc.choque, 1, 1, filtro); return;}
      const x = e.x + (F.jx || 0), y = e.y + (F.jy || 0), lift = F.lift || 0;
      sombra(c, x, y, 110 * Math.max(.4, 1 - lift / 300));
      const resp = F.folha === 'fenrir_galope' && F.f >= 6 ? 1 + Math.sin(agora / 420) * .02 : 1;
      pose(c, F, F.folha || 'fenrir', x + tremido, y - lift, sc[F.folha || 'fenrir'], e.alpha == null ? 1 : e.alpha, resp, filtro);},
    aliado(c, a) {if (!sc) return; const F = a.fin, bino = a.quem === 'bino'; if (F.oculto) return;
      if (bino) sombra(c, F.x, F.y, 60);   // so o Bino tem sombra (o Jux nao tem, historia)
      const folha = bino ? 'bino' : 'jux', s = sc[folha], H = F._h || (F._h = []);
      H.push([F.x, F.y - (F.lift || 0), F.f]); if (H.length > 7) H.shift();
      const vel = H.length > 2 ? Math.hypot(H[H.length - 1][0] - H[H.length - 3][0], H[H.length - 1][1] - H[H.length - 3][1]) : 0;
      // 2026-12-01 ('aparece aquele recorte estranho'): sem rastro de copias apagadas. Quando o Bino recuava do lobo, as copias
      // dele ficavam dentro da cabeca do Fenrir
      const sq = F.sq || 0; if (sq > 0) F.sq = Math.max(0, sq - .06);
      const resp = vel < 2 ? 1 + Math.sin(performance.now() / 280 + (bino ? 1.3 : 0)) * .012 : 1;
      pose(c, F, folha, F.x, F.y - (F.lift || 0), s, 1, resp * (1 - sq * .12));},
    // ATRAS dos personagens: o Fenrir deitado depois do fim da luta (ele nao some: so se rende)
    props(c) {if (deitado && sc) {sombra(c, deitado.x, deitado.y, 120);
      quadro(c, 'fenrir_galope', 7, deitado.x, deitado.y, sc.fenrir_galope, deitado.a, 1 + Math.sin(performance.now() / 420) * .02);}},
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      for (let i = FLOCOS.length - 1; i >= 0; i--) {const f = FLOCOS[i]; f.t += dt * 1000; const q = Math.min(1, f.t / f.ms), e2 = 1 - Math.pow(1 - q, 3);
        const x = f.x + (f.tx - f.x) * e2, y = f.y + (f.ty - f.y) * e2 + q * q * 40; if (q >= 1) {FLOCOS.splice(i, 1); continue;}
        c.save(); c.globalAlpha = 1 - q; c.fillStyle = f.cor || '#f4fbff'; c.shadowColor = 'rgba(160,220,255,.9)'; c.shadowBlur = 6;
        c.beginPath(); c.arc(x, y, f.r, 0, 6.283); c.fill(); c.restore();}
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.5, flashA); c.fillStyle = '#e6f4ff'; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {FLOCOS.length = 0; PASSOS.clear(); FANT.length = 0; flashA = 0; deitado = null; if (window.FIN_ATIVO === 'fenrir') window.FIN_ATIVO = null;},
    async finaliza(e) {
      sc = escalas(); FLOCOS.length = 0; deitado = null;
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) return false;
      window.FIN_ATIVO = 'fenrir';
      const fx = window.FXC && FXC.on ? FXC : null;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const neve = (x, y, n, f) => {if (fx) fx.poChao(x, y, n, f || .7);};
      const gelo = (x, y, f) => {if (fx) {fx.impacto('neve', x, y - 30, y, f); if (fx.trincaGelo) fx.trincaGelo(x, y + 4, f);}};
      // vozes (tools/voz_fin_fenrir.py; duracao em ms de cada arquivo assets/voz/fin_fen_*): a acao segue no fim da fala
      const DUR = {fin_fen_1_fenrir: 2581, fin_fen_2_jux: 1269, fin_fen_3_bino: 1006, fin_fen_4_jux: 1496, fin_fen_5_fenrir: 511, fin_fen_6_jux: 2980, fin_fen_7_bino: 218};
      const fala = (A, txt, ms, grito, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], 350) : ms; if (A && window.falaLuta) falaLuta(A, txt, d + 650, {grito, voz}); return espera(d);};
      const cristais = (x, y, n) => {for (let k = 0; k < n; k++) {const a = R(-3, -.15); FLOCOS.push({x, y, tx: x + Math.cos(a) * R(30, 140), ty: y + Math.sin(a) * R(30, 110), t: 0, ms: R(400, 800), r: R(2, 4.5), cor: k % 2 ? '#bfe6ff' : '#f4fbff'});}};
      // anda com um tween de 0 a 1 chamando 'passo(p)' (o tween anda junto com o relogio do jogo)
      // 2026-12-01 ('ainda nao esta bem fluido'): o passo roda junto com o DESENHO de cada quadro (FINF.inimigo), nao num relogio
      // separado de 16 ms que andava fora de compasso com a tela e dava trancos
      const C0 = typeof cam0 === 'function' ? cam0() : (typeof CAM === 'object' ? {zoom: CAM.zoom, cx: CAM.cx, cy: CAM.cy} : null);
      const zoom = (z, x, y, ms) => {if (!C0) return; ms = ms || 280;
        tween(CAM, 'cx', C0.cx + (x - C0.cx) * .5, ms, eo); tween(CAM, 'cy', C0.cy + (y - C0.cy) * .5, ms, eo); tween(CAM, 'zoom', C0.zoom * z, ms, eo);};
      const zoomVolta = ms => {if (!C0) return; ms = ms || 800; tween(CAM, 'cx', C0.cx, ms, eio); tween(CAM, 'cy', C0.cy, ms, eio); tween(CAM, 'zoom', C0.zoom, ms, eio);};
      const move = (ms, passo, ease) => {const o = {p: 0}; const pr = tween(o, 'p', 1, ms, ease || eio); const f = () => passo(o.p); PASSOS.add(f); return pr.then(() => {PASSOS.delete(f); passo(1);});};

      e.fin = {f: 0, folha: 'fenrir', jx: 0, jy: 0, hit: 0, lift: 0, tr: 0}; e.alpha = 1;
      J.fin = {f: null, x: J.x - (J.lunge || 0), y: J.y}; const jy0 = J.fin.y, jx0 = J.fin.x;
      let bx0 = 0, by0 = 0; if (B) {B.fin = {f: null, x: B.x - (B.lunge || 0), y: B.y}; bx0 = B.fin.x; by0 = B.fin.y;}
      const liga = (A, f) => {if (A && A.fin) A.fin.f = f;};
      const vai = (A, x, ms, ease) => A && A.fin ? tween(A.fin, 'x', x, ms, ease || eio) : Promise.resolve();
      const pousa = A => {if (A && A.fin) A.fin.sq = 1;};
      if (typeof banner === 'function') banner('Finalização!');

      // 1) o ULTIMO UIVO no lugar dele
      S('fenrir_uivo', 1); e.fin.tr = 2; await fala(e, 'Ainda não acabou, Portador!', 2200, true, 'fin_fen_1_fenrir'); e.fin.tr = 0;
      e.fin.f = 1; S('fenrir_rosna', 1); neve(e.x, e.y, 8, .8); await espera(380);

      // 2) GALOPE ate o Bino (sem Bino: ate o meio do caminho, e para agachado)
      // o Bino da um passo grande para a frente (para a esquerda) para o choque nao acontecer embaixo do Jux
      const bxC = bx0 - 140;
      const yG = B ? by0 : (e.y + jy0) / 2;
      const xG = B ? bxC - dLobo(0) : (e.x + jx0) / 2 - 60;
      if (B) {liga(B, 0); setTimeout(() => fala(J, 'Bino, segura ele!', 900, true, 'fin_fen_2_jux'), 80);
        setTimeout(() => {if (B.fin) {S('bino_whoosh', .5); vai(B, bxC, 520, eo); neve(B.fin.x, by0, 6, .6);}}, 380);}
      e.fin.folha = 'fenrir_galope'; e.fin.rapido = true; e.fin.f = 0; S('fenrir_ataque', .9);
      let gi = 0; const ciclo = setInterval(() => {if (!e.fin || e.fin.folha !== 'fenrir_galope' || !e.fin.rapido) return clearInterval(ciclo); gi = (gi + 1) % 4; e.fin.f = gi; if (gi === 2) neve(e.x + e.fin.jx, e.y + e.fin.jy, 4, .5);}, 105);
      const gx = xG - e.x, gy = yG - e.y;
      // (2026-11-30: os efeitos de aneis/riscos/brilhos sairam, "nao gostei"; ficou so a fluidez: o corpo sobe e desce no galope)
      await move(B ? 980 : 760, p => {e.fin.jx = gx * p; e.fin.jy = gy * p; e.fin.lift = Math.abs(Math.sin(p * Math.PI * 4.5)) * 9 * (1 - p * .3);}, p => p * p * (1.6 - .6 * p));
      clearInterval(ciclo); e.fin.lift = 0;

      let xF = e.x + gx, yF = yG;   // onde o lobo fica dai em diante
      if (B) {
        // 3) o CHOQUE: os dois num desenho so, ancorado no pe do Bino
        e.fin.rapido = false; B.fin.oculto = true;
        fantasma('fenrir_galope', e.fin.f, e.x + e.fin.jx, e.y + e.fin.jy, 160);
        B.fin.x = bxC; const P = e.fin.par = {f: 0, x: bxC, y: by0}; S('salto', .7); await espera(150);
        P.f = 1; e.fin.hit = .5; flashA = .18; S('impacto', 1); S('neve_pancada', .9); gelo(bxC - 40, by0, 1.2); neve(bxC - 30, by0, 14, 1);
        if (typeof shake !== 'undefined') shake = Math.max(shake, 6);
        zoom(1.16, bxC - 80, by0 - 110, 260);
        await espera(260);
        fala(B, '…Daqui não passa.', 1100, true, 'fin_fen_3_bino'); await espera(330);
        P.f = 2; S('bino_whoosh', .6); await move(420, p => {P.x = bxC + 38 * p;}, eo); neve(P.x - 10, by0, 8, .6);
        P.f = 3; e.fin.tr = 2.5; S('bino_rugido', .7); await espera(650); e.fin.tr = 0;
        P.f = 4; S('whoosh', .7); await move(260, p => {P.x = bxC + 38 - 24 * p;}, eo);
        zoomVolta(700);
        P.f = 5; S('queda', .8); neve(P.x - dLobo(5), by0, 14, 1); cristais(P.x - dLobo(5), by0 - 20, 10); await espera(520);
        P.f = 6; await espera(420);
        P.f = 7; S('fenrir_rosna', .8); await espera(420);
        // separa os dois: o lobo fica de pe onde estava no desenho, o Bino volta a ser ele mesmo e recua um passo
        fantasma('choque', 7, P.x, P.y, 240);
        xF = P.x - dLobo(7); yF = by0;
        e.fin.par = null; e.fin.folha = 'fenrir'; e.fin.f = 1; e.fin.jx = xF - e.x; e.fin.jy = yF - e.y;
        B.fin.x = P.x; B.fin.y = by0; B.fin.oculto = false; liga(B, 4);
        // o Bino recua para tras e um pouco para o fundo: o Jux cai NA FRENTE dele, entre ele e o lobo
        vai(B, P.x + 175, 420, eo); tween(B.fin, 'y', by0 - 14, 420, eo);
      } else {e.fin.rapido = false; e.fin.folha = 'fenrir_galope'; e.fin.f = 3; S('fenrir_rosna', .8);}

      // 4) o Jux SALTA por cima, desliza de joelho e CRAVA a espada: a onda de gelo prende as patas
      // 2026-11-30 ('quando o jux usa o ataque aparece aquele recorte estranho'): de joelho, a ponta do casaco do Jux entrava na
      // cabeca do lobo. A distancia agora sai da largura real dos dois desenhos (focinho do lobo + lado mais largo do Jux + folga)
      const ladoLobo = FB.fenrir_galope.q[4][4] * sc.fenrir_galope;
      const rJ = FB.jux.q[2], ladoJux = Math.max(rJ[4], rJ[2] - rJ[4]) * sc.jux;
      const xJ = xF + ladoLobo + ladoJux + 18, yJ = yF + 4;
      // o Bino abre espaco: recua ate ficar fora do Jux de joelho (senao o Jux some atras das pernas dele)
      if (B && B.fin) {const xB = xJ + ladoJux + meia('bino', 4) * .8 + 12; espera(440).then(() => {if (B.fin && B.fin.x < xB) vai(B, xB, 380, eo);});}
      liga(J, 0); S('whoosh', .7); S('salto', .5);
      const xm = xJ + 40, j0x = J.fin.x, j0y = J.fin.y;
      await move(460, p => {J.fin.x = j0x + (xm - j0x) * p; J.fin.y = j0y + (yJ - j0y) * p; J.fin.lift = Math.sin(Math.PI * p) * 95;});
      J.fin.lift = 0; neve(J.fin.x, J.fin.y, 10, .8);
      liga(J, 1); S('whoosh', .5); await vai(J, xJ, 260, eo); pousa(J);
      liga(J, 2); S('corte', .9); gelo(J.fin.x - 10, J.fin.y, 1.1); await espera(250);
      await fala(J, 'Aurora, agora!', 900, true, 'fin_fen_4_jux');
      zoom(1.18, (J.fin.x + xF) / 2, yF - 90, 300);
      liga(J, 3); S('gelo_quebra', 1); S('magia_gelo', .7); flashA = .3;
      for (let k = 1; k <= 6; k++) setTimeout(() => {const xx = J.fin.x + (xF - J.fin.x) * k / 6; gelo(xx, yF + R(-4, 6), .9); S('caco_pequeno', .35);}, k * 55);
      await espera(360);
      e.fin.folha = 'fenrir_galope'; e.fin.f = 4; e.fin.hit = .5; cristais(xF, yF - 20, 22); S('gelo_quebra2', .9);
      if (typeof shake !== 'undefined') shake = Math.max(shake, 7);

      // 5) preso, ele se debate e cansa
      S('fenrir_rosna', .9); const fG = fala(e, 'Grrr…!', 1100, false, 'fin_fen_5_fenrir');
      for (let k = 0; k < 4; k++) {e.fin.f = 4 + (k % 2); e.fin.tr = 3 - k * .6; cristais(xF + R(-40, 40), yF - 5, 4); S('caco_pequeno', .3); await espera(300);}
      await fG; e.fin.tr = 0; zoomVolta(900);
      e.fin.f = 6; S('fenrir_latido', .4); liga(J, 4); await espera(550);
      liga(J, 5); if (B) liga(B, 5); await espera(350);

      // 6) ele DEITA e abaixa a cabeca: rendido (sem ferida)
      e.fin.f = 7; neve(xF, yF, 8, .5); cristais(xF - 30, yF - 10, 8); await espera(900);
      await fala(J, 'Chega. Ninguém precisa se machucar.', 2100, false, 'fin_fen_6_jux');
      S('fenrir_uivo', .3); if (B) liga(B, 6);
      liga(J, 6); await espera(450); liga(J, 7);
      if (B) {await espera(300); liga(B, 7); await fala(B, '…Hm.', 800, false, 'fin_fen_7_bino');}
      await espera(900);

      // volta ao normal: os herois voltam com as poses da folha enquanto o lobo continua deitado no meio (nada de lobo em pe)
      const voltaA = (A, f) => {if (!A || !A.fin) return null; liga(A, f); return Promise.all([vai(A, A.x, 700, eio), tween(A.fin, 'y', A.y, 700, eio)]);};
      await Promise.all([voltaA(J, 5), voltaA(B, 5)].filter(Boolean));
      deitado = {x: xF, y: yF, a: 1};
      if (C0) {CAM.zoom = C0.zoom; CAM.cx = C0.cx; CAM.cy = C0.cy;}   // camera garantida no lugar normal
      J.fin = null; if (B) B.fin = null; J.lunge = 0; J.ly = 0; if (B) {B.lunge = 0; B.ly = 0;}
      window.FIN_ATIVO = null;
      return true;}
  };
})();
