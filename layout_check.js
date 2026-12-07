/* VERIFICADOR DE LAYOUT DAS TELAS (2026-11-21, pedido: "um agente que verifica sempre se as descricoes estao dentro dos
   quadros e se esta organizado"). Abra rio.html?layout (o agente jux-layout-ui faz isso com o Edge sem janela).
   Monta um save de teste (sem gravar), passa por todas as telas do menu e, em cada uma, grava todo texto e todo quadro
   (roundRect/fillRect) desenhado num quadro da tela. Aponta:
   - VAZA: texto que comeca dentro de um quadro e passa da borda dele
   - FORA: texto fora do painel do menu (ou da tela)
   - SOBREPOE: dois textos um em cima do outro
   O resultado vai para <pre id="layout_relatorio"> (JSON) e cada tela vira uma <img data-tela> (para o agente olhar). */
(function () {
  'use strict';
  if (!/[?&]layout\b/.test(location.search)) return;
  window.__importou = true;   // nada e gravado no save
  const P = CanvasRenderingContext2D.prototype, orig = { fillText: P.fillText, strokeText: P.strokeText, roundRect: P.roundRect, fillRect: P.fillRect };
  let grava = false, TX = [], RC = [], ORD = 0;   // ORD: ordem do desenho (um texto so 'vaza' de um quadro desenhado ANTES dele; o '!' do mapa por baixo do painel nao conta)
  const mapa = (c, x, y) => { const m = c.getTransform(), k = window.HD_TELA || 1; return [(m.a * x + m.c * y + m.e) / k, (m.b * x + m.d * y + m.f) / k]; };
  const esc = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b) || 1; };
  function guardaTexto(c, s, x, y) { if (!grava || !s || !String(s).trim()) return; const w = c.measureText(String(s)).width, sz = (parseFloat((c.font.match(/(\d+(\.\d+)?)px/) || [])[1]) || 12);
    const al = c.textAlign, x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x, k = esc(c), [ax, ay] = mapa(c, x0, y - sz * .78), [bx, by] = mapa(c, x0 + w, y + sz * .22), [px, py] = mapa(c, x, y - sz * .3);
    if (c.globalAlpha < .05) return; TX.push({ s: String(s), x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by), px, py, sz: sz * k / (window.HD_TELA || 1), ord: ++ORD }); }
  P.fillText = function (s, x, y, mw) { guardaTexto(this, s, x, y); return orig.fillText.apply(this, arguments); };
  let IM = [];   // imagens desenhadas (o inimigo da ficha do Bestiario: confere se cabe na caixa)
  const origDI = P.drawImage; P.drawImage = function () { if (grava && arguments.length === 9) { const [ax, ay] = mapa(this, arguments[5], arguments[6]), [bx, by] = mapa(this, arguments[5] + arguments[7], arguments[6] + arguments[8]); IM.push({ x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by) }); } return origDI.apply(this, arguments); };
  P.strokeText = function (s, x, y, mw) { return orig.strokeText.apply(this, arguments); };   // o contorno e do mesmo texto: conta so o fillText
  P.roundRect = function (x, y, w, h) { if (grava && w > 24 && h > 14) { const [ax, ay] = mapa(this, x, y), [bx, by] = mapa(this, x + w, y + h); RC.push({ x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by), ord: ++ORD }); } return orig.roundRect.apply(this, arguments); };
  const espera = ms => new Promise(r => setTimeout(r, ms)), quadros = n => new Promise(r => { let k = 0; (function f() { if (++k > n) r(); else requestAnimationFrame(f); })(); });
  async function capta(nome) {
    TX = []; RC = []; IM = []; const des = () => { if (window.__rio && __rio.desenha) __rio.desenha(); else if (typeof desenha === 'function') desenha(); };   // trilha2 (vila_motor): sem __rio, desenha() e global   // desenha direto (sem janela nao ha requestAnimationFrame)
    des(); grava = true; des(); grava = false;
    const cv = document.querySelector('canvas'), W0 = cv.width / (window.HD_TELA || 1), H0 = cv.height / (window.HD_TELA || 1), prob = [];
    const PAINEL = { x0: 88, y0: 38, x1: W0 - 88, y1: H0 - 48 };
    for (const t of TX) {
      if (t.x0 < -1 || t.x1 > W0 + 1 || t.y0 < -1 || t.y1 > H0 + 1) { prob.push({ tipo: 'FORA DA TELA', texto: t.s, x: Math.round(t.x0), y: Math.round(t.y0) }); continue; }
      // o quadro onde o texto comeca (o menor que contem o ponto de ancora)
      const dono = RC.filter(r => r.ord < t.ord && t.px >= r.x0 && t.px <= r.x1 && t.py >= r.y0 && t.py <= r.y1 && (r.x1 - r.x0) < W0 * .98).sort((a, b) => (a.x1 - a.x0) * (a.y1 - a.y0) - (b.x1 - b.x0) * (b.y1 - b.y0))[0];
      if (dono) { const sx = Math.max(0, dono.x0 - t.x0, t.x1 - dono.x1), sy = Math.max(0, dono.y0 - t.y0, t.y1 - dono.y1);
        if (sx > 3 || sy > 4) prob.push({ tipo: 'VAZA DO QUADRO', texto: t.s, passa_px: Math.round(Math.max(sx, sy)), quadro: [dono.x0, dono.y0, dono.x1, dono.y1].map(Math.round) }); }
      // a tela de inicio do menu ocupa a tela toda (sem painel)
      if ((UI.menu && !UI.home) || UI.saves || UI.loja || UI.forja || UI.cria || UI.coz || UI.pesca) { if (t.x1 > PAINEL.x1 + 2 || t.x0 < PAINEL.x0 - 2) prob.push({ tipo: 'FORA DO PAINEL', texto: t.s, x0: Math.round(t.x0), x1: Math.round(t.x1) }); }
    }
    for (let i = 0; i < TX.length; i++) for (let j = i + 1; j < TX.length; j++) { const a = TX[i], b = TX[j]; if (a.s === b.s && Math.abs(a.x0 - b.x0) < 2 && Math.abs(a.y0 - b.y0) < 2) continue;
      const ix = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), iy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ix > 4 && iy > Math.min(a.y1 - a.y0, b.y1 - b.y0) * .45) prob.push({ tipo: 'SOBREPOE', texto: a.s.slice(0, 50) + '  X  ' + b.s.slice(0, 50) }); }
    let img = ''; try {   // a imagem em 960x540 (a tela HD inteira em PNG, dezenas de vezes, estourava a memoria do Edge na Brasaria)
      const pq = document.createElement('canvas'); pq.width = Math.round(W0); pq.height = Math.round(H0); pq.getContext('2d').drawImage(cv, 0, 0, pq.width, pq.height); img = pq.toDataURL('image/png'); } catch (e) {}
    return { tela: nome, textos: TX.length, problemas: prob, img };
  }
  const k = x => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: x, bubbles: true }));
  async function roda() {
    await espera(4500);
    // save de teste: Cap. 3, Jux e Bino, os 2 Ecos, itens, nada gravado
    Object.assign(JOGO, { nivel: 18, exp: 100, gil: 9999, bino: { ativo: true, nivel: 17, exp: 0 }, felipe: { ativo: true, entrou: true, nivel: 16, exp: 0 }, cap2: { fase: 'fim' }, cap3: { fase: 'rio', barco: true, serpVista: true, tartarok: true },
      provas: { fenrir: 'feita', serpente: 'vencida' }, inv: { pocao: 12, hipocao: 8, eter: 5, fenix: 3, remedio: 4, antidoto: 2, colirio: 2, elixir: 1 },
      ecos: { equip: 'lamina', tem: ['lamina', 'guardiao'], pe: { lamina: 3000, guardiao: 40 }, equipadas: ['golpe_duplo'], grupo: { bino: { equip: 'guardiao', equipadas: ['muralha'] } } },
      tut: Object.assign(JOGO.tut || {}, { ecos_tela: true }), formacao: ['bino', null, 'jux', null] });
    const R = [], cap = async n => { window.__layoutPasso = n;
      // (2026-12-06) nas cinzas a conversa de chegada abre sozinha alguns segundos depois e ficava atras do menu (acusava 80 'vazamentos' falsos)
      if (UI.menu && (window.REGIAO === 'cinzas' || window.REGIAO === 'brasaria') && typeof fala !== 'undefined' && fala) { fala = null; await espera(60); }
      R.push(await capta(n)); };   // __layoutPasso: em que tela parou (para achar travas)
    geral: { if (window.REGIAO === 'trilha2' || window.REGIAO === 'praca') break geral;   // a praca so confere o Quadro de Caçadas (caca.js so carrega nela)
      // a trilha2 so confere a pesca (o menu e as lojas ja sao conferidos no rio/cinzas/brasaria)
    k('m'); await espera(300); UI.home = true; UI.sel = 0; await cap('menu: inicio');
    for (let a = 0; a < ABAS.length; a++) { UI.home = false; UI.aba = a; UI.sel = 0; UI.ecoTela = 'lista'; UI.quem = 'jux'; await espera(120); await cap('aba ' + ABAS[a]);
      if (typeof ABA_ECOS !== 'undefined' && a === ABA_ECOS) for (const id of ['lamina', 'guardiao']) for (const q of ['jux', 'bino', 'felipe']) { UI.quem = q; UI.ecoVer = id; UI.ecoTela = 'eco'; UI.sel = 3; await espera(100); await cap('Ecos: ' + id + ' visto pelo ' + q); }
      if (a === 0 || a === 2 || a === 3) { UI.quem = 'bino'; await espera(100); await cap('aba ' + ABAS[a] + ' (Bino)'); UI.quem = 'felipe'; await espera(100); await cap('aba ' + ABAS[a] + ' (Felipe)'); } }
    // SISTEMA com os paineis abertos (2026-12-05: 'Camera da luta' entrou, 15 opcoes, LS=22)
    if (typeof ABA_SALVAR !== 'undefined') { const m0 = UI.menu, f0 = typeof fala !== 'undefined' ? fala : undefined; if (f0 !== undefined) fala = null;   // abre o menu mesmo se a pagina comecou numa fala (cinzas)
      UI.menu = true; UI.home = false; UI.aba = ABA_SALVAR;
      UI.sel = 7; UI.controles = true; await espera(120); await cap('Sistema: Controles aberto'); UI.controles = false;
      UI.sel = 8; UI.cines = { sel: 0 }; await espera(120); await cap('Sistema: Rever cutscenes aberto'); UI.cines = null;
      UI.sel = 9; UI.msgSalvo = 999; await espera(120); await cap('Sistema: Salvo!'); UI.msgSalvo = 0; UI.sel = 0; UI.menu = m0; if (f0 !== undefined) fala = f0; }
    // ABA GRUPO (grupo_tela.js): os 3 casos da reserva (2026-11-29, botao 'Reserva' nos cards)
    if (typeof ABA_GRUPO !== 'undefined' && typeof desenhaGrupo === 'function') { const fel0 = JOGO.felipe, res0 = JOGO.reserva, form0 = JOGO.formacao;
      for (const [nome, felOn, res] of [['Grupo: Jux e Bino, reserva vazia', false, []], ['Grupo: Jux em campo, Bino na reserva', false, ['bino']], ['Grupo: Jux, Bino e Felipe na reserva', true, ['felipe']]]) {
        JOGO.felipe = Object.assign({}, fel0, { ativo: felOn }); JOGO.reserva = res.slice(); JOGO.formacao = ['jux', 'bino', null, null];
        UI.home = false; UI.aba = ABA_GRUPO; UI.sel = 0; UI.grupoPega = null; await espera(120); await cap(nome); }
      JOGO.felipe = fel0; JOGO.reserva = res0; JOGO.formacao = form0; }
    // NOMES COM +N (forja, 2026-12-05): Status, Itens e Equipar com a Espada Runica +3 vestida e a Aurora +2
    if (typeof refinoDe === 'function') { const eq0 = JOGO.equip.arma, rf0 = JOGO.refino, f0 = typeof fala !== 'undefined' ? fala : undefined; if (f0 !== undefined) fala = null;   // (cinzas comeca numa fala: fecha para o menu abrir)
      JOGO.refino = { esp_runica: 3, aurora: 2, marreta_pedra: 5 }; JOGO.equip.arma = 'esp_runica';
      UI.menu = true; UI.home = false; UI.quem = 'jux';
      for (let a = 0; a < 3; a++) { UI.aba = a; UI.sel = 0; await espera(120); await cap('aba ' + ABAS[a] + ' com +N'); }
      UI.aba = 2; UI.quem = 'bino'; await espera(100); await cap('aba Equipar com +N (Bino)'); UI.quem = 'jux';
      JOGO.equip.arma = eq0; JOGO.refino = rf0; UI.menu = false; if (f0 !== undefined) fala = f0; }
    // (2026-12-05) o Diario (diario.js): as 3 paginas com o texto mais longo e o leitor aberto (inicio e fim da rolagem)
    if (typeof ABA_DIARIO !== 'undefined' && typeof desenhaDiarioJux === 'function') { const f0 = typeof fala !== 'undefined' ? fala : undefined; if (f0 !== undefined) fala = null;
      const sv = { c: JOGO.conhecidos, l: JOGO.lugares, p: JOGO.premiosDesc, d: JOGO.desc, pr: JOGO.provas, o: JOGO.ordemSabe, c2: JOGO.cap2 }, esp0 = typeof hero === 'object' ? hero.espada : undefined;
      JOGO.conhecidos = PESSOAS.map(p => p.id); JOGO.lugares = LUGARES.map(l => l.id); JOGO.premiosDesc = Object.keys(typeof ZONAS_DESC === 'object' ? ZONAS_DESC : {});
      JOGO.provas = Object.assign({}, JOGO.provas, { acolito: 'feita', skoll: 'feita', fenrir: 'feita', ignarok: 'vencida' }); JOGO.ordemSabe = true; JOGO.cap2 = Object.assign({}, JOGO.cap2, { fase: 'fim', ignVenceu: true }); if (typeof hero === 'object') hero.espada = true;
      UI.menu = true; UI.home = false; UI.aba = ABA_DIARIO; UI.diaLe = null;
      const maiorI = (l, f) => l.reduce((m, e, i) => f(e) > f(l[m]) ? i : m, 0);
      UI.diaPag = 0; UI.sel = maiorI(PESSOAS, p => p.quem.length + p.faz.length); await espera(100); await cap('Diário: pessoa com a frase maior (' + PESSOAS[UI.sel].id + ')');
      UI.sel = PESSOAS.length - 1; await espera(80); await cap('Diário: pessoas fim da lista');
      JOGO.conhecidos = ['vovo']; UI.sel = 1; await espera(80); await cap('Diário: pessoa não conhecida'); JOGO.conhecidos = PESSOAS.map(p => p.id);
      UI.diaPag = 1; for (let i = 0; i < LUGARES.length; i++) { UI.sel = i; await espera(80); await cap('Diário: lugar ' + LUGARES[i].id + ' (prêmio pego)'); }
      JOGO.premiosDesc = []; UI.sel = LUGARES.findIndex(l => l.id === 'garganta'); await espera(80); await cap('Diário: lugar garganta (prêmio não pego)');
      UI.diaPag = 2; const nF = h => (typeof FALAS !== 'undefined' && FALAS[h.f] ? FALAS[h.f].slice(0, 3).reduce((s, l) => s + l[1].length, 0) : 0);
      UI.sel = maiorI(HISTORIA, nF); await espera(80); await cap('Diário: história com falas longas (' + HISTORIA[UI.sel].f + ')');
      if (typeof FALAS !== 'undefined') for (const f of ['fest_chega', 'ign_vence', HISTORIA.reduce((m, h) => (FALAS[h.f] || []).length > (FALAS[m] || []).length ? h.f : m, 'inicio')].filter((v, i, a) => a.indexOf(v) === i)) { const i = HISTORIA.findIndex(h => h.f === f); if (i < 0 || !FALAS[f]) continue; UI.sel = i;
        UI.diaLe = { i, top: 0 }; await espera(80); await cap('Diário: leitor ' + f + ' (começo)');
        UI.diaLe.top = 9999; await espera(80); await cap('Diário: leitor ' + f + ' (fim da rolagem)'); window.__diaFim = (window.__diaFim || {}); window.__diaFim[f] = UI.diaLe.top; UI.diaLe = null; }
      // (2026-12-06) pagina Corrida: sem corridas e com um exemplo de JOGO.corrida (cada item da lista)
      if (typeof CORRIDA_DIA !== 'undefined') { const cr0 = JOGO.corrida; UI.diaPag = 3; JOGO.corrida = undefined; UI.sel = 0; await espera(80); await cap('Diário: corrida (sem corridas)');
        JOGO.corrida = { n: 5, vit: 2, pts: 4321, rec: 95.3, recs: { facil: 88.1, normal: 95.3, lenda: 101.7 }, botas: true, cachecol: false, melhores: { jux: 95.3, tico: 96.1, ingrid: 99.4, oskar: 100.2, bino: 103.9, borin: 108.5 } };
        for (let i = 0; i < CORRIDA_DIA.length; i++) { UI.sel = i; await espera(80); await cap('Diário: corrida ' + CORRIDA_DIA[i].id); }
        JOGO.corrida.botas = false; JOGO.corrida.cachecol = true; UI.sel = 0; await espera(80); await cap('Diário: corrida resumo (cachecol)'); JOGO.corrida = cr0; }
      Object.assign(JOGO, { conhecidos: sv.c, lugares: sv.l, premiosDesc: sv.p, desc: sv.d, provas: sv.pr, ordemSabe: sv.o, cap2: sv.c2 }); if (typeof hero === 'object') hero.espada = esp0;
      UI.diaPag = 0; UI.sel = 0; UI.menu = false; if (f0 !== undefined) fala = f0; }
    // BESTIARIO (2026-12-05, ficha nova com o inimigo animado, 'Vive em' e 'Peca rara'): todas as fichas com tudo revelado
    // (40 abates = fraquezas, drops e os 3 marcos). Confere tambem se o desenho cabe na caixa e se nada passa do fundo do painel.
    if (typeof ABA_BESTA !== 'undefined' && typeof desenhaBestiario === 'function' && (typeof REGIAO === 'undefined' || (REGIAO !== 'cinzas' && REGIAO !== 'brasaria'))) {
      const f0 = typeof fala !== 'undefined' ? fala : undefined; if (f0 !== undefined) fala = null;
      const sv = { b: JOGO.besta, m: JOGO.bestaMarco, r: JOGO.raros, t: JOGO.titulos, gil: JOGO.gil, inv: Object.assign({}, JOGO.inv), n: JOGO.nivel, e: JOGO.exp };
      JOGO.besta = {}; JOGO.bestaMarco = {}; for (const b of BESTIARIO) { JOGO.besta[b.id] = 40; JOGO.bestaMarco[b.id] = b.marcos.length; } JOGO.raros = { presa_geada: 1 }; JOGO.titulos = {};
      UI.menu = true; UI.home = false; UI.aba = ABA_BESTA; UI.sel = 0;
      if (typeof bestaFolha === 'function') { bestaFolha('lobo'); for (let i = 0; i < 60 && !window.JUX_INIM; i++) await espera(100);
        for (const b of BESTIARIO) { for (let i = 0; i < 20 && window.JUX_INIM && window.JUX_INIM[b.id] && !bestaFolha(b.id); i++) await espera(50); } }
      for (let i = 0; i < BESTIARIO.length; i++) { const b = BESTIARIO[i]; UI.sel = i; await espera(60); await cap('Bestiário: ' + b.id); const r = R[R.length - 1];
        const caixa = RC.find(q => Math.abs(q.x1 - q.x0 - 150) < 2 && Math.abs(q.y1 - q.y0 - 112) < 2);
        if (window.JUX_INIM && window.JUX_INIM[b.id]) { const im = IM[IM.length - 1];
          if (!im || !caixa) r.problemas.push({ tipo: 'BESTIÁRIO SEM DESENHO', texto: b.id });
          else { if (im.x0 < caixa.x0 - 1 || im.x1 > caixa.x1 + 1 || im.y0 < caixa.y0 - 1 || im.y1 > caixa.y1 + 1) r.problemas.push({ tipo: 'DESENHO SAI DA CAIXA', texto: b.id, img: [im.x0, im.y0, im.x1, im.y1].map(Math.round), caixa: [caixa.x0, caixa.y0, caixa.x1, caixa.y1].map(Math.round) });
            const dx = Math.abs((im.x0 + im.x1) / 2 - (caixa.x0 + caixa.x1) / 2); if (dx > 2) r.problemas.push({ tipo: 'DESENHO FORA DO CENTRO', texto: b.id, dx: Math.round(dx) });
            if (Math.max(im.x1 - im.x0, im.y1 - im.y0) < 60) r.problemas.push({ tipo: 'DESENHO PEQUENO DEMAIS', texto: b.id, tam: [Math.round(im.x1 - im.x0), Math.round(im.y1 - im.y0)] }); } }
        else r.problemas.push({ tipo: 'BESTIÁRIO SEM FOLHA (inimigos_sprites.js)', texto: b.id });
        for (const t of TX) if (t.y0 < 490 && t.y1 > 490 - 4) r.problemas.push({ tipo: 'PASSA DO FUNDO DO PAINEL', texto: t.s, y1: Math.round(t.y1) });
        for (const t of TX) if (t.sz < 11 && t.s !== '…') r.problemas.push({ tipo: 'LETRA PEQUENA', texto: t.s, px: Math.round(t.sz) }); }
      JOGO.titulos = {}; for (const b of BESTIARIO) for (const [, m] of b.marcos) if (m.titulo) JOGO.titulos[b.id] = m.titulo;
      UI.sel = 0; await espera(60); await cap('Bestiário: com todos os títulos');
      // CHEFES com 1 abate (2026-12-06): a ficha mostra tudo ja na 1a luta ('Deixou cair', 'nao caiu nessa luta'); e 1 bicho comum com 12 abates
      if (typeof BESTA_CHEFES !== 'undefined') { JOGO.titulos = {}; JOGO.raros = {}; JOGO.besta = {}; JOGO.bestaMarco = {}; for (const b of BESTIARIO) { JOGO.besta[b.id] = BESTA_CHEFES.has(b.id) ? 1 : 12; JOGO.bestaMarco[b.id] = b.marcos.filter(([n]) => n <= JOGO.besta[b.id]).length; }   // marcos ja pagos: senao o aviso 'Bestiario: ... 1 abate' cobre a tela
        let comum = false;
        for (let i = 0; i < BESTIARIO.length; i++) { const b = BESTIARIO[i]; const ch = BESTA_CHEFES.has(b.id); if (!ch && comum) continue; if (!ch) comum = true; UI.sel = i; await espera(60); await cap('Bestiário: ' + b.id + (ch ? ' (chefe 1 abate)' : ' (12 abates)')); const r = R[R.length - 1];
          for (const t of TX) if (t.y0 < 490 && t.y1 > 490 - 4) r.problemas.push({ tipo: 'PASSA DO FUNDO DO PAINEL', texto: t.s, y1: Math.round(t.y1) });
          for (const t of TX) if (t.sz < 11 && t.s !== '…') r.problemas.push({ tipo: 'LETRA PEQUENA', texto: t.s, px: Math.round(t.sz) }); } }
      Object.assign(JOGO, { besta: sv.b, bestaMarco: sv.m, raros: sv.r, titulos: sv.t, gil: sv.gil, inv: sv.inv, nivel: sv.n, exp: sv.e });
      UI.sel = 0; UI.menu = false; if (f0 !== undefined) fala = f0; }
    UI.home = true; UI.menu = false;
    if (typeof abreSaves === 'function') for (const m of ['salvar', 'carregar', 'caps']) { abreSaves(m); await espera(120); await cap('janela ' + m); UI.saves = null; }
    // nos mapas do motor (cinzas.html) a loja so abre sem fala na tela: fecha qualquer fala que tenha ficado aberta
    if (typeof REGIAO !== 'undefined' && (REGIAO === 'cinzas' || REGIAO === 'brasaria')) { console.log('layout: fala aberta antes da loja', fala && JSON.stringify(fala.linhas)); fala = null; }
    if (typeof uiFala === 'function') { uiFala('marta'); await espera(120); await cap('Marta: escolha'); UI.escolha = null; UI.loja = { id: 'marta', sel: 0, modo: 'comprar' }; await espera(120); await cap('Marta: loja'); UI.loja = null; }
    // FORJA · MELHORAR (2026-12-05): Borin no rio, Ursula em Brasaria. Casos: sem material (vermelho), +3 com 3 materiais,
    // nomes longos, lista com mais de 5 pecas (contador), peca no maximo e o fim da lista
    const ferreiro = (typeof REGIAO !== 'undefined' && REGIAO === 'brasaria') ? 'ursula' : (typeof REGIAO !== 'undefined' && REGIAO === 'cinzas') ? null : 'borin';
    if (ferreiro && typeof listaRefino === 'function' && typeof uiFala === 'function' && LOJAS[ferreiro]) {
      const inv0 = Object.assign({}, JOGO.inv), rf0 = JOGO.refino, gil0 = JOGO.gil; if (typeof fala !== 'undefined') fala = null;
      JOGO.refino = {}; uiFala(ferreiro); await espera(120); await cap(ferreiro + ': escolha com Melhorar');
      const iM = UI.escolha ? UI.escolha.ops.indexOf('Melhorar') : -1; if (iM >= 0) escolhe(iM); else UI.forja = { id: ferreiro, sel: 0 };
      JOGO.gil = 50; await espera(120); await cap(ferreiro + ': forja sem material e sem gil'); JOGO.gil = gil0;
      JOGO.refino = { aurora: 2 }; Object.assign(JOGO.inv, { minerio: 12, cristal: 1, pelagem: 3, escama_salamandra: 1 }); UI.forja.sel = 0; await espera(120); await cap(ferreiro + ': forja +3 (3 materiais, faltando)');
      Object.assign(JOGO.inv, { minerio: 99, cristal: 99, brasa: 99, pelagem: 99, geleia: 99, escama_salamandra: 99 }); JOGO.refino = { aurora: 4 }; await espera(120); await cap(ferreiro + ': forja +5 (3 materiais, 99 na bolsa)');
      for (const it of ['lanterna_halvard', 'esp_obsidiana', 'avental_ferreiro', 'pedra_raposa', 'luvas_ferr', 'botas_ferreiro', 'esp_runica', 'anel_gelo', 'coracao_brasa']) if (ITENS[it]) JOGO.inv[it] = 1;
      JOGO.refino = { aurora: 4, lanterna_halvard: 4, anel_gelo: 5, esp_runica: 3, avental_ferreiro: 2 };
      let l = listaRefino(); UI.forja.sel = Math.max(0, l.indexOf('lanterna_halvard')); await espera(120); await cap(ferreiro + ': forja nome longo +5 (' + l.length + ' pecas)');
      UI.forja.sel = Math.max(0, l.indexOf('avental_ferreiro')); await espera(120); await cap(ferreiro + ': forja protecao +3');
      UI.forja.sel = Math.max(0, l.indexOf('anel_gelo')); await espera(120); await cap(ferreiro + ': forja anel no maximo');
      UI.forja.sel = l.length - 1; await espera(120); await cap(ferreiro + ': forja fim da lista');
      // CENA DO FERREIRO por cima da Melhorar (a folha do Borin vem sob demanda: pede antes e espera carregar)
      if (typeof desenhaCenaForja === 'function') { if (typeof forjaFolha === 'function') { forjaFolha(); for (let i = 0; i < 30 && !forjaFolha() && ferreiro === 'borin'; i++) await espera(100); }
        UI.forja.sel = 0; UI.forja.anim = { id: l[0], t: 1.2 }; await espera(120); await cap(ferreiro + ': forja cena do ferreiro'); UI.forja.anim = null; }
      UI.forja = null; JOGO.inv = inv0; JOGO.refino = rf0; }
    // FORJA · CRIAR (2026-12-05): receitas do continente (7 no Borin, 2 na Ursula). Casos: nada na bolsa (falta), descricoes longas,
    // 'Precisa:' com 3 materiais e 99 de cada, falta gil, nivel baixo, contador '1–5 de 7' e fim da lista, e a cena por cima
    if (ferreiro && typeof desenhaTelaCria === 'function' && typeof receitasDe === 'function' && receitasDe(ferreiro).length) {
      const inv0 = Object.assign({}, JOGO.inv), gil0 = JOGO.gil, nv0 = JOGO.nivel, cr0 = JOGO.criados; if (typeof fala !== 'undefined') fala = null;
      UI.forja = null; uiFala(ferreiro); await espera(120); await cap(ferreiro + ': escolha com Criar');
      const iC = UI.escolha ? UI.escolha.ops.indexOf('Criar') : -1; if (iC >= 0) escolhe(iC); else { UI.escolha = null; UI.cria = { id: ferreiro, sel: 0 }; }
      if (!UI.cria) UI.cria = { id: ferreiro, sel: 0 };
      const l = receitasDe(ferreiro), sel = id => { UI.cria.sel = Math.max(0, l.indexOf(id)); };
      for (const m of ['pelagem', 'pelagem_alfa', 'minerio', 'cristal', 'geleia', 'brasa', 'escama_salamandra']) delete JOGO.inv[m];
      await espera(120); await cap(ferreiro + ': criar sem material (' + l.length + ' receitas)');
      for (const id of ['talisma_cacador', 'anel_brasa', 'anel_salamandra']) if (l.includes(id)) { sel(id); await espera(100); await cap(ferreiro + ': criar desc longa ' + id); }
      Object.assign(JOGO.inv, { pelagem: 99, pelagem_alfa: 99, minerio: 99, cristal: 99, geleia: 99, brasa: 99, escama_salamandra: 99 });
      JOGO.criados = {}; for (const id of l) { JOGO.inv[id] = 12; JOGO.criados[id] = 15; }
      if (l.includes('luvas_alfa')) { sel('luvas_alfa'); await espera(100); await cap(ferreiro + ': criar Luvas do Alfa 99 de cada'); }
      UI.cria.sel = l.length - 1; await espera(100); await cap(ferreiro + ': criar fim da lista');
      JOGO.gil = 50; UI.cria.sel = 0; await espera(100); await cap(ferreiro + ': criar falta gil'); JOGO.gil = gil0;
      JOGO.nivel = 4; await espera(100); await cap(ferreiro + ': criar nivel baixo'); JOGO.nivel = nv0;
      UI.cria.sel = 0; UI.cria.anim = { id: l[0], t: 1.2 }; await espera(120); await cap(ferreiro + ': criar cena do ferreiro');
      UI.cria.anim = { id: l[0], t: .1 }; await espera(60); await cap(ferreiro + ': criar cena do ferreiro (comeco)'); UI.cria.anim = null;
      UI.cria = null; JOGO.inv = inv0; JOGO.gil = gil0; JOGO.nivel = nv0; JOGO.criados = cr0; }
    // TRILHA DAS CINZAS (cinzas.html?layout): a loja do Tiberio e a caixa de fala com o retrato dele (as falas mais compridas)
    if (typeof REGIAO !== 'undefined' && REGIAO === 'cinzas' && typeof uiFala === 'function') {
      uiFala('tiberio'); await espera(120); await cap('Tibério: escolha'); UI.escolha = null;
      UI.loja = { id: 'tiberio', sel: 0, modo: 'comprar' }; await espera(120); await cap('Tibério: loja');
      UI.loja.sel = LOJAS.tiberio.itens.indexOf('unguento_frio'); await espera(80); await cap('Tibério: loja (Unguento Frio)'); UI.loja = null;
      const todas = [].concat(...CZ_TIB_CONVERSAS, CZ_TIB_DEPOIS, CZ_TIB_VIU, ...Object.values(CZ_FALAS)), maior = (q) => todas.filter(l => l[0] === q).sort((a, b) => b[1].length - a[1].length)[0];
      for (const q of ['Tibério', 'Jux', '✦']) { const l = maior(q); if (!l) continue; fala = { linhas: [l], i: 0, letras: 9999 }; await espera(250); await cap('fala: ' + q + ' (a mais comprida)'); }
      fala = null; }
    // BRASÁRIA (brasaria.html?layout): as 3 lojas, a taverna, o mural, as missões do mural e as falas mais compridas (com retrato)
    if (typeof REGIAO !== 'undefined' && REGIAO === 'brasaria' && typeof uiFala === 'function') {
      fala = null;
      for (const id of ['ursula', 'salvia', 'mercado']) { uiFala(id); await espera(120); await cap(id + ': escolha'); UI.escolha = null;
        UI.loja = { id, sel: 0, modo: 'comprar' }; await espera(120); await cap(id + ': loja');
        for (let i = 1; i < LOJAS[id].itens.length; i++) { UI.loja.sel = i; await espera(60); await cap(id + ': loja item ' + i); }
        if (LOJAS[id].compra) { UI.loja.modo = 'vender'; UI.loja.sel = 0; JOGO.inv.escama_salamandra = 3; await espera(80); await cap(id + ': vender'); }
        UI.loja = null; }
      abreFala('gorm'); await espera(120); await cap('taverna: escolha'); UI.escolha = null;
      brB().mural = true; abreFala('mural'); await espera(120); await cap('mural'); UI.escolha = null; fala = null;
      for (const k of ['gato_pipo', 'carvao_tiberio', 'escamas_salvia']) JOGO.missoes[k] = { st: 'ativa', v0: 0 };
      UI.menu = true; UI.home = false; UI.aba = ABA_MISSOES;
      for (let i = 0; i < listaDiario().length; i++) { UI.sel = i; await espera(80); await cap('missões: ' + listaDiario()[i]); }
      UI.menu = false;
      const todas = [].concat(...Object.values(BR_CONVERSAS).flat(), ...Object.values(BR_DEPOIS), ...Object.values(BR_FALAS),
        ['gato_pipo', 'carvao_tiberio', 'escamas_salvia'].flatMap(k => [...MISSOES[k].oferta, ...MISSOES[k].entrega, ...MISSOES[k].lembra]));
      const maior = q => todas.filter(l => l[0] === q).sort((a, b) => b[1].length - a[1].length)[0];
      for (const q of ['Úrsula', 'Dona Sálvia', 'Gorm', 'Pipo', 'Capitão Bigode', 'Guarda', 'Jux', 'Bino', '✦']) { const l = maior(q); if (!l) continue;
        fala = { linhas: [l], i: 0, letras: 9999 }; await espera(300); await cap('fala: ' + q + ' (a mais comprida)'); }
      fala = null; }
    // COZINHAR COM A INGRID (2026-12-05, cozinha.js): as 3 fases com os textos mais longos. Confere tambem: letra < 11 px,
    // texto encostando na borda do painel (menos de 8 px), texto por cima da cena da Ingrid e o fundo do painel.
    if (typeof desenhaTelaCozinha === 'function' && typeof abreCozinha === 'function' && typeof COZ_PRATOS !== 'undefined') {
      const inv0 = Object.assign({}, JOGO.inv), gil0 = JOGO.gil; if (typeof fala !== 'undefined') fala = null; UI.menu = false;
      let cozIni = 0; const desC0 = window.desenhaTelaCozinha; window.desenhaTelaCozinha = function () { cozIni = TX.length; return desC0.apply(this, arguments); };   // so os textos da tela (nao as marcas '✔' do mapa por tras)
      const capC = async n => { await cap(n); const r = R[R.length - 1], PX0 = 120, PX1 = W - 120, PY1 = 50 + H - 96, CENA = { x0: 138, y0: 102, x1: 368, y1: 102 + H - 96 - 70 };
        for (const t of TX.slice(cozIni)) { if (t.sz < 11 && t.s !== '…') r.problemas.push({ tipo: 'LETRA PEQUENA', texto: t.s, px: Math.round(t.sz) });
          if (t.x0 < PX0 + 8 || t.x1 > PX1 - 8 || t.y1 > PY1 - 3) r.problemas.push({ tipo: 'ENCOSTA NA BORDA DO PAINEL', texto: t.s, caixa: [t.x0, t.y0, t.x1, t.y1].map(Math.round) });
          if (t.s !== '…' && t.x0 < CENA.x1 + 4 && t.x1 > CENA.x0 && t.y0 < CENA.y1 && t.y1 > CENA.y0) r.problemas.push({ tipo: 'POR CIMA DA CENA DA INGRID', texto: t.s }); } };
      if (typeof uiFala === 'function') { uiFala('ingrid'); await espera(120); await cap('Ingrid: escolha'); UI.escolha = null; }
      if (typeof cozFolha === 'function') { cozFolha(); for (let i = 0; i < 40 && !cozFolha(); i++) await espera(100); }
      for (const id of COZ_PRATOS) { JOGO.inv[id] = 99; JOGO.inv[id + '_cap'] = 99; }
      abreCozinha('ingrid'); const z = UI.coz;
      for (let i = 0; i < COZ_PRATOS.length; i++) { z.sel = i; z.fase = 'lista'; await espera(80); await capC('Cozinhar: lista ' + COZ_PRATOS[i] + ' (99 e 99 caprichados)'); }
      for (const id of ['torta', 'ensopado']) {
        Object.assign(z, { fase: 'jogo', prato: id, i: 0, pts: 0, res: [], p: .5, dir: 1, vel: 0, faixa: [.4, .56], t: 0, anim: null, ult: 0 }); await espera(80); await capC('Cozinhar: jogo ' + id + ' (começo)');
        Object.assign(z, { i: 2, res: [2, 1], pts: 3, anim: null, ult: 0 }); await espera(80); await capC('Cozinhar: jogo ' + id + ' (3º ingrediente)');
        Object.assign(z, { i: 2, res: [2, 1, 0], anim: { t: .2, q: 3, r: 2 }, ult: 0 }); await espera(80); await capC('Cozinhar: jogo ' + id + ' (PERFEITO!)'); z.anim = null; }
      for (const [nome, t, cap0, pts] of [['provando', .5, false, 0], ['caprichado', 2, true, 6], ['bom', 2, false, 3], ['passou do ponto', 2, false, 1]]) {
        Object.assign(z, { fase: 'fim', prato: 'torta', res: [2, 1, 0], t, cap: cap0, pts, anim: null, ult: 0 }); await espera(80); await capC('Cozinhar: fim ' + nome); }
      UI.coz = null; JOGO.inv = inv0; JOGO.gil = gil0; window.desenhaTelaCozinha = desC0; }
    } // fim do bloco geral
    // QUADRO DE CAÇADAS (caca.js, 2026-12-07): a escolha com o subtitulo mais comprido ('Cace os três alfas... (n/3)') e os cartazes
    // nos 3 estados (CAÇADO, aceita, novo); depois com o prêmio pego ('★ Caçador-Mor ...'); e cada fala do prêmio na caixa de fala
    { const cap0 = cap;
    if (window.REGIAO === 'praca' && typeof menuCaca === 'function' && typeof CACAS !== 'undefined' && typeof abreCaca === 'function') {
      const f0 = typeof fala !== 'undefined' ? fala : undefined; if (f0 !== undefined) fala = null; UI.menu = false; UI.escolha = null;
      // o '!' dourado do quadro no mapa sai do alto da tela com a camera longe: nao e texto da tela (nao se ve), entao nao conta
      const cap = async n => { await cap0(n); const r = R[R.length - 1]; r.problemas = r.problemas.filter(p => !(p.tipo === 'FORA DA TELA' && p.texto === '!')); };
      const ch0 = JOGO.chefes, cc0 = JOGO.cacas, gil0 = JOGO.gil, tit0 = JOGO.titulos;
      JOGO.chefes = Object.assign({}, ch0, { goblin_rei: true, vesper: false, morcego_rei: false }); JOGO.cacas = { visto: true, vesper: 'aceita' };
      menuCaca(); await espera(120); await cap('Caçadas: escolha (1/3, CAÇADO / aceita / novo)');
      JOGO.chefes = Object.assign({}, ch0, { goblin_rei: true, vesper: true, morcego_rei: false }); menuCaca(); await espera(120); await cap('Caçadas: escolha (2/3)');
      JOGO.chefes = Object.assign({}, ch0, { goblin_rei: true, vesper: true, morcego_rei: true }); JOGO.cacas = { visto: true, premioFinal: true };
      menuCaca(); await espera(120); await cap('Caçadas: escolha (Caçador-Mor)'); UI.escolha = null;
      JOGO.cacas = { visto: true }; abreCaca(); const lin = fala ? fala.linhas : []; fala = null;
      for (let i = 0; i < lin.length; i++) { fala = { linhas: [lin[i]], i: 0, letras: 9999 }; await espera(250); await cap('Caçadas: fala do prêmio ' + (i + 1) + ' (' + lin[i][0] + ')'); }
      fala = null; UI.escolha = null; JOGO.chefes = ch0; JOGO.cacas = cc0; JOGO.gil = gil0; JOGO.titulos = tit0; if (f0 !== undefined) fala = f0; } }
    // PESCA NO MAPA (refeita 2026-12-05, pesca.js; so existe na trilha2.html?layout). A tela antiga (desenhaTelaPesca/UI.pesca) nao existe mais.
    // 1) o cartao HTML do tutorial 'pesca' (tutorial.js): mede o cartao e cada linha no DOM (nao sai da tela, nenhuma linha estoura, letra >= 11 px).
    // 2) o cartao do peixe pescado (desenhaCartaPeixe): cada especie em 3 casos (primeiro, recorde novo, recorde mantido). Confere: letra < 11 px,
    //    texto a menos de 8 px da borda do cartao, texto por cima do icone do peixe ou do brilho girando atras dele.
    if (window.REGIAO === 'trilha2' && typeof desenhaCartaPeixe === 'function' && typeof abrePesca === 'function' && typeof PM === 'object') {
      if (typeof fala !== 'undefined') fala = null; UI.menu = false; UI.escolha = null;
      const tut0 = JOGO.tut, peixes0 = JOGO.peixes, rec0 = JOGO.recPeixe;
      // 1) o tutorial
      if (typeof TUTS === 'object' && TUTS.pesca && typeof tutMostra === 'function') {
        JOGO.tut = {}; const od = typeof OPC === 'object' ? OPC.dicas : undefined; if (typeof OPC === 'object') OPC.dicas = true;
        tutMostra('pesca'); await espera(120);
        const r = { tela: 'Pesca: cartão do tutorial (HTML)', textos: 0, problemas: [], img: '' }, fundo = document.body.lastElementChild, c = fundo && fundo.firstElementChild;
        if (!c) r.problemas.push({ tipo: 'CARTAO DO TUTORIAL NAO ABRIU', texto: 'pesca' });
        else { const cr = c.getBoundingClientRect(), VW = innerWidth, VH = innerHeight;
          if (cr.left < 8 || cr.top < 8 || cr.right > VW - 8 || cr.bottom > VH - 8) r.problemas.push({ tipo: 'CARTAO SAI DA TELA', texto: TUTS.pesca.t, caixa: [cr.left, cr.top, cr.right, cr.bottom].map(Math.round), tela: [VW, VH] });
          for (const p of c.children) { r.textos++; const pr = p.getBoundingClientRect(), fs = parseFloat(getComputedStyle(p).fontSize);
            if (fs < 11) r.problemas.push({ tipo: 'LETRA PEQUENA', texto: p.textContent, px: fs });
            if (p.scrollWidth > p.clientWidth + 1 || pr.left < cr.left + 8 || pr.right > cr.right - 8 || pr.bottom > cr.bottom - 4) r.problemas.push({ tipo: 'LINHA ESTOURA O CARTAO', texto: p.textContent, caixa: [pr.left, pr.top, pr.right, pr.bottom].map(Math.round) }); }
          r.medidas = { cartao: [cr.left, cr.top, cr.width, cr.height].map(Math.round), linhas: [...c.children].map(p => Math.round(p.getBoundingClientRect().height)) }; }
        R.push(r); await espera(400); if (typeof tutFecha === 'function') tutFecha(); await espera(80);
        if (typeof OPC === 'object') OPC.dicas = od; }
      // 2) o cartao do peixe
      JOGO.tut = Object.assign({}, tut0 || {}, { pesca: true });
      let peIni = 0, imIni = 0; const desP0 = window.desenhaCartaPeixe; window.desenhaCartaPeixe = function () { peIni = TX.length; imIni = IM.length; return desP0.apply(this, arguments); };
      const capP = async n => { await cap(n); const r = R[R.length - 1], CW = 380, CH = 236, CX0 = W / 2 - CW / 2, CY0 = H / 2 - CH / 2 - 20, CX1 = CX0 + CW, CY1 = CY0 + CH;
        const ic = IM.slice(imIni).find(q => q.x1 - q.x0 > 60), cx = CX0 + 86, cy = CY0 + 120, BRI = { x0: cx - 72, y0: cy - 72, x1: cx + 72, y1: cy + 72 };
        for (const t of TX.slice(peIni)) { if (t.sz < 11 && t.s !== '…') r.problemas.push({ tipo: 'LETRA PEQUENA', texto: t.s, px: Math.round(t.sz) });
          if (t.x0 < CX0 + 8 || t.x1 > CX1 - 8 || t.y0 < CY0 + 6 || t.y1 > CY1 - 6) r.problemas.push({ tipo: 'ENCOSTA NA BORDA DO CARTAO', texto: t.s, caixa: [t.x0, t.y0, t.x1, t.y1].map(Math.round), cartao: [CX0, CY0, CX1, CY1] });
          for (const [q, tipo] of [[ic, 'ICONE POR CIMA DO TEXTO'], [BRI, 'BRILHO POR CIMA DO TEXTO']]) if (q && t.x0 < q.x1 && t.x1 > q.x0 && t.y0 < q.y1 && t.y1 > q.y0) r.problemas.push({ tipo, texto: t.s, caixa: [t.x0, t.y0, t.x1, t.y1].map(Math.round) }); } };
      abrePesca(); PM.fase = 'pegou'; if (typeof iconeItem === 'function') { iconeItem(document.createElement('canvas').getContext('2d'), 'peixe_gelo', 0, 0, 16); await espera(800); }   // carrega o atlas dos icones antes da 1a foto
      const ANT = { peixe_gelo: [24, .45], truta_prata: [50, 2.1], salmao_neve: [86, 7.4], enguia_azul: [120, 3.3], lucio_anciao: [120, 15.2] };
      for (const [id] of PEIXES_LUGAR.trilha2) { const F = FAIXA_PEIXE[id], [ac, ak] = ANT[id];
        for (const [caso, carta] of [['primeiro', { cm: F[1], kg: F[3] * 1.07, rec: false, primeiro: true, ant: undefined }],
          ['novo recorde', { cm: F[1], kg: Math.round(F[3] * 1.07 * 10) / 10 || .48, rec: true, primeiro: false, ant: { cm: ac, kg: ak } }],
          ['recorde mantido', { cm: F[0], kg: id === 'peixe_gelo' ? .12 : F[2], rec: false, primeiro: false, ant: { cm: ac, kg: ak } }]]) {
          carta.kg = carta.kg < 1 ? Math.round(carta.kg * 100) / 100 : Math.round(carta.kg * 10) / 10;
          JOGO.peixes = { [id]: 128 }; PM.on = true; PM.carta = Object.assign({ id, t: 1 }, carta); PM.ult = 0;
          await espera(80); await capP('Pesca: cartão ' + id + ' (' + caso + ')'); } }
      PM.carta = null; if (typeof fechaPesca === 'function') fechaPesca(); window.desenhaCartaPeixe = desP0; JOGO.tut = tut0; JOGO.peixes = peixes0; JOGO.recPeixe = rec0; }
    const pre = document.createElement('pre'); pre.id = 'layout_relatorio'; pre.textContent = JSON.stringify(R.map(r => ({ tela: r.tela, textos: r.textos, problemas: r.problemas, medidas: r.medidas })), null, 1); document.body.appendChild(pre);
    for (const r of R) { const im = document.createElement('img'); im.dataset.tela = r.tela; im.src = r.img; document.body.appendChild(im); }
    document.title = 'LAYOUT PRONTO';
  }
  addEventListener('load', () => { roda().catch(e => { const pre = document.createElement('pre'); pre.id = 'layout_relatorio'; pre.textContent = 'ERRO: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); }); });
})();
