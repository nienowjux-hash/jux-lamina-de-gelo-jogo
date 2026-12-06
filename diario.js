/* DIÁRIO (PLANO_ATIVIDADES.md parte 1, 2026-12-05): aba nova do menu com 3 páginas (Q troca):
   - Pessoas: quem o Jux já conheceu (retrato, quem é, o que vende ou faz). Quem ainda não apareceu: "? ? ?".
   - Lugares: as zonas visitadas, descobertas x/y e o prêmio da zona (descobertas.js ZONAS_DESC).
   - História: as falas importantes de cada capítulo (FALAS do vila_motor.js), liberadas conforme a história anda. ENTER lê.
   Estado: JOGO.conhecidos = [ids de retrato], JOGO.lugares = [zonas]. Saves antigos: deduz pelo progresso (diarioDeduz).
   Carregar depois do vila_menu.js e do grupo_tela.js (ABA_GRUPO = 9). */
'use strict';
const ABA_DIARIO = 10;
if (!ABAS.includes('Diário')) ABAS.push('Diário');
if (!HOME.some(h => h[0] === 'Diário')) HOME.splice(2, 0, ['Diário', ABA_DIARIO]);
const PAG_DIARIO = ['Pessoas', 'Lugares', 'História', 'Corrida'];

const PESSOAS = [
  {id: 'vovo', nome: 'Vovó Hilda', quem: 'Curandeira de Invernália. Rabugenta, chama todo mundo de forasteiro, e foi a primeira a te dar um teto.', faz: 'Vende poções e remédios.'},
  {id: 'tico', nome: 'Tico', quem: 'O menino que não larga a saia da Vovó. Filho do caçador Halvard.', faz: ''},
  {id: 'borin', nome: 'Borin', quem: 'Ferreiro anão. Grita, ri alto e faz o melhor ferro do norte.', faz: 'Forja: compra, melhora (+1 a +5) e cria peças com materiais.'},
  {id: 'ingrid', nome: 'Ingrid', quem: 'A padeira. Jura que pão quentinho dá força pra aventura. Literalmente.', faz: 'Vende comidas que fortalecem por algumas lutas.'},
  {id: 'oskar', nome: 'Oskar', quem: 'Lenhador de poucas palavras e braço forte.', faz: ''},
  {id: 'bacon', nome: 'Sir Bacon', quem: 'O porco mais nobre (e mais fujão) de Invernália.', faz: ''},
  {id: 'aurora', nome: 'Aurora', quem: 'A espada que fala. Esperou mil anos por um Portador e ficou com você.', faz: 'A sua arma: melhora na forja.'},
  {id: 'bino', nome: 'Bino', quem: 'Bárbaro calado e protetor. O seu primeiro companheiro.', faz: 'Luta no time com a Marreta de Pedra.'},
  {id: 'halvard', nome: 'Halvard', quem: 'Caçador de Invernália e pai do Tico.', faz: ''},
  {id: 'capitao', nome: 'Capitão Dente-de-Ferro', quem: 'Ex-pirata. Hoje dono do "Comércio Honesto". Nunca mais roubou. Quase.', faz: 'Vende poções e algumas peças.'},
  {id: 'bolotao', nome: 'Bolotão', quem: 'O amigo de neve do Tico, que ganhou vida… e raiva.', faz: ''},
  {id: 'presa', nome: 'Presa-Antiga', quem: 'O lobo ancião do Pico do Uivo. Guarda os ossos dos ancestrais.', faz: ''},
  {id: 'felipe', nome: 'Felipe', quem: 'Arqueiro do vento. Preguiçoso, quieto e muito inteligente.', faz: 'Luta no time com o arco.'},
];
const LUGARES = [
  {id: 'vila', nome: 'Invernália', txt: 'A vila no meio da neve: a praça com a árvore de cristal, as casas, a forja e o altar.'},
  {id: 'trilha', nome: 'Trilha dos Pinheiros', txt: 'A saída da vila: o acampamento dos saqueadores e o lago congelado.'},
  {id: 'garganta', nome: 'Garganta Gelada', txt: 'Paredões de gelo, a torre em ruínas e o círculo do ritual.'},
  {id: 'vale', nome: 'Vale dos Lobos', txt: 'A toca dos lobos livres e o moinho preso no gelo.'},
  {id: 'caverna', nome: 'Caverna', txt: 'Túneis de cristal e a câmara onde o Skoll estava acorrentado.'},
  {id: 'pico', nome: 'Pico do Uivo', txt: 'O alto da montanha: o crânio gigante e o círculo de pedras do Fenrir.'},
];
const ZONA_TRECHOS = {vila: ['chiqueiro', 'praca', 'casas', 'forja', 'altar', 'floresta', 'portao', 'vila']};
const zonaLugar = r => {for (const z in ZONA_TRECHOS) if (ZONA_TRECHOS[z].includes(r)) return z; return typeof zonaDe === 'function' ? (zonaDe(r) || (/^trilha/.test(r) ? 'trilha' : null)) : null;};
const dC2 = () => JOGO.cap2 || {}, dFASES2 = ['volta', 'preparo', 'noite', 'ataque', 'manha', 'fim'], dFase2 = f => JOGO.cap2 && dFASES2.indexOf(dC2().fase) >= dFASES2.indexOf(f);
const dProva = k => (JOGO.provas || {})[k] === 'feita' || (JOGO.provas || {})[k] === 'vencida';
// as falas importantes, por capítulo, e quando liberam
const HISTORIA = [
  {cap: 1, t: 'O começo', f: 'inicio', ok: () => true},
  {cap: 1, t: 'A espada que fala', f: 'altar_ganha', ok: () => !!(typeof hero === 'object' && hero.espada)},
  {cap: 1, t: 'O sol negro', f: 'ordem_ve', ok: () => !!JOGO.ordemSabe},
  {cap: 1, t: 'O Acólito', f: 'acolito_vence', ok: () => dProva('acolito')},
  {cap: 1, t: 'O Skoll acorrentado', f: 'skoll_vence', ok: () => dProva('skoll')},
  {cap: 1, t: 'A prova do Fenrir', f: 'prova_vence', ok: () => dProva('fenrir')},
  {cap: 2, t: 'A volta para casa', f: 'fest_volta', ok: () => dFase2('volta')},
  {cap: 2, t: 'A noite do festival', f: 'fest_chega', ok: () => dFase2('noite')},
  {cap: 2, t: 'O ataque', f: 'atq_comeca', ok: () => dFase2('ataque')},
  {cap: 2, t: 'O Ignarok', f: 'ign_vence', ok: () => !!dC2().ignVenceu || dProva('ignarok')},
  {cap: 2, t: 'A pedra do Halvard', f: 'manha2_memorial', ok: () => dFase2('manha')},
];
// saves antigos: quem e onde o Jux ja conheceu, pelo que ja aconteceu
function diarioDeduz() {
  const K = new Set(JOGO.conhecidos || []), L = new Set(JOGO.lugares || []), esp = typeof hero === 'object' && hero.espada;
  K.add('vovo'); K.add('bacon'); L.add('vila');
  if (esp) ['aurora', 'tico', 'borin', 'ingrid', 'oskar'].forEach(k => K.add(k));
  if (JOGO.bino && JOGO.bino.ativo) K.add('bino');
  if (JOGO.felipe && JOGO.felipe.ativo) K.add('felipe');
  const ch = JOGO.chefes || {}; if (ch.capitao) K.add('capitao'); if (ch.bolotao) K.add('bolotao'); if (ch.presa) K.add('presa');
  if (JOGO.cap2 || (typeof estadoMissao === 'function' && estadoMissao('machado_halvard') === 'feita')) K.add('halvard');
  for (const d of (typeof DESCOBERTAS !== 'undefined' ? DESCOBERTAS : [])) if ((JOGO.desc || []).includes(d.id)) {const z = zonaLugar(d.regiao); if (z) L.add(z);}
  if (dProva('acolito')) L.add('garganta'); if (dProva('skoll')) {L.add('vale'); L.add('caverna');} if (dProva('fenrir')) L.add('pico');
  if (esp) L.add('trilha');
  JOGO.conhecidos = [...K]; JOGO.lugares = [...L];
}
// conhece quem aparece falando (a caixa de fala) e marca o lugar onde o Jux esta
let diarioIniciou = false;
setInterval(() => {
  if (typeof JOGO !== 'object' || typeof REGIAO === 'undefined') return;
  if (!diarioIniciou) {diarioIniciou = true; diarioDeduz();}
  const z = zonaLugar(REGIAO); if (z && !(JOGO.lugares || []).includes(z)) (JOGO.lugares = JOGO.lugares || []).push(z);
  if (typeof fala !== 'undefined' && fala && fala.linhas && fala.linhas[fala.i] && typeof RET_DE === 'object') {
    const id = RET_DE[fala.linhas[fala.i][0]]; if (id && id !== 'jux' && !(JOGO.conhecidos || []).includes(id) && PESSOAS.some(p => p.id === id)) (JOGO.conhecidos = JOGO.conhecidos || []).push(id);}
}, 500);

const pagD = () => UI.diaPag || 0;
function diarioLista() {const p = pagD(); return p === 0 ? PESSOAS : p === 1 ? LUGARES : p === 2 ? HISTORIA : CORRIDA_DIA;}
// pagina CORRIDA (A Grande Descida, corrida.js -> JOGO.corrida): recordes por dificuldade, pontos, vitorias, premios e o recorde de cada morador
const CORRIDA_DIA = [{id: 'resumo', nome: 'A Grande Descida'}, {id: 'facil', nome: 'Recorde: Fácil'}, {id: 'normal', nome: 'Recorde: Normal'}, {id: 'lenda', nome: 'Recorde: Lenda'},
  {id: 'rivais', nome: 'Os rivais da vila'}];
const fmtCorrida = t => {if (!t) return '—'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', ',');};
function diarioAtiva(i) {if (pagD() !== 2) return; const h = HISTORIA[i]; if (!h || !h.ok() || typeof FALAS === 'undefined' || !FALAS[h.f]) {som(SOM.ui_mover, .4); return;} UI.diaLe = {i, top: 0}; som(SOM.ui_vez, .5);}
function teclaDiarioJux(k) {
  if (UI.diaLe) {
    if (k === 'arrowdown' || k === 's') UI.diaLe.top++; else if (k === 'arrowup' || k === 'w') UI.diaLe.top = Math.max(0, UI.diaLe.top - 1);
    else if (k === 'escape' || k === 'backspace' || k === 'enter' || k === ' ' || k === 'e') {UI.diaLe = null; som(SOM.ui_mover, .4);}
    else if (k === 'm' || k === 'i') {UI.diaLe = null; return false;}
    return true;
  }
  if (k === 'q' || k === 'pageup' || k === 'pagedown') {UI.diaPag = (pagD() + (k === 'pageup' ? 3 : 1)) % 4; UI.sel = 0; som(SOM.ui_mover, .3); return true;}
  return false;
}
function retratoDia(id, x, y, s) {
  const R = typeof RET === 'object' && RET[id], im = typeof RETI === 'object' && RETI[id];
  ctx.save(); ctx.fillStyle = 'rgba(20,34,70,.8)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 8); ctx.fill();
  if (R && im && im.complete && im.naturalWidth) {ctx.beginPath(); ctx.roundRect(x, y, s, s, 8); ctx.clip(); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, 0, 0, R.w, R.h, x, y, s, s * R.h / R.w);}
  ctx.restore(); ctx.save(); ctx.strokeStyle = 'rgba(143,220,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, s, s, 8); ctx.stroke(); ctx.restore();
}
function quebraDia(s, x, y, ww, tam, cor, max) {ctx.font = `bold ${tam}px "Trebuchet MS"`; let lin = '', n = 0;
  for (const p of String(s).split(' ')) {const t = lin ? lin + ' ' + p : p; if (lin && ctx.measureText(t).width > ww) {if (max && n >= max - 1) {texto(lin + '…', x, y, tam, cor); return y + tam + 6;} texto(lin, x, y, tam, cor); y += tam + 6; n++; lin = p;} else lin = t;}
  if (lin) {texto(lin, x, y, tam, cor); y += tam + 6;} return y;}
function desenhaDiarioJux(cx, cy, w, h, y) {
  if (!diarioIniciou) {diarioIniciou = true; diarioDeduz();}
  if (UI.diaLe && HISTORIA[UI.diaLe.i]) {desenhaLeitorDia(cx, cy, w, h, y); return;}   // (layout 2026-12-05) o leitor sozinho: a lista de tras nao vaza nem recebe clique
  const p = pagD();
  // abas das páginas
  PAG_DIARIO.forEach((n, i) => {const bx = cx + i * 120; ctx.fillStyle = i === p ? '#7fd6f5' : 'rgba(42,58,102,.9)'; ctx.beginPath(); ctx.roundRect(bx, cy - 18, 112, 24, 6); ctx.fill();   // (layout 2026-12-05) 4 px abaixo da barra de abas; a ativa sem contorno escuro (igual a barra), senao nao se le
    if (i === p) {ctx.font = 'bold 14px "Trebuchet MS"'; ctx.textAlign = 'center'; ctx.fillStyle = '#0c1a2a'; ctx.fillText(n, bx + 56, cy - 1); ctx.textAlign = 'left';} else texto(n, bx + 56, cy - 1, 14, '#c8d8f0', 'center');
    ZONAS.push([bx, cy - 18, bx + 112, cy + 6, () => {UI.diaPag = i; UI.sel = 0; UI.diaLe = null;}]);});
  texto('Q: troca a página', cx + 492, cy - 1, 12, '#8fa6cc');
  const l = diarioLista(); if (UI.sel >= l.length) UI.sel = 0;
  const top0 = cy + 14, N = Math.max(3, Math.floor((y + h - 30 - top0) / 38)), top = Math.max(0, Math.min(UI.sel - N + 2, l.length - N));
  const conhece = id => (JOGO.conhecidos || []).includes(id), visitou = id => (JOGO.lugares || []).includes(id);
  l.forEach((e, i) => {if (i < top || i >= top + N) return; const yy = top0 + (i - top) * 38, on = i === UI.sel;
    linhaSel(cx, yy, 280, 34, on);
    const vis = p === 0 ? conhece(e.id) : p === 1 ? visitou(e.id) : p === 3 ? true : e.ok();
    const rot = p === 2 ? 'Cap. ' + e.cap + ' · ' + (vis ? e.t : '? ? ?') : (vis ? e.nome : '? ? ?');
    textoCabe(rot, cx + 18, yy + 23, 15, vis ? '#fff' : '#5a6688', 250);
    ZONAS.push([cx, yy, cx + 280, yy + 34, () => {if (UI.sel === i && p === 2) diarioAtiva(i); else UI.sel = i;}]);});
  if (l.length > N) {texto('▲', cx + 294, top0 + 18, 15, top > 0 ? '#7fd6f5' : '#3a4a6a', 'center'); texto('▼', cx + 294, top0 + N * 38 - 10, 15, top + N < l.length ? '#7fd6f5' : '#3a4a6a', 'center');}
  const e = l[UI.sel], x2 = cx + 316, ww = w - 366; let yy = top0 + 10;
  if (!e) return;
  if (p === 0) {
    if (!conhece(e.id)) {texto('? ? ?', x2, yy + 14, 24, '#5a6688'); quebraDia('Você ainda não conheceu essa pessoa.', x2, yy + 50, ww, 14, '#9fb3d9'); return;}
    retratoDia(e.id, x2, yy, 112); texto(e.nome, x2 + 128, yy + 22, 22, '#ffe27a');
    let y2 = quebraDia(e.quem, x2 + 128, yy + 50, ww - 128, 14, '#e8f6ff', 5);
    if (e.faz) quebraDia(e.faz, x2, Math.max(y2, yy + 130) + 6, ww, 14, '#7dffa8', 2);
  } else if (p === 1) {
    if (!visitou(e.id)) {texto('? ? ?', x2, yy + 14, 24, '#5a6688'); quebraDia('Você ainda não esteve aqui.', x2, yy + 50, ww, 14, '#9fb3d9'); return;}
    texto(e.nome, x2, yy + 14, 22, '#ffe27a'); let y2 = quebraDia(e.txt, x2, yy + 46, ww, 14, '#e8f6ff', 3) + 6;
    const Z = typeof ZONAS_DESC === 'object' && ZONAS_DESC[e.id];
    if (Z && typeof DESCOBERTAS !== 'undefined') {const ds = DESCOBERTAS.filter(d => Z.trechos.includes(d.regiao) && !d.extra), f = ds.filter(d => (JOGO.desc || []).includes(d.id)).length;
      texto('◈ Descobertas: ' + f + '/' + ds.length, x2, y2 + 8, 15, f === ds.length ? '#7dffa8' : '#9fe8ff'); y2 += 32;
      const it = ITENS[Z.item], pego = (JOGO.premiosDesc || []).includes(e.id);
      if (it) {iconeItem(ctx, Z.item, x2, y2 - 6, 24); texto('Prêmio: ' + Z.gil + ' gil e ' + (it.rara ? '★ ' : Z.n + 'x ') + it.nome + (pego ? '  ✔ pego' : ''), x2 + 32, y2 + 12, 14, pego ? '#7dffa8' : '#ffd36a');}
    } else if (e.id === 'vila') texto('A vila não tem descobertas: é a sua casa.', x2, y2 + 8, 14, '#9fb3d9');
  } else if (p === 3) {
    const R = JOGO.corrida || {}, recs = Object.assign({normal: R.rec}, R.recs || {});
    texto(e.nome, x2, yy + 14, 22, '#ffe27a'); let y2 = yy + 48;
    if (!R.n) {quebraDia('Você ainda não correu a Grande Descida. O portal fica na praça da vila.', x2, y2, ww, 14, '#9fb3d9'); return;}
    if (e.id === 'resumo') {
      for (const [a, b] of [['Corridas', R.n || 0], ['Vitórias', R.vit || 0], ['Melhor pontuação de manobras', (R.pts || 0) + ' pts']]) {texto(a + ':', x2, y2, 15, '#9fe8ff'); texto(String(b), x2 + 340, y2, 15, '#fff', 'right'); y2 += 26;}
      y2 += 6; texto('Prêmios raros:', x2, y2, 15, '#9fe8ff'); y2 += 24;
      texto((R.botas ? '★ ' : '☆ ') + 'Botas do Vento Gelado' + (R.botas ? '  ✔' : '  (1º no Normal)'), x2, y2, 14, R.botas ? '#7dffa8' : '#8fa6cc'); y2 += 22;
      texto((R.cachecol ? '★ ' : '☆ ') + 'Cachecol da Aurora' + (R.cachecol ? '  ✔' : '  (1º no Lenda)'), x2, y2, 14, R.cachecol ? '#7dffa8' : '#8fa6cc');
    } else if (e.id === 'rivais') {
      const M = R.melhores || {}, L = Object.entries(M).sort((a, b) => a[1] - b[1]);
      if (!L.length) {quebraDia('Ainda não há tempos dos rivais.', x2, y2, ww, 14, '#9fb3d9'); return;}
      L.forEach(([id, t], i) => {texto((i + 1) + 'º  ' + ({jux: 'Jux', bino: 'Bino', ingrid: 'Ingrid', tico: 'Tico', oskar: 'Oskar', borin: 'Borin'}[id] || id), x2, y2, 15, id === 'jux' ? '#7fd6f5' : '#fff'); texto(fmtCorrida(t), x2 + 340, y2, 15, '#ffe27a', 'right'); y2 += 26;});
      quebraDia('O melhor tempo de cada um em todas as corridas (no Normal).', x2, y2 + 8, ww, 13, '#8fa6cc');
    } else {
      texto('Melhor tempo:', x2, y2, 15, '#9fe8ff'); texto(fmtCorrida(recs[e.id]), x2 + 340, y2, 18, recs[e.id] ? '#ffe27a' : '#8fa6cc', 'right');
      quebraDia({facil: 'Rivais mais lentos e avalanche calma. Bom para treinar as manobras.', normal: 'A corrida de verdade. O 1º lugar dá as Botas do Vento Gelado.', lenda: 'Rivais rapidíssimos e avalanche brava. O 1º lugar dá o Cachecol da Aurora.'}[e.id], x2, y2 + 34, ww, 14, '#c8d8f0', 3);
    }
  } else {
    if (!e.ok()) {texto('? ? ?', x2, yy + 14, 24, '#5a6688'); quebraDia('A história ainda não chegou aqui.', x2, yy + 50, ww, 14, '#9fb3d9'); return;}
    texto('Capítulo ' + e.cap, x2, yy + 4, 14, '#9fe8ff'); texto(e.t, x2, yy + 30, 22, '#ffe27a');
    const L = (typeof FALAS !== 'undefined' && FALAS[e.f]) || [];
    let y2 = yy + 60; for (const ln of L.slice(0, 3)) y2 = quebraDia((ln[0] === '✦' ? '' : ln[0] + ': ') + ln[1], x2, y2, ww, 13, '#c8d8f0', 2) + 4;   // +4: um respiro entre uma fala e outra
    texto('ENTER: ler tudo (' + L.length + ' falas)', x2, Math.min(y + h - 40, y2 + 14), 14, '#7dffa8');
  }
}
// o leitor: a conversa inteira, com o nome de quem fala, rolando com as setas
function desenhaLeitorDia(cx, cy, w, h, y) {
  const e = HISTORIA[UI.diaLe.i], L = (FALAS[e.f] || []), px = cx - 6, py = cy - 20, pw = w - 36, ph = y + h - py - 20;
  ctx.save(); ctx.fillStyle = 'rgba(6,16,40,.97)'; ctx.strokeStyle = '#8fdcff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill(); ctx.stroke(); ctx.restore();
  texto('Cap. ' + e.cap + ' · ' + e.t, px + 18, py + 28, 18, '#ffe27a'); texto('▲▼ rola · ENTER ou ESC fecha', px + pw - 16, py + 28, 12, '#8fa6cc', 'right');
  ctx.save(); ctx.beginPath(); ctx.rect(px + 8, py + 40, pw - 16, ph - 50); ctx.clip();
  const lin = []; ctx.font = 'bold 14px "Trebuchet MS"';   // (layout 2026-12-05) cada linha com a sua altura: nome 18, texto 20, espaco entre falas 8
  for (const [q, t] of L) {if (q !== '✦') lin.push({s: q, cor: '#9fe8ff', h: 18}); let atual = ''; const larg = pw - 60, cor = q === '✦' ? '#d8c8ff' : '#e8f6ff';
    for (const p of String(t).split(' ')) {const tt = atual ? atual + ' ' + p : p; if (atual && ctx.measureText(tt).width > larg) {lin.push({s: atual, cor, h: 20}); atual = p;} else atual = tt;}
    if (atual) lin.push({s: atual, cor, h: 20}); lin.push({s: null, h: 8});}
  if (lin.length && !lin[lin.length - 1].s) lin.pop();
  const y0 = py + 62, yFim = py + ph - 16;   // a linha de base cabe ate yFim (a letra de 14 px fica dentro do quadro)
  let maxTop = lin.length, alt = 0; while (maxTop > 0 && alt + lin[maxTop - 1].h <= yFim - y0 + 20) {alt += lin[maxTop - 1].h; maxTop--;}
  UI.diaLe.top = Math.max(0, Math.min(UI.diaLe.top, maxTop));
  let ini = UI.diaLe.top; while (ini < lin.length - 1 && !lin[ini].s) ini++;   // nao comeca num espaco vazio
  let yy = y0, k = ini; for (; k < lin.length && yy <= yFim; k++) {const l = lin[k]; if (l.s) texto(l.s, px + 24, yy, 14, l.cor); yy += l.h;}
  ctx.restore();
  if (UI.diaLe.top > 0) texto('▲', px + pw - 22, py + 62, 14, '#7fd6f5', 'center');
  if (k < lin.length) texto('▼', px + pw - 22, py + ph - 16, 14, '#7fd6f5', 'center');
}
