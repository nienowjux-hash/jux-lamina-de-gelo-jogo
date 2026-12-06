/* FINALIZACAO DO SKOLL NA PROPRIA LUTA (2026-12-01, FICHA_SKOLL_FINAL.md). Mesmo esquema do final_capitao.js.
   Folhas: ref/finalizacao_skoll/skoll.png (4x4) + o Jux da finalizacao do Fenrir + o Bino da do Capitao -> tools/cut_final_skoll.py
   -> final_skoll_sprites.js (window.JUX_FIN_SKO). Vale quando window.FIN_ATIVO === 'skoll'.
   Ninguem mata o Skoll: ele ruge e salta, as correntes o puxam de volta, o Jux crava a espada e o gelo corre pelas correntes, que
   estouram; a marca roxa sai em fumaca, os olhos ficam azuis, ele agradece (pensamento) e foge para a escuridao.
   O Skoll so PENSA (telepatia, como o Fenrir); o Jux e o Bino reusam vozes ja gravadas ("Bino!", "Aurora, agora!").
   Sem efeitos desenhados por codigo: so as folhas, fluidez, zoom, tremor, clarao fraco e sons. */
'use strict';
(function () {
  const FB = window.JUX_FIN_SKO; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  // (2026-12-06, 'as animacoes da finalizacao estao travadinhas') as folhas viram ImageBitmap ja decodificado assim que carregam: antes
  // cada folha era aberta na hora do primeiro desenho e a cena engasgava (0,07-0,13 s) quando um quadro novo entrava
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  let flashA = 0, sc = null;
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  const ESPELHA = {skoll: false, jux: true, bino: true};
  const FUSAO = 110;

  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  function escalas() {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    const hb = (typeof BINO_D !== 'undefined' && BINO_D) ? mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true})) : 0;
    let he = 0; const DI = (typeof DESENHO_INIM !== 'undefined') && DESENHO_INIM.skoll; if (DI) he = mede(k => DI[0](k, 450, 820, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 0}));
    if (!he) he = 230;
    return {jux: (hj || 190) / FB.jux.ref, bino: (hb || 210) / FB.bino.ref, skoll: he / FB.skoll.ref};}
  const lado = (folha, f) => {const r = FB[folha].q[f]; return Math.max(r[4], r[2] - r[4]) * sc[folha];};
  const frente = f => {const r = FB.skoll.q[f]; return (r[2] - r[4]) * sc.skoll;};   // do meio do lobo ate o focinho

  function quadro(c, folha, f, x, y, s, alpha, sy) {const D = FB[folha], r = D.q[f], im = IMG[folha]; if (!r || !im.complete) return;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(x, y); c.scale(ESPELHA[folha] ? -s : s, s * (sy || 1));
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}
  function pose(c, F, folha, x, y, alpha, sy) {const agora = performance.now(), chave = folha + ':' + F.f;
    if (F._fa !== chave) {F._ant = F.rapido ? null : F._fa; F._tt = agora; F._fa = chave;}
    const k = F._ant ? Math.min(1, (agora - F._tt) / FUSAO) : 1;
    if (k < 1) {const [fo, ff] = F._ant.split(':'); quadro(c, fo, +ff, x, y, sc[fo], (alpha == null ? 1 : alpha) * (1 - k) * .85, sy);}
    quadro(c, folha, F.f, x, y, sc[folha], alpha == null ? 1 : alpha, sy);}
  function sombra(c, x, y, rx, a) {c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.ellipse(x, y + 4, rx, rx * .17, 0, 0, 7); c.fill(); c.restore();}

  const PASSOS = new Set();
  const FINS = window.FINS = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; for (const f of PASSOS) f(); const F = e.fin, agora = performance.now();
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const tremido = (h > 0 ? Math.sin(agora / 22) * 4 * h : 0) + (F.tr ? Math.sin(agora / 38) * F.tr : 0);
      const x = e.x + (F.jx || 0), y = e.y + (F.jy || 0), lift = F.lift || 0, a = e.alpha == null ? 1 : e.alpha;
      sombra(c, x, y, 130 * Math.max(.5, 1 - lift / 300), a);
      const resp = F.rapido || h > .05 ? 1 : 1 + Math.sin(agora / 360) * .01;
      pose(c, F, 'skoll', x + tremido, y - lift, a, resp);},
    aliado(c, a) {if (!sc) return; const F = a.fin, bino = a.quem === 'bino';
      if (bino) sombra(c, F.x, F.y, 60);   // so o Bino tem sombra (o Jux nao tem, historia)
      if (F.anda && typeof drawHero === 'function') {F._fa = null; drawHero(c, F.x, F.y, 2, {flip: F.anda > 0, anim: 'corrida', at: (performance.now() - F.t0) / 1000, bino}); return;}
      // 2026-12-01 ('o Bino vai pra frente e nao faz nada, e o Skoll para no meio do ar'): animacao da luta (guarda / empurrao)
      if (F.anim && typeof drawHero === 'function') {F._fa = null; drawHero(c, F.x, F.y, 2, {flip: true, anim: F.anim, at: (performance.now() - F.ta) / 1000, bino}); return;}
      const folha = bino ? 'bino' : 'jux';
      const resp = 1 + Math.sin(performance.now() / 280 + (bino ? 1.3 : 0)) * .012;
      pose(c, F, folha, F.x, F.y - (F.lift || 0), 1, resp);},
    props() {},
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.4, flashA); c.fillStyle = '#e6f4ff'; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {PASSOS.clear(); flashA = 0; if (window.FIN_ATIVO === 'skoll') window.FIN_ATIVO = null;},
    async finaliza(e) {
      sc = escalas();
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) return false;
      window.FIN_ATIVO = 'skoll';
      const fx = window.FXC && FXC.on ? FXC : null;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const neve = (x, y, n, f) => {if (fx) fx.poChao(x, y, n, f || .7);};
      const gelo = (x, y, f) => {if (fx) {fx.impacto('neve', x, y - 30, y, f); if (fx.trincaGelo) fx.trincaGelo(x, y + 4, f);}};
      // vozes ja gravadas pelo usuario (assets/voz): duracao em ms
      const DUR = {fin_cap_2_jux: 396, fin_fen_4_jux: 1496, fin_sko_1_skoll: 3293, fin_sko_2_skoll: 2735};
      const fala = (A, txt, ms, grito, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], 350) : ms; if (A && window.falaLuta) falaLuta(A, txt, d + 650, {grito, voz}); return espera(d);};
      // o Skoll PENSA (telepatia): o balao de pensamento dos Ecos, agora com a voz dele (AivisSpeech M1 triste, tools/voz_fin_skoll.py)
      const pensa = (txt, ms, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], ms) : ms;
        if (typeof ecoPensa === 'function') ecoPensa(txt, d + 400, 'Skoll', '#9fe8ff', true); if (voz && window.vozLuta) vozLuta(voz); return espera(d);};
      const move = (ms, passo, ease) => {const o = {p: 0}; const pr = tween(o, 'p', 1, ms, ease || eio); const f = () => passo(o.p); PASSOS.add(f); return pr.then(() => {PASSOS.delete(f); passo(1);});};
      const C0 = typeof cam0 === 'function' ? cam0() : (typeof CAM === 'object' ? {zoom: CAM.zoom, cx: CAM.cx, cy: CAM.cy} : null);
      const zoom = (z, x, y, ms) => {if (!C0) return; ms = ms || 280;
        tween(CAM, 'cx', C0.cx + (x - C0.cx) * .5, ms, eo); tween(CAM, 'cy', C0.cy + (y - C0.cy) * .5, ms, eo); tween(CAM, 'zoom', C0.zoom * z, ms, eo);};
      const zoomVolta = ms => {if (!C0) return; ms = ms || 800; tween(CAM, 'cx', C0.cx, ms, eio); tween(CAM, 'cy', C0.cy, ms, eio); tween(CAM, 'zoom', C0.zoom, ms, eio);};
      // a matilha some junto (a cena e so dele)
      for (const o of (typeof ENEMIES !== 'undefined' ? ENEMIES : [])) if (o !== e && !o.dead) {o.morrendo = true; tween(o, 'alpha', 0, 600).then(() => {o.dead = true; o.morrendo = false;});}

      e.fin = {f: 0, jx: 0, jy: 0, hit: 0, lift: 0, tr: 0}; e.alpha = 1;
      J.fin = {f: 5, x: J.x - (J.lunge || 0), y: J.y}; const jx0 = J.fin.x, jy0 = J.fin.y;
      let bx0 = 0, by0 = 0; if (B) {B.fin = {f: 0, x: B.x - (B.lunge || 0), y: B.y}; bx0 = B.fin.x; by0 = B.fin.y;}
      const liga = (A, f) => {if (A && A.fin) A.fin.f = f;};
      const vai = (A, x, ms, ease) => {if (!A || !A.fin) return Promise.resolve(); A.fin.anda = x < A.fin.x ? 1 : -1; A.fin.t0 = performance.now();
        return tween(A.fin, 'x', x, ms, ease || eio).then(() => {if (A.fin) A.fin.anda = 0;});};
      if (typeof banner === 'function') banner('Finalização!');

      // 1) ele nao cai: rosna e uiva com os olhos roxos, puxando as correntes
      e.fin.tr = 1.4; S('skoll_rosna', 1); S('skoll_correntes', .6); await espera(500);
      e.fin.f = 1; S('skoll_uivo', 1); e.fin.tr = 2;
      await pensa('Fujam… eu não consigo parar!', 2200, 'fin_sko_1_skoll'); e.fin.tr = 0;

      // 2) o Jux chama e o Bino corre para a frente dele e FINCA A MARRETA de guarda (animacao 'guarda' da luta)
      const anim = (A, n) => {if (A && A.fin) {A.fin.anim = n; A.fin.ta = performance.now();}};
      // quanto a marreta do Bino de guarda passa na frente dele (px da tela), medido no desenho da luta
      const frenteBino = (() => {try {const cv = document.createElement('canvas'); cv.width = 600; cv.height = 400; const k = cv.getContext('2d');
        drawHero(k, 400, 380, 2, {flip: true, anim: 'guarda', at: 9, bino: true}); const d = k.getImageData(0, 0, 600, 400).data;
        for (let x = 0; x < 600; x++) for (let y = 0; y < 400; y++) if (d[(y * 600 + x) * 4 + 3] > 60) return 400 - x;} catch (err) {} return 90;})();
      const yC = B ? by0 : (e.y + jy0) / 2;
      const xBino = B ? Math.min(bx0, jx0) - 150 : 0;
      if (B) {fala(J, 'Bino!', 700, true, 'fin_cap_2_jux'); await espera(250); S('bino_whoosh', .5);
        await Promise.all([vai(B, xBino, 600, eo), tween(B.fin, 'y', yC, 600, eo)]); neve(xBino, yC, 6, .6);
        anim(B, 'guarda'); S('impacto', .4); neve(xBino - frenteBino * .7, yC, 8, .7);}
      await espera(350);

      // 3) agacha e SALTA no grupo: bate na marreta do Bino; o Bino escorrega com o tranco e EMPURRA, e as correntes o puxam de volta
      const contato = (B ? xBino - frenteBino : jx0 - 40) - frente(3) + 18;
      const salto = Math.max(80, contato - e.x), sy = yC - e.y;
      e.fin.f = 2; S('skoll_rosna', .7); await espera(380);
      e.fin.f = 3; S('skoll_ataque', 1); S('whoosh', .8);
      await move(360, p => {e.fin.jx = salto * p; e.fin.jy = sy * p; e.fin.lift = Math.sin(Math.PI * p * .8) * 70;}, p => p * p);
      // o choque na marreta
      e.fin.hit = .6; flashA = .12; S('capitao_clank', 1); S('impacto', .9); if (typeof shake !== 'undefined') shake = Math.max(shake, 9);
      zoom(1.15, (e.x + e.fin.jx + xBino) / 2, yC - 110, 220);
      if (B) {tween(B.fin, 'x', xBino + 26, 260, eo); neve(xBino, yC, 10, .9);}
      await move(180, p => {e.fin.jx = salto + 14 * Math.sin(Math.PI * p);}, eo);
      await espera(120);
      // o Bino empurra e as correntes esticam: o lobo e puxado de volta no ar, a coleira apertando
      anim(B, 'guarda_empurra'); S('bino_whoosh', .6);
      e.fin.f = 4; e.fin.hit = .4; S('skoll_correntes', 1);
      const lift0 = e.fin.lift;
      // puxado para tras ate ficar longe do Bino (o corpo do lobo inteiro na frente da marreta, mais uma folga)
      const volta = Math.max(salto * .55, frente(5) + lado('skoll', 5) * .25 + 60);
      await move(480, p => {e.fin.jx = salto - volta * p; e.fin.lift = lift0 * (1 - p);}, eo);
      e.fin.lift = 0; e.fin.f = 5; S('queda', .8); neve(e.x + e.fin.jx, e.y + e.fin.jy, 12, .9);
      if (B) {await espera(250); anim(B, null); liga(B, 0);}
      await espera(400);
      zoomVolta(700);
      const xS = e.x + e.fin.jx, yS = e.y + e.fin.jy;   // onde o lobo fica dai em diante

      // 4) o Jux salta, cai na frente do lobo e CRAVA a espada: o gelo corre pelas correntes
      const xJ = xS + frente(6) + lado('jux', 2) + 30, yJ = yS + 4;
      if (B && B.fin) {const xB = xJ + lado('jux', 2) + lado('bino', 0) + 20; if (B.fin.x < xB) tween(B.fin, 'x', xB, 450, eo);}
      liga(J, 0); S('whoosh', .7); S('salto', .5);
      const xm = xJ + 40, j0x = J.fin.x, j0y = J.fin.y;
      await move(480, p => {J.fin.x = j0x + (xm - j0x) * p; J.fin.y = j0y + (yJ - j0y) * p; J.fin.lift = Math.sin(Math.PI * p) * 95;});
      J.fin.lift = 0; neve(J.fin.x, J.fin.y, 10, .8);
      liga(J, 1); S('whoosh', .5); await tween(J.fin, 'x', xJ, 240, eo);
      liga(J, 2); S('corte', .9); gelo(J.fin.x - 10, J.fin.y, 1.1); await espera(250);
      await fala(J, 'Aurora, agora!', 900, true, 'fin_fen_4_jux');
      liga(J, 3); S('magia_gelo', .8); flashA = .25;
      for (let k = 1; k <= 5; k++) setTimeout(() => {gelo(J.fin.x + (xS - J.fin.x) * k / 5, yS + 2, .8); S('caco_pequeno', .35);}, k * 60);
      await espera(340);
      e.fin.f = 6; e.fin.hit = .3; S('gelo_quebra', .6); zoom(1.18, xS + 40, yS - 100, 300); await espera(900);
      // as correntes ESTOURAM
      e.fin.f = 7; e.fin.hit = .6; flashA = .2; S('gelo_quebra', 1); setTimeout(() => S('gelo_quebra2', .8), 90); S('skoll_correntes', .9);
      if (typeof shake !== 'undefined') shake = Math.max(shake, 8);
      await espera(700);

      // 5) a marca racha e a fumaca roxa sai; os olhos ficam azuis
      e.fin.f = 8; e.fin.tr = 1.5; S('skoll_uivo', .6); await espera(800);
      e.fin.f = 9; e.fin.tr = .8; S('telepatia_gelo', .5); await espera(800); e.fin.tr = 0;
      zoomVolta(900);
      e.fin.f = 10; liga(J, 4); await espera(900);
      e.fin.f = 11; liga(J, 6); if (B) liga(B, 0); await espera(300);
      await pensa('Obrigado… sem sombra.', 2600, 'fin_sko_2_skoll');
      liga(J, 7); await espera(600);

      // 6) ele se vira e corre para a escuridao
      e.fin.f = 12; await espera(700);
      e.fin.rapido = true; const t0 = performance.now(), x0 = e.fin.jx; S('skoll_ataque', .4);
      await move(1300, p => {e.fin.f = 13 + Math.floor((performance.now() - t0) / 110) % 3; e.fin.jx = x0 - 1100 * p; if (p > .6) e.alpha = Math.max(0, 1 - (p - .6) / .4);}, p => p * p * (1.4 - .4 * p));
      e.fin.rapido = false; e.alpha = 0;
      liga(J, 5); await espera(500);

      // volta ao normal
      const voltaA = A => {if (!A || !A.fin) return null; return Promise.all([vai(A, A.x, 700, eio), tween(A.fin, 'y', A.y, 700, eio)]);};
      await Promise.all([voltaA(J), voltaA(B)].filter(Boolean));
      if (C0) {CAM.zoom = C0.zoom; CAM.cx = C0.cx; CAM.cy = C0.cy;}
      J.fin = null; if (B) B.fin = null; J.lunge = 0; J.ly = 0; if (B) {B.lunge = 0; B.ly = 0;}
      window.FIN_ATIVO = null;
      return true;}
  };
})();
