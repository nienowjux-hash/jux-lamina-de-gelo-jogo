/* FINALIZACAO DO CAPITAO DENTE-DE-FERRO NA PROPRIA LUTA (FICHA_CAPITAO_FINAL.md). Mesmo esquema do final_fenrir.js.
   Folhas: ref/finalizacao_capitao/*.png -> tools/cut_final_capitao.py -> final_capitao_sprites.js (window.JUX_FIN_CAP).
   Cada um ganha 'fin' e o desenho normal e trocado pelo quadro da folha (drawInimigo / itemAliado chamam FINC quando
   window.FIN_ATIVO === 'capitao'). Cena de humor, ninguem se machuca.
   REFEITO (2026-12-01, nota 0: "nao ta fluido, parece um monte de foto colada; o capitao ta extremamente pequeno"):
   - cada acao agora e uma folha de 8 quadros INTERMEDIARIOS tocada quadro a quadro (choque_1: chega, o Bino agarra o machado e ele
     puxa ate ficar pendurado; choque_2: balanca, o Bino arranca o machado, ele voa, cai e escorrega; cota: o gelo sobe, racha e estoura);
   - o goblin sozinho fica do TAMANHO DA LUTA; nos choques o tamanho vem da altura do Bino (o goblin foi desenhado 1,3x maior que ele);
   - troca de quadro com fusao curta (110 ms) e as acoes seguem o tempo das vozes.
   Direcao: capitao, cota e os choques ja estao na direcao da luta (goblin olhando para a direita); jux e bino sao desenhados espelhados.
   Sem efeitos desenhados por codigo ("deixa so fluido"): so as folhas, poeira de neve, tremor e clarao fraco. */
'use strict';
(function () {
  const FB = window.JUX_FIN_CAP; if (!FB) return;
  const IMG = {}; for (const k in FB) {IMG[k] = new Image(); IMG[k].src = FB[k].atlas;}
  // (2026-12-06, 'as animacoes da finalizacao estao travadinhas') as folhas viram ImageBitmap ja decodificado assim que carregam: antes
  // cada folha era aberta na hora do primeiro desenho e a cena engasgava (0,07-0,13 s) quando um quadro novo entrava
  for (const k in IMG) IMG[k].decode().then(() => createImageBitmap(IMG[k])).then(b => {IMG[k]._bmp = b;}).catch(() => {});
  let flashA = 0, sc = null, sentado = null;
  const espera = ms => (typeof wait === 'function' ? wait(ms) : new Promise(r => setTimeout(r, ms)));
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  const ESPELHA = {jux: true, bino: true};
  const FUSAO = 110;

  function mede(desenha) {const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const k = cv.getContext('2d');
    try {desenha(k);} catch (e) {return 0;} const d = k.getImageData(0, 0, 900, 900).data; let y0 = -1, y1 = -1;
    for (let y = 0; y < 900; y++) {for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 60) {if (y0 < 0) y0 = y; y1 = y; break;}}
    return y0 < 0 ? 0 : y1 - y0 + 1;}
  function escalas() {
    const hj = mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0}));
    const hb = (typeof BINO_D !== 'undefined' && BINO_D) ? mede(k => drawHero(k, 450, 820, 2, {flip: true, anim: 'parado', at: 0, bino: true})) : 0;
    let he = 0; const DI = (typeof DESENHO_INIM !== 'undefined') && DESENHO_INIM.capitao; if (DI) he = mede(k => DI[0](k, 450, 820, DI[1], {t: 0, glow: 0, flash: 0, lg: 0, q: 0}));
    if (!he) he = 268;
    const B = hb || 210;
    // REFEITO 2 (2026-12-01): os choques novos (a, b, c) tem o goblin ~1,3x o Bino, igual na luta: a escala vem da altura do Bino.
    // A corrida casa com o goblin do choque_a (os dois com o machado erguido: 'galt' = altura do goblin com o machado)
    const s = {jux: (hj || 190) / FB.jux.ref, bino: B / FB.bino.ref, capitao: he / FB.capitao.ref, cota: he / FB.cota.ref,
      choque_a: B / FB.choque_a.ref, choque_b: B / FB.choque_b.ref, choque_c: B / FB.choque_c.ref};
    s.corrida = s.choque_a * FB.choque_a.galt / FB.corrida.ref;
    return s;}
  const meia = (folha, f) => {const r = FB[folha].q[f]; return r ? r[2] * sc[folha] / 2 : 60;};
  const lado = (folha, f) => {const r = FB[folha].q[f]; return Math.max(r[4], r[2] - r[4]) * sc[folha];};
  // nos choques: distancia (px da tela) do pe do Bino ate o meio do goblin
  const dCap = (folha, f) => {const r = FB[folha].q[f]; return (r[4] - r[6]) * sc[folha];};

  function quadro(c, folha, f, x, y, s, alpha, sy, filtro) {const D = FB[folha], r = D.q[f], im = IMG[folha]; if (!r || !im.complete) return;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(x, y); c.scale(ESPELHA[folha] ? -s : s, s * (sy || 1)); if (filtro) c.filter = filtro;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im._bmp || im, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); c.restore();}
  // troca de quadro suave: o antigo some por tras em FUSAO ms e o novo fica inteiro por cima
  function pose(c, F, folha, x, y, alpha, sy, filtro) {const agora = performance.now(), chave = folha + ':' + F.f;
    if (F._fa !== chave) {F._ant = F.rapido ? null : F._fa; F._tt = agora; F._fa = chave;}   // rapido: ciclo de corrida, sem fusao
    const k = F._ant ? Math.min(1, (agora - F._tt) / FUSAO) : 1;
    if (k < 1) {const [fo, ff] = F._ant.split(':'); quadro(c, fo, +ff, x, y, sc[fo], (alpha == null ? 1 : alpha) * (1 - k) * .85, sy, filtro);}
    quadro(c, folha, F.f, x, y, sc[folha], alpha == null ? 1 : alpha, sy, filtro);}
  function sombra(c, x, y, rx) {c.save(); c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.ellipse(x, y + 4, rx, rx * .17, 0, 0, 7); c.fill(); c.restore();}

  const PASSOS = new Set();   // movimentos em andamento: atualizados a cada quadro desenhado
  // POLIMENTO (2026-12-01, "da pra polir melhor, deixar mais fluido"): na troca entre o desenho dos dois juntos (choque) e os
  // desenhos separados, o desenho que sai vira um 'fantasma' que some devagar por tras (antes era um corte seco)
  const FANT = [];
  const fantasma = (folha, f, x, y, ms) => FANT.push({folha, f, x, y, t0: performance.now(), ms: ms || 220});
  const FINC = window.FINC = {
    pronto: () => Object.keys(IMG).every(k => IMG[k].complete && IMG[k].naturalWidth),
    inimigo(c, e) {if (!sc) return; for (const f of PASSOS) f(); const F = e.fin, agora = performance.now();
      const h = F.hit || 0; if (h > 0) F.hit = Math.max(0, h - .045);
      const filtro = h > .05 ? `brightness(${1 + h * .5})` : null;
      const tremido = (h > 0 ? Math.sin(agora / 22) * 4 * h : 0) + (F.tr ? Math.sin(agora / 38) * F.tr : 0);
      for (let i = FANT.length - 1; i >= 0; i--) {const g = FANT[i], k = (agora - g.t0) / g.ms; if (k >= 1) {FANT.splice(i, 1); continue;}
        quadro(c, g.folha, g.f, g.x, g.y, sc[g.folha], (1 - k) * .9);}
      const resp = h > .05 ? 1 : 1 + Math.sin(agora / 320) * .008;   // respiracao leve nas poses paradas
      // o CHOQUE: os dois juntos num desenho so, ancorado no pe do Bino (o Bino some do lugar dele enquanto isso)
      if (F.par) {const P = F.par; sombra(c, P.x - dCap(P.folha, P.f) * .5, P.y, 150);
        pose(c, P, P.folha, P.x + tremido, P.y, 1, resp, filtro); return;}
      const x = e.x + (F.jx || 0), y = e.y + (F.jy || 0), lift = F.lift || 0;
      sombra(c, x, y, 100);
      pose(c, F, F.folha || 'capitao', x + tremido, y - lift, e.alpha == null ? 1 : e.alpha, (F.folha === 'corrida' ? 1 : resp) * (F.sy || 1), filtro);},
    aliado(c, a) {if (!sc) return; const F = a.fin, bino = a.quem === 'bino'; if (F.oculto) return;
      if (bino) sombra(c, F.x, F.y, 60);   // so o Bino tem sombra (o Jux nao tem, historia)
      // 2026-12-01 ('ta muito travado'): andando/correndo, usa a CORRIDA de verdade da luta (pernas mexendo), nao uma pose deslizando
      if (F.anda && typeof drawHero === 'function') {F._fa = null; drawHero(c, F.x, F.y, 2, {flip: F.anda > 0, anim: 'corrida', at: (performance.now() - F.t0) / 1000, bino}); return;}
      const folha = bino ? 'bino' : 'jux', H = F._h || (F._h = []);
      H.push([F.x, F.y]); if (H.length > 4) H.shift();
      const vel = H.length > 2 ? Math.hypot(H[H.length - 1][0] - H[0][0], H[H.length - 1][1] - H[0][1]) : 0;
      const resp = vel < 2 ? 1 + Math.sin(performance.now() / 280 + (bino ? 1.3 : 0)) * .012 : 1;
      pose(c, F, folha, F.x, F.y - (F.lift || 0), 1, resp);},
    // atras dos personagens: o Capitao sentado com a bandeirinha branca depois do fim da luta (ele nao some)
    props(c) {if (sentado && sc) {sombra(c, sentado.x, sentado.y, 90); quadro(c, 'capitao', 7, sentado.x, sentado.y, sc.capitao, 1, 1 + Math.sin(performance.now() / 500) * .01);}},
    frente(c, dt) {dt = Math.min(.05, dt || .016);
      if (flashA > 0) {c.save(); c.globalAlpha = Math.min(.4, flashA); c.fillStyle = '#e6f4ff'; c.fillRect(-4000, -4000, 9000, 9000); c.restore(); flashA -= dt * 2.6;}},
    limpa() {PASSOS.clear(); FANT.length = 0; flashA = 0; sentado = null; if (window.FIN_ATIVO === 'capitao') window.FIN_ATIVO = null;},
    async finaliza(e) {
      sc = escalas(); sentado = null;
      const J = (typeof JUX !== 'undefined') ? JUX : null, B = (typeof temBino === 'function' && temBino() && !BINO.dead && BINO.hp > 0) ? BINO : null;
      if (!J || J.dead) return false;
      window.FIN_ATIVO = 'capitao';
      const fx = window.FXC && FXC.on ? FXC : null;
      const eo = typeof easeOut === 'function' ? easeOut : undefined, eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const neve = (x, y, n, f) => {if (fx) fx.poChao(x, y, n, f || .7);};
      // o Capitao fala com o nome dele (sem 'quem', a legenda usaria o nome padrao do Bolotao)
      const CAP = {name: 'Capitão'};
      // vozes (tools/voz_fin_capitao.py; duracao em ms de cada arquivo assets/voz/fin_cap_*)
      // Capitao = AivisSpeech 澤原 玄二郎 (voz so dele, escolhida pelo usuario); Jux e Bino = gravacoes do usuario
      const DUR = {fin_cap_1_capitao: 2129, fin_cap_4_capitao: 1918, fin_cap_6_capitao: 2258, fin_cap_8_capitao: 646, fin_cap_9_capitao: 1419,
        fin_cap_2_jux: 396, fin_cap_3_bino: 2218, fin_cap_5_bino: 917, fin_cap_7_jux: 3349};
      // fala sem esperar: devolve a promessa do fim da fala (a acao continua enquanto ela toca)
      const fala = (A, txt, ms, grito, voz) => {const d = DUR[voz] ? Math.max(DUR[voz], 350) : ms; if (A && window.falaLuta) falaLuta(A === e ? CAP : A, txt, d + 650, {grito, voz}); return espera(d);};
      const move = (ms, passo, ease) => {const o = {p: 0}; const pr = tween(o, 'p', 1, ms, ease || eio); const f = () => passo(o.p); PASSOS.add(f); return pr.then(() => {PASSOS.delete(f); passo(1);});};
      // toca uma lista de quadros (ms cada) num objeto que tem .f
      const toca = async (O, lista, ms, ao) => {for (const f of lista) {O.f = f; if (ao) ao(f); await espera(ms);}};
      // o bando foge: goblins chamados pelo apito somem (a cena e so dele)
      for (const o of (typeof inimigos === 'function' ? inimigos() : [])) if (o !== e && !o.dead) tween(o, 'alpha', 0, 450).then(() => {o.dead = true;});

      e.fin = {f: 0, folha: 'capitao', jx: 0, jy: 0, hit: 0, lift: 0, tr: 0}; e.alpha = 1;
      J.fin = {f: null, x: J.x - (J.lunge || 0), y: J.y}; const jx0 = J.fin.x, jy0 = J.fin.y;
      let bx0 = 0, by0 = 0; if (B) {B.fin = {f: null, x: B.x - (B.lunge || 0), y: B.y}; bx0 = B.fin.x; by0 = B.fin.y;}
      const liga = (A, f) => {if (A && A.fin) A.fin.f = f;};
      // anda/corre com a corrida da luta (1 = para a esquerda, rumo ao inimigo; -1 = de volta) e para na pose da folha
      const vai = (A, x, ms, ease) => {if (!A || !A.fin) return Promise.resolve(); A.fin.anda = x < A.fin.x ? 1 : -1; A.fin.t0 = performance.now();
        return tween(A.fin, 'x', x, ms, ease || eio).then(() => {if (A.fin) A.fin.anda = 0;});};
      if (typeof banner === 'function') banner('Finalização!');

      // POLIMENTO DO TEMPO (2026-12-01, "acertar o tempo das falas, atrasar um pouco pra encaixar"): cada fala comeca depois de um
      // respiro curto da acao, e os quadros da folha vao andando DURANTE a fala (em vez de parar a cena inteira esperando a voz)
      const durante = (vozP, passos) => {for (const [ms, fn] of passos) setTimeout(fn, ms); return vozP;};
      // POLIMENTO 2 (2026-12-01, "faz todas"): zoom de camera nos dois momentos fortes, sons proprios (metal do machado, gelo se
      // formando, couraca estourando, elos caindo), gemidos do Capitao (voz dele, sem legenda), corvos voando no estouro e o Bino
      // voltando com o machado no ombro
      const geme = arq => {if (window.vozLuta) vozLuta(arq);};
      // (a camera da luta fica parada nas habilidades do Jux - camK, pedido de 2026-11-17; a finalizacao mexe a camera por conta propria)
      const C0 = typeof cam0 === 'function' ? cam0() : (typeof CAM === 'object' ? {zoom: CAM.zoom, cx: CAM.cx, cy: CAM.cy} : null);
      const zoom = (z, x, y, ms) => {if (!C0) return; ms = ms || 280; const ee = typeof easeOut === 'function' ? easeOut : undefined;
        tween(CAM, 'cx', C0.cx + (x - C0.cx) * .5, ms, ee); tween(CAM, 'cy', C0.cy + (y - C0.cy) * .5, ms, ee); tween(CAM, 'zoom', C0.zoom * z, ms, ee);};
      const zoomVolta = ms => {if (!C0) return; ms = ms || 800; tween(CAM, 'cx', C0.cx, ms, eio); tween(CAM, 'cy', C0.cy, ms, eio); tween(CAM, 'zoom', C0.zoom, ms, eio);};
      // passos na neve (os do mapa; o banco de sons da luta nao tem passo)
      if (typeof SOM === 'object') for (let k = 0; k < 4; k++) if (!SOM['passo_' + k]) {const a = new Audio(); a.preload = 'auto';
        a.src = 'assets/vila/passo_' + k + (a.canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3'); SOM['passo_' + k] = a;}
      let np = 0; const passo = v => S('passo_' + (np++ % 4), v);

      // 1) o grito do Capitao no lugar dele
      e.fin.tr = 1.6; S('capitao_bravata', 1); await fala(e, 'Última carga do Capitão!', 1500, true, 'fin_cap_1_capitao'); e.fin.tr = 0;
      await espera(220);

      // 2) ele CORRE com o machado (ciclo de corrida da folha 'corrida'); o Jux chama e o Bino vem ao encontro
      const bxC = bx0 - 130;
      const yG = B ? by0 : (e.y + jy0) / 2;
      const xG = B ? bxC - dCap('choque_a', 0) : (e.x + jx0) / 2 - 80;
      if (B) {liga(B, 0); fala(J, 'Bino!', 700, true, 'fin_cap_2_jux');
        setTimeout(() => {if (B.fin) {S('bino_whoosh', .5); vai(B, bxC, 600, eo); neve(B.fin.x, by0, 6, .6);}}, 300);}
      const gx = xG - e.x, gy = yG - e.y, t0 = performance.now();
      e.fin.folha = 'corrida'; e.fin.rapido = true; e.fin.f = 0; S('whoosh', .8);
      await move(B ? 1050 : 850, p => {e.fin.jx = gx * p; e.fin.jy = gy * p; e.fin.f = Math.floor((performance.now() - t0) / 85) % 8;
        if (e.fin.f === 0 || e.fin.f === 4) {if (!e.fin._pisou) {e.fin._pisou = 1; passo(.9);}} else e.fin._pisou = 0;}, p => p);
      e.fin.rapido = false;

      let xC = e.x + gx, yC = yG;   // onde o goblin fica dai em diante
      if (B) {
        // 3) CHOQUE A: chega, desce o machado e o Bino AGARRA o cabo com uma mao
        fantasma('corrida', e.fin.f, xC, yC, 160);
        B.fin.oculto = true; B.fin.x = bxC; const P = e.fin.par = {folha: 'choque_a', f: 0, x: bxC, y: by0};
        neve(xG, by0, 6, .6);
        await toca(P, [0, 1, 2, 3], 115);
        P.f = 4; e.fin.hit = .5; flashA = .1; S('capitao_clank', 1); S('impacto', .7); if (typeof shake !== 'undefined') shake = Math.max(shake, 5);
        zoom(1.16, P.x - 70, by0 - 120, 260);
        await espera(380);   // o tranco: um respiro antes de o Bino falar
        P.f = 5;
        await durante(fala(B, '…Isso não é seu.', 1100, false, 'fin_cap_3_bino'), [[850, () => {P.f = 6;}], [1600, () => {P.f = 7;}]]);
        await espera(280); zoomVolta(700);
        // 4) CHOQUE B: ele puxa, derrapa, fica pendurado e balanca, gritando
        P.folha = 'choque_b'; P.f = 0; await espera(140);
        const fC = fala(e, 'Solta! Solta! É meu!', 1100, true, 'fin_cap_4_capitao');
        await toca(P, [0, 1, 2, 3], 190, f => {if (f >= 2) {neve(P.x - dCap('choque_b', f), by0, 4, .6); passo(.5);}});
        P.f = 4; await espera(200);
        await toca(P, [5, 6, 7, 6, 5, 6], 175);
        await fC; P.f = 7; geme('fin_cap_g1_puxa'); await espera(800);
        // 5) CHOQUE C: o Bino gira o braco, ele solta, voa, cai e escorrega
        P.folha = 'choque_c'; P.f = 0; S('whoosh', .9); S('capitao_machado', .5); await espera(170);
        P.f = 1; geme('fin_cap_g2_voa'); await espera(170); P.f = 2; await espera(170);
        P.f = 3; S('queda', .9); S('neve_pancada', .8); setTimeout(() => geme('fin_cap_g3_cai'), 120); e.fin.hit = .4; neve(P.x - dCap('choque_c', 3), by0, 14, 1); if (typeof shake !== 'undefined') shake = Math.max(shake, 7);
        await espera(220); P.f = 4; await espera(260);
        P.f = 5; await espera(300);
        await durante(fala(B, '…É do Halvard.', 1200, false, 'fin_cap_5_bino'), [[520, () => {P.f = 6;}]]);
        await espera(350);
        P.f = 7; await espera(550);
        // separa: o goblin fica onde estava no desenho e se levanta; o Bino volta a ser ele mesmo, com o machado no ombro
        fantasma('choque_c', 7, P.x, P.y, 240);
        xC = P.x - dCap('choque_c', 7); yC = by0;
        e.fin.par = null; e.fin.folha = 'capitao'; e.fin.f = 2; e.fin.jx = xC - e.x; e.fin.jy = yC - e.y;
        B.fin.x = P.x; B.fin.y = by0; B.fin.oculto = false; liga(B, 3);
      } else {e.fin.folha = 'capitao'; e.fin.f = 2;}
      await espera(520);

      // 6) ele se levanta (sobe esticando um pouco) e ergue os punhos, tremendo
      e.fin.folha = 'cota'; e.fin.f = 0; e.fin.sy = .9; tween(e.fin, 'sy', 1, 260, eo); e.fin.tr = 1;
      await espera(240);
      const fP = fala(e, 'Eu… eu ainda tenho os punhos!', 1400, true, 'fin_cap_6_capitao');

      // 7) o Jux corre ate ele (no meio da fala) e encosta a PARTE CHATA da lamina na cota
      const rC = FB.cota.q[3], frente = (rC[2] - rC[4]) * sc.cota;   // do meio do goblin ate a frente dele (cota congelada)
      const rJ = FB.jux.q[1], alcance = (rJ[2] - rJ[4]) * sc.jux;   // do meio do Jux ate a ponta da espada (desenho espelhado)
      const xJ = xC + frente * .55 + alcance * .95, yJ = yC + 2;
      await espera(500);
      // o Bino abre espaco atras do Jux (senao o Jux some atras dele)
      if (B && B.fin) {const jw = Math.max(lado('jux', 0), lado('jux', 3), lado('jux', 7)), xB = xJ + jw + meia('bino', 3) + 30;
        if (B.fin.x < xB) {tween(B.fin, 'x', xB, 600, eo); tween(B.fin, 'y', by0 - 10, 600, eo);}}   // passo para tras sem virar (com o machado na mao)
      liga(J, 0); S('passos', .5); J.fin.anda = 1; J.fin.t0 = performance.now();
      await move(820, p => {J.fin.x = jx0 + (xJ - jx0) * p; J.fin.y = jy0 + (yJ - jy0) * p;}, p => p * (2 - p));
      J.fin.anda = 0; liga(J, 0);
      await fP; e.fin.tr = .5; await espera(200);
      liga(J, 1); S('corte', .5); await espera(260);
      // 8) enquanto o Jux fala, o gelo vai subindo na cota quadro a quadro
      await durante(fala(J, 'Calma. Só vou esfriar essa cota.', 1500, false, 'fin_cap_7_jux'), [
        [1000, () => {liga(J, 2); S('magia_gelo', .7); e.fin.tr = 0; e.fin.f = 1;}],
        [1750, () => {e.fin.f = 2; S('caco_pequeno', .4);}],
        [2500, () => {e.fin.f = 3; e.fin.hit = .25; S('caco_pequeno', .6);}]]);
      geme('fin_cap_g4_gelo'); await espera(1850);
      // racha e ESTOURA (zoom, couraca estourando, elos de ferro caindo na neve, os corvos fogem)
      zoom(1.2, xC + 30, yC - 120, 300);
      e.fin.f = 4; e.fin.tr = .8; S('caco_pequeno', .8); setTimeout(() => S('caco_pequeno', .6), 160); await espera(480);
      e.fin.f = 5; e.fin.tr = 0; e.fin.hit = .6; flashA = .18; S('gelo_quebra', 1); setTimeout(() => S('gelo_quebra2', .8), 90); liga(J, 3);
      setTimeout(() => S('skoll_correntes', .45), 260);
      if (window.GACAMP_VIVO && GACAMP_VIVO.assusta) GACAMP_VIVO.assusta();
      if (typeof shake !== 'undefined') shake = Math.max(shake, 8);
      await espera(520);
      e.fin.f = 6; liga(J, 4); await espera(420);
      e.fin.f = 7; S('queda', .6); neve(xC, yC, 10, .7); liga(J, 5); await espera(300);
      await fala(e, '…Não olha.', 1100, false, 'fin_cap_8_capitao');
      zoomVolta(900); await espera(650);

      // 9) a bandeirinha branca
      e.fin.folha = 'capitao'; e.fin.f = 7; await espera(200);
      await durante(fala(e, 'Eu me rendo! Eu me rendo!', 1600, true, 'fin_cap_9_capitao'), [[900, () => {liga(J, 6); if (B) liga(B, 4);}]]);
      await espera(300);
      liga(J, 7); if (B) liga(B, 5); await espera(1100);
      if (B) {liga(B, 6); await espera(500); liga(B, 7); await espera(800);}
      await espera(300);

      // volta ao normal: os herois voltam andando enquanto o Capitao continua sentado com a bandeirinha
      const voltaA = (A, f) => {if (!A || !A.fin) return null; liga(A, f); return Promise.all([vai(A, A.x, 700, eio), tween(A.fin, 'y', A.y, 700, eio)]);};
      const voltaBino = () => {if (!B || !B.fin) return null; liga(B, 3); const x0 = B.fin.x, y0 = B.fin.y;
        return move(900, p => {B.fin.x = x0 + (B.x - x0) * p; B.fin.y = y0 + (B.y - y0) * p; B.fin.lift = Math.abs(Math.sin(p * Math.PI * 4)) * 4;}).then(() => {if (B.fin) B.fin.lift = 0;});};
      await Promise.all([voltaA(J, 0), voltaBino()].filter(Boolean));
      sentado = {x: xC, y: yC};
      if (C0) {CAM.zoom = C0.zoom; CAM.cx = C0.cx; CAM.cy = C0.cy;}   // camera garantida no lugar normal
      J.fin = null; if (B) B.fin = null; J.lunge = 0; J.ly = 0; if (B) {B.lunge = 0; B.ly = 0;}
      window.FIN_ATIVO = null;
      return true;}
  };
})();
