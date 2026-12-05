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
  let grava = false, TX = [], RC = [];
  const mapa = (c, x, y) => { const m = c.getTransform(), k = window.HD_TELA || 1; return [(m.a * x + m.c * y + m.e) / k, (m.b * x + m.d * y + m.f) / k]; };
  const esc = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b) || 1; };
  function guardaTexto(c, s, x, y) { if (!grava || !s || !String(s).trim()) return; const w = c.measureText(String(s)).width, sz = (parseFloat((c.font.match(/(\d+(\.\d+)?)px/) || [])[1]) || 12);
    const al = c.textAlign, x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x, k = esc(c), [ax, ay] = mapa(c, x0, y - sz * .78), [bx, by] = mapa(c, x0 + w, y + sz * .22), [px, py] = mapa(c, x, y - sz * .3);
    if (c.globalAlpha < .05) return; TX.push({ s: String(s), x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by), px, py, sz: sz * k }); }
  P.fillText = function (s, x, y, mw) { guardaTexto(this, s, x, y); return orig.fillText.apply(this, arguments); };
  P.strokeText = function (s, x, y, mw) { return orig.strokeText.apply(this, arguments); };   // o contorno e do mesmo texto: conta so o fillText
  P.roundRect = function (x, y, w, h) { if (grava && w > 24 && h > 14) { const [ax, ay] = mapa(this, x, y), [bx, by] = mapa(this, x + w, y + h); RC.push({ x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by) }); } return orig.roundRect.apply(this, arguments); };
  const espera = ms => new Promise(r => setTimeout(r, ms)), quadros = n => new Promise(r => { let k = 0; (function f() { if (++k > n) r(); else requestAnimationFrame(f); })(); });
  async function capta(nome) {
    TX = []; RC = []; const des = () => { if (window.__rio && __rio.desenha) __rio.desenha(); };   // desenha direto (sem janela nao ha requestAnimationFrame)
    des(); grava = true; des(); grava = false;
    const cv = document.querySelector('canvas'), W0 = cv.width / (window.HD_TELA || 1), H0 = cv.height / (window.HD_TELA || 1), prob = [];
    const PAINEL = { x0: 88, y0: 38, x1: W0 - 88, y1: H0 - 48 };
    for (const t of TX) {
      if (t.x0 < -1 || t.x1 > W0 + 1 || t.y0 < -1 || t.y1 > H0 + 1) { prob.push({ tipo: 'FORA DA TELA', texto: t.s, x: Math.round(t.x0), y: Math.round(t.y0) }); continue; }
      // o quadro onde o texto comeca (o menor que contem o ponto de ancora)
      const dono = RC.filter(r => t.px >= r.x0 && t.px <= r.x1 && t.py >= r.y0 && t.py <= r.y1 && (r.x1 - r.x0) < W0 * .98).sort((a, b) => (a.x1 - a.x0) * (a.y1 - a.y0) - (b.x1 - b.x0) * (b.y1 - b.y0))[0];
      if (dono) { const sx = Math.max(0, dono.x0 - t.x0, t.x1 - dono.x1), sy = Math.max(0, dono.y0 - t.y0, t.y1 - dono.y1);
        if (sx > 3 || sy > 4) prob.push({ tipo: 'VAZA DO QUADRO', texto: t.s, passa_px: Math.round(Math.max(sx, sy)), quadro: [dono.x0, dono.y0, dono.x1, dono.y1].map(Math.round) }); }
      // a tela de inicio do menu ocupa a tela toda (sem painel)
      if ((UI.menu && !UI.home) || UI.saves || UI.loja || UI.forja || UI.cria) { if (t.x1 > PAINEL.x1 + 2 || t.x0 < PAINEL.x0 - 2) prob.push({ tipo: 'FORA DO PAINEL', texto: t.s, x0: Math.round(t.x0), x1: Math.round(t.x1) }); }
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
    const R = [], cap = async n => { window.__layoutPasso = n; R.push(await capta(n)); };   // __layoutPasso: em que tela parou (para achar travas)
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
    const pre = document.createElement('pre'); pre.id = 'layout_relatorio'; pre.textContent = JSON.stringify(R.map(r => ({ tela: r.tela, textos: r.textos, problemas: r.problemas })), null, 1); document.body.appendChild(pre);
    for (const r of R) { const im = document.createElement('img'); im.dataset.tela = r.tela; im.src = r.img; document.body.appendChild(im); }
    document.title = 'LAYOUT PRONTO';
  }
  addEventListener('load', () => { roda().catch(e => { const pre = document.createElement('pre'); pre.id = 'layout_relatorio'; pre.textContent = 'ERRO: ' + e.message + '\n' + e.stack; document.body.appendChild(pre); }); });
})();
