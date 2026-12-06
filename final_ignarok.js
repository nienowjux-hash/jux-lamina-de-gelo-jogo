/* FINALIZACAO DO IGNAROK NA PROPRIA LUTA (2026-12-01, FICHA_IGNAROK_FINAL.md). Mesmo esquema do final_presa.js.
   Folhas: ref/finalizacao_ignarok/ignarok.png (4x4) + o Jux da mesma pasta (4x4) -> tools/cut_final_ignarok.py
   -> final_ignarok_sprites.js (window.JUX_FIN_IGN). Vale quando window.FIN_ATIVO === 'ignarok'. O Bino usa as animacoes da luta.
   Com a vida zerada ele ergue os punhos para esmagar o altar; o Bino acerta o joelho, ele cai ajoelhado; o Jux salta e crava a
   espada no coracao de fogo; o gelo corre pelo corpo, ele congela, racha, desmorona e afunda na fenda (uma brasa ainda acesa).
   O Jux termina de joelhos com a espada fincada: e o comeco da cutscene "O preco" (FICHA_CAP2_PRECO.md).
   Sem efeitos desenhados por codigo: so as folhas, fluidez, zoom, tremor, clarao fraco, sons, vozes e pegadas. */
'use strict';
(function () {
  const FB = window.JUX_FIN_IGN; if (!FB) return;
  let chq = null;   // escala e ancora da folha do golpe (medidas na hora, no desenho da luta)
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;
    if (FB[k].meio) {IMG[k + '_meio'] = new Image(); IMG[k + '_meio'].src = FB[k].meio.atlas;}}
  // (2026-12-06) folhas ja decodificadas (ImageBitmap) para a finalizacao nao engasgar; as que entram depois ganham o mesmo no primeiro desenho
  setTimeout(() => {for (const k in IMG) if (IMG[k] && IMG[k].decode && !IMG[k]._bmp) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});}, 0);
  // 2026-12-01 ('tem que fazer uma animacao do Bino batendo nas pernas dele, derrubando ele'): folha com os DOIS juntos
  // (ref/finalizacao_ignarok/choque.png -> tools/cut_final_ignarok_choque.py): cada quadro inteiro (golem + Bino), ancorado no calcanhar
  // de tras do golem; e o golem sozinho do 1o e do ultimo quadro (para entrar e sair da folha)
  const CQ = window.JUX_FIN_IGN_CHQ || null;
  if (CQ) for (const k of ['cheio', 'golem']) {IMG['chq_' + k] = new Image(); IMG['chq_' + k].src = CQ[k].atlas;}
  if (CQ && CQ.cheio.meio) {IMG.chq_meio = new Image(); IMG.chq_meio.src = CQ.cheio.meio.atlas;}
  // 2026-12-01 ('ainda nao ta fluida, faz aquela magica'): entre um quadro e o PROXIMO toca os quadros do meio (tools/interpola.py),
  // cada um se misturando com o seguinte -- o movimento fica continuo em vez de trocar de desenho
  // passo(desenha, de, para, p, M): desenha(tipo, i, alpha); tipo 'q' = quadro da folha, 'm' = quadro do meio i do par de -> de+1
  function passo(desenha, de, para, p, M) {
    const S = [['q', de]]; for (let i = 0; i < M; i++) S.push(['m', i]); S.push(['q', para]);
    const pos = Math.min(S.length - 1, Math.max(0, p) * (S.length - 1)), i0 = Math.floor(pos), fr = pos - i0;
    // cada passo e um desenho limpo (sem misturar dois: a mistura deixava o boneco duplicado e borrado)
    const i = fr > .5 && S[i0 + 1] ? i0 + 1 : i0; desenha(S[i][0], S[i][1], 1);}
  let flashA = 0, sc = null;
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  const ESPELHA = {ignarok: false, jux: true};
  // 2026-12-01 ('tem que ser um pouquinho mais fluido'): os quadros grandes do golem se misturam mais devagar (o gelo correndo pelo corpo
  // e o desmoronar ficam continuos); F.fusao troca na hora (o congelar usa uma mistura bem longa)
  const FUSAO = {ignarok: 280, jux: 170};

  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  // area (px opacos) de um desenho: para o golem de pe na luta e o golem agachado da folha terem o MESMO tamanho de corpo
  function area(desenha) {const W = 2400, H = 2000, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, W, H).data; let n = 0;
    for (let i = 3; i < d.length; i += 16) if (d[i] > 60) n++; return n;}
  // 2026-12-01 ('o Ignarok fica muito pequeno, tem que manter o tamanho da luta'): antes media o desenho da fase 2 ANTES da imagem dele
  // carregar (a luta comeca na fase 1) e caia num tamanho padrao menor. Agora mede o desenho que esta na tela (o tipo atual) e iguala
  // pela area do corpo (a pose agachada da folha e mais baixa e mais larga que a de pe da luta)
  function escalas(e) {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    let s = 0; const DI = (typeof DESENHO_INIM !== 'undefined') && (DESENHO_INIM[e.tipo] || DESENHO_INIM.ignarok_chefe);
    if (DI) {const ab = area(k => DI[0](k, 1200, 1800, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 0}));
      const af = area(k => {const r = FB.ignarok.q[0]; k.drawImage(IMG.ignarok, r[0], r[1], r[2], r[3], 1200 - r[4], 1800 - r[5], r[2], r[3]);});
      if (ab > 500 && af > 50) s = Math.sqrt(ab / af);}
    if (!s) s = 538 / FB.ignarok.ref;
    return {jux: (hj || 190) / FB.jux.ref, ignarok: s};}
  const lado = (folha, f) => {const r = FB[folha].q[f]; return Math.max(r[4], r[2] - r[4]) * sc[folha];};
  const frente = f => {const r = FB.ignarok.q[f]; return (r[2] - r[4]) * sc.ignarok;};   // do meio do golem ate a frente (direita)

  function quadro(c, folha, f, x, y, s, alpha, sy) {const D = FB[folha], r = D.q[f], im = IMG[folha]; if (!r || !im.complete) return;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(x, y); c.scale(ESPELHA[folha] ? -s : s, s * (sy || 1));
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}
  function pose(c, F, folha, x, y, alpha, sy) {const agora = performance.now(), chave = folha + ':' + F.f;
    if (F._fa !== chave) {F._ant = F.rapido ? null : F._fa; F._tt = agora; F._fa = chave;}
    const k = F._ant ? Math.min(1, (agora - F._tt) / (F.fusao || FUSAO[folha] || 120)) : 1;
    const al0 = alpha == null ? 1 : alpha;
    if (k < 1) {const [fo, ff] = F._ant.split(':'), M = FB[folha].meio, im = IMG[folha + '_meio'];
      if (fo === folha && +ff === F.f - 1 && M && im && im.complete && M.q[+ff] && M.q[+ff].length) {
        passo((tp, i, a) => {if (tp === 'q') quadro(c, folha, i, x, y, sc[folha], al0 * a, sy);
          else {const r = M.q[+ff][i]; c.save(); c.globalAlpha = al0 * a; c.translate(x, y); c.scale(ESPELHA[folha] ? -sc[folha] : sc[folha], sc[folha] * (sy || 1));
            c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}},
          +ff, F.f, k, M.n);
        return;}
      quadro(c, fo, +ff, x, y, sc[fo], al0 * (1 - k) * .85, sy);}
    quadro(c, folha, F.f, x, y, sc[folha], al0, sy);}
  function sombra(c, x, y, rx, a) {c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.ellipse(x, y + 4, rx, rx * .17, 0, 0, 7); c.fill(); c.restore();}

  const PASSOS = new Set();
  const FINI = window.FINI = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; for (const f of PASSOS) f(); const F = e.fin, agora = performance.now();
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const tremido = (h > 0 ? Math.sin(agora / 22) * 5 * h : 0) + (F.tr ? Math.sin(agora / 38) * F.tr : 0);
      const x = e.x + (F.jx || 0), y = e.y + (F.jy || 0), a = e.alpha == null ? 1 : e.alpha, af = F.afunda || 0;
      if (!af) sombra(c, x, y, 150, a);
      const resp = F.rapido || h > .05 ? 1 : 1 + Math.sin(agora / 420) * .01;
      // afundando na fenda: so o que fica acima do chao aparece (o chao "engole" o monte de pedras)
      // 2026-12-01 ('parece que ele tem pernas de anao, as pernas dentro do chao'): os quadros de pe da folha nova vieram atarracados.
      // Enquanto ele esta DE PE (rugindo, erguendo os punhos, levando o golpe) o desenho e o da propria luta (F.bat = quadro da folha
      // da luta: null = parado respirando); a folha da finalizacao entra quando ele cai de joelhos, numa mistura suave
      const DI = (typeof DESENHO_INIM !== 'undefined') && (DESENHO_INIM[e.tipo] || DESENHO_INIM.ignarok_chefe);
      const luta = (q, al) => {if (!DI) return; c.save(); c.globalAlpha = al; DI[0](c, x + tremido, y, DI[1], {t: agora / 1000, glow: 0, flash: 0, lg: 0, q}); c.restore();};
      const golpe = (nome, f, al) => {const D = CQ[nome], r = D.q[f], im = IMG['chq_' + nome]; if (!r || !im.complete || !chq) return;
        c.save(); c.globalAlpha = al; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.translate(e.x + chq.heel + tremido, y); c.scale(chq.s, chq.s);
        c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();};
      if (F.chq != null) {const ant = F._chqAnt; if (ant != null && ant !== F.chq) {F._chqT = agora; F._chqDe = ant;} F._chqAnt = F.chq;
        // sem quadros do meio para esta troca (a pose muda inteira): mistura CURTA, para nao aparecer dois Binos ao mesmo tempo
        const Mq = CQ.cheio.meio && F._chqDe != null && CQ.cheio.meio.q[F._chqDe], semMeio = !(Mq && Mq.length && F._chqDe === F.chq - 1);
        const kk = F._chqDe != null ? Math.min(1, (agora - F._chqT) / (semMeio ? Math.min(F.chqFusao || 170, 100) : (F.chqFusao || 170))) : 1;
        // entrando na folha: o golem da luta some aos poucos por baixo (sem troca seca)
        if (F._ultBat !== undefined) {if (F._fimBat == null) F._fimBat = agora; const kb = Math.min(1, (agora - F._fimBat) / 260); if (kb < 1) luta(F._ultBat, a * (1 - kb)); else F._ultBat = undefined;}
        const M = CQ.cheio.meio, im = IMG.chq_meio;
        if (kk < 1 && F._chqDe === F.chq - 1 && M && im && im.complete && M.q[F._chqDe] && M.q[F._chqDe].length) {const de = F._chqDe;
          passo((tp, i, al) => {if (tp === 'q') golpe('cheio', i, a * al);
            else {const r = M.q[de][i]; c.save(); c.globalAlpha = a * al; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
              c.translate(e.x + chq.heel + tremido, y); c.scale(chq.s, chq.s); c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}},
            de, F.chq, kk, M.n);
          return;}
        if (kk < 1) golpe('cheio', F._chqDe, a * (1 - kk) * .85);
        golpe('cheio', F.chq, a); return;}
      if (F.chqG != null) {golpe('golem', F.chqG, a); F._ultG = F.chqG; F._fimG = null; return;}
      if (F._ultG != null) {if (F._fimG == null) F._fimG = agora; const kg = Math.min(1, (agora - F._fimG) / 380); if (kg < 1) golpe('golem', F._ultG, a * (1 - kg)); else F._ultG = null;}
      if (F.bat !== undefined) {luta(F.bat, a); F._ultBat = F.bat; F._fimBat = null; return;}
      let k = 1;
      if (F._ultBat !== undefined) {if (F._fimBat == null) F._fimBat = agora; k = Math.min(1, (agora - F._fimBat) / 320); if (k < 1) luta(F._ultBat, a * (1 - k));}
      if (af > 0) {c.save(); c.beginPath(); c.rect(x - 3000, y - 4000, 6000, 4002); c.clip();}
      pose(c, F, 'ignarok', x + tremido, y + af, a * k, resp);
      if (af > 0) c.restore();},
    aliado(c, a) {if (!sc) return; const F = a.fin, bino = a.quem === 'bino'; if (F.oculto) return;   // o Bino dentro da folha do golpe
      if (bino) sombra(c, F.x, F.y, 60);   // so o Bino tem sombra (o Jux nao tem, historia)
      if (F.anda && typeof drawHero === 'function') {F._fa = null; drawHero(c, F.x, F.y, 2 * (F.esc || 1), {flip: F.anda > 0, anim: 'corrida', at: (performance.now() - F.t0) / 1000, bino}); return;}
      if ((F.anim || bino) && typeof drawHero === 'function') {F._fa = null; drawHero(c, F.x, F.y, 2 * (F.esc || 1), {flip: true, anim: F.anim || 'parado', at: F.at != null ? F.at : (performance.now() - (F.ta || 0)) / 1000, bino}); return;}
      const resp = 1 + Math.sin(performance.now() / 280) * .012;
      pose(c, F, 'jux', F.x, F.y - (F.lift || 0), 1, F.lift > 2 ? 1 : resp);},
    props() {},
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.4, flashA); c.fillStyle = flashA > .3 ? '#fff0d0' : '#e6f4ff'; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {PASSOS.clear(); flashA = 0; if (window.FIN_ATIVO === 'ignarok') window.FIN_ATIVO = null;},
    async finaliza(e) {
      sc = escalas(e);
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) return false;
      window.FIN_ATIVO = 'ignarok';
      const fx = window.FXC && FXC.on ? FXC : null;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const neve = (x, y, n, f) => {if (fx) fx.poChao(x, y, n, f || .7);};
      // vozes (assets/voz): Jux e Bino = gravacoes do usuario; Ignarok = voz propria (tools/voz_fin_ignarok.py), so em legenda ate a escolha
      const DUR = {fin_ign_1_ignarok: 1338, fin_ign_5_ignarok: 1690, fin_ign_2_jux: 1141, fin_ign_3_bino: 675, fin_ign_4_jux: 554, fin_ign_6_jux: 760};
      const fala = (A, txt, ms, grito, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], 350) : ms; if (A && window.falaLuta) falaLuta(A, txt, d + 650, DUR[voz] ? {grito, voz} : {grito}); return espera(d);};
      // o Ignarok fala em legenda laranja (como na luta: 'GELO... QUEBRA.'), agora com a voz dele quando existir
      const ruge = (txt, ms, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], ms) : ms;
        if (typeof ecoPensa === 'function') ecoPensa(txt, d + 400, 'Ignarok', '#ffa040', true); if (voz && DUR[voz] && window.vozLuta) vozLuta(voz); return espera(d);};
      const move = (ms, passo, ease) => {const o = {p: 0}; const pr = tween(o, 'p', 1, ms, ease || eio); const f = () => passo(o.p); PASSOS.add(f); return pr.then(() => {PASSOS.delete(f); passo(1);});};
      const C0 = typeof cam0 === 'function' ? cam0() : (typeof CAM === 'object' ? {zoom: CAM.zoom, cx: CAM.cx, cy: CAM.cy} : null);
      const zoom = (z, x, y, ms, k) => {if (!C0) return; ms = ms || 280; k = k || .5;
        tween(CAM, 'cx', C0.cx + (x - C0.cx) * k, ms, eo); tween(CAM, 'cy', C0.cy + (y - C0.cy) * k, ms, eo); tween(CAM, 'zoom', C0.zoom * z, ms, eo);};
      const zoomVolta = ms => {if (!C0) return; ms = ms || 800; tween(CAM, 'cx', C0.cx, ms, eio); tween(CAM, 'cy', C0.cy, ms, eio); tween(CAM, 'zoom', C0.zoom, ms, eio);};
      const treme = v => {if (typeof shake !== 'undefined') shake = Math.max(shake, v);};
      for (const o of (typeof ENEMIES !== 'undefined' ? ENEMIES : [])) if (o !== e && !o.dead) {o.morrendo = true; tween(o, 'alpha', 0, 600).then(() => {o.dead = true; o.morrendo = false;});}

      e.fin = {f: 4, bat: null, jx: 0, jy: 0, hit: 0, tr: 0, afunda: 0}; e.alpha = 1; e.glow = 0;
      J.fin = {f: 0, x: J.x - (J.lunge || 0), y: J.y, anim: 'parado', ta: performance.now()}; const jx0 = J.fin.x, jy0 = J.fin.y;
      let bx0 = 0, by0 = 0; if (B) {B.fin = {f: 0, x: B.x - (B.lunge || 0), y: B.y, anim: 'parado', ta: performance.now()}; bx0 = B.fin.x; by0 = B.fin.y;}
      const liga = (A, f) => {if (A && A.fin) {A.fin.f = f; A.fin.anim = null;}};
      const anim = (A, n) => {if (A && A.fin) {A.fin.anim = n; A.fin.ta = performance.now(); A.fin.at = null;}};
      // ate onde um desenho vai para a esquerda (px, a partir do ponto dele) -- para o martelo do Bino bater no pe do golem
      const borda = (desenha, dir) => {try {const W = 1600, cv = document.createElement('canvas'); cv.width = W; cv.height = 900; const k = cv.getContext('2d'); desenha(k);
        const d = k.getImageData(0, 0, W, 900).data; if (dir < 0) {for (let x = 0; x < W; x++) for (let y = 0; y < 900; y += 2) if (d[(y * W + x) * 4 + 3] > 60) return 800 - x;}
        else {for (let x = W - 1; x >= 0; x--) for (let y = 0; y < 900; y += 2) if (d[(y * W + x) * 4 + 3] > 60) return x - 800;}} catch (err) {} return 0;};
      const vai = (A, x, ms, ease) => {if (!A || !A.fin) return Promise.resolve(); A.fin.anda = x < A.fin.x ? 1 : -1; A.fin.t0 = performance.now();
        return tween(A.fin, 'x', x, ms, ease || eio).then(() => {if (A.fin) A.fin.anda = 0;});};
      // PEGADAS NA NEVE: as botas do Jux e do Bino por onde andam nesta cena (as mesmas marcas da luta)
      const rastro = (() => {if (typeof PEGADAS === 'undefined' || !Array.isArray(PEGADAS)) return null;
        const quem = [{get: () => J.fin && (J.fin.lift || 0) < 4 ? [J.fin.x, J.fin.y] : null},
          {get: () => B && B.fin ? [B.fin.x, B.fin.y] : null}];
        return () => {for (const r of quem) {const pos = r.get(); if (!pos) {r.px = null; continue;}
          const [x, y] = pos; if (r.px == null) {r.px = x; r.py = y; r.d = 0; continue;}
          const dx = x - r.px, dy = y - r.py, d = Math.hypot(dx, dy); r.px = x; r.py = y;
          if (d <= 0 || d > 120) continue; r.d += d;
          if (r.d > 44) {r.d = 0; if (PEGADAS.length >= 90) PEGADAS.shift();
            PEGADAS.push({tipo: 'bota', x, y: y + 2, v: (Math.random() * 4) | 0, esq: dx < 0, esc: 1});}}};})();
      // 2026-12-01 (teste): o chao do altar e pedra com magma, nao neve -- as botas ficavam como uma fileira branca no chao de pedra.
      // Aqui so marca se o chao da luta for de neve
      if (rastro && window.FXC && FXC.chaoAtual && FXC.chaoAtual() === 'neve') PASSOS.add(rastro);
      if (typeof banner === 'function') banner('Finalização!');

      // 1) ele nao cai: ruge e ergue os dois punhos para esmagar o altar (desenho da luta, de pe)
      e.fin.tr = 1.2; S('ignarok_rugido', 1); treme(8); await espera(500);
      await ruge('QUEIMA… TUDO!', 1600, 'fin_ign_1_ignarok'); e.fin.tr = 0;
      e.fin.bat = 4; S('ignarok_rosna', .9); S('pedras', .5); e.fin.tr = 1.2; zoom(1.08, e.x, e.y - 160, 500);

      // 2) "Bino, as pernas!": o Bino corre ate o golem e a folha do golpe toca (os dois juntos): marreta na perna da frente, giro,
      // marreta na outra perna, as pernas cedem e o Ignarok cai de joelhos; o Bino pula para tras
      fala(J, 'Bino, as pernas!', 1200, true, 'fin_ign_2_jux'); await espera(350);
      const DI = (typeof DESENHO_INIM !== 'undefined') && (DESENHO_INIM[e.tipo] || DESENHO_INIM.ignarok_chefe);
      if (CQ && DI && B) {
        // escala: o golem da folha (1o quadro, punhos erguidos) com a mesma area do golem da luta erguendo os punhos (quadro 4)
        const area = desenha => {const W = 1800, H = 1100, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const k = cv.getContext('2d');
          try {desenha(k);} catch (err) {return 0;} const d = k.getImageData(0, 0, W, H).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 60) n++; return n;};
        const ab = area(k => DI[0](k, 900, 1050, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 4}));
        const r0 = CQ.golem.q[0], ag = area(k => k.drawImage(IMG.chq_golem, r0[0], r0[1], r0[2], r0[3], 300, 300, r0[2], r0[3]));
        const s = ab > 0 && ag > 0 ? Math.sqrt(ab / ag) : 2.2;
        // o calcanhar de tras do golem da luta (a ancora da folha do golpe fica nele, para o golem nao pular de lugar)
        const heel = (() => {const W = 1800, H = 1100, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const k = cv.getContext('2d');
          DI[0](k, 900, 1050, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 4}); const d = k.getImageData(0, 0, W, H).data;
          let ym = 0; for (let y = H - 1; y > 0 && !ym; y--) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 60) {ym = y; break;}
          for (let x = 0; x < W; x++) {let n = 0; for (let y = ym - 14; y <= ym; y++) if (d[(y * W + x) * 4 + 3] > 60) n++; if (n > 3) return x - 900;} return -200;})();
        chq = {s, heel};
        // o Jux sai do caminho: o Bino da folha ocupa o espaco ate o lugar do Jux (antes os dois ficavam um em cima do outro)
        const xLivre = e.x + heel + ((CQ.bino15 || [255])[0] + 70) * s;
        if (J.fin.x < xLivre) vai(J, xLivre, 520, eo);
        // o Bino de verdade corre ate onde o Bino da folha comeca, e entao vira o da folha
        const b0 = CQ.bino0 || [245, 0], xB0 = e.x + heel + b0[0] * s;
        // o Bino da folha saiu um pouco maior que o da luta: o Bino de verdade cresce aos poucos enquanto corre (e encolhe de novo na volta),
        // para nao dar o 'pulo' de tamanho na troca
        const hbR = (() => {try {return mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true}));} catch (err) {return 0;}})();
        const escB = hbR > 0 ? Math.max(.8, Math.min(1.6, ((CQ.bino15 || [0, 0, 194])[2] * s) / hbR)) : 1;
        B.fin.esc = 1; tween(B.fin, 'esc', escB, 520, eo);
        S('bino_whoosh', .6); await Promise.all([vai(B, xB0, 520, eo), tween(B.fin, 'y', e.y + b0[1] * s, 520, eo)]);
        B.fin.oculto = true; e.fin._fimBat = null; e.fin.bat = undefined; e.fin.chq = 0;
        zoom(1.3, e.x + heel + 150 * s, e.y - 80 * s, 420, .8);
        // a camera nunca para durante o golpe: vai chegando devagar (1,3 -> 1,42) e cada pancada da um tranco (o 'travado' era a
        // tela inteira parada entre um desenho e outro)
        const camX = e.x + heel + 150 * s, camY = e.y - 80 * s;
        setTimeout(() => zoom(1.42, camX + 20, camY + 10, 3200, .82), 430);
        const tranco = () => {if (typeof CAM !== 'object') return; const z = CAM.zoom; CAM.zoom = z * 1.035; tween(CAM, 'zoom', z, 180, eo);};
        // [quadro, ms, o que acontece]
        // folha v2 (8 quadros): 0 corre, 1 arma o golpe, 2 ACERTA o joelho, 3 o joelho racha, 4 ACERTA o tornozelo, 5 ele tomba e o Bino
        // pula para tras, 6 de joelhos (o chao racha), 7 o Bino com a marreta no ombro. [quadro, ms, o que acontece, mistura ms]
        const SEQ = [[0, 300, null, 260], [1, 380, () => {S('bino_whoosh', 1);}, 330],
          [2, 420, () => {S('bino_golpe_forte', 1); S('impacto', .9); S('pedras', .8); treme(16); flashA = .12; e.fin.hit = .5; S('ignarok_rosna', .8); tranco();}, 120],
          [3, 420, () => {S('pedras', .6); S('bino_whoosh', .8);}, 360],
          [4, 420, () => {tranco(); S('bino_golpe_forte', 1); S('bino_rumble', .7); S('pedras', .9); treme(18); flashA = .12; e.fin.hit = .5;
            if (B) setTimeout(() => fala(B, '…Cai.', 700, false, 'fin_ign_3_bino'), 160);}, 120],
          [5, 480, () => {S('ignarok_rugido', .8); S('whoosh', .5);}, 380],
          [6, 650, () => {tranco(); S('ignarok_queda', 1); S('pedras', 1); treme(24); flashA = .08; neve(e.x + chq.heel + 200 * s, e.y, 20, 1.2);}, 300],
          [7, 520, null, 420]];
        for (const [f, ms, fn, fu] of SEQ) {e.fin.chqFusao = fu; e.fin.chq = f; if (fn) fn(); await espera(ms);}
        // sai da folha: o golem sozinho do ultimo quadro e o Bino de verdade no lugar do Bino da folha
        const b15 = CQ.bino15 || [255, -15];
        B.fin.x = e.x + heel + b15[0] * s; B.fin.y = e.y + Math.max(0, b15[1] * s); B.fin.oculto = false; anim(B, 'parado');
        // e ja volta para tras do Jux (o golem de joelhos da folha da finalizacao e mais largo e cobria o Bino parado ali)
        setTimeout(() => {if (!B.fin) return; anim(B, null); tween(B.fin, 'esc', 1, 650, eio);
          Promise.all([vai(B, jx0 + 150, 650, eio), tween(B.fin, 'y', jy0 - 20, 650, eio)]).then(() => {if (B.fin) anim(B, 'parado');});}, 120);
        B.fin.jaVoltou = true;
        e.fin.chq = null; e.fin.chqG = 1; await espera(260);
        // passa para a folha da finalizacao (de joelhos), numa mistura suave, SEM o golem pular de lugar: alinha o meio do corpo da
        // folha de joelhos com o da folha do golpe
        const calc = desenha => {const W = 1800, H = 1100, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const k = cv.getContext('2d'); desenha(k);
          // o MEIO do corpo (media das colunas com desenho): o calcanhar enganava (o punho apoiado no chao da folha de joelhos)
          const d = k.getImageData(0, 0, W, H).data; let sx = 0, n = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 120) {sx += x; n++;}
          return n ? sx / n - 900 : 0;};
        const rg = CQ.golem.q[1], xa = calc(k => {k.translate(900 + heel, 1050); k.scale(s, s); k.drawImage(IMG.chq_golem, rg[0], rg[1], rg[2], rg[3], -rg[4], -rg[5], rg[2], rg[3]);});
        const rk = FB.ignarok.q[4], xb = calc(k => {k.translate(900, 1050); k.scale(sc.ignarok, sc.ignarok); k.drawImage(IMG.ignarok, rk[0], rk[1], rk[2], rk[3], -rk[4], -rk[5], rk[2], rk[3]);});
        e.fin.jx = xa - xb;
        e.fin.chqG = null; e.fin.f = 4; e.fin.fusao = 380;
        zoom(1.12, e.x + 80, e.y - 120, 500); await espera(450);
      } else {
        // reserva (sem a folha do golpe): o golpe da luta
        e.fin.bat = 6; S('bino_golpe_forte', 1); treme(16); await espera(400); e.fin.bat = undefined; e.fin.f = 4; await espera(500);}
      // o Bino sai da frente: volta para tras do Jux
      // (bem atras e a direita: o Jux pousa perto do lugar dele no fim e os dois nao se cobrem)
      if (B && !B.fin.jaVoltou) {anim(B, null); if (B.fin.esc && B.fin.esc !== 1) tween(B.fin, 'esc', 1, 650, eio);
        await Promise.all([vai(B, jx0 + 150, 650, eio), tween(B.fin, 'y', jy0 - 20, 650, eio)]); anim(B, 'parado');}

      // 3) o coracao de fogo baixo e exposto: o Jux corre, salta e crava a espada nele
      const cor = FB.ignarok.cor || [0, -60];
      const xCor = e.x + e.fin.jx + cor[0] * sc.ignarok, yCor = e.y + e.fin.jy + cor[1] * sc.ignarok;
      zoom(1.3, (xCor + jx0) / 2, yCor - 20, 600, .7);
      const pt = (FB.jux.ponta || {})[5] || [200, -100];
      const yChao = e.y + 6;
      const xCrava = xCor - 6 + pt[0] * sc.jux;                       // o Jux olha para a esquerda: a ponta fica a esquerda dele
      const liftCrava = Math.max(0, yChao + pt[1] * sc.jux - yCor);   // altura para a ponta ficar na altura do coracao
      const xPulo = xCrava + 150;
      liga(J, 0); S('whoosh2', .5);
      // a corrida e a da propria luta (ciclo completo, mais fluido que os 2 quadros da folha)
      {const ms = Math.max(380, (J.fin.x - xPulo) * 2.2); await Promise.all([vai(J, xPulo, ms, p => p), tween(J.fin, 'y', yChao, ms, eio)]);}
      liga(J, 2); S('whoosh2', .3); await espera(160);
      liga(J, 3); S('whoosh', .9); S('salto', .5);
      {const x0 = J.fin.x;
        await move(330, p => {J.fin.x = x0 + (xCrava - x0) * p; J.fin.lift = liftCrava * Math.sin(Math.PI / 2 * p) + Math.sin(Math.PI * p) * 30; if (p > .6) J.fin.f = 4;}, p => p);}
      // CRAVA
      liga(J, 5); J.fin.lift = liftCrava; S('corte', 1); S('magia_gelo', .9); S('gelo_quebra', .8); flashA = .32; treme(12);
      e.fin.fusao = 380; e.fin.f = 5; e.fin.hit = .6; zoom(1.5, xCor, yCor - 10, 260, .85);
      fala(J, 'Esfria!', 700, true, 'fin_ign_4_jux');
      await espera(650);
      liga(J, 6);
      // o gelo corre pelas rachaduras de magma: o golem congela
      e.fin.fusao = 650; e.fin.f = 6; e.fin.tr = 1; S('ignarok_rosna', .8); S('caco_pequeno', .5); await espera(800);
      e.fin.f = 7; S('gelo_quebra2', .7); S('ignarok_rugido', .5); await espera(800);
      e.fin.f = 8; e.fin.tr = 0; S('gelo_quebra', .6); flashA = .15; await espera(700); e.fin.fusao = 300;

      // 4) o Jux puxa a espada e salta para tras; o golem congelado racha
      liga(J, 7); S('whoosh', .6); await espera(180);
      const xPouso = xCrava + 230;
      liga(J, 8);
      {const x0 = J.fin.x, l0 = J.fin.lift;
        await move(520, p => {J.fin.x = x0 + (xPouso - x0) * p; J.fin.lift = l0 * (1 - p) + Math.sin(Math.PI * p) * 60; if (p > .5) J.fin.f = 9;}, p => p);}
      J.fin.lift = 0; liga(J, 10); S('queda', .5); neve(J.fin.x, J.fin.y, 12, .9);
      zoom(1.15, (xCor + J.fin.x) / 2, e.y - 140, 700);
      await move(260, p => {J.fin.x = xPouso + 26 * p;}, eo);
      e.fin.f = 9; e.fin.hit = .4; S('gelo_quebra', 1); S('pedras', .7); treme(8); await espera(500);
      await ruge('…Ainda… não… acabou…', 2200, 'fin_ign_5_ignarok');

      // 5) desmorona em blocos e afunda na fenda (uma brasa ainda acesa)
      e.fin.f = 10; S('pedras', 1); S('caco_pequeno', .6); treme(10); await espera(450);
      e.fin.f = 11; S('ignarok_queda', 1); treme(16); neve(e.x, e.y, 20, 1.2); await espera(500);
      liga(J, 11); S('neve_pancada', .5);
      e.fin.f = 12; S('pedras', .8); await espera(550);
      e.fin.f = 13; treme(6); await espera(500);
      e.fin.f = 14; S('pedras', .5); await espera(450);
      e.fin.f = 15; await espera(300);
      move(1600, p => {e.fin.afunda = 60 * p; e.alpha = 1 - .7 * p;}, p => p * p);
      liga(J, 12); await espera(900);
      zoomVolta(1100);
      liga(J, 13); await espera(400);
      liga(J, 14); await espera(300);
      await fala(J, '…Acabou.', 900, false, 'fin_ign_6_jux');
      liga(J, 15); await espera(1300);
      e.alpha = 0;

      // volta ao normal (de pe, cada um no seu lugar; a cutscene "O preco" comeca depois da vitoria)
      const voltaA = A => {if (!A || !A.fin) return null; A.fin.anim = null; return Promise.all([vai(A, A.x, 700, eio), tween(A.fin, 'y', A.y, 700, eio)]);};
      await Promise.all([voltaA(J), voltaA(B)].filter(Boolean));
      if (rastro) PASSOS.delete(rastro);
      if (C0) {CAM.zoom = C0.zoom; CAM.cx = C0.cx; CAM.cy = C0.cy;}
      J.fin = null; if (B) B.fin = null; J.lunge = 0; J.ly = 0; if (B) {B.lunge = 0; B.ly = 0;}
      window.FIN_ATIVO = null;
      return true;}
  };
})();
