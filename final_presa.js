/* FINALIZACAO DA PRESA ANCIA NA PROPRIA LUTA (2026-12-01, FICHA_PRESA_FINAL.md). Mesmo esquema do final_skoll.js.
   Folhas: ref/finalizacao_presa/presa.png (4x4) + o Jux da finalizacao do Fenrir + o Bino da do Capitao -> tools/cut_final_presa.py
   -> final_presa_sprites.js (window.JUX_FIN_PRE). Vale quando window.FIN_ATIVO === 'presa'.
   Ninguem mata o lobo: ele da o bote, o Jux segura o Bino e abaixa a espada, o lobo freia, cheira o Jux (sem sombra), senta e mostra
   a corrente roxa; o Jux corta a corrente, o lobo se sacode, uiva livre, busca o bau do Capitao na toca e vai embora.
   O lobo so PENSA (telepatia, como o Fenrir e o Skoll).
   Sem efeitos desenhados por codigo: so as folhas, fluidez, zoom, tremor, clarao fraco e sons. */
'use strict';
(function () {
  const FB = window.JUX_FIN_PRE; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  // (2026-12-06, 'as animacoes da finalizacao estao travadinhas') as folhas viram ImageBitmap ja decodificado assim que carregam: antes
  // cada folha era aberta na hora do primeiro desenho e a cena engasgava (0,07-0,13 s) quando um quadro novo entrava
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  let flashA = 0, sc = null;
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  const ESPELHA = {presa: false, jux: true, bino: true};
  const FUSAO = 110;

  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  function escalas() {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    const hb = (typeof BINO_D !== 'undefined' && BINO_D) ? mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true})) : 0;
    let he = 0; const DI = (typeof DESENHO_INIM !== 'undefined') && DESENHO_INIM.presa; if (DI) he = mede(k => DI[0](k, 450, 820, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 0}));
    if (!he) he = 200;
    return {jux: (hj || 190) / FB.jux.ref, bino: (hb || 210) / FB.bino.ref, presa: he / FB.presa.ref};}
  const lado = (folha, f) => {const r = FB[folha].q[f]; return Math.max(r[4], r[2] - r[4]) * sc[folha];};
  const frente = f => {const r = FB.presa.q[f]; return (r[2] - r[4]) * sc.presa;};   // do meio do lobo ate o focinho (olhando para a direita)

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
  // o bau que ele larga (recortado do quadro 15 da folha): fica no chao depois que o lobo vai embora
  function bau(c, x, y) {const b = FB.presa.bau, im = IMG.presa; if (!b || !im.complete) return; const s = sc.presa;
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im._bmp || im, b[0], b[1], b[2], b[3], x + b[4] * s, y + b[5] * s, b[2] * s, b[3] * s); c.restore();}

  const PASSOS = new Set();
  const FINP = window.FINP = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; for (const f of PASSOS) f(); const F = e.fin, agora = performance.now();
      if (F.bau) bau(c, F.bau.x, F.bau.y);
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const tremido = (h > 0 ? Math.sin(agora / 22) * 4 * h : 0) + (F.tr ? Math.sin(agora / 38) * F.tr : 0);
      const x = e.x + (F.jx || 0), y = e.y + (F.jy || 0), lift = F.lift || 0, a = e.alpha == null ? 1 : e.alpha;
      sombra(c, x, y, 120 * Math.max(.5, 1 - lift / 300), a);
      const resp = F.rapido || h > .05 ? 1 : 1 + Math.sin(agora / 420) * .012;   // ofegante
      pose(c, F, 'presa', x + tremido, y - lift, a, resp);},
    aliado(c, a) {if (!sc) return; const F = a.fin, bino = a.quem === 'bino';
      if (bino) sombra(c, F.x, F.y, 60);   // so o Bino tem sombra (o Jux nao tem, historia)
      if (F.anda && typeof drawHero === 'function') {F._fa = null; drawHero(c, F.x, F.y, 2, {flip: F.anda > 0, anim: 'corrida', at: (performance.now() - F.t0) / 1000, bino}); return;}
      if (F.anim && typeof drawHero === 'function') {F._fa = null; drawHero(c, F.x, F.y, 2, {flip: true, anim: F.anim, at: (performance.now() - F.ta) / 1000, bino}); return;}
      const folha = bino ? 'bino' : 'jux';
      const resp = 1 + Math.sin(performance.now() / 280 + (bino ? 1.3 : 0)) * .012;
      pose(c, F, folha, F.x, F.y - (F.lift || 0), 1, resp);},
    props() {},
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.4, flashA); c.fillStyle = '#e6f4ff'; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {PASSOS.clear(); flashA = 0; if (window.FIN_ATIVO === 'presa') window.FIN_ATIVO = null;},
    async finaliza(e) {
      sc = escalas();
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) return false;
      window.FIN_ATIVO = 'presa';
      const fx = window.FXC && FXC.on ? FXC : null;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const neve = (x, y, n, f) => {if (fx) fx.poChao(x, y, n, f || .7);};
      // vozes (assets/voz): duracao em ms. Lobo = AivisSpeech; Jux e Bino = gravacoes do usuario (tools/voz_fin_presa.py)
      const DUR = {fin_pre_1_presa: 3370, fin_pre_2_presa: 4916, fin_pre_3_bino: 529, fin_pre_4_jux: 928, fin_pre_5_jux: 1792, fin_pre_6_jux: 816, fin_pre_7_jux: 702, fin_pre_8_bino: 1127};   // voz do lobo: AivisSpeech ろてじん（長老ボイス）, tools/voz_fin_presa.py
      const fala = (A, txt, ms, grito, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], 350) : ms; if (A && window.falaLuta) falaLuta(A, txt, d + 650, voz ? {grito, voz} : {grito}); return espera(d);};
      const pensa = (txt, ms, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], ms) : ms;
        if (typeof ecoPensa === 'function') ecoPensa(txt, d + 400, 'Presa-Antiga', '#cfe6ff', true); if (voz && DUR[voz] && window.vozLuta) vozLuta(voz); return espera(d);};
      const move = (ms, passo, ease) => {const o = {p: 0}; const pr = tween(o, 'p', 1, ms, ease || eio); const f = () => passo(o.p); PASSOS.add(f); return pr.then(() => {PASSOS.delete(f); passo(1);});};
      const C0 = typeof cam0 === 'function' ? cam0() : (typeof CAM === 'object' ? {zoom: CAM.zoom, cx: CAM.cx, cy: CAM.cy} : null);
      // k = quanto a camera centraliza no ponto (0,5 = meio caminho; no corte da corrente vai quase inteiro)
      const zoom = (z, x, y, ms, k) => {if (!C0) return; ms = ms || 280; k = k || .5;
        tween(CAM, 'cx', C0.cx + (x - C0.cx) * k, ms, eo); tween(CAM, 'cy', C0.cy + (y - C0.cy) * k, ms, eo); tween(CAM, 'zoom', C0.zoom * z, ms, eo);};
      const zoomVolta = ms => {if (!C0) return; ms = ms || 800; tween(CAM, 'cx', C0.cx, ms, eio); tween(CAM, 'cy', C0.cy, ms, eio); tween(CAM, 'zoom', C0.zoom, ms, eio);};
      // os lobos do bando somem junto (a cena e so dele)
      for (const o of (typeof ENEMIES !== 'undefined' ? ENEMIES : [])) if (o !== e && !o.dead) {o.morrendo = true; tween(o, 'alpha', 0, 600).then(() => {o.dead = true; o.morrendo = false;});}

      e.fin = {f: 0, jx: 0, jy: 0, hit: 0, lift: 0, tr: 0}; e.alpha = 1;
      J.fin = {f: 0, x: J.x - (J.lunge || 0), y: J.y}; const jx0 = J.fin.x, jy0 = J.fin.y;
      let bx0 = 0; if (B) {B.fin = {f: 0, x: B.x - (B.lunge || 0), y: B.y}; bx0 = B.fin.x;}
      const liga = (A, f) => {if (A && A.fin) A.fin.f = f;};
      const anim = (A, n) => {if (A && A.fin) {A.fin.anim = n; A.fin.ta = performance.now();}};
      const vai = (A, x, ms, ease) => {if (!A || !A.fin) return Promise.resolve(); A.fin.anda = x < A.fin.x ? 1 : -1; A.fin.t0 = performance.now();
        return tween(A.fin, 'x', x, ms, ease || eio).then(() => {if (A.fin) A.fin.anda = 0;});};
      if (typeof banner === 'function') banner('Finalização!');

      // VERSAO 2 (2026-12-01, 'o Bino fica na frente da animacao toda, ele pula e nao tem animacao, nao da pra ver o Jux partindo a
      // corrente, o Jux e o Bino nao falam nada'): o Bino vai para TRAS do Jux, o Jux anda sozinho ate o lobo com a folha nova
      // (ref/finalizacao_presa/jux.png: guarda, segura, abaixa a espada, anda, golpe em 3 quadros, ajoelha, acena) e as falas gravadas
      // quadros do Jux (folha nova): 0 guarda, 1 segura para tras, 2 abaixa a espada, 3 calmo, 4-5 andando, 6 ergue, 7 golpe, 8 fim do
      // golpe, 9 endireita, 10 abaixando, 11 ajoelhado com a mao, 12 sorriso, 13 levantando, 14 aceno de cabeca, 15 tchau
      // anda de verdade (passo a passo, quadros 4 e 5), sem deslizar um desenho parado
      const anda = (A, x, ms) => {const x0 = A.fin.x, t0 = performance.now();
        return move(ms, p => {A.fin.x = x0 + (x - x0) * p; A.fin.f = p >= 1 ? 3 : 4 + Math.floor((performance.now() - t0) / 240) % 2;}, p => p);};
      const yJ = jy0, sy = yJ - e.y;
      const meioL = () => e.x + e.fin.jx;
      // PEGADAS NA NEVE (2026-12-01, 'falta as pegadas deles, do lobo e dos personagens, da imersao'): as mesmas marcas da luta
      // (PEGADAS / pegadas_luta.js, desenhadas no chao por desenhaPegadas): pata do lobo e bota do Jux e do Bino, a cada passo,
      // por onde cada um anda nesta cena. No ar (salto) nao marca; o lobo some na toca deixando o rastro ate la
      const rastro = (() => {if (typeof PEGADAS === 'undefined' || !Array.isArray(PEGADAS)) return null;
        const quem = [{get: () => e.fin && e.alpha > .25 && (e.fin.lift || 0) < 4 ? [e.x + e.fin.jx, e.y + e.fin.jy] : null, tipo: 'pata', esc: 1.45},
          {get: () => J.fin && (J.fin.lift || 0) < 4 ? [J.fin.x, J.fin.y] : null, tipo: 'bota', esc: 1},
          {get: () => B && B.fin && (B.fin.lift || 0) < 4 ? [B.fin.x, B.fin.y] : null, tipo: 'bota', esc: 1}];
        return () => {for (const r of quem) {const pos = r.get(); if (!pos) {r.px = null; continue;}
          const [x, y] = pos; if (r.px == null) {r.px = x; r.py = y; r.d = 0; continue;}
          const dx = x - r.px, dy = y - r.py, d = Math.hypot(dx, dy); r.px = x; r.py = y;
          if (d <= 0 || d > 120) continue; r.d += d;
          if (r.d > (r.tipo === 'pata' ? 52 : 44) * r.esc) {r.d = 0;   // passos mais espacados (o rastro ficava uma fileira grudada)
            if (PEGADAS.length >= 90) PEGADAS.shift();
            PEGADAS.push({tipo: r.tipo, x, y: y + 2, v: (Math.random() * 4) | 0, esq: dx < 0, esc: r.esc});}}};})();
      if (rastro) PASSOS.add(rastro);

      // 1) ele nao cai: ofegante, a corrente roxa brilha, e uiva com raiva. O Jux em guarda
      liga(J, 0);
      e.fin.tr = .8; S('presa_rosna', .9); S('skoll_correntes', .4); await espera(700);
      if (B) await fala(B, '…Lá vem.', 600, false, 'fin_pre_3_bino');
      e.fin.f = 1; e.fin.tr = 1.6; S('presa_uivo', 1); if (typeof shake !== 'undefined') shake = Math.max(shake, 5); await espera(1300); e.fin.tr = 0;
      e.fin.f = 0;

      // 2) o Bino corre para a frente; o Jux ergue o braco e segura ele. O Bino vai para TRAS do Jux (nao cobre mais a cena)
      if (B) {S('bino_whoosh', .4); const ida = vai(B, bx0 - 60, 380, eo); await espera(160);
        liga(J, 1); fala(J, 'Espera, Bino.', 900, false, 'fin_pre_4_jux'); await ida; liga(B, 0); await espera(700);
        const xBt = jx0 + lado('jux', 3) + lado('bino', 6) * .6 + 10, yBt = jy0 - 14;
        await Promise.all([vai(B, xBt, 750, eio), tween(B.fin, 'y', yBt, 750, eio)]); liga(B, 6);}
      else {liga(J, 1); await fala(J, 'Espera, Bino.', 900, false, 'fin_pre_4_jux');}

      // 3) o Jux abaixa a espada e anda sozinho ate o meio do campo
      liga(J, 2); S('caco_pequeno', .25); await espera(420); liga(J, 3); await espera(200);
      const xMeio = jx0 - Math.max(90, (jx0 - meioL()) * .35);
      await anda(J, xMeio, 1100);
      zoom(1.12, (meioL() + J.fin.x) / 2, yJ - 110, 700);
      await fala(J, 'A gente não é inimigo.', 1600, false, 'fin_pre_5_jux');
      await espera(250);

      // 4) o BOTE: agacha, salta e freia na neve bem na frente do Jux, que nao se mexe
      e.fin.f = 2; S('presa_rosna', .7); await espera(420);
      const para = J.fin.x - lado('jux', 3) * .5 - 16 - frente(4);   // o focinho fica a um palmo do Jux
      const dist = Math.max(60, para - e.x);
      e.fin.f = 3; S('presa_investida', .9); S('whoosh', .8);
      await move(340, p => {e.fin.jx = dist * .9 * p; e.fin.jy = sy * p; e.fin.lift = Math.sin(Math.PI * p) * 50;}, p => p * p);
      e.fin.lift = 0; e.fin.f = 4; e.fin.hit = .3; S('neve_pancada', .9); S('queda', .5); neve(meioL() + frente(4) * .6, yJ, 14, 1);
      zoom(1.25, (meioL() + J.fin.x) / 2, yJ - 110, 240);
      await move(260, p => {e.fin.jx = dist * (.9 + .1 * p);}, eo);
      await espera(450);

      // 5) cheira o Jux e percebe: ele nao tem sombra
      e.fin.f = 5; S('presa_rosna', .25); await espera(900);
      e.fin.f = 6; await espera(300);
      await pensa('…Forte. E sem sombra.', 2400, 'fin_pre_1_presa');

      // 6) senta e mostra a corrente. O Jux chega perto e CORTA a corrente de cima para baixo (zoom forte nos dois)
      e.fin.f = 7; S('skoll_correntes', .35); await espera(700);
      const xCorte = meioL() + frente(7) + lado('jux', 7) * .42;
      if (J.fin.x > xCorte + 8) await anda(J, xCorte, Math.min(700, (J.fin.x - xCorte) * 9));
      await fala(J, 'Não se mexe.', 800, false, 'fin_pre_6_jux');
      zoom(1.75, (meioL() + J.fin.x) / 2, yJ - 95, 450, .9); await espera(450);   // 2026-12-01: 'nao da pra ver o Jux partindo a corrente'
      liga(J, 6); S('magia_gelo', .5); await espera(520);
      liga(J, 7); S('whoosh', .9); await espera(90);
      S('corte', 1); S('skoll_correntes', 1); S('caco_pequeno', .7); flashA = .22; e.fin.f = 8; e.fin.hit = .4;
      if (typeof shake !== 'undefined') shake = Math.max(shake, 4);
      await espera(160); liga(J, 8); S('gelo_quebra2', .5); await espera(900);
      liga(J, 9); await espera(500);
      zoom(1.2, (meioL() + J.fin.x) / 2, yJ - 110, 700);

      // 7) ele se levanta, se sacode e uiva livre; o Jux se ajoelha e estende a mao
      // de pe ele e mais comprido que sentado: recua um pouco ao levantar para nao entrar no Jux
      const xSac = Math.min(e.fin.jx, J.fin.x - lado('jux', 9) * .5 - 22 - frente(9) - e.x);
      e.fin.f = 9; e.fin.tr = 3; S('neve_pancada', .6); S('whoosh2', .5);
      tween(e.fin, 'jx', xSac, 240, eo); neve(meioL(), yJ, 16, .9); await espera(800); e.fin.tr = 0;
      e.fin.f = 10; S('presa_uivo', .9); await espera(900);
      liga(J, 10); await espera(260); liga(J, 11); await espera(700); liga(J, 12); await espera(600);

      // 8) vai ate a toca (sai pela esquerda) e volta com o bau do Capitao na boca; larga o bau na frente do Jux
      const x0 = e.fin.jx; e.fin.rapido = true; let t0 = performance.now();
      await move(1100, p => {e.fin.f = [12, 15][Math.floor((performance.now() - t0) / 260) % 2]; e.fin.jx = x0 - 520 * p; if (p > .55) e.alpha = Math.max(0, 1 - (p - .55) / .45);});
      e.alpha = 0; await espera(600);
      const xBau = Math.min(x0 - 40, J.fin.x - lado('jux', 12) * .55 - 26 - frente(14) - e.x); t0 = performance.now(); S('pedras', .25);
      await move(1300, p => {e.fin.f = 13; e.fin.jx = x0 - 520 + (xBau - x0 + 520) * p; e.fin.lift = Math.abs(Math.sin((performance.now() - t0) / 170)) * 3; e.alpha = Math.min(1, p / .35);}, p => 1 - (1 - p) * (1 - p));
      e.fin.lift = 0; e.alpha = 1; e.fin.rapido = false;
      e.fin.f = 14; S('queda', .45); await espera(250); S('caco_pequeno', .3); neve(meioL() + frente(14) * .7, yJ, 6, .5);
      e.fin.bau = {x: e.x + e.fin.jx, y: e.y + e.fin.jy};
      await espera(400);
      await pensa('Leve o que é do goblin. E deixe meus filhotes dormirem.', 3200, 'fin_pre_2_presa');
      liga(J, 13); await espera(380); liga(J, 3); await espera(200);
      liga(J, 14); await fala(J, 'Combinado.', 700, false, 'fin_pre_7_jux'); await espera(350);
      liga(J, 3);

      // 9) ele vira e vai embora; o Jux acena, o Bino comenta
      e.fin.f = 15; await espera(450);
      e.fin.rapido = true; const x1 = e.fin.jx; t0 = performance.now();
      const sai = move(1600, p => {e.fin.f = [15, 12][Math.floor((performance.now() - t0) / 280) % 2]; e.fin.jx = x1 - 620 * p; if (p > .4) e.alpha = Math.max(0, 1 - (p - .4) / .6);});
      await espera(350); liga(J, 15); await sai;
      e.fin.rapido = false; e.alpha = 0;
      zoomVolta(900);
      if (B) await fala(B, '…Lobo bom.', 1100, false, 'fin_pre_8_bino');
      await espera(500); liga(J, 3);

      // volta ao normal (o rastro continua marcando a volta de cada um para o lugar)
      const voltaA = A => {if (!A || !A.fin) return null; return Promise.all([vai(A, A.x, 700, eio), tween(A.fin, 'y', A.y, 700, eio)]);};
      await Promise.all([voltaA(J), voltaA(B)].filter(Boolean));
      if (rastro) PASSOS.delete(rastro);
      if (C0) {CAM.zoom = C0.zoom; CAM.cx = C0.cx; CAM.cy = C0.cy;}
      J.fin = null; if (B) B.fin = null; J.lunge = 0; J.ly = 0; if (B) {B.lunge = 0; B.ly = 0;}
      window.FIN_ATIVO = null;
      return true;}
  };
})();
