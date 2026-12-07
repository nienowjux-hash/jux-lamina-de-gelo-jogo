/* ============ Minimapa, setas de missao e Mapa do menu ============
   Missao PRINCIPAL: estrela dourada, sempre apontada. Missao SECUNDARIA: losango ciano, so a que o jogador manda RASTREAR
   (menu -> Missoes -> ENTER). Se o alvo esta em outra regiao, o marcador fica na saida (portao da vila / caminho da trilha).
   Fora da tela, uma seta na borda mostra para que lado ir. Estado: JOGO.rastreio = id da secundaria rastreada. */
const ORDEM_REG = ['vila', 'trilha', 'garganta', 'vale', 'pico', 'caverna'];   // saida rumo a regiao do alvo: a proxima na ordem (SAIDAS, em vila_motor.js)
// MUNDO NOVO (PARTE 4, 2026-11-28): os bairros ligados pelas bordas. Caminho ate o bairro do alvo (fora dos bairros = o Portao);
// dentro do Portao, rumo a trilha = o portao grande. Moradores: em que bairro cada um mora.
const BAIRROS2 = {praca: ['casas', 'forja', 'portao', 'altar'], casas: ['praca', 'chiqueiro'], forja: ['praca', 'portao'], chiqueiro: ['casas'],
  portao: ['praca', 'floresta', 'forja', 'trilha1'], altar: ['praca'], floresta: ['portao'], trilha1: ['portao', 'trilha2'], trilha2: ['trilha1', 'trilha3'], trilha3: ['trilha2', 'garganta1'], garganta1: ['trilha3', 'garganta2'], garganta2: ['garganta1', 'vale1', 'caverna1'], caverna1: ['garganta2', 'caverna2'], caverna2: ['caverna1'], vale1: ['garganta2', 'vale2'], vale2: ['vale1', 'pico1'], pico1: ['vale2', 'pico2'], pico2: ['pico1']};
const NOME_B2 = {trilha1: 'Trilha', trilha2: 'Trilha (lago)', trilha3: 'Trilha (santuário)', garganta1: 'Garganta (acampamento)', garganta2: 'Garganta (torre)', vale1: 'Vale (toca)', vale2: 'Vale (moinho)', pico1: 'Pico (subida)', pico2: 'Pico (círculo)', caverna1: 'Caverna (entrada)', caverna2: 'Câmara do Alfa', praca: 'Praça', casas: 'Casas', forja: 'Forja', chiqueiro: 'Chiqueiro', portao: 'Portão', altar: 'Altar', floresta: 'Floresta'};
const MORA2 = {vovo: 'casas', tico: 'casas', ingrid: 'casas', halvard: 'casas', borin: 'forja', oskar: 'praca', bacon: 'chiqueiro', guarda: 'portao', fazendeiro: 'chiqueiro'};
const mundo2 = () => typeof MAPA2 !== 'undefined' && MAPA2;
function saidaBairro(alvo) {if (!BAIRROS2[REGIAO]) return null;
  if (!BAIRROS2[alvo]) {   // fora da vila: pela trilha nova; do trecho 1 em diante, a saida da direita (a trilha antiga por enquanto)
    if (REGIAO === 'trilha1' || REGIAO === 'trilha2') return null;   // (demo) a saida para a trilha ANTIGA foi fechada
    alvo = 'trilha1';}
  const vem = {[REGIAO]: null}, fila = [REGIAO];
  while (fila.length) {const b = fila.shift(); if (b === alvo) break; for (const n of BAIRROS2[b]) if (!(n in vem)) {vem[n] = b; fila.push(n);}}
  if (!(alvo in vem)) return null; let b = alvo; while (vem[b] !== REGIAO && vem[b] !== null) b = vem[b];
  if (REGIAO === 'garganta2' && b === 'caverna1') return {x: 800, y: 486, nome: 'Caverna'};   // a boca da caverna e um ponto (ENTER), nao uma borda
  if (REGIAO === 'portao' && b === 'trilha1') return {x: 428, y: 256, nome: 'Portão (trilha)'};   // o portao grande, nao uma borda
  const sd = (V.saidas || []).find(q => (q.pagina || '').split('?')[0] === b + '.html'); if (sd) return {x: sd.x, y: sd.y, nome: NOME_B2[b]};
  const pt = (V.pontos || []).find(q => ['saida_', 'entrada_'].some(p => q.id === p + b || q.id === p + b.replace(/\d+$/, '')));   // saida que e um ponto (ENTER), como a da Trilha 3 para a Garganta
  return pt ? {x: pt.x, y: pt.y, nome: NOME_B2[b]} : null;}
const saidaPara = alvo => {if (mundo2()) return saidaBairro(alvo);   // Cap. 3: Brasaria e a trilha das cinzas se ligam pelo portao (sul de Brasaria / norte da trilha)
  if (REGIAO === 'brasaria' && alvo !== 'brasaria') return {x: 650, y: 860, nome: 'Portão sul'};
  if (REGIAO === 'cinzas' && alvo === 'brasaria') return {x: 776, y: 240, nome: 'Brasária'};
  // a caverna fica DENTRO da Garganta: de fora, o caminho e a boca da caverna; de dentro, a saida de baixo
  if (REGIAO === 'caverna') {const s = (SAIDAS.caverna || {}).back; return s ? {x: s[0], y: s[1], nome: s[2]} : null;}
  if (alvo === 'caverna' && REGIAO === 'garganta') return {x: 1330, y: 905, nome: 'Caverna'};
  if (alvo === 'caverna' && REGIAO === 'garganta2') return {x: 800, y: 486, nome: 'Caverna'};
  if (alvo === 'caverna') alvo = 'garganta';
const i = ORDEM_REG.indexOf(REGIAO), j = ORDEM_REG.indexOf(alvo), s = (SAIDAS[REGIAO] || {})[j > i ? 'fwd' : 'back']; return s ? {x: s[0], y: s[1], nome: s[2]} : null;};
// carroca tombada: as pistas e a toca ficam no VALE; a estrela aponta a pista que falta mais perto (antes o passo das pistas ficava sem marca nenhuma) (2026-11-20: faltava a regiao e a estrela apontava para a vila)
const PASSOS_DEST = {carroca_tombada: [() => {const f = PISTAS_PRESA.filter(id => !(JOGO.desc || []).includes(id)).map(id => PISTA_PRESA_PT[id]); let b = f[0] || [500, 311], bd = 1e9; if (REGIAO === 'vale1') for (const p of f) {const dd = Math.hypot(p[0] - hero.x, p[1] - hero.y); if (dd < bd) {bd = dd; b = p;}} return ['vale1', b[0], b[1]];}, ['vale1', 500, 311], null], amigo_floco: [() => {const f = PISTAS_FLOCO.filter(id => !(JOGO.desc || []).includes(id)).map(id => PISTA_FLOCO_PT[id]); let b = f[0] || [470, 655], bd = 1e9; for (const p of f) {const d = Math.hypot(p[0] - hero.x, p[1] - hero.y); if (d < bd) {bd = d; b = p;}} return ['trilha', b[0], b[1]];}, ['trilha', 470, 655]], machado_halvard: [['garganta', 420, 520], ['garganta', 430, 440]], olhos_roxos: [() => JOGO.mundo2 ? ['trilha1', 520, 300] : ['trilha', 722, 330], () => JOGO.mundo2 ? ['trilha1', 225, 335] : ['trilha', 300, 470], () => JOGO.mundo2 ? ['trilha3', 444, 247] : ['trilha', 1232, 485], () => JOGO.mundo2 ? ['caverna2', 428, 211] : ['caverna', 720, 250]]};   // olhos_roxos no mundo novo (2026-11-29): os lobos e o acampamento goblin ficam no trecho 1 da trilha
// MUNDO NOVO (robo da demo, 2026-12-05): o Sr. Floco e o machado do Halvard apontavam para a trilha/garganta ANTIGAS.
// A pista que falta mais perto (DESCOBERTAS do mundo novo: regiao com numero) e depois o chefe no lugar novo.
const pistaNova = ids => {if (typeof DESCOBERTAS === "undefined") return null; const f = DESCOBERTAS.filter(d => ids.includes(d.id) && /\d$/.test(d.regiao) && !(JOGO.desc || []).includes(d.id)); if (!f.length) return null;
  let b = f[0], bd = 1e9; for (const d of f) {const dd = d.regiao === REGIAO ? Math.hypot(d.x - hero.x, d.y - hero.y) : 1e6; if (dd < bd) {bd = dd; b = d;}} return [b.regiao, b.x, b.y];};
{const vF = PASSOS_DEST.amigo_floco, vH = PASSOS_DEST.machado_halvard, novo = () => JOGO.mundo2 || mundo2();
  const pega = (v, i) => typeof v[i] === 'function' ? v[i]() : v[i];
  PASSOS_DEST.amigo_floco = [() => novo() ? (pistaNova(PISTAS_FLOCO) || ['trilha2', 428, 282]) : pega(vF, 0), () => novo() ? ['trilha2', 428, 282] : pega(vF, 1)];
  PASSOS_DEST.machado_halvard = [() => novo() ? (pistaNova(PISTAS_CAPITAO) || ['garganta1', 250, 167]) : pega(vH, 0), () => novo() ? ['garganta1', 250, 167] : pega(vH, 1)];}
const COR_P = '#ffd84a', COR_S = '#5fe3ff';

function destinoMissao(k) {   // onde ir agora para avançar a missão k -> {reg,x,y,txt} ou null
  if (k === '_cinzas') return typeof cinzasDestino === 'function' ? cinzasDestino() : null;
  if (k === '_brasaria') return typeof brasariaDestino === 'function' ? brasariaDestino() : null;
  if (MISSOES[k] && MISSOES[k].mural && typeof destinoMural === 'function') return destinoMural(k);   // missoes do mural de Brasaria
  if (k === '_historia') return hero.espada ? null : (JOGO.mundo2 ? {reg: 'altar', x: 428, y: 125, txt: 'Suba ao altar e pegue a lâmina'} : {reg: 'vila', x: 790, y: 140, txt: 'Suba ao altar e pegue a lâmina'});
  // 2026-11-20 (pedido): depois do Skoll a estrela ja aponta a TRILHA DO FENRIR (o circulo do Pico); as pegadas so mostram o caminho
  if (k === '_pegadas') return mundo2() ? {reg: 'pico2', x: 400, y: 261, txt: 'Siga as pegadas até o Pico do Uivo'} : {reg: 'pico', x: 655, y: 280, txt: 'Siga as pegadas até o Pico do Uivo'};
  if (k === '_festival' && mundo2()) return {reg: 'casas', x: 479, y: 375, txt: 'Volte para Invernália: o festival é esta noite'};   // 5A: a Vovo na escadaria do casarao
  if (k === '_festival') return {reg: 'vila', x: 722, y: 600, txt: 'Volte para Invernália: o festival é esta noite'};
  if (k === '_preparo' && typeof destinoPreparo === 'function' && JOGO.cap2.fase === 'preparo' && !mundo2()) {const dp = destinoPreparo(); if (dp) return {reg: 'vila', x: dp.x, y: dp.y, txt: dp.txt};}
  if (k === '_preparo' && mundo2() && JOGO.cap2.fase === 'preparo' && typeof prepFeita === 'function' && !prepFeita('borin')) return {reg: 'praca', x: 420, y: 470, txt: 'Preparativos: ajude o Borin com a escada (praça)'};
  if (k === '_preparo' && mundo2() && JOGO.cap2.fase === 'preparo' && typeof prepFeita === 'function' && !prepFeita('pao')) {const na = REGIAO === 'praca' && typeof b3 === 'object' && b3 && b3.x;   // a estrela segue o Sir Bacon (na correria ele nao fica no lugar)
    return {reg: 'praca', x: na ? b3.x : 506, y: na ? b3.y : 394, txt: 'Preparativos: pegue o Sir Bacon (o pão da Ingrid!)'};}
  if (k === '_preparo' && mundo2() && JOGO.cap2.fase === 'preparo' && typeof prepFeita === 'function' && !prepFeita('lenha')) {const vai = REGIAO === 'praca' && typeof b4 === 'object' && b4 && b4.fase !== 'espera';   // o Bino levando a lenha: a estrela vai com ele (ele so anda com o Jux perto)
    return vai ? {reg: 'praca', x: b4.x, y: b4.y, txt: 'Preparativos: acompanhe o Bino até a fogueira'} : {reg: 'praca', x: 520, y: 448, txt: 'Preparativos: a lenha da fogueira (fale com o Oskar)'};}
  if (k === '_preparo' && mundo2()) return {reg: 'casas', x: 479, y: 375, txt: JOGO.cap2.fase === 'preparo' ? 'Ajude nos preparativos e volte à Vovó Hilda' : 'Fale com a Vovó Hilda: o festival é hoje'};
  if (k === '_preparo') {const p = (typeof POS_NPC === 'function' && NA_VILA) ? POS_NPC().vovo : null; return {reg: 'vila', x: p ? p.x : 300, y: p ? p.y : 588, txt: JOGO.cap2.fase === 'preparo' ? 'Ajude nos preparativos e volte à Vovó Hilda' : 'Fale com a Vovó Hilda: o festival é hoje'};}
  // (2026-12-04, demo) o fim do Cap. 2 no mundo novo: pedra da praca, o Tico no altar, a Vovo em casa, o portao; o Ignarok no alto do altar
  if (k === '_ignarok' && mundo2()) return {reg: 'altar', x: 427, y: 160, txt: 'Suba ao altar: o Ignarok'};
  if (k === '_partida' && mundo2()) {const D = {adeus: ['praca', 400, 420, 'O adeus: a vila está na pedra do Halvard (praça)'], lanterna: ['altar', 446, 168, 'A lanterna: o Tico está no alto do altar'],
      cristais: ['casas', 479, 375, 'Os sete Cristais: fale com a Vovó Hilda'], partida: ['portao', 428, 256, 'A partida: vá até o portão']}[partProximo()];
    return D ? {reg: D[0], x: D[1], y: D[2], txt: D[3]} : null;}
  if (k === '_partida') {const px = partProximo(), vv = (typeof POS_NPC === 'function' && NA_VILA) ? POS_NPC().vovo : null;
    const D = {adeus: [vv ? vv.x : 722, vv ? vv.y : 600, 'O adeus: fale com a Vovó Hilda'], lanterna: [760, 175, 'A lanterna: o Tico está no alto do altar'], cristais: [vv ? vv.x : 722, vv ? vv.y : 600, 'Os sete Cristais: fale com a Vovó Hilda'], partida: [722, 738, 'A partida: vá até o portão']}[px];
    return D ? {reg: 'vila', x: D[0], y: D[1], txt: D[2]} : null;}
  if (k === '_ignarok') return {reg: 'vila', x: 790, y: 140, txt: 'Suba ao altar: o Ignarok'};
  if (k === '_pend') {const q = cap1Pendente(); const d = q && destinoMissao(q); return d ? Object.assign({}, d, {txt: MISSOES[q].nome + ': ' + d.txt}) : null;}
  if (k === '_ataque') {const l = typeof atqProxima === 'function' ? atqProxima() : null; return l ? {reg: l.reg || 'vila', x: l.x, y: l.y, txt: 'O ataque: ' + atqFeitas() + '/3 · ' + l.nome} : null;}
  if (k === '_cerimonia' && mundo2() && typeof destinoRonda === 'function') {const d = destinoRonda(); if (d) return d;}
  if (k === '_cerimonia' && mundo2()) return {reg: 'praca', x: 400, y: 420, txt: 'Aproveite a festa e fale com a Vovó Hilda (o brinde)'};   // (demo) nunca a vila antiga
  if (k === '_cerimonia') {const p = (typeof POS_NPC === 'function' && NA_VILA) ? POS_NPC().vovo : null; return {reg: 'vila', x: p ? p.x : 722, y: p ? p.y : 600, txt: 'Aproveite a festa e fale com a Vovó Hilda (o brinde)'};}
  const M = MISSOES[k]; if (!M) return null;
  if (k === 'prova_fenrir' && estadoMissao(k) === 'ativa') return mundo2() ? {reg: 'pico2', x: 400, y: 261, txt: 'Suba ao Pico do Uivo (siga as pegadas)'} : {reg: 'pico', x: 655, y: 280, txt: 'Suba ao Pico do Uivo (siga as pegadas)'};
  const st = estadoMissao(k), npc = () => {if (M.quem === 'capitao') return JOGO.mundo2 ? {reg: 'garganta1', x: 250, y: 167} : {reg: 'garganta', x: 430, y: 430};   // o Capitao mora na Garganta
    if (JOGO.mundo2 && MORA2[M.quem]) {const b = MORA2[M.quem], p = (b === REGIAO && typeof POS_NPC === 'function') ? POS_NPC()[M.quem] : null; return {reg: b, x: p ? p.x : 428, y: p ? p.y : 300};}
    const p = (typeof POS_NPC === 'function' && NA_VILA) ? POS_NPC()[M.quem] : null; return p ? {reg: 'vila', x: p.x, y: p.y} : {reg: 'vila', x: 722, y: 560};};
  if (st === 'feita') return null;
  if (!st) return Object.assign(npc(), {txt: 'Fale com ' + M.quemNome});
  if (missaoPronta(k)) return Object.assign(npc(), {txt: 'Volte a ' + M.quemNome});
  if (M.passos && PASSOS_DEST[k]) {
    const i = M.passos.findIndex(p => !p.ok()); let d = PASSOS_DEST[k][i]; if (typeof d === 'function') d = d();
    if (d) return {reg: d[0], x: d[1], y: d[2], area: i === 0 && k === 'olhos_roxos', txt: (i === 0 && k === 'olhos_roxos') ? 'Vasculhe a trilha: lobos ' + Math.min(3, (JOGO.cap1 || {}).lobos || 0) + '/3' : M.passos[i].txt};
    return Object.assign(npc(), {txt: 'Volte a ' + M.quemNome});
  }
  if (M.pede && M.pede.vitorias)   // robo da demo (2026-12-05): 'venca 3 lutas fora da vila' apontava para o proprio Oskar -> a trilha
    return {reg: JOGO.mundo2 ? 'trilha1' : 'trilha', x: JOGO.mundo2 ? 520 : 722, y: JOGO.mundo2 ? 300 : 330, area: true, txt: 'Vença lutas na trilha ' + progressoMissao(k) + '/' + alvoMissao(k)};
  const cs = COLETAS.filter(c => c.missao === k && !JOGO.pegos.includes(c.id));
  if (cs.length && JOGO.mundo2) {   // mundo novo: a coleta mais perto (primeiro as deste bairro)
    const aqui = cs.filter(c => c.m2 && c.m2.reg === REGIAO), b = aqui.length ? aqui.reduce((a, c) => Math.hypot(c.m2.x - hero.x, c.m2.y - hero.y) < Math.hypot(a.m2.x - hero.x, a.m2.y - hero.y) ? c : a) : cs.find(c => c.m2);
    if (b) return {reg: b.m2.reg, x: b.m2.x, y: b.m2.y, txt: M.nome + ': ' + progressoMissao(k) + '/' + alvoMissao(k)};}
  if (cs.length) {
    let b = cs[0], bd = 1e9; for (const c of cs) {const d = Math.hypot(c.x - hero.x, c.y - hero.y); if (d < bd) {bd = d; b = c;}}
    return {reg: 'vila', x: b.x, y: b.y, txt: M.nome + ': ' + progressoMissao(k) + '/' + alvoMissao(k)};
  }
  return Object.assign(npc(), {txt: M.nome + (M.pede && M.pede.item ? ': ' + progressoMissao(k) + '/' + alvoMissao(k) : '')});
}
// 2026-11-20 (pedido: 'o jogador as vezes e noob, sempre deixar marcada a direcao da principal'): depois de Olhos Roxos,
// a estrela segue para as pegadas do Fenrir na Garganta e, aceita a prova, para o circulo de pedras no Pico do Uivo
const missaoPrincipalAtual = () => {if (REGIAO === 'cinzas' && typeof cinzasDestino === 'function') return cinzasDestino() ? '_cinzas' : null;   // trilha das cinzas (cinzas.js)
  if (REGIAO === 'brasaria') return typeof brasariaDestino === 'function' && brasariaDestino() ? '_brasaria' : null;   // Brasaria (brasaria.js)
  if (!hero.espada) return '_historia'; if (estadoMissao('olhos_roxos') !== 'feita') return 'olhos_roxos';
  const pf = typeof provaFenrirEstado === 'function' ? provaFenrirEstado() : null;
  if (pf === 'pegadas') return '_pegadas'; if (estadoMissao('prova_fenrir') === 'ativa') return 'prova_fenrir';
  // CAPITULO 2 (FICHA_CAP2_FESTIVAL.md): depois do Fenrir, a estrela leva de volta para a vila e, na festa, ate a Vovo
  if (pf === 'feita' || pf === 'tem') {const pend = typeof cap1Trava === 'function' ? cap1Trava() : (typeof cap1Completo === 'function' && !cap1Completo());
    if (!JOGO.cap2) return pend ? '_pend' : '_festival';
    if (pend && (['volta', 'preparo', 'noite'].includes(JOGO.cap2.fase) || (JOGO.cap2.fase === 'ataque' && typeof atqFeitas === 'function' && atqFeitas() >= 3))) return '_pend';
    if (JOGO.cap2.fase === 'ataque' && typeof atqFeitas === 'function' && atqFeitas() >= 3 && (JOGO.provas || {}).ignarok !== 'vencida') return '_ignarok';
    if (JOGO.cap2.fase === 'manha' && typeof partProximo === 'function' && partProximo()) return '_partida'; if (JOGO.cap2.fase === 'volta' || JOGO.cap2.fase === 'preparo') return '_preparo'; if (JOGO.cap2.fase === 'noite') return '_cerimonia'; if (JOGO.cap2.fase === 'ataque') return '_ataque';}
  return null;};
function missaoRastreada() {const r = JOGO.rastreio; return (r && MISSOES[r] && !MISSOES[r].principal && estadoMissao(r) === 'ativa') ? r : null;}
function alternaRastreio(k) {
  if (!MISSOES[k] || MISSOES[k].principal || estadoMissao(k) !== 'ativa') return;
  JOGO.rastreio = JOGO.rastreio === k ? null : k;
  som(SOM.ui_vez, .5); aviso(JOGO.rastreio ? 'Rastreando: ' + MISSOES[k].nome : 'Rastreio desligado', JOGO.rastreio ? COR_S : '#c8d8f0'); salvaJogo();
}
// alvos desta tela: [{k,cor,forma,x,y,fora,txt}]
function alvosAgora() {
  const out = [];
  for (const [k, cor, forma] of [[missaoPrincipalAtual(), COR_P, 'estrela'], [missaoRastreada(), COR_S, 'losango']]) {
    if (!k) continue; const d = destinoMissao(k); if (!d) continue;
    if (d.reg === REGIAO) out.push({k, cor, forma, x: d.x, y: d.y, fora: false, txt: d.txt, semMarca: !!d.area});
    else {const s = saidaPara(d.reg); if (s) out.push({k, cor, forma, x: s.x, y: s.y, fora: true, txt: d.txt, via: s.nome});}
  }
  return out;
}
function formaMarca(c, forma, x, y, r, cor, a) {
  c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = cor; c.strokeStyle = '#2a1a00'; c.lineWidth = Math.max(1.2, r * .22); c.beginPath();
  if (forma === 'estrela') for (let i = 0; i < 10; i++) {const q = i % 2 ? r * .45 : r, an = -1.5708 + i * .6283; c.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q);}
  else {c.moveTo(x, y - r); c.lineTo(x + r * .75, y); c.lineTo(x, y + r); c.lineTo(x - r * .75, y);}
  c.closePath(); c.fill(); c.stroke(); c.restore();
}
// ---------- HUD: minimapa no canto + setas na borda
function miniHud() {
  if (fala || !MAPA.complete || !V.w) return;
  // (consertos rapidos 2026-12-05: minimapa 112 -> 150 px e mais nitido; moradores com '!' aparecem nele)
  const mw = 150, mh = Math.min(120, Math.round(mw * V.h / V.w)), mx = W - mw - 10, my = 100, k = mw / V.w, al = alvosAgora();
  ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 8); ctx.fillStyle = 'rgba(6,16,40,.22)'; ctx.fill(); ctx.clip();
  // (2026-12-06 'o mapa tem que ser transparente, senao fica na frente do cenario') o mapa pequeno fica meio transparente: o cenario aparece por tras
  ctx.globalAlpha = .48; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(MAPA, mx, my, mw, mh); ctx.globalAlpha = 1;
  const pul = .75 + .25 * Math.sin(t * 5);
  if (typeof POS_NPC === 'function' && typeof marcaMissao === 'function') {const pos = POS_NPC();
    for (const id in pos) {const n = pos[id]; if (!n || marcaMissao(id) !== '!') continue; const x = mx + n.x * k, y = my + n.y * k;
      ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = '#2a1a00'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.283); ctx.fill(); ctx.stroke();}}
  for (const a of al) {
    if (a.semMarca) continue;
    const x = mx + a.x * k, y = my + a.y * k; ctx.strokeStyle = a.cor; ctx.globalAlpha = .6 * pul; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9 + 3 * Math.sin(t * 4), 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1;
    formaMarca(ctx, a.forma, x, y, 5, a.cor);
    if (a.fora) {
      ctx.font = 'bold 10px "Trebuchet MS"'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,20,.9)';
      // (layout 2026-12-05) 9 -> 10 px e preso pela largura do texto ('→ Trilha (lago)' passava da borda do minimapa)
      const vw = ctx.measureText('→ ' + a.via).width / 2, tx = Math.min(mx + mw - 4 - vw, Math.max(mx + 4 + vw, x)), ty = y > my + mh - 14 ? y - 10 : y + 17;
      ctx.strokeText('→ ' + a.via, tx, ty); ctx.fillStyle = '#fff'; ctx.fillText('→ ' + a.via, tx, ty);
    }
  }
  const hx = mx + hero.x * k, hy = my + hero.y * k; ctx.fillStyle = '#6fe3ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(hx, hy, 3.6, 0, 6.283); ctx.fill(); ctx.stroke();
  ctx.restore(); ctx.save(); ctx.strokeStyle = 'rgba(143,220,255,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 8); ctx.stroke(); ctx.restore();
  // objetivos escritos
  // objetivos e tarefas: quebram em linhas (antes cortavam com '…' e o jogador nao lia a tarefa inteira)
  const linhas = (s, ww, tam) => {ctx.font = `bold ${tam}px "Trebuchet MS"`; const out = []; let lin = '';
    for (const p of String(s).split(' ')) {const tt = lin ? lin + ' ' + p : p; if (lin && ctx.measureText(tt).width > ww) {out.push(lin); lin = p;} else lin = tt;}
    if (lin) out.push(lin); return out.slice(0, 3);};
  const tw = 196, tx0 = W - tw - 10; let ty = my + mh + 15;
  {let alt = 0; for (const a of al) alt += linhas(a.txt || '', tw - 20, 11).length * 14 + 3;
    const lp0 = typeof listaPreparo === 'function' ? listaPreparo() : null; if (lp0) {alt += 16; for (const [s0] of lp0) alt += linhas('☐ ' + s0, tw - 8, 11).length * 14;}
    if (alt) {ctx.save(); ctx.fillStyle = 'rgba(6,16,40,.38)'; ctx.beginPath(); ctx.roundRect(tx0 - 4, ty - 14, tw + 4, alt + 8, 6); ctx.fill(); ctx.restore();}}
  for (const a of al) {
    formaMarca(ctx, a.forma, tx0 + 7, ty - 4, 5, a.cor);
    for (const l of linhas(a.txt || '', tw - 20, 11)) {texto(l, tx0 + 17, ty, 11, '#e8f6ff'); ty += 14;} ty += 3;
  }
  // PREPARATIVOS DO FESTIVAL: a lista das 3 tarefas embaixo dos objetivos
  {const lp = typeof listaPreparo === 'function' ? listaPreparo() : null;
    if (lp) {texto(JOGO.cap2 && JOGO.cap2.fase === 'ataque' && typeof atqFeitas === 'function' ? 'O ataque ' + atqFeitas() + '/3' : typeof rondaAtiva === 'function' && rondaAtiva() ? 'Ronda do festival' : 'Preparativos', tx0 + 4, ty, 11, JOGO.cap2 && JOGO.cap2.fase === 'ataque' ? '#ff9ae8' : '#ffe27a'); ty += 14;
      for (const [s0, ok] of lp) {for (const l of linhas((ok ? '✔ ' : '☐ ') + s0, tw - 8, 11)) {texto(l, tx0 + 4, ty, 11, ok ? '#7dffa8' : '#e8f6ff'); ty += 14;}} ty += 4;}}
  if (typeof descRegiao === 'function' && descRegiao(REGIAO).length) {const f = descFeitas(REGIAO), t = descRegiao(REGIAO).length; texto('◈ Descobertas ' + f + '/' + t, tx0 + 4, ty + 4, 11, f === t ? '#7dffa8' : '#9fe8ff');}
  // setas na borda para os alvos fora da tela
  const hudFim = ty + 12;
  for (const a of al) {
    if (a.semMarca) continue;
    const sx = W / 2 + (a.x - cam.x) * Z, sy = H / 2 + (a.y - cam.y) * Z, m = 46;
    if (sx > m && sx < W - m && sy > m && sy < H - m) continue;
    const dx = sx - W / 2, dy = sy - H / 2, ang = Math.atan2(dy, dx), ex = W / 2 - m, ey = H / 2 - m;
    const s = Math.min(ex / Math.max(Math.abs(Math.cos(ang)), 1e-6), ey / Math.max(Math.abs(Math.sin(ang)), 1e-6));
    let ax = W / 2 + Math.cos(ang) * s; const ay = H / 2 + Math.sin(ang) * s, bob = Math.sin(t * 5) * 3;
    if (ax + 34 > tx0 - 4 && ay - 34 < hudFim) ax = tx0 - 4 - 36;   // (layout 2026-12-05) a seta da borda direita caia em cima do minimapa, da lista de objetivos ou do botao Menu: fica a esquerda da coluna
    ctx.save(); ctx.translate(ax + Math.cos(ang) * bob, ay + Math.sin(ang) * bob); ctx.globalAlpha = .93;
    ctx.fillStyle = 'rgba(6,16,40,.82)'; ctx.strokeStyle = a.cor; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 6.283); ctx.fill(); ctx.stroke();
    formaMarca(ctx, a.forma, 0, 0, 9, a.cor);
    ctx.rotate(ang); ctx.fillStyle = a.cor; ctx.strokeStyle = '#06101f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(21, -8); ctx.lineTo(21, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    const d = Math.round(Math.hypot(a.x - hero.x, a.y - hero.y) / 10);
    texto(d + ' m', Math.min(W - 24, Math.max(24, ax)), Math.min(H - 8, Math.max(14, ay + 33 * (Math.sin(ang) > 0 ? -1 : 1))), 11, '#e8f6ff', 'center');
  }
}
// ---------- aba MAPA do menu (estilo menu FF: moldura dupla, objetivos, legenda)
function desenhaMapa(x, y, w, h) {
  const px = x + 14, py = y + 50, pw = w - 28 - 262, ph = h - 64, k = Math.min((pw - 12) / V.w, (ph - 12) / V.h), dw = V.w * k, dh = V.h * k, mx = px + (pw - dw) / 2, my = py + (ph - dh) / 2;
  ctx.save(); ctx.fillStyle = 'rgba(2,8,22,.9)'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill(); ctx.strokeStyle = '#8fdcff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,226,122,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(px + 5, py + 5, pw - 10, ph - 10, 7); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(mx, my, dw, dh, 5); ctx.clip(); ctx.drawImage(MAPA, mx, my, dw, dh);
  ctx.fillStyle = 'rgba(6,16,40,.18)'; ctx.fillRect(mx, my, dw, dh);
  const vg = ctx.createRadialGradient(mx + dw / 2, my + dh / 2, dh * .35, mx + dw / 2, my + dh / 2, dh * .85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,6,20,.55)'); ctx.fillStyle = vg; ctx.fillRect(mx, my, dw, dh);
  ctx.restore();
  const P = (a, b) => [mx + a * k, my + b * k], al = alvosAgora();
  for (const s of TESOUROS) {
    if ((s.regiao || 'vila') !== REGIAO) continue; const [a, b] = P(s.x, s.y), ab = pegou(s.id);
    if (s.tipo === 'bau') {ctx.fillStyle = ab ? '#5a6688' : '#ffcf5a'; ctx.fillRect(a - 4, b - 3, 8, 6); ctx.strokeStyle = '#0a1830'; ctx.lineWidth = 1; ctx.strokeRect(a - 4, b - 3, 8, 6);}
    else if (!ab) {ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(a, b, 2, 0, 6.283); ctx.fill();}
  }
  for (const c of COLETAS) if (coletaAtiva(c)) {const [a, b] = P(c.x, c.y); iconeItem(ctx, c.item, a - 6, b - 6, 12);}
  const pos = POS_NPC(), rot = [];
  for (const id in pos) {
    const n = pos[id]; if (!n) continue; const [a, b] = P(n.x, n.y);
    ctx.fillStyle = LOJAS[id] ? '#ffe27a' : '#e8f6ff'; ctx.strokeStyle = '#06101f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(a, b, 3.6, 0, 6.283); ctx.fill(); ctx.stroke();
    const nm = NOME_NPC[id] || (typeof NOMES !== 'undefined' && NOMES[id]) || '';   // (demo) aparecia 'undefined' no chiqueiro (morador sem nome na lista)
    if (nm && !rot.some(([u, v]) => Math.abs(u - a) < 60 && Math.abs(v - b) < 14)) {rot.push([a, b]); texto(nm + (LOJAS[id] ? ' $' : ''), a, b + 15, 11, '#e8f6ff', 'center');}
    const mk = marcaMissao(id); if (mk && mk !== '…') texto(mk, a, b - 8, 17, mk === '!' ? '#ffe27a' : '#7dffa8', 'center');
  }
  for (const a of al) {
    if (a.semMarca) continue;
    const [x1, y1] = P(a.x, a.y); ctx.save(); ctx.strokeStyle = a.cor; ctx.globalAlpha = .55; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x1, y1, 14 + 5 * Math.sin(t * 4), 0, 6.283); ctx.stroke(); ctx.restore();
    formaMarca(ctx, a.forma, x1, y1, 10, a.cor); if (a.fora) texto('→ ' + a.via, x1, y1 + 24, 12, '#fff', 'center');
  }
  const [hx, hy] = P(hero.x, hero.y); ctx.fillStyle = '#6fe3ff'; ctx.beginPath(); ctx.arc(hx, hy, 5 + 1.5 * Math.sin(t * 5), 0, 6.283); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); texto('Jux', hx, hy - 11, 12, '#bff4ff', 'center');
  // coluna da direita
  const lx = px + pw + 14, lw = 248; let ly = py + 4;
  // nome da regiao certo em cada mapa (2026-11-20: antes todo mapa fora da vila dizia 'Trilha dos Pinheiros')
  const NR = {vila: ['Invernália', 'Vila do Norte'], trilha: ['Trilha dos Pinheiros', 'Lobos, Bolotas e Goblins'], garganta: ['Garganta Gelada', 'Goblins e acampamentos'], vale: ['Vale dos Lobos', 'Lobos e a Presa-Antiga'], caverna: ['Caverna de Gelo', 'Onde a Ordem prendeu o Skoll'], pico: ['Pico do Uivo', 'O círculo de pedras · sem lutas aleatórias'], cinzas: ['Trilha das Cinzas', 'Salamandras, Fuligens e Forjados'], brasaria: ['Brasária', 'A cidade dos ferreiros · sem lutas']}[REGIAO] || ['', ''];
  const nvR = typeof ENCONTROS !== 'undefined' && ENCONTROS[REGIAO] && !ENCONTROS[REGIAO].semLutas && ENCONTROS[REGIAO].nv;
  texto(NR[0], lx, ly + 16, 20, '#ffe27a'); ly += 22; texto(NR[1] + (nvR ? ' · Nv ' + nvR[0] + '–' + nvR[1] : ''), lx, ly + 12, 12, '#9fb3d9'); ly += 28;
  ctx.fillStyle = 'rgba(127,214,245,.35)'; ctx.fillRect(lx, ly, lw - 6, 1); ly += 14;
  texto('Objetivos', lx, ly + 4, 14, '#9fe8ff'); ly += 20;
  const quebra = (s, xx, yy, ww, tam, cor) => {ctx.font = `bold ${tam}px "Trebuchet MS"`; let lin = ''; for (const p of s.split(' ')) {if (ctx.measureText(lin + p).width > ww) {texto(lin, xx, yy, tam, cor); yy += tam + 4; lin = '';} lin += p + ' ';} if (lin) {texto(lin, xx, yy, tam, cor); yy += tam + 4;} return yy;};
  const kp = missaoPrincipalAtual(), kr = missaoRastreada();
  for (const [kk, cor, forma, rot2] of [[kp, COR_P, 'estrela', 'Principal'], [kr, COR_S, 'losango', 'Rastreada']]) {
    formaMarca(ctx, forma, lx + 8, ly, 7, kk ? cor : '#4a5878'); texto(rot2, lx + 22, ly + 4, 13, kk ? cor : '#5a6688');
    const d = kk && destinoMissao(kk); ly += 18;
    if (kk) {texto(kk === '_historia' ? 'A lâmina no altar' : kk === '_pegadas' ? 'Pegadas enormes' : kk === '_festival' || kk === '_cerimonia' || kk === '_preparo' ? 'O Festival' : kk === '_ataque' ? 'O ataque' : kk === '_ignarok' ? 'O Ignarok' : kk === '_partida' ? 'A partida' : kk === '_pend' ? 'Capítulo 1: ' + cap1Feitas() + '/' + CAP1_MISSOES.length + ' missões' : kk === '_cinzas' ? 'A trilha das cinzas' : kk === '_brasaria' ? 'Brasária' : MISSOES[kk].nome, lx + 22, ly + 2, 13, '#fff'); ly += 16; ly = quebra(d ? d.txt : '', lx + 22, ly + 2, lw - 40, 12, '#c8d8f0') + 4;}
    else {texto(forma === 'losango' ? 'Nenhuma (Missões → ENTER)' : 'Nenhuma agora', lx + 22, ly + 2, 12, '#5a6688'); ly += 20;}
    ly += 4;
  }
  ctx.fillStyle = 'rgba(127,214,245,.35)'; ctx.fillRect(lx, ly, lw - 6, 1); ly += 16;
  for (const [s, c, d] of [['●', '#6fe3ff', 'Você'], ['!', '#ffe27a', 'Missão nova'], ['✔', '#7dffa8', 'Entregar missão'], ['$', '#ffe27a', 'Loja'], ['■', '#ffcf5a', 'Baú fechado'], ['■', '#5a6688', 'Baú aberto'], ['✦', '#fff6c8', 'Brilho no chão']]) {
    texto(s, lx + 8, ly, 14, c, 'center'); texto(d, lx + 24, ly, 13, '#e8f6ff'); ly += 17;
  }
  const TR = TESOUROS.filter(s => (s.regiao || 'vila') === REGIAO); ly += 6;
  if (!NA_VILA) {texto('Repelente: ' + (JOGO.repelente ? JOGO.repelente + ' passos' : 'não'), lx, ly, 13, '#c8b0ff'); ly += 20;}
  texto('Baús ' + TR.filter(s => s.tipo === 'bau' && pegou(s.id)).length + '/' + TR.filter(s => s.tipo === 'bau').length + '   Brilhos ' + TR.filter(s => s.tipo !== 'bau' && pegou(s.id)).length + '/' + TR.filter(s => s.tipo !== 'bau').length, lx, ly, 13, '#c8d8f0'); ly += 20;
  // (2026-12-07, verificador de layout) contadores 2 por linha: com o objetivo em 2 linhas e um mini-chefe (cinzas) a coluna passava do painel
  const cont = [];
  if (typeof descRegiao === 'function' && descRegiao(REGIAO).length) cont.push(['Descobertas ' + descFeitas(REGIAO) + '/' + descRegiao(REGIAO).length, '#9fe8ff']);
  if (typeof chefesRegiao === 'function' && chefesRegiao(REGIAO).length) cont.push(['Mini-chefes ' + chefesRegiao(REGIAO).filter(c => chefeFeito(c.id)).length + '/' + chefesRegiao(REGIAO).length, '#ff9a8a']);
  cont.push(['Missões ' + ORDEM_MISSOES.filter(k2 => estadoMissao(k2) === 'feita').length + '/' + ORDEM_MISSOES.length, '#c8d8f0']);
  for (let i = 0; i < cont.length; i += 2) {texto(cont[i][0], lx, ly, 13, cont[i][1]);
    if (cont[i + 1]) {ctx.font = 'bold 13px "Trebuchet MS"'; texto(cont[i + 1][0], lx + Math.max(118, ctx.measureText(cont[i][0]).width + 16), ly, 13, cont[i + 1][1]);} ly += 20;}
}
