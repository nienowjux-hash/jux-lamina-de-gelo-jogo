/* ============ ATAQUE EM DUPLA (PLANO_TATICO.md parte 2, 2026-12-06) ============
   Jux + Bino: quando quem vai agir tem a barra cheia e a do parceiro esta quase cheia (75%), aparece "Dupla" no menu.
   Cutscene propria (assets/cine_dupla/cena_1..7.jpg): o Jux sobe na cabeca da marreta, o Bino gira e lanca o Jux para o alto
   numa espiral de gelo, e o Jux desce explodindo o chao enquanto o Bino esmaga. Acerta TODOS os inimigos e zera as duas barras.
   Carregado depois de bino_batalha.js e de bino_cines.js (usa CINES, CIN, CIMG, ACOES_BINO, MAIN, MAIN_BINO). */
'use strict';
(function () {
  if (typeof CINES === 'undefined' || typeof CIN === 'undefined' || typeof ACOES_BINO === 'undefined') return;
  const NOME = 'Dupla', PARCEIRO_MIN = .75, PODER = 150;
  // CUTSCENE EM HD (PROMPTS_DUPLA.md, 2026-12-06): 7 cenas de 1672x941, uma imagem por cena (a 1a versao era uma folha 2x4 esticada e borrada)
  for (let k = 1; k <= 7; k++) {
    const n = 'dupla_jb_' + k, src = 'assets/cine_dupla/cena_' + k + '.jpg?v=2';
    CIN.cenas[n] = {src, w: 1672, h: 941}; const i = new Image(); i._src = src; CIMG[n] = i;   // abre so na hora da cinematica
  }
  // vozes (o usuario grava: assets/voz/dupla_jb_1..5); enquanto nao existem, so a legenda aparece
  const VOZ_DUPLA = ['dupla_jb_1', 'dupla_jb_2', 'dupla_jb_3', 'dupla_jb_4', 'dupla_jb_5'];
  if (typeof VOZES === 'object') for (const n of VOZ_DUPLA) if (!VOZES[n]) { const a = new Audio(); a.preload = 'auto'; a.onerror = () => { delete VOZES[n]; }; a.src = 'assets/voz/' + n + (a.canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3'); VOZES[n] = a; }
  // musica propria da cutscene (assets/musica/cine_dupla: 'Heroes Theme', Alexandr Zhelanov, CC-BY 3.0; ver CREDITOS.txt)
  if (typeof MUS_PROPRIA === 'object' && !MUS_PROPRIA.dupla) { const a = new Audio(); a.preload = 'auto'; a.src = 'assets/musica/cine_dupla' + (a.canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3') + '?v=1'; MUS_PROPRIA.dupla = a; }
  const G1 = '127,214,245', O = '255,170,80', B1 = '200,235,255';
  const fa = (area, n, vy, cor, o) => Object.assign({t: 'faiscas', area, n, vy, vx: 0, cor, s: [2, 4]}, o || {});
  CINES.dupla_jb = {barra: 14, nome: 'CATAPULTA GLACIAL', sub: 'Jux e Bino', tomadas: [
    // 1. o sinal: o Jux chama, o Bino gira a marreta
    {cena: 'dupla_jb_1', voz: 'dupla_jb_1', legenda: ['ビノ、あれやるぞ！', 'Bino, vamos fazer aquilo!'], som: ['vento'], d: 2.0, z: [1, 1.08], f: [[.4, .5], [.35, .45]], fx: [fa([0, 0, 1, 1], 40, 40, B1, {vx: 20})]},
    {cena: 'dupla_jb_1', voz: 'dupla_jb_2', legenda: ['…来い。', '…Vem.'], som: ['whoosh'], d: 1.5, z: [1.08, 1.18], f: [[.62, .4], [.66, .35]], fx: [fa([0, 0, 1, 1], 40, 40, B1, {vx: 20})]},
    // 2. a corrida
    {cena: 'dupla_jb_2', som: ['whoosh', 'salto'], entra: 'chicote', d: 1.7, z: [1.12, 1], f: [[.35, .55], [.5, .5]], fx: [fa([0, .6, .5, 1], 50, -80, B1, {vx: -260, risco: 18}), fa([0, 0, 1, 1], 40, 50, B1)]},
    // 3. o apoio: a bota na marreta
    {cena: 'dupla_jb_3', voz: 'dupla_jb_3', legenda: ['飛べ！', 'Voa!'], som: ['bino_rumble', 'crava'], entra: 'chicote', d: 1.6, z: [1, 1.16], f: [[.45, .6], [.42, .62]], tremor: [0, .7, 6],
      fx: [fa([.25, .6, .65, 1], 40, -140, G1), {t: 'brilho', pts: [[.42, .7, .07]], v: 6, cor: 'rgba(127,214,245,.5)'}]},
    // 4. o lancamento
    {cena: 'dupla_jb_4', som: ['bino_golpe', 'whoosh', 'brilho'], entra: 'chicote', d: 1.9, z: [1.18, 1], f: [[.55, .6], [.4, .35]], clarao: .45, tremor: [0, .6, 14],
      fx: [{t: 'raios', x: .3, y: .25, n: 12, L: .8, giro: .9, a: .14, cor: G1}, fa([.1, .5, 1, 1], 90, -200, B1, {radial: 300})]},
    // 5. no alto, com a aurora
    {cena: 'dupla_jb_5', voz: 'dupla_jb_4', legenda: ['凍てつけ！', 'Congela!'], som: ['brilho', 'vento'], d: 2.1, z: [1, 1.12], f: [[.5, .45], [.5, .55]],
      fx: [{t: 'brilho', pts: [[.55, .72, .1]], v: 8, cor: 'rgba(160,230,255,.65)'}, fa([0, 0, 1, 1], 60, -30, G1, {vx: 60})]},
    // 6. a descida como cometa
    {cena: 'dupla_jb_6', som: ['whoosh', 'corte'], entra: 'chicote', d: 1.5, z: [1.05, 1.22], f: [[.4, .4], [.55, .62]], tremor: [.3, 1, 5],
      fx: [fa([0, 0, .6, .7], 120, 420, G1, {vx: 300, risco: 46})]},
    // 7. o impacto juntos
    {cena: 'dupla_jb_7', voz: 'dupla_jb_5', legenda: ['氷結カタパルト！', 'Catapulta Glacial!'], som: ['impacto', 'cacos', 'bino_pedras'], entra: 'chicote', d: 2.6, z: [1.25, 1.02], f: [[.5, .72], [.5, .55]], clarao: 1, tremor: [0, .9, 28], cacos: true,
      fx: [{t: 'anel', x: .5, y: .86, r: 1, per: .35, ach: .3, cor: G1}, {t: 'raios', x: .5, y: .8, n: 18, L: 1, giro: 1, a: .2, cor: G1}, fa([.3, .65, .7, .9], 140, 0, B1, {radial: 560})]},
  ]};
  const parceiro = () => (hero === JUX ? BINO : hero === BINO ? JUX : null);
  window.duplaPronta = () => {
    try {
      if (!temBino() || !menu.open || menu.level !== 'main') return false;
      const p = parceiro(); if (!p || hero.hp <= 0 || p.hp <= 0 || hero.atb < 1 || p.atb < PARCEIRO_MIN) return false;
      return !(G.chefeSemDupla);
    } catch (e) { return false; }
  };
  // poe/tira "Dupla" do fim do menu de quem esta agindo
  function sync() {
    const lista = hero === BINO ? MAIN_BINO : hero === JUX ? MAIN : null, ok = duplaPronta();
    for (const L of [MAIN, MAIN_BINO]) { const i = L.indexOf(NOME); if (i >= 0 && (L !== lista || !ok)) L.splice(i, 1); }
    if (ok && lista && !lista.includes(NOME)) lista.push(NOME);
    if (menu.level === 'main' && lista && menu.idx >= lista.length) menu.idx = lista.length - 1;
  }
  const ehDupla = i => menu.level === 'main' && (hero === JUX || hero === BINO) && (hero === BINO ? MAIN_BINO : MAIN)[i] === NOME;
  const drawFila0 = window.drawFilaTurnos;
  window.drawFilaTurnos = function (c) { sync(); if (drawFila0) return drawFila0.apply(this, arguments); };
  const enab0 = window.mainEnabled;
  window.mainEnabled = function (i) { sync(); return ehDupla(i) ? duplaPronta() : enab0(i); };
  const choose0 = window.choose;
  window.choose = function (i) {
    if (!G.busy && menu.open && ehDupla(i)) {
      if (!duplaPronta()) { som('ui_erro', .6); return; }
      som('ui_ok', .6); hero = BINO; heroTurn('dupla'); return;   // a acao mora em ACOES_BINO (o heroTurn chama a do Bino)
    }
    return choose0.apply(this, arguments);
  };
  if (typeof DESC_MAIN === 'object') DESC_MAIN[NOME] = 'Jux e Bino juntos: a marreta lança o Jux e ele desce explodindo o chão. Acerta todos os inimigos e usa a vez dos dois.';
  // teste (teste_dupla.html -> batalha.html#dupla): poe o Bino no time e enche as barras, sem gravar nada
  if (location.hash === '#dupla') {
    window.__semSalvar = true;
    try { JOGO.bino = JOGO.bino || {ativo: true, nivel: Math.max(5, prog.nivel), exp: 0}; JOGO.bino.ativo = true; } catch (e) {}
    const t = setInterval(() => { try { if (G.scene === 'battle' && !G.busy && !cine && !menu.open) { JUX.atb = Math.max(JUX.atb, .995); BINO.atb = Math.max(BINO.atb, .9); } } catch (e) {} }, 60);
    setTimeout(() => clearInterval(t), 4000);
  }
  // ONDA DE CHOQUE do impacto (ref/bino_fx/onda_dupla.png -> fx_bino_sprites.js 'bino_onda_dupla', tools/cut_bino.py): desenhada por cima
  // como pintura (sem luz somada, senao as pedras e a terra somem). O chao da folha fica a ~70% da celula: sobe o centro para ele cair no (x,y)
  if (typeof FXI_SEMPRE === 'object') { FXI_SEMPRE.add('bino_onda_dupla'); FXI_SEMPRE.add('bino_estilhacos_dupla'); }
  window.duplaOnda = function (x, y) {
    const ESC = 2.1;
    if (!(window.JUX_FXI && JUX_FXI.bino_onda_dupla)) return false;
    fxiPlay('bino_onda_dupla', x, y - 52 * ESC, 1500, {escala: ESC});
    // ESTILHACOS (ref/bino_fx/estilhacos_dupla.png, 2026-12-06 'faltou subir estilhacos pra tudo que e lado'): gelo e pedras voando por cima de tudo
    if (JUX_FXI.bino_estilhacos_dupla) fxiPlay('bino_estilhacos_dupla', x, y - 52 * 2.5, 1300, {escala: 2.5});
    return true;
  };
  // RACHADURA que liga os dois golpes (ref/caca/racha_dupla.png -> racha_dupla.js, tools/cut_racha_dupla.py): nasce na marreta do Bino e
  // corre pelo chao ate onde o Jux cravou a espada, acende em gelo azul e fica escura no chao uns 6 s. Camada do chao (embaixo de todos).
  const RA = window.JUX_RACHA, RACHAS = [];
  let RIM = null;
  if (RA) { const comImg = () => { const i = new Image(); i.onload = () => { RIM = {img: i, w: i.naturalWidth, h: i.naturalHeight}; }; i.src = RA.src; };
    if (window.createImageBitmap && window.fetch) fetch(RA.src).then(r => r.blob()).then(b => createImageBitmap(b)).then(bm => { RIM = {img: bm, w: bm.width, h: bm.height}; }).catch(comImg); else comImg(); }
  window.duplaRacha = (x0, y0, x1, y1) => { if (RA) RACHAS.push({x0, y0, x1, y1, t: 0}); };
  const QR = [[0, 0], [.07, 1], [.14, 2], [.21, 3], [.3, 4], [.42, 5], [.65, 6], [.9, 7]], RFICA = 6, RSOME = 1.6;
  const chao0 = window.desenhaChaoReage;
  window.desenhaChaoReage = function (c, dt) {
    if (chao0) chao0.apply(this, arguments);
    for (let i = RACHAS.length - 1; i >= 0; i--) {
      const r = RACHAS[i]; r.t += dt || .016;
      if (r.t > RFICA + RSOME) { RACHAS.splice(i, 1); continue; }
      if (!RIM) continue;
      let q = 0; for (const [tt, k] of QR) if (r.t >= tt) q = k;
      const dx = r.x1 - r.x0, dy = r.y1 - r.y0, L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), vira = Math.cos(ang) < 0;
      const fw = RIM.w / RA.n, sx = L / fw, sy = 1.15;
      c.save(); c.globalAlpha = r.t > RFICA ? Math.max(0, 1 - (r.t - RFICA) / RSOME) : 1; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.translate(r.x0, r.y0); c.rotate(ang); c.scale(sx, vira ? -sy : sy);   // indo para a esquerda: desvira para os cacos subirem
      c.drawImage(RIM.img, q * fw, 0, fw, RIM.h, 0, -RA.linha * (RIM.h / RA.h), fw, RIM.h);
      c.restore();
    }
  };
  // quadro de uma folha de habilidade (fps 1) direto num heroi, sem mexer no `hero` (os dois se mexem juntos)
  const qd = (h, i) => { h.anim = 'dupla'; h.at = i; h.back = false; h.hold = true; };
  const solta = h => { h.anim = 'parado'; h.at = 0; h.back = false; h.hold = false; };
  const pos = h => ({x: h.x - h.lunge, y: h.y + (h.ly || 0)});
  // A LUTA: depois da cutscene os dois fazem o golpe no campo (folhas ref/dupla/jux_dupla_folha.png e bino_dupla_folha.png):
  // o Bino abaixa a marreta, o Jux corre e pisa nela, a marreta lanca o Jux para fora da tela, o Bino espera com a marreta no alto,
  // o Jux cai como cometa no meio dos inimigos e os dois batem no chao juntos (gelo + cratera); depois voltam ao lugar.
  ACOES_BINO.dupla = async function () {
    JUX.voando = false; JUX.atb = 0; BINO.atb = 0; JUX.tickFeito = false; BINO.tickFeito = false; JUX.guard = false; BINO.guard = false;
    if (CIMG.dupla_jb_1) { cineMusica(true, MUS_PROPRIA.dupla ? 'dupla' : 'bino'); await cinematica('dupla_jb'); cineMusica(false); }
    const c = centroInimigos(), b = pos(BINO);
    // 1. o Bino agacha e abaixa a marreta como um degrau; o Jux corre ate ela
    qd(BINO, 0); qd(JUX, 0); som('bino_whoosh', .7);
    const degrau = {x: b.x - 62, y: b.y - 6};
    tween(JUX, 'ly', degrau.y - JUX.y, 420, easeOut); await tween(JUX, 'lunge', JUX.x - degrau.x, 420, easeOut);
    // 2. o Jux pisa na marreta; o Bino segura firme
    qd(JUX, 1); qd(BINO, 1); som('salto', .9); fxFaiscas(degrau.x, degrau.y - 10, 14, {cor: B1, ang: -1.57, abre: 1.2, vel: 260, g: 600, vida: .6}); await wait(170);
    // 3. a marreta gira e lanca o Jux para o alto, numa espiral de gelo
    qd(BINO, 2); await wait(110); qd(BINO, 3); qd(JUX, 2); JUX.voando = true; som('bino_golpe', .9); som('whoosh', 1); shake = Math.max(shake, 10);
    fxAnel(b.x, b.y + 4, {raio: 220, achata: .3, ms: 520, esp: 14, cor: B1, a: .8});
    for (let k = 0; k < 6; k++) setTimeout(() => { const p = pos(JUX); fxFaiscas(p.x, p.y - 40, 6, {cor: G1, vel: 140, g: -60, vida: .7}); }, k * 55);
    await tween(JUX, 'ly', JUX.ly - 720, 380, easeIn);
    qd(JUX, 3);
    // (JUX.voando: no ar nao deixa pegadas nem rastro no chao, ver rastrosPasso no index.html)
    // 4. o Bino espera com a marreta erguida; um brilho la em cima
    qd(BINO, 4); som('brilho', .8); fxFlash(B1, .18, 300); await wait(420);
    // 5. o Jux cai como cometa sobre o meio dos inimigos; o Bino desce a marreta no mesmo instante
    JUX.lunge = JUX.x - c.x; JUX.ly = c.y - JUX.y - 640; qd(JUX, 4); som('corte', .9);
    const rastro = setInterval(() => { const p = pos(JUX); fxFaiscas(p.x, p.y - 50, 5, {cor: G1, ang: -1.57, abre: .4, vel: 160, g: -200, vida: .5}); }, 40);
    setTimeout(() => qd(JUX, 5), 150); setTimeout(() => qd(BINO, 5), 140);
    await tween(JUX, 'ly', c.y - JUX.y, 300, easeIn); clearInterval(rastro);
    // 6. o impacto juntos: estrela de gelo no meio dos inimigos + a cratera do Bino; a onda de choque corre pelo campo
    JUX.voando = false; qd(JUX, 6); qd(BINO, 6); som('impacto', 1); som('bino_rumble', 1); som('cacos', .9); shake = Math.max(shake, 32); fxFlash(B1, .55, 600);
    if (window.chaoReage) { chaoReage('gelo', c.x, c.y + 6, 1.5); chaoReage('marreta', b.x - 60, b.y + 4, 1.1); }
    duplaRacha(b.x - 60, b.y + 4, c.x, c.y + 6);   // a fenda corre da marreta do Bino ate o golpe do Jux
    if (window.JUX_FXI && JUX_FXI.bino_estilhacos_dupla) fxiPlay('bino_estilhacos_dupla', b.x - 60, b.y + 4 - 52 * 1.3, 1100, {escala: 1.3});   // o lado do Bino tambem estoura
    setTimeout(() => { shake = Math.max(shake, 22); som('bino_pedras', .8); }, 220);
    if (!(window.duplaOnda && duplaOnda(c.x, c.y + 6))) for (let k = 0; k < 3; k++) setTimeout(() => fxAnel(c.x, c.y + 6, {raio: 420 + k * 160, achata: .3, ms: 780, esp: 22, cor: k ? G1 : B1, a: .9}), k * 140);
    for (const e of inimigos()) fxFaiscas(e.x, e.y - 60, 22, {cor: G1, ang: -1.57, abre: 1.4, vel: 600, g: 500, vida: 1.1});
    acertaTodos(PODER, ['atordoado', 1, .5]);
    if (typeof addRes === 'function') { const h = hero; hero = JUX; try { addRes(15); } catch (e) {} hero = h; }
    await wait(650);
    // 7. levantam e voltam ao lugar
    qd(JUX, 7); qd(BINO, 7); await wait(420);
    JUX.anim = 'corrida'; JUX.at = 0; JUX.hold = false; JUX.back = true;
    tween(JUX, 'ly', 0, 480); await tween(JUX, 'lunge', 0, 480);
    solta(JUX); solta(BINO); setAnim('parado'); await wait(150);
  };
})();
