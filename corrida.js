// A GRANDE DESCIDA DO PICO (PLANO_ATIVIDADES.md parte 5, PROMPTS_CORRIDA.md): corrida de patins pista abaixo contra o pessoal da vila.
// Pista = 4 imagens empilhadas (corrida_pista.js: pedacos + bordas a cada 8 px). Bonecos, obstaculos e efeitos = folhas de imagem
// (corrida_sprites.js). O codigo so posiciona, move e desenha o placar.
// Teclas: ◀ ▶ curva, ▼ agacha e acelera, ▲ freia, ESPACO no ar = manobra (com ▲ = mortal, com ▼ = segura o patim, sozinho = giro).
// Tudo aqui comeca com cr/CR_ para nao bater com nomes globais dos outros scripts.
'use strict';
const CR_CV = document.getElementById('c'), CR_X = CR_CV.getContext('2d');
const CR_W = 960, CR_H = 540;
// HD (igual ao mapa, vila_motor.js): a tela tem o DOBRO de pixels; as contas continuam em 960x540
const CR_HD = 2; CR_CV.width = CR_W * CR_HD; CR_CV.height = CR_H * CR_HD; CR_X.imageSmoothingQuality = 'high';
const CR_P = window.JUX_PISTA, CR_S = window.JUX_CORRIDA;
// a pista cresce com trechos novos (sempre ANTES da chegada, o trecho4): o que foi marcado com a pista antiga (trecho4 em y 4268) e deslocado
const CR_SEC = CR_P.secoes || {trecho4: 4268}, CR_DESL = CR_SEC.trecho4 - 4268, crAntigo = y => y >= 4268 ? y + CR_DESL : y;
const CR_LARGADA = 236, CR_CHEGADA = crAntigo(5300);   // y da largada (plataforma) e da faixa quadriculada
const CR_MPX = .1185;                                  // metros por pixel (velocidade em km/h = v * CR_MPX * 3.6); a pista toda ~ (CR_CHEGADA - CR_LARGADA) * CR_MPX
const CR_CPS = CR_P.emendas.slice();                  // checkpoints = as emendas dos trechos (bandeiras azuis)
const CR_TESTE = /[?&]teste/.test(location.search);

// ---------- pista
// frentes: os arcos (das ruinas e da chegada) desenhados POR CIMA de quem ainda nao passou por baixo deles
const CR_FRENTES = (CR_P.frentes || []).map(F => Object.assign({img: Object.assign(new Image(), {src: F.src + '?v=cp5'})}, F));
const CR_IMGS = CR_P.pedacos.map(p => {const i = new Image(); i.src = p.src + '?v=cp12'; return i;});
function crBorda(y) {
  const B = CR_P.bordas, i = Math.max(0, Math.min(B.length - 2, Math.floor(y / 8))), a = B[i], b = B[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / 8));
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
const crMeio = y => {const b = crBorda(y); return (b[0] + b[1]) / 2;};
const crCurva = y => Math.abs(crMeio(y + 60) - crMeio(y - 60)) / 120;   // 0 = reta; ~1 = curva fechada

// ---------- folhas
const CR_IMG = {};
for (const k in CR_S) {const i = new Image(); i.src = CR_S[k].atlas; CR_IMG[k] = i;}
function crQuadro(nome, f, x, y, esc, alfa, rot, espelha, ay) {   // x,y = o pe (ancora) em coordenadas da tela; ay = achatar (pouso)
  const S = CR_S[nome], im = CR_IMG[nome]; if (!im.complete || !im.naturalWidth) return;
  f = Math.max(0, Math.min(S.n - 1, f | 0));
  const cw = S.w * S.r, ch = S.h * S.r, sx = (f % S.cols) * cw, sy = Math.floor(f / S.cols) * ch, w = S.w * esc, h = S.h * esc;
  CR_X.save(); if (alfa != null) CR_X.globalAlpha = alfa; CR_X.translate(x, y); if (rot) CR_X.rotate(rot); if (espelha || ay) CR_X.scale((espelha ? -1 : 1) * (ay ? 2 - ay : 1), ay || 1);
  CR_X.drawImage(im, sx, sy, cw, ch, -S.anc[0] * esc, -S.anc[1] * esc, w, h); CR_X.restore();
}

// ---------- sons (o volume do menu Sistema vale aqui: jogo.js mexe no HTMLMediaElement.volume)
const CR_SONS = {};
function crSom(nome, vol, varia) {
  // sons da corrida (2026-12-05, 'uns sons muito ruins'): assets/sfx/corrida/ (CC0/CC-BY da OpenGameArt + chiado do patim sintetizado; ver CREDITOS.txt)
  const arq = {whoosh: 'assets/sfx/corrida/salto', whoosh2: 'assets/sfx/corrida/manobra', neve: 'assets/sfx/corrida/neve_fofa', queda: 'assets/sfx/corrida/queda',
    pancada: 'assets/sfx/corrida/queda', faisca: 'assets/sfx/corrida/curva_raspa', faisca2: 'assets/sfx/corrida/curva_raspa', brilho: 'assets/sfx/corrida/floco',
    turbo: 'assets/sfx/corrida/salto2', bip: 'assets/sfx/corrida/sino', ja: 'assets/sfx/corrida/salto2', palmas: 'assets/sfx/novos/palmas',
    povo: 'assets/sfx/corrida/torcida_forte', povo2: 'assets/sfx/corrida/torcida_ritmo', fogos: 'assets/sfx/novos/fogos_show', premio: 'assets/sfx/novos/recompensa',
    cp: 'assets/sfx/corrida/sino', rajada: 'assets/sfx/corrida/vento_rajada',
    ui: 'assets/sfx/novos/ui_mover', ok: 'assets/sfx/novos/ui_ok', pousa: 'assets/sfx/corrida/pouso', tico: 'assets/sfx/novos/tico_risada',
    borin: 'assets/sfx/novos/borin_risada', aval: 'assets/sfx/novos/bolotao_avalanche', bino: 'assets/sfx/novos/bino_urso1', madeira: 'assets/vila/passo_madeira_1',
    deslize0: 'assets/vila/deslize_0', deslize1: 'assets/vila/deslize_1', deslize2: 'assets/vila/deslize_2', deslize3: 'assets/vila/deslize_3'}[nome];
  if (!arq) return;
  try {
    let a = CR_SONS[nome]; if (!a) {a = CR_SONS[nome] = new Audio(arq + '.mp3');}
    const c = a.cloneNode(); c.volume = Math.max(0, Math.min(1, vol == null ? .7 : vol)); if (varia) c.playbackRate = 1 + (Math.random() - .5) * varia;
    c.play().catch(() => {});
  } catch (e) {}
}
const CR_LOOP = {};
function crLoop(nome, arq, vol, rate) {   // musica, vento, patins e ronco da avalanche: um audio so, em loop
  try {let a = CR_LOOP[nome]; if (!a) {a = CR_LOOP[nome] = new Audio(arq); a.loop = true; a.preservesPitch = false;}
    a.volume = Math.max(0, Math.min(1, vol)); if (rate) a.playbackRate = rate; if (a.paused && vol > .01) a.play().catch(() => {}); if (vol <= .01 && !a.paused) a.pause();} catch (e) {}
}

// ---------- corredores: cada um com o seu jeito
// vmax = velocidade de cruzeiro (px/s), curva = quanto freia nas curvas (0-1), habil = chance de desviar de obstaculo, queda = chance de cair no salto,
// balanca = o quanto anda torto (Borin)
const CR_GENTE = [
  {id: 'jux', nome: 'Jux', cor: '#7fd6f5'},
  {id: 'bino', nome: 'Bino', cor: '#e05a4a', vmax: 245, curva: .32, habil: .86, queda: .06, balanca: 0, acel: 52, fala: 'bino'},
  {id: 'ingrid', nome: 'Ingrid', cor: '#ffb0c8', vmax: 235, curva: .2, habil: .9, queda: .05, balanca: 0, acel: 66},
  {id: 'tico', nome: 'Tico', cor: '#ffd84a', vmax: 247, curva: .16, habil: .78, queda: .2, balanca: .1, acel: 80, fala: 'tico'},
  {id: 'oskar', nome: 'Oskar', cor: '#9ad8a0', vmax: 238, curva: .22, habil: .95, queda: .03, balanca: 0, acel: 60},
  {id: 'borin', nome: 'Borin', cor: '#ff9a40', vmax: 239, curva: .3, habil: .72, queda: .12, balanca: .5, acel: 58, fala: 'borin'},
];
const CR_GRADE = [[520, 0], [448, 0], [592, 0], [448, 50], [520, 50], [592, 50]];   // largada: [x, atras da linha]

// ---------- obstaculos e enfeites (folha obst): [y, u (-1 = borda esquerda, 1 = direita), tipo]
// 0 tronco, 1 pedra grande, 2 pedra pequena, 3 rampa de neve, 4 rampa de gelo, 5 monte de neve, 8 floco de cristal
const CR_MAPA_OBS = [
  [520, -.3, 8], [560, .3, 8], [760, .45, 2], [930, -.1, 3], [1080, .55, 1], [1180, -.45, 8], [1300, .2, 5], [1520, -.5, 1], [1560, .45, 2],
  [1640, 0, 8], [1980, .4, 5], [2080, -.35, 8], [2160, .5, 1], [2280, -.2, 2], [2330, .3, 8], [2620, .4, 0], [2700, -.5, 8], [2790, .1, 3],
  [3010, -.3, 1], [3090, .5, 2], [3260, 0, 8], [3330, -.25, 8], [3400, .25, 8], [3640, -.2, 5], [3760, .35, 1], [3860, -.3, 8], [3990, .2, 2],
  [4090, -.4, 1], [4160, .3, 8], [4420, -.45, 3], [4440, .45, 3], [4560, 0, 1], [4640, -.55, 2], [4700, .55, 2], [4800, -.2, 0], [4820, .4, 8],
  [4880, -.6, 8], [4900, .65, 5], [4940, 0, 8],
];
// obstaculos dos trechos novos, em y LOCAL do trecho: [y, u, tipo]
const CR_OBS_SEC = {
  trecho_vila: [[150, .2, 8], [400, -.2, 8], [560, .3, 2], [800, 0, 8], [950, -.3, 8], [1100, .25, 8]],
  trecho_lanternas: [[120, -.3, 8], [120, .3, 8], [300, 0, 2], [450, -.4, 1], [560, .35, 8], [700, 0, 4], [860, .4, 2], [960, -.35, 8], [1100, 0, 12],
    [1300, -.4, 8], [1300, .4, 8], [1450, 0, 5]],
  trecho_cachoeira: [[150, .1, 8], [320, -.35, 1], [440, .3, 2], [600, 0, 8], [700, -.3, 5], [820, .3, 8], [960, -.1, 3], [1100, .35, 1], [1250, -.3, 2],
    [1330, .3, 8], [1450, -.1, 8]],
  trecho_abismo: [[150, .3, 8], [300, -.3, 2], [450, 0, 8], [520, -.4, 8], [520, .4, 8], [1200, .3, 8], [1300, -.3, 1], [1450, 0, 8]],
  trecho_zigue: [[60, 0, 8], [240, -.1, 2], [330, .5, 8], [520, .2, 1], [640, -.4, 8], [780, .1, 5], [900, -.3, 2], [1040, .3, 8], [1200, -.2, 1],
    [1320, .25, 8], [1440, 0, 13]],
  trecho_ruinas: [[150, .2, 8], [350, -.3, 2], [560, 0, 8], [800, .3, 1], [900, -.35, 8], [1000, .1, 5], [1150, -.3, 1], [1250, .3, 8], [1380, 0, 3],
    [1480, -.3, 2]],
  trecho_lago: [[200, 0, 8], [330, .4, 2], [480, -.3, 1], [620, .2, 8], [760, 0, 3], [900, -.4, 5], [1000, .35, 1], [1150, -.2, 8], [1250, .3, 2],
    [1400, 0, 13]],
  trecho_cristais: [[150, .3, 8], [300, -.35, 2], [420, .3, 1], [560, -.2, 8], [700, .1, 4], [850, -.4, 1], [920, .4, 8], [1060, 0, 12], [1250, -.3, 5],
    [1350, .35, 8], [1450, -.1, 2]],trecho5: [[150, .3, 8], [300, -.4, 1], [430, 0, 3], [560, .45, 2], [700, -.3, 8], [760, .3, 8], [900, .2, 5], [1050, -.1, 3],
  [1200, .45, 1], [1300, -.4, 2], [1420, .1, 8], [620, -.1, 13]],
  trecho6: [[120, -.2, 8], [260, .35, 2], [420, 0, 12], [600, -.45, 5], [640, .4, 8], [760, .1, 1], [880, -.35, 8], [980, .3, 4], [1120, -.4, 2],
    [1180, .35, 1], [1300, 0, 13], [1440, -.3, 8], [1460, .3, 8]]};
// ABISMOS: [trecho, y da boca do salto, y onde comeca o pouso] (y local). Todo mundo salta ali, num voo longo (da tempo de emendar manobras)
const CR_ABISMOS = [['trecho_abismo', 620, 1064]].filter(a => CR_SEC[a[0]] != null).map(a => [CR_SEC[a[0]] + a[1], CR_SEC[a[0]] + a[2]]);
// TORCIDA ANIMADA (folha torcida, 4 quadros): arquibancadas cheias por cima das vazias desenhadas na chegada. [trecho, x, y local]
const CR_FOGO = Object.assign(new Image(), {src: 'assets/corrida/fogo_atlas.png?v=1'});
function crFogo(x, y, esc, fase) {   // x,y = a base da chama (tela)
  if (!CR_FOGO.complete || !CR_FOGO.naturalWidth) return; const f = (CR.t * 11 + fase | 0) % 8;
  CR_X.drawImage(CR_FOGO, f * 163, 0, 163, 140, x - 81.7 * esc, y - 137.8 * esc, 163 * esc, 140 * esc);
}
// fogueiras desenhadas na chegada da pista (trecho4): [trecho, x, y local da base da chama, escala]
const CR_FOGUEIRAS = [['trecho4', 180, 1133, .8], ['trecho4', 843, 1133, .8]].filter(a => CR_SEC[a[0]] != null).map(a => [a[1], CR_SEC[a[0]] + a[2], a[3]]);
const CR_TORCIDA = [['trecho4', 120, 1030], ['trecho4', 902, 1030]].filter(a => CR_SEC[a[0]] != null).map(a => [a[1], CR_SEC[a[0]] + a[2]]);
const CR_LOMBADAS = [[1755, 227, 440], [2467, 293, 533]];   // as duas lombadas desenhadas no trecho 2: [y, x esq, x dir]
if (CR_SEC.trecho_atalho != null) CR_LOMBADAS.push([CR_SEC.trecho_atalho + 368, 768, 848]);   // a rampinha de neve na entrada do atalho
// ILHAS (bifurcacao do trecho_atalho): o meio entre o caminho principal e o ATALHO; e parede, como a mureta
const CR_ILHAS = (CR_P.ilhas || []).map(I => ({e: I.esq, d: I.dir, y0: Math.max(I.esq[0][0], I.dir[0][0]), y1: Math.min(I.esq[I.esq.length - 1][0], I.dir[I.dir.length - 1][0])}));
function crInterp(L, y) {for (let i = 1; i < L.length; i++) if (y <= L[i][0]) {const a = L[i - 1], b = L[i], t = (y - a[0]) / Math.max(1, b[0] - a[0]); return a[1] + (b[1] - a[1]) * t;} return L[L.length - 1][1];}
function crIlha(y) {for (const I of CR_ILHAS) if (y >= I.y0 && y <= I.y1) return [crInterp(I.e, y), crInterp(I.d, y), I]; return null;}
// a faixa de cada caminho: no atalho (direita da ilha) ou no principal
function crFaixa(y, atalho) {const b = crBorda(y), I = crIlha(y); if (!I) return b; return atalho ? [I[1], b[1]] : [b[0], I[0]];}
// obstaculos em x absoluto (o atalho e estreito): [trecho, y local, x, tipo]
const CR_OBS_ABS = [['trecho_atalho', 470, 808, 8], ['trecho_atalho', 560, 805, 8], ['trecho_atalho', 650, 750, 8], ['trecho_atalho', 760, 745, 8], ['trecho_atalho', 870, 738, 8],
  ['trecho_atalho', 600, 180, 1], ['trecho_atalho', 760, 300, 2], ['trecho_atalho', 900, 420, 5], ['trecho_atalho', 1250, 420, 8]];
// enfeites na mureta (fora do gelo): [y, lado -1/1, tipo] 6 bandeira azul, 7 vermelha, 9 placa esq, 10 placa dir, 11 lanterna
const CR_ENFEITES = [];
for (const y of CR_CPS) CR_ENFEITES.push([y, -1, 6], [y, 1, 6]);
(function () {   // placa antes de cada curva forte, apontando para onde ela vira; bandeira vermelha na parte de fora; lanterna de vez em quando
  let ult = 0;
  for (let y = 420; y < CR_CHEGADA - 400; y += 24) {
    if (y - ult < 380) continue;
    const d = crMeio(y + 160) - crMeio(y);
    if (Math.abs(d) > 70) {ult = y; CR_ENFEITES.push([y, d < 0 ? 1 : -1, d < 0 ? 9 : 10], [y + 150, d < 0 ? 1 : -1, 7]);}
  }
  for (let y = 600; y < CR_CHEGADA - 350; y += 520) CR_ENFEITES.push([y + 90, (y / 520 | 0) % 2 ? 1 : -1, 11]);
})();
let CR_OBS = [];
function crMontaObs() {
  const L = CR_MAPA_OBS.map(([y, u, t]) => [crAntigo(y), u, t]);
  for (const n in CR_OBS_SEC) if (CR_SEC[n] != null) for (const [y, u, t] of CR_OBS_SEC[n]) L.push([CR_SEC[n] + y, u, t]);
  // CAIXAS DE GELO (poderes): a cada ~1100 px, duas lado a lado, longe dos outros obstaculos
  for (let y = 900; y < CR_CHEGADA - 700; y += 1100) for (const u of [-.32, .32]) if (!L.some(o => Math.abs(o[0] - y) < 90 && Math.abs(o[1] - u) < .35)) L.push([y, u, 20]);
  for (const [n, y, x, t] of CR_OBS_ABS) if (CR_SEC[n] != null) L.push([CR_SEC[n] + y, 0, t, x]);
  CR_OBS = L.map(([y, u, t, xa]) => {const b = crBorda(y), c = (b[0] + b[1]) / 2, hw = (b[1] - b[0]) / 2; return {y, x: xa != null ? xa : c + u * hw * .8, t, some: 0};});
}
// rampas (folha rampa, viradas para quem desce): tipo -> [quadro, forca do salto]. 3 neve, 4 gelo, 12 grande, 13 lombada de gelo
const CR_RAMPA = {3: [0, 1], 4: [1, 1.12], 12: [2, 1.45], 13: [3, .8]};
const crRaioObs = t => t === 20 ? [24, 16] : t === 0 ? [56, 12] : t === 1 ? [30, 14] : t === 2 ? [17, 9] : t === 3 || t === 4 ? [46, 16] : t === 5 ? [32, 12] : [14, 14];

// ---------- estado
const CR = {fase: 'intro', t: 0, tc: 0, corr: [], fx: [], tela: [], msgs: [], cam: {x: 0, y: 0, k: 1, treme: 0}, cps: [], chegada: [], conta: 0,
  teclas: {}, pronto: false, resultado: null, introSel: 0, largadaBoa: false, dif: 'normal', pts: 0, melhorCombo: 0, melhorSalto: 0, nTruques: 0,
  rep: [], momentos: [], tiros: [], grava: []};
// DIFICULDADES: velocidade dos rivais, avalanche e o premio do 1o lugar
const CR_DIFS = {facil: {nome: 'FÁCIL', cor: '#9ad8a0', riv: .93, aval: 232, elastico: .14}, normal: {nome: 'NORMAL', cor: '#bff0ff', riv: 1, aval: 250, elastico: .12},
  lenda: {nome: 'LENDA', cor: '#ffb060', riv: 1.09, aval: 270, elastico: .06}};
try {const d = localStorage.getItem('jux_corrida_dif'); if (d && CR_DIFS[d]) CR.dif = d;} catch (e) {}
function crNovaCorrida() {
  crMontaObs();
  CR.corr = CR_GENTE.map((g, i) => ({g, id: g.id, x: CR_GRADE[i][0], y: CR_LARGADA - CR_GRADE[i][1], v: 0, vx: 0, z: 0, vz: 0, ar: false, truque: null, combo: 0,
    cai: 0, trope: 0, pousa: 0, turbo: 0, anim: Math.random() * 6, fim: null, cp: [], u: (CR_GRADE[i][0] - 520) / 150, uAlvo: 0, uT: 0, rastroT: 0,
    obsVisto: new Set(), lado: 0, tPisca: 0, saltoT: 0}));
  CR.pts = 0; CR.melhorCombo = 0; CR.melhorSalto = 0; CR.nTruques = 0; CR.rep = []; CR.momentos = []; CR.tiros = [];
  CR.lento = 0; CR.fx = []; CR.tela = []; CR.msgs = []; CR.cps = []; CR.grava = []; CR.posAnt = null; CR.cam.close = 0; CR.chegada = []; CR.t = 0; CR.tc = 0; CR.resultado = null; CR.largadaBoa = false;
  CR.clima = Math.random() < .3 ? 'nevasca' : 'aurora'; CR.ventos = [];
  CR.av = {on: false, fim: false, y: 0, v: 0, t: 0, alfa: 1, somT: 0, fxT: 0};
  CR.fase = 'conta'; CR.conta = 3.6; crCamera(1, true);
}
const crJux = () => CR.corr[0];

// ---------- teclado
addEventListener('keydown', e => {
  const k = e.key; CR.teclas[k] = true;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (CR.fase === 'intro') {
    if (k === 'ArrowLeft' || k === 'ArrowRight') {const L = Object.keys(CR_DIFS), i = L.indexOf(CR.dif); CR.dif = L[(i + (k === 'ArrowRight' ? 1 : L.length - 1)) % L.length]; crSom('ui', .5);
      try {localStorage.setItem('jux_corrida_dif', CR.dif);} catch (e) {} crCarregaFantasma();}
    else if (k === 'Enter' || k === ' ') {crSom('ok', .6); crNovaCorrida();}
    else if (k === 'Escape') crVolta();
    return;
  }
  if (CR.fase === 'podio') {
    if (CR.podioT < .8) return;
    if (k === 'Enter') {crSom('ok', .6); crNovaCorrida();}
    else if (k === 'Escape') crVolta();
    return;
  }
  if (CR.fase === 'conta' && k === 'ArrowDown' && CR.conta < .35 && CR.conta > 0) CR.largadaBoa = true;   // agachou bem na hora do JA
  if (CR.fase === 'corre' && k === ' ') crManobra(crJux());
  if (CR.fase === 'corre' && (k === 'z' || k === 'Z' || k === 'Shift')) crUsaPoder(crJux());
  if (k === 'Escape' && (CR.fase === 'corre' || CR.fase === 'conta')) {CR.pausa = !CR.pausa; crSom('ui', .5);}
  if (CR.pausa && k === 'Enter') crVolta();
});
addEventListener('keyup', e => {CR.teclas[e.key] = false;});
addEventListener('blur', () => {CR.teclas = {};});
function crVolta() {
  try {sessionStorage.setItem('chega2', 'descida');} catch (e) {}
  for (const k in CR_LOOP) try {CR_LOOP[k].pause();} catch (e) {}
  document.getElementById('carregando').className = 'troca'; document.getElementById('carregando').style.display = 'flex';
  let de = 'praca'; try {de = sessionStorage.getItem('descida_de') || 'praca';} catch (e) {}   // volta para onde saiu (a vila ou o Pico)
  setTimeout(() => {location.href = de + '.html?t=' + Date.now();}, 300);
}
document.getElementById('voltar').onclick = () => crVolta();

// ---------- manobras (so o Jux)
const CR_TRUQUES = {giro: {nome: 'GIRO', dur: .46, pts: 100, turbo: .9, q: [7, 8, 9, 7]}, mortal: {nome: 'MORTAL', dur: .56, pts: 200, turbo: 1.35, q: [10, 11]},
  segura: {nome: 'SEGURA O PATIM', dur: .38, pts: 120, turbo: .7, q: [12]},
  // folha nova de freestyle (ref/corrida/jux_freestyle.png -> folha 'free', 4x4): so entram quando a folha existir
  parafuso: {nome: 'PARAFUSO', dur: .6, pts: 250, turbo: 1.1, q: [0, 1, 2, 3], folha: 'free'}, superman: {nome: 'SUPER-HOMEM', dur: .6, pts: 250, turbo: 1.2, q: [4, 5, 6, 7], folha: 'free'},
  estrela: {nome: 'ESTRELA', dur: .55, pts: 220, turbo: 1, q: [8, 9, 10, 11], folha: 'free'}, duplo: {nome: 'MORTAL DUPLO', dur: .72, pts: 400, turbo: 1.6, q: [12, 13, 14, 15], folha: 'free'}};
function crManobra(c) {
  if (!c.ar || c.truque || c.cai > 0 || c.z < 6) return;
  // FREESTYLE (pedido 2026-12-05): cada ESPACO sorteia uma manobra diferente da anterior (as da folha nova entram quando ela chegar)
  const lista = Object.keys(CR_TRUQUES).filter(n => n !== c.ultTruque && (!CR_TRUQUES[n].folha || CR_S[CR_TRUQUES[n].folha]));
  const tipo = lista[Math.random() * lista.length | 0]; c.ultTruque = tipo;
  c.truque = {tipo, t: 0}; crSom(Math.random() < .5 ? 'whoosh' : 'whoosh2', .55, .15);
  // CAMERA LENTA (pedido do usuario): a manobra em camera lenta, com a camera chegando perto
  CR.lento = Math.max(CR.lento || 0, .9); CR.cam.foco = 1;
}

// ---------- fisica
function crPasso(dt) {
  CR.t += dt;
  if (CR.fase === 'conta') {
    const a = CR.conta; CR.conta -= dt;
    if (Math.ceil(a) !== Math.ceil(CR.conta) && CR.conta > 0 && Math.ceil(CR.conta) <= 3) crSom('bip', .7);
    if (CR.conta <= 0) {
      CR.fase = 'corre'; crSom('ja', .8); crMsg('JÁ!', '#bff0ff', 1); if (CR.clima === 'nevasca') setTimeout(() => crMsg('NEVASCA! O vento empurra de lado', '#dfe8ff', 2), 900);
      if (CR.largadaBoa) {crJux().turbo = 1.1; crMsg('LARGADA PERFEITA!', '#9fffe0', 1.4); crSom('turbo', .6);}
    }
  }
  if (CR.fase === 'corre' || CR.fase === 'chegou') CR.tc += dt;
  for (const c of CR.corr) crMove(c, dt);
  crTrombadas();
  if (CR.fase === 'corre' || CR.fase === 'chegou') crAvalanche(dt);
  if (CR.fase === 'corre' || CR.fase === 'chegou') crPassoTiros(dt);
  if (CR.fase === 'corre') crUltrapassa();
  if (CR.fase === 'corre') crGrava();
  if ((CR.fase === 'corre' || CR.fase === 'chegou') && CR.tc >= CR.rep.length * .1) CR.rep.push(CR.corr.map(c => [Math.round(c.x), Math.round(c.y - (c.z || 0) - (c.rampa ? c.rampa.z : 0)), c.ultF > 0 ? c.ultF : 0, c.ultFolha || c.id]));
  crPassoFx(dt);
  // fim: todos chegaram, ou 9 s depois do Jux (os que faltam ganham um tempo estimado)
  if (CR.fase === 'chegou') {
    CR.depois += dt;
    const falta = CR.corr.filter(c => c.fim == null);
    if (!falta.length || CR.depois > 9) {
      for (const c of falta) {const resta = CR_CHEGADA - c.y; c.fim = CR.tc + resta / Math.max(120, c.v || 150); c.estimado = true;}
      crPodio();
    }
  }
  for (const m of CR.msgs) m.t += dt; CR.msgs = CR.msgs.filter(m => m.t < m.dur);
  crCamera(dt);
}
function crMove(c, dt) {
  const J = c.id === 'jux', T = CR.teclas, correndo = CR.fase === 'corre' || CR.fase === 'chegou' || CR.fase === 'podio';
  c.anim += dt * (.55 + Math.min(1.6, (c.v || 0) / 170));
  c.ciclo = (c.ciclo || 0) + dt * Math.max(2.5, Math.min(13, (c.v || 0) / 22)) * (J && T.ArrowDown ? 1.2 : 1);   // a passada acompanha a velocidade
  c.incl = (c.incl || 0) + ((c.lado || 0) - (c.incl || 0)) * Math.min(1, 9 * dt);
  if (!correndo) return;
  const terminou = c.fim != null;
  // velocidade alvo
  let vmax, acel;
  const curv = Math.min(1, crCurva(c.y + 80));
  if (J) {
    vmax = terminou ? 0 : 214; acel = 64;
    if (!terminou && T.ArrowDown && !c.ar) {vmax = 246; acel = 96;}
    if (!terminou && T.ArrowUp && !c.ar) {vmax = 90; acel = 0; c.v = Math.max(60, c.v - 260 * dt);}
  } else {
    const G = c.g, dif = (crJux().y - c.y);   // atras do Jux: corre um pouco mais; muito na frente: alivia (a corrida fica disputada)
    const D = CR_DIFS[CR.dif], elastico = Math.max(-.1, Math.min(D.elastico, dif / 1600));
    vmax = terminou ? 0 : G.vmax * D.riv * (1 + elastico) * (1 - G.curva * curv * .45); acel = G.acel;
  }
  if (c.turbo > 0) {c.turbo -= dt; vmax += 78; acel += 260;}
  if (c.noAtalho) vmax += 34;
  if (terminou) {c.v = Math.max(0, c.v - 160 * dt);}
  else if (c.cai > 0) {c.cai -= dt; c.v = Math.max(0, c.v - 420 * dt); if (c.cai <= 0) {c.v = 50; c.tPisca = 1.2;}}
  else if (!c.ar) {
    if (c.v < vmax) c.v = Math.min(vmax, c.v + acel * dt); else c.v = Math.max(vmax, c.v - 90 * dt);
  }
  if (c.trope > 0) c.trope -= dt;
  if (c.escudo > 0) c.escudo -= dt;
  if (c.pousa > 0) c.pousa -= dt;
  if (c.tPisca > 0) c.tPisca -= dt;
  // direcao
  const b = crBorda(c.y), meio = (b[0] + b[1]) / 2, hw = (b[1] - b[0]) / 2;
  if (c.cai <= 0) {
    if (J) {
      const lim = 150 + c.v * .55, dir = (T.ArrowLeft ? -1 : 0) + (T.ArrowRight ? 1 : 0);
      const alvo = terminou ? (meio - c.x) * 2 : dir * lim, k = c.ar ? 1.2 : 7;
      c.vx += (alvo - c.vx) * Math.min(1, k * dt);
      c.lado = c.ar ? 0 : dir;
      if (!c.ar && dir && Math.abs(c.vx) > 170 && c.v > 150) {c.faiscaT = (c.faiscaT || 0) - dt; if (c.faiscaT < 0) {c.faiscaT = .09; crFx('faisca', c.x - dir * 8, c.y, 1); if (Math.random() < .12) crSom('faisca', .3, .3);}}
      if (!c.ar && dir) c.v -= Math.abs(c.vx) * .045 * dt;   // curva fechada come um pouco de velocidade
      // DERRAPAGEM: ▼ + ◀/▶ rapido numa curva -> o Jux desliza de lado soltando faiscas; ao soltar, turbo (mais tempo = mais turbo)
      // so nas curvas FECHADAS de verdade (senao segurar ▼ virava turbo infinito)
      const derrapa = !c.ar && !terminou && T.ArrowDown && dir && c.v > 150 && Math.abs(c.vx) > 120 && crCurva(c.y + 80) > .5;
      if (derrapa) {c.drift = (c.drift || 0) + dt; c.vx += dir * 60 * dt; c.driftDir = dir;
        c.driftFx = (c.driftFx || 0) - dt; if (c.driftFx < 0) {c.driftFx = .04; crFx('faisca', c.x - dir * 12, c.y, c.drift > 1.2 ? 1.5 : 1.1, Math.random() * 6); if (Math.random() < .2) crSom('faisca', .25, .3);}}
      else if (c.drift) {
        if (c.drift > .6) {const t = Math.min(1.4, .3 + c.drift * .5); c.turbo = Math.max(c.turbo, t); crSom('turbo', .5); crMsg(c.drift > 1.2 ? 'SUPER DERRAPAGEM! TURBO' : 'DERRAPAGEM! TURBO', c.drift > 1.2 ? '#ffb060' : '#9fd8ff', 1); CR.pts += Math.round(c.drift * 60);}
        c.drift = 0;}
    } else crPiloto(c, dt, meio, hw);
  } else c.vx *= Math.max(0, 1 - 4 * dt);
  if (CR.clima === 'nevasca' && !terminou) c.vx += Math.sin(CR.t * .35 + 1) * 38 * dt;   // o vento da nevasca empurra de lado
  c.x += c.vx * dt; c.y += c.v * dt;
  // muretas
  const b2 = crBorda(c.y), mg = 16;
  if (c.x < b2[0] + mg) {crBate(c, -1); c.x = b2[0] + mg;}
  else if (c.x > b2[1] - mg) {crBate(c, 1); c.x = b2[1] - mg;}
  else c.naMureta = 0;
  {const I = crIlha(c.y); if (I && c.x > I[0] - 14 && c.x < I[1] + 14) {const antes = c.x - c.vx * dt;
    if (antes < (I[0] + I[1]) / 2) {c.x = I[0] - 14; crBate(c, 1);} else {c.x = I[1] + 14; crBate(c, -1);}}}
  // no ATALHO (a faixa estreita da direita) a descida e mais forte
  {const I = crIlha(c.y); c.noAtalho = !!(I && c.x > I[1]);
    if (c.noAtalho && c.id === 'jux' && !c.disseAtalho) {c.disseAtalho = true; crMsg('ATALHO!', '#9fffe0', 1.2); crSom('brilho', .5);}}
  // no ar
  if (c.ar) {
    c.vz -= (c.gz || 980) * dt; c.z += c.vz * dt; c.saltoT += dt;
    if (c.truque) {c.truque.t += dt; const Tq = CR_TRUQUES[c.truque.tipo]; if (c.truque.t >= Tq.dur) {crTruqueFeito(c, Tq);}}
    if (c.z <= 0) crPousa(c);
  }
  // rastro dos patins
  if (!c.ar && c.v > 70 && c.cai <= 0) {c.rastroT -= dt; if (c.rastroT < 0) {c.rastroT = .035; crFx('rastro', c.x + (Math.random() - .5) * 8, c.y - 2, .55 + Math.min(.5, c.v / 500), Math.atan2(c.vx, c.v));}}

  // obstaculos
  for (let i = 0; i < CR_ABISMOS.length; i++) {
    const [ab, pouso] = CR_ABISMOS[i];
    if (c['ab_' + i] || c.y < ab - 2 || c.y > pouso) continue;
    c['ab_' + i] = true; if (c.cai > 0) {c.cai = 0; c.tPisca = 1;} crSaltoLongo(c, pouso + 24 - c.y);
  }
  if (!terminou) crObstaculos(c);
  // checkpoints e chegada
  for (let i = 0; i < CR_CPS.length; i++) if (c.cp[i] == null && c.y >= CR_CPS[i]) {c.cp[i] = CR.tc; if (J) crCheckpoint(i);}
  if (J && !c.torcida && CR_SEC.trecho_vila != null && c.y >= CR_SEC.trecho_vila + 120) {   // a vila inteira torcendo na beira da pista
    c.torcida = true; crSom('povo', .75); crSom('palmas', .6); setTimeout(() => crSom('palmas', .5), 1600); crMsg('A VILA TORCE POR VOCÊ!', '#ffd27a', 2);}
  if (!terminou && c.y >= CR_CHEGADA) crCruza(c);
}
function crPiloto(c, dt, meio, hw) {   // os rivais: seguem uma linha de corrida que muda devagar e desviam do que estiver na frente
  const G = c.g, J = crJux();
  if (c.fala) {c.fala.t -= dt; if (c.fala.t <= 0) c.fala = null;}
  if (c.item && (c.itemT -= dt) < 0) {   // usa o poder: a bola de neve so quando tem alguem na frente
    if (c.item !== 'bola' || CR.corr.some(o => o !== c && o.fim == null && o.y > c.y + 30 && o.y < c.y + 600)) crUsaPoder(c); else c.itemT = .5;}
  // o jeito de cada um
  if (c.id === 'borin' && !c.ar && c.cai <= 0 && Math.random() < dt * .012) {crCai(c, ''); crDiz(c, 'HAHAHA! Caí de novo!'); if (Math.abs(c.y - J.y) < 450) crSom('borin', .45);}
  if (c.id === 'ingrid' && (c.paoT = (c.paoT || 0) - dt) < 0 && Math.abs(c.y - J.y) < 170 && J.fim == null && J.cai <= 0 && Math.random() < dt * .2) {
    c.paoT = 45; crDiz(c, 'Pega, Jux! Pão quentinho!'); J.turbo = Math.max(J.turbo, .8); crMsg('PÃO DA INGRID: TURBO!', '#ffd27a', 1.3); crFx('estrela', J.x, J.y - 40, .9);}
  c.uT -= dt; if (c.uT < 0) {c.uT = 1.2 + Math.random() * 2; c.uAlvo = (Math.random() * 2 - 1) * .55;}
  // obstaculo perigoso logo a frente: desvia (se for habil o bastante) ou vai reto
  for (const o of CR_OBS) {
    if (o.some > 0 || o.y < c.y + 20 || o.y > c.y + 60 + c.v * .7) continue;
    if (o.t === 8) {if (!c.obsVisto.has(o)) {c.obsVisto.add(o); if (Math.random() < .5) c.uAlvo = (o.x - meio) / hw;} continue;}   // floco: as vezes vai buscar
    if (CR_RAMPA[o.t]) continue;
    const r = crRaioObs(o.t)[0] + 22;
    if (Math.abs(o.x - c.x) > r + 30) continue;
    if (!c.obsVisto.has(o)) {c.obsVisto.add(o); o['desvia_' + c.id] = Math.random() < G.habil;}
    if (o['desvia_' + c.id]) {const u = (o.x - meio) / hw, lado = u > 0 ? -1 : 1; c.uAlvo = Math.max(-.8, Math.min(.8, u + lado * ((r + 30) / hw)));}
  }
  let u = c.uAlvo + Math.sin(c.anim * 2.3) * G.balanca * .35;
  // olha a pista um pouco a frente (para fazer a curva)
  const ya = c.y + 40 + c.v * .35;
  if (c.atalho == null && crIlha(ya + 200)) c.atalho = Math.random() < (c.id === 'tico' ? .7 : c.id === 'bino' ? .15 : .4);   // escolhe o caminho quando ve a bifurcacao
  if (crIlha(ya) || crIlha(ya + 150)) u = Math.max(-.5, Math.min(.5, u));
  const ba = crIlha(ya) || crIlha(ya + 150) ? crFaixa(crIlha(ya) ? ya : ya + 150, c.atalho) : crBorda(ya), ma = (ba[0] + ba[1]) / 2, ha = (ba[1] - ba[0]) / 2;
  const alvoX = ma + u * ha * .85;
  const lim = 140 + c.v * .6;
  const alvoVx = Math.max(-lim, Math.min(lim, (alvoX - c.x) * 2.6));
  c.vx += (alvoVx - c.vx) * Math.min(1, (c.ar ? 1 : 6) * dt);
  c.lado = c.ar ? 0 : Math.abs(c.vx) > 90 ? Math.sign(c.vx) : 0;
  if (!c.ar && Math.abs(c.vx) > 190 && c.v > 150 && Math.random() < dt * 6) crFx('faisca', c.x - Math.sign(c.vx) * 8, c.y, 1);
}
function crBate(c, lado) {   // bateu na mureta de neve
  if (!c.naMureta && Math.abs(c.vx) > 90 && !c.ar) {
    c.v *= .9; crFx('faisca', c.x + lado * 10, c.y, 1.1); crFx('neve', c.x + lado * 14, c.y, .6);
    if (c.id === 'jux') {crSom('neve', .35, .2); CR.cam.treme = Math.max(CR.cam.treme, .25);}
  }
  c.naMureta = 1; c.vx = -lado * Math.min(60, Math.abs(c.vx) * .3); c.v = Math.max(0, c.v - 30 * (1 / 60));
}
function crObstaculos(c) {
  // rampas: o boneco SOBE pela rampa (c.rampa.z) e sai voando da boca do salto, embaixo
  c.rampa = null;
  for (const o of CR_OBS) {
    const R = CR_RAMPA[o.t]; if (!R || c.ar) continue;
    const tam = CR_S.rampa.tam[R[0]], meia = tam[0] * .42, parede = tam[1] * (o.t === 13 ? .5 : .38), ini = o.y - (tam[1] - parede);
    if (Math.abs(o.x - c.x) > meia || c.y < ini || c.y > o.y + 12) continue;
    if (c.y < o.y) {const f = (c.y - ini) / (o.y - ini); c.rampa = {o, z: o.t === 13 ? parede * Math.sin(f * Math.PI * .5) : parede * f};}
    else if (!o['f_' + c.id]) {o['f_' + c.id] = true; crSalta(c, R[1], parede); if (c.id === 'jux' && o.t === 12) crMsg('SALTO GIGANTE!', '#bff0ff', 1.2);}
  }
  for (const o of CR_OBS) {
    if (o.some > 0 || CR_RAMPA[o.t] || Math.abs(o.y - c.y) > 22) continue;
    const [rx, ry] = crRaioObs(o.t);
    if (Math.abs(o.x - c.x) > rx + 10 || Math.abs(o.y - c.y) > ry) continue;
    const chave = 'f_' + c.id; if (o[chave]) continue; o[chave] = true;
    if (o.t === 20) {   // caixa de gelo: um poder (se ainda nao tiver um)
      if (c.item) continue; o.some = 4; c.item = CR_PODERES[Math.random() * CR_PODERES.length | 0]; c.itemT = 1 + Math.random() * 3; crFx('estrela', o.x, o.y - 10, 1.2);
      if (c.id === 'jux') {crSom('brilho', .55, .1); crMsg('PODER: ' + CR_PODER_NOME[c.item] + '  (Z)', '#d0b8ff', 1.6);}
      continue;
    }
    if (o.t === 8) {   // floco de cristal: turbo pequeno
      c.turbo = Math.max(c.turbo, .9); o.some = 5; crFx('estrela', o.x, o.y - 8, .8);
      if (c.id === 'jux') {crSom('brilho', .45, .2); crMsg('TURBO!', '#9fe8ff', .8);}
      continue;
    }
    if (c.ar && c.z > 14) continue;   // passa por cima
    if (o.t === 5) {c.v *= .62; crFx('neve', c.x, c.y, 1.1); if (c.id === 'jux') {crSom('neve', .5, .2); crMsg('NEVE FOFA!', '#ffffff', .8);} continue;}
    if (o.t === 2) {crTropeca(c); continue;}
    crCai(c, o.t === 0 ? 'TRONCO!' : 'PEDRA!');
  }
  for (const L of CR_LOMBADAS) {   // as lombadas desenhadas na pista
    if (c.ar || c['lb_' + L[0]] || c.y < L[0] - 6 || c.y > L[0] + 14 || c.x < L[1] - 10 || c.x > L[2] + 10) continue;
    c['lb_' + L[0]] = true; crSalta(c, .85);
  }
}
function crSalta(c, forca, z0) {
  if (c.cai > 0) return;
  c.ar = true; c.vz = (190 + c.v * .55) * forca; c.z = z0 || 1; c.rampa = null; c.ptsSalto = 0; c.saltoT = 0; c.truque = null; c.combo = 0;
  if (c.id === 'jux') {crSom('whoosh', .5, .2); CR.cam.treme = Math.max(CR.cam.treme, .15);}
  // rivais: o Tico e o Borin as vezes caem no pouso; os outros quase nunca
  c.vaiCair = c.id !== 'jux' && Math.random() < c.g.queda;
  c.giraR = c.id !== 'jux' && Math.random() < (c.id === 'tico' ? .8 : .4);
}
function crSaltoLongo(c, dist) {   // o grande salto do abismo: um arco que sempre cai do outro lado
  c.v = Math.max(c.v, 250); const T = dist / c.v, H = 125;
  c.ar = true; c.z = 1; c.vz = 4 * H / T; c.gz = 8 * H / (T * T); c.saltoT = 0; c.truque = null; c.combo = 0; c.rampa = null; c.longo = true; c.vaiCair = false;
  if (c.id === 'jux') {CR.momentos.push({t: CR.tc, nome: 'O SALTO DO ABISMO', d: 3.2}); crSom('whoosh', .7, .1); crSom('turbo', .4); crMsg('SALTO DO ABISMO!', '#bff0ff', 1.6); CR.cam.treme = Math.max(CR.cam.treme, .35);}
}
function crTruqueFeito(c, Tq) {
  c.combo++; const ganho = Tq.turbo * (1 + (c.combo - 1) * .3); c.turboGuardado = (c.turboGuardado || 0) + ganho; c.truque = null;
  crFx('estrela', c.x, c.y - 40 - c.z, 1.1); crSom('brilho', .5, .2);
  // PONTOS: cada manobra vale os seus pontos x o combo do salto (2a seguida x2, 3a x3...)
  const pts = (Tq.pts || 100) * c.combo; c.ptsSalto = (c.ptsSalto || 0) + pts; c.fimTruque = CR.t;
  if (c.id === 'jux') {CR.pts += pts; CR.melhorCombo = Math.max(CR.melhorCombo, c.combo); CR.nTruques++;}
  crMsg(Tq.nome + (c.combo > 1 ? ' x' + c.combo : '') + '!  +' + pts, '#ffe27a', 1.1);
}
function crPousa(c) {
  c.z = 0; c.vz = 0; c.ar = false; c.gz = 0; c.longo = false;
  if (c.truque || c.vaiCair) {   // pousou no meio da manobra: tombo
    c.truque = null; c.turboGuardado = 0; c.ptsSalto = 0; c.vaiCair = false; crCai(c, 'TOMBO!'); return;
  }
  c.pousa = .28; crFx('neve', c.x, c.y, .9);
  if (c.id === 'jux') {
    crSom('pousa', .55, .2); CR.cam.treme = Math.max(CR.cam.treme, .2);
    // POUSO PERFEITO: acabou a manobra pouco antes de tocar o chao -> +50% dos pontos do salto e turbo maior
    if (c.ptsSalto && CR.t - (c.fimTruque || -9) < .3) {const b = Math.round(c.ptsSalto * .5); CR.pts += b; c.turboGuardado = (c.turboGuardado || 0) * 1.3; crMsg('POUSO PERFEITO! +' + b, '#9fffe0', 1.3); crFx('estrela', c.x, c.y - 20, 1.4);}
    if (c.combo >= 2) {const m = CR.momentos.find(q => q.combo); if (!m || m.combo < c.combo) {if (m) CR.momentos.splice(CR.momentos.indexOf(m), 1); CR.momentos.push({t: CR.tc - .6, nome: 'COMBO x' + c.combo, combo: c.combo, d: 2.6});}}
    CR.melhorSalto = Math.max(CR.melhorSalto, c.ptsSalto || 0); c.ptsSalto = 0;
    if (c.turboGuardado) {c.turbo = Math.max(c.turbo, c.turboGuardado); crSom('turbo', .55); crMsg('TURBO DA MANOBRA!', '#9fffe0', 1.1); c.turboGuardado = 0;}
  }
}
function crTropeca(c) {
  if (c.trope > 0 || c.tPisca > 0) return;
  if (crEscudo(c)) return;
  c.trope = .55; c.v *= .72; crFx('neve', c.x, c.y, .7);
  if (c.id === 'jux') {crSom('pancada', .4, .2); crMsg('TROPEÇOU!', '#ffd0a0', .8); CR.cam.treme = Math.max(CR.cam.treme, .2);}
}
function crCai(c, txt) {
  if (c.cai > 0 || c.tPisca > 0) return;
  if (crEscudo(c)) return;
  c.cai = 1.35; c.ar = false; c.z = 0; c.gz = 0; c.longo = false; c.truque = null; c.turbo = 0; crFx('neve', c.x, c.y, 1.3); crFx('neve', c.x + 14, c.y - 6, 1);
  if (c.id === 'jux') {crSom('queda', .6, .1); crSom('neve', .5, .2); crMsg(txt, '#ff9a9a', 1.1); CR.cam.treme = Math.max(CR.cam.treme, .5);}
  else if (c.g.fala && Math.abs(c.y - crJux().y) < 400) crSom(c.g.fala, .45);
}
function crTrombadas() {
  const L = CR.corr;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; if (a.ar !== b.ar || a.cai > 0 || b.cai > 0 || a.fim != null || b.fim != null) continue;
    const dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) > 26 || Math.abs(dy) > 16) continue;
    const s = dx >= 0 ? 1 : -1, emp = (26 - Math.abs(dx)) * .5;
    a.x -= s * emp; b.x += s * emp;
    const rel = Math.abs(a.vx - b.vx);
    a.vx = -s * 70; b.vx = s * 70;
    const tras = dy >= 0 ? a : b; tras.v *= .93;
    if (!a['tb_' + b.id] || CR.t - a['tb_' + b.id] > .8) {
      a['tb_' + b.id] = CR.t; crFx('faisca', (a.x + b.x) / 2, (a.y + b.y) / 2, .9);
      const bino = a.id === 'bino' ? a : b.id === 'bino' ? b : null, outro = bino === a ? b : a;
      if (bino && outro.id === 'jux') {outro.vx = (outro.x > bino.x ? 1 : -1) * 260; outro.v *= .92; crMsg('O BINO TE EMPURROU!', '#ff9a9a', 1); crDiz(bino, 'Hmpf.');}
      if (a.id === 'jux' || b.id === 'jux') {crSom('pancada', .45, .2); CR.cam.treme = Math.max(CR.cam.treme, .25);
        const J = a.id === 'jux' ? a : b, O = J === a ? b : a; if (rel > 220 && Math.abs(J.vx) < Math.abs(O.vx)) crTropeca(J);}
    }
  }
}
function crCheckpoint(i) {
  const J = crJux(), lider = CR.corr.filter(c => c.cp[i] != null).sort((p, q) => p.cp[i] - q.cp[i])[0];
  const dif = J.cp[i] - lider.cp[i];
  const rec = ((JOGO.corrida || {}).cpsRec || {})[CR.dif];
  CR.cps.push({i, t: J.cp[i], dif: lider === J ? null : dif, pos: crPosicao(J), mostra: 3, rec: rec && rec[i] != null ? J.cp[i] - rec[i] : null});
  crSom('cp', .6);
}
// PODERES das caixas de gelo: bola de neve (derruba quem esta na frente), escudo de gelo (segura um tombo), vento a favor (turbo grande)
const CR_PODERES = ['bola', 'bola', 'escudo', 'vento'], CR_PODER_NOME = {bola: 'BOLA DE NEVE', escudo: 'ESCUDO DE GELO', vento: 'VENTO A FAVOR'};
function crEscudo(c) {
  if (!(c.escudo > 0)) return false;
  c.escudo = 0; c.tPisca = 1; crFx('estrela', c.x, c.y - 30, 1.6); crFx('faisca', c.x, c.y - 20, 1.4);
  if (c.id === 'jux') {crSom('faisca2', .6); crMsg('O ESCUDO SEGUROU!', '#d0b8ff', 1.2);}
  return true;
}
function crUsaPoder(c) {
  const it = c.item; if (!it || c.cai > 0) return; c.item = null;
  if (it === 'vento') {c.turbo = Math.max(c.turbo, 1.9); (CR.ventos = CR.ventos || []).push({x: c.x, y: c.y, t: 0}); if (c.id === 'jux') {crSom('rajada', .6); crMsg('VENTO A FAVOR!', '#9fffe0', 1.1);} return;}
  if (it === 'escudo') {c.escudo = 9; if (c.id === 'jux') {crSom('brilho', .5); crMsg('ESCUDO DE GELO!', '#d0b8ff', 1.1);} return;}
  // bola de neve: rola para baixo e procura quem esta mais perto na frente
  const alvo = CR.corr.filter(o => o !== c && o.fim == null && o.y > c.y + 10 && o.y < c.y + 800).sort((a, b) => a.y - b.y)[0] || null;
  CR.tiros.push({x: c.x, y: c.y + 20, v: Math.max(c.v, 150) + 230, dono: c, alvo, t: 0});
  if (c.id === 'jux' || Math.abs(c.y - crJux().y) < 500) crSom('whoosh', .5, .2);
  if (alvo && alvo.id === 'jux') crMsg('⚠ ' + c.g.nome.toUpperCase() + ' JOGOU UMA BOLA DE NEVE!', '#ff9a9a', 1.2);
}
function crPassoTiros(dt) {
  for (const b of CR.tiros) {
    b.t += dt; b.y += b.v * dt;
    if (b.alvo) b.x += Math.max(-260, Math.min(260, (b.alvo.x - b.x) * 4)) * dt;
    const bd = crBorda(b.y); b.x = Math.max(bd[0] + 12, Math.min(bd[1] - 12, b.x));
    for (const o of CR.corr) {
      if (o === b.dono || o.fim != null || o.ar || Math.abs(o.x - b.x) > 24 || Math.abs(o.y - b.y) > 20) continue;
      b.t = 99; crFx('neve', b.x, b.y, 1.6); crFx('neve', b.x + 10, b.y - 8, 1.2);
      const dono = b.dono;
      if (!crEscudo(o)) {crCai(o, 'BOLA DE NEVE!'); if (o.id === 'jux') crMsg(dono.g.nome.toUpperCase() + ' TE ACERTOU!', '#ff9a9a', 1.3);
        else if (dono.id === 'jux') {crMsg('ACERTOU ' + o.g.nome.toUpperCase() + '!', '#9fffe0', 1.2); crDiz(o, ['Ei!!', 'Não valeu!', 'AAAH!'][Math.random() * 3 | 0]);}}
      if (Math.abs(o.y - crJux().y) < 500) crSom('neve', .6, .2);
      break;
    }
  }
  CR.tiros = CR.tiros.filter(b => b.t < 3.5);
  for (const v of CR.ventos || []) {v.t += dt; const c = CR.corr.find(o => Math.abs(o.x - v.x) < 200 && Math.abs(o.y - v.y) < 300); if (c) v.y += c.v * dt;}
  CR.ventos = (CR.ventos || []).filter(v => v.t < .9);
}
// FALAS dos rivais (balao em cima da cabeca)
function crDiz(c, txt) {if (c.id === 'jux' || (c.falaEspera || 0) > CR.t) return; c.fala = {txt, t: 2.4}; c.falaEspera = CR.t + 5;}
function crCruza(c) {
  const resta = c.y - CR_CHEGADA, tExato = CR.tc - resta / Math.max(1, c.v);   // corta o pedacinho que passou da linha
  c.fim = tExato; CR.chegada.push(c);
  if (c.id === 'jux') {
    CR.fase = 'chegou'; CR.depois = 0; const pos = CR.chegada.length; CR.momentos.push({t: CR.tc - .4, nome: 'A CHEGADA', d: 2.4});
    crMsg(pos === 1 ? 'VITÓRIA!' : pos + 'º LUGAR', pos === 1 ? '#ffe27a' : '#bff0ff', 3);
    crSom('palmas', .7); crSom('povo', .75); crSom('fogos', .55); setTimeout(() => crSom('fogos', .45), 900); if (pos === 1) setTimeout(() => crSom('povo2', .6), 1500);
    CR.cam.close = 3.2; c.fimReal = CR.t;
    for (let i = 0; i < 14; i++) setTimeout(() => {const J = crJux(); crFx('estrela', J.x + (Math.random() - .5) * 300, J.y - 60 - Math.random() * 160, .9 + Math.random() * .8);}, i * 140);
    for (let i = 0; i < 50; i++) CR.tela.push({f: 14 + (i % 2), x: Math.random() * CR_W, y: -Math.random() * 300, vy: 80 + Math.random() * 120, vx: (Math.random() - .5) * 60, r: Math.random() * 6, vr: (Math.random() - .5) * 6, t: 0, dur: 5, s: .16 + Math.random() * .14});
  }
}
// POSE DE VITORIA (folha vit: 0 freando, 1 parando, 2 levantando, 3 punho no alto, 4 bracos para cima, 5 pulando, 6 espada para o ceu, 7 com a medalha)
const CR_VIT_ESC = 1;
function crPoseVitoria(c) {
  if (c.v > 40) return 0;
  const t = CR.t - (c.fimReal || CR.t), pos = CR.chegada.indexOf(c) + 1;
  if (t < .35) return 1; if (t < .7) return 2;
  if (pos !== 1) return 3;
  return [3, 4, 5, 4, 6, 6][Math.floor((t - .7) / .45) % 6];
}
const crPosicao = c => 1 + CR.corr.filter(o => o !== c && (o.fim != null ? (c.fim == null || o.fim < c.fim) : (c.fim == null && o.y > c.y))).length;

// ---------- A AVALANCHE: no fim da descida (do antepenultimo checkpoint em diante) uma onda de neve desce atras de todo mundo.
// Quem ela alcanca cai e fica para tras. Ela acelera; quem nao agachar (▼) e nao pegar turbo e alcancado. Some perto da chegada.
const CR_AV_INI = CR_CPS[Math.max(0, CR_CPS.length - 3)];
function crAvalanche(dt) {
  const A = CR.av, J = crJux(); if (!A) return;
  if (!A.on) {
    if (!A.fim && CR.fase === 'corre' && J.y >= CR_AV_INI) {
      Object.assign(A, {on: true, y: J.y - 620, v: 175, t: 0, alfa: 1});
      crMsg('AVALANCHE!!', '#ff8a8a', 2.4); crSom('aval', .85); CR.cam.treme = Math.max(CR.cam.treme, .9);
    }
    return;
  }
  A.t += dt; A.v = Math.min(CR_DIFS[CR.dif].aval, 170 + A.t * 6); A.y += A.v * dt;
  if (A.y > CR_CHEGADA - 280) {A.alfa -= dt * 1.1; if (A.alfa <= 0) {A.on = false; A.fim = true; return;}}
  const b = crBorda(A.y);
  A.fxT -= dt; if (A.fxT < 0) {A.fxT = .025; crFx('neve', b[0] + Math.random() * (b[1] - b[0]), A.y + 8, 1.2 + Math.random() * .8); if (Math.random() < .35) crFx('faisca', b[0] + Math.random() * (b[1] - b[0]), A.y + 6, 1.2, Math.random() * 6);}
  for (const c of CR.corr) {
    if (c.fim != null || c.ar || c.y > A.y + 6 || c.y < A.y - 160 || c.tPisca > 0) continue;
    if (c.cai <= 0) {crCai(c, 'A AVALANCHE TE PEGOU!'); c.cai = 1.7; c.v = 0;}
  }
  const perto = Math.max(0, Math.min(1, 1 - (J.y - A.y) / 700));
  CR.cam.treme = Math.max(CR.cam.treme, perto * .3);
  A.somT -= dt; if (A.somT < 0) {A.somT = 2.2; crSom('aval', .15 + perto * .55, .1);}
}
function crDesenhaAval(sx, sy, k) {   // a onda (folha aval) em 4 camadas que balancam devagar; cada camada passa de um quadro ao outro com FUSAO (sem pulo)
  const A = CR.av, b = crBorda(A.y), cx = (b[0] + b[1]) / 2, esc = k * (b[1] - b[0] + 160) / 470;
  for (let i = 3; i >= 0; i--) {
    const ft = CR.t * 7 + i * 2.3, f0 = Math.floor(ft) % 8, f1 = (f0 + 1) % 8, m = ft - Math.floor(ft);
    const yy = A.y - i * 55 + Math.sin(CR.t * 2.2 + i) * 6, xx = cx + Math.sin(CR.t * 1.3 + i * 1.7) * 26, e = esc * (1 - i * .06), al = A.alfa * (i ? .8 - i * .1 : 1);
    crQuadro('aval', f0, sx(xx), sy(yy), e, al * (1 - m)); crQuadro('aval', f1, sx(xx), sy(yy), e, al * m);
  }
}

// A VOVO HILDA DA A LARGADA (folha vovo): bandeira abaixada, ergue na contagem, baixa no JA e depois torce
const CR_VOVO = [292, 262];
function crPoseVovo() {
  if (!CR_S.vovo) return 0;
  if (CR.fase === 'intro') return 0;
  if (CR.fase === 'conta') return CR.conta > 2.4 ? 0 : CR.conta > 1.2 ? 1 : 2;
  if (CR.tc < .45) return 3; if (CR.tc < 1.1) return 4;
  return [5, 6, 5, 7][(CR.t * 3 | 0) % 4];
}

// ---------- efeitos (folha fx): rastro 0-3, faiscas 4-7, neve 8-11, estrela 12-13, confete 14-15
const CR_FX = {rastro: [0, 4, .5], faisca: [4, 4, .32], neve: [8, 4, .55], estrela: [12, 2, .5]};
function crFx(tipo, x, y, s, rot) {const d = CR_FX[tipo]; CR.fx.push({f0: d[0], n: d[1], dur: d[2], t: 0, x, y, s: s || 1, rot: rot || 0, tipo}); if (CR.fx.length > 400) CR.fx.splice(0, 50);}
function crPassoFx(dt) {
  for (const f of CR.fx) {f.t += dt; if (f.tipo === 'neve') f.y -= 10 * dt;}
  CR.fx = CR.fx.filter(f => f.t < f.dur);
  for (const p of CR.tela) {p.t += dt; p.y += p.vy * dt; p.x += p.vx * dt; p.r += p.vr * dt;}
  CR.tela = CR.tela.filter(p => p.t < p.dur && p.y < CR_H + 60);
  for (const o of CR_OBS) if (o.some > 0) {o.some -= dt; if (o.some <= 0) for (const k in o) if (k.startsWith('f_')) delete o[k];}
  const J = crJux();
  if (J.turbo > 0 && J.v > 150) {CR.linhaT = (CR.linhaT || 0) - dt; if (CR.linhaT < 0) {CR.linhaT = .03; const lado = Math.random() < .5;
    CR.tela.push({f: Math.random() * 2 | 0, x: lado ? 40 + Math.random() * 200 : CR_W - 40 - Math.random() * 200, y: CR_H + 20, vy: -1400 - Math.random() * 500, vx: 0, r: -Math.PI / 2, vr: 0, t: 0, dur: .6, s: .9, linha: true});
    if (Math.random() < .5) CR.tela.push({f: 8 + (Math.random() * 3 | 0), x: Math.random() * CR_W, y: CR_H + 30, vy: -900 - Math.random() * 400, vx: (Math.random() - .5) * 80, r: 0, vr: 0, t: 0, dur: .8, s: .35 + Math.random() * .3, linha: true});}}
}
// ULTRAPASSAGENS: avisa quem o Jux passou e quem passou o Jux (com a risada do Tico/Borin e o urro do Bino)
function crUltrapassa() {
  const J = crJux(), pos = crPosicao(J);
  if (CR.posAnt == null || CR.tc < 2) {CR.posAnt = pos; return;}
  if (pos === CR.posAnt || CR.t - (CR.ultPassa || 0) < 1.1) {if (CR.t - (CR.ultPassa || 0) >= 1.1) CR.posAnt = pos; return;}
  const ord = crOrdem();
  const FICOU = {bino: '...', ingrid: 'Ei, espera!', tico: 'Ah, não!', oskar: 'Nada mal, garoto.', borin: 'HAHA! Volta aqui!'};
  const PASSOU = {bino: 'Hmpf.', ingrid: 'Desculpa, Jux!', tico: 'Tchauzinho, Jux!', oskar: 'Foco.', borin: 'Olha o Borin aí!'};
  if (pos < CR.posAnt) {const o = ord[pos]; if (o) {crMsg('PASSOU ' + o.g.nome.toUpperCase() + '!', '#9fffe0', 1.1); crDiz(o, FICOU[o.id]);}}
  else {const o = ord[pos - 2]; if (o) {crMsg(o.g.nome.toUpperCase() + ' TE PASSOU!', '#ff9a9a', 1.1); crDiz(o, PASSOU[o.id]); if (o.g.fala) crSom(o.g.fala, .4);}}
  CR.posAnt = pos; CR.ultPassa = CR.t;
}
// FANTASMA DO RECORDE: grava o Jux a cada 0,1 s; o melhor tempo fica em localStorage e corre junto, transparente
const crFantK = () => 'jux_corrida_fantasma' + (CR.dif === 'normal' ? '' : '_' + CR.dif);
let CR_FANT = null;
// o fantasma so vale se for do recorde DESTE save (jogo novo ou outro save = sem fantasma; senao aparecia recorde sem nunca ter corrido)
function crRecSave() {const R = (typeof JOGO !== 'undefined' && JOGO && JOGO.corrida) || {}; return (R.recs || {})[CR.dif] || (CR.dif === 'normal' ? R.rec : null);}
function crCarregaFantasma() {try {CR_FANT = JSON.parse(localStorage.getItem(crFantK()) || 'null');} catch (e) {CR_FANT = null;}}
function crFantValido() {const rec = crRecSave(); return !!(CR_FANT && CR_FANT.p && rec && Math.abs((CR_FANT.t || 0) - rec) < .01);}
crCarregaFantasma();
function crGrava() {const J = crJux(); if (CR.tc >= CR.grava.length * .1) CR.grava.push([Math.round(J.x), Math.round(J.y - (J.z || 0) - (J.rampa ? J.rampa.z : 0)), J.ultF > 0 ? J.ultF : 0, J.ultFolha || 'jux']);}
function crFantasmaPos() {
  if (!crFantValido() || CR.fase === 'intro' || CR.fase === 'podio' || CR.fase === 'conta') return null;
  const P = CR_FANT.p, i = Math.min(P.length - 2, Math.floor(CR.tc / .1)); if (i < 0) return null;
  const t = Math.min(1, CR.tc / .1 - i), a = P[i], b = P[i + 1] || a;
  return {x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, f: a[2], fo: CR_S[a[3]] ? a[3] : 'jux'};
}
function crMsg(txt, cor, dur) {CR.msgs = CR.msgs.filter(m => m.txt !== txt); CR.msgs.push({txt, cor, dur: dur || 1, t: 0});}

// com a avalanche chegando, a camera desce o Jux na tela (de 30% para ~62%) para a onda aparecer atras dele
function crFracCam() {const A = CR.av, J = crJux(); if (J.longo) return .22; if (!A || !A.on || J.fim != null) return .3; return .3 + .4 * Math.max(0, Math.min(1, 1 - (J.y - A.y) / 650));}
// ---------- camera: segue o Jux, olhando a pista para baixo; abre um pouco com a velocidade
function crCamera(dt, ja) {
  const J = crJux(), C = CR.cam;
  // camera afastada (pedido 2026-12-05: 'o boneco parece maior que a pista'): mostra a pista inteira e um pouco do cenario dos lados
  let kAlvo = Math.max(.68, .8 - Math.min(J.v, 320) / 320 * .08 - (J.turbo > 0 ? .03 : 0) - (J.longo ? .05 : 0));
  if (C.close > 0) {C.close -= dt; kAlvo = 1.05;}   // a chegada: a camera chega perto do Jux
  if (CR.lento > 0) kAlvo = .98;   // a manobra em camera lenta: chega perto
  C.k = ja ? kAlvo : C.k + (kAlvo - C.k) * Math.min(1, 1.6 * dt);
  // a altura e o "quanto olhar para frente" mudam devagar (antes davam tranco no salto e quando a avalanche chegava)
  C.frac = ja || C.frac == null ? crFracCam() : C.frac + (crFracCam() - C.frac) * Math.min(1, 1.5 * dt);
  C.zf = ja || C.zf == null ? (J.longo ? .85 : .3) : C.zf + ((J.longo ? .85 : .3) - C.zf) * Math.min(1, 2.5 * dt);
  const vw = CR_W / C.k, vh = CR_H / C.k;
  const xAlvo = (CR_P.w - vw) / 2 + (J.x - CR_P.w / 2) * (C.close > 0 ? .9 : .35), yAlvo = Math.max(0, Math.min(CR_P.h - vh, J.y - J.z * C.zf - vh * (C.close > 0 ? .55 : C.frac)));
  // mola (criticamente amortecida): segue macio, sem tranco
  if (ja) {C.x = xAlvo; C.y = yAlvo; C.vx = 0; C.vy = 0;}
  else {const wx = 5, wy = 7; C.vx = (C.vx || 0) + ((xAlvo - C.x) * wx * wx - 2 * wx * (C.vx || 0)) * dt; C.vy = (C.vy || 0) + ((yAlvo - C.y) * wy * wy - 2 * wy * (C.vy || 0)) * dt;
    C.x += C.vx * dt; C.y += C.vy * dt;}
  if (C.treme > 0) C.treme = Math.max(0, C.treme - dt);
}

// ---------- desenho
function crDesenha() {
  const X = CR_X, C = CR.cam, k = C.k;
  X.setTransform(CR_HD, 0, 0, CR_HD, 0, 0); X.fillStyle = '#03050c'; X.fillRect(0, 0, CR_W, CR_H);
  const tr = C.treme > 0 && (typeof OPC !== 'object' || OPC.tremor !== false) ? C.treme * 8 : 0;
  const ox = (Math.random() - .5) * tr, oy = (Math.random() - .5) * tr;
  X.setTransform(k * CR_HD, 0, 0, k * CR_HD, (-C.x * k + ox) * CR_HD, (-C.y * k + oy) * CR_HD);
  // pista
  for (let i = 0; i < CR_P.pedacos.length; i++) {
    const p = CR_P.pedacos[i], im = CR_IMGS[i];
    if (p.y > C.y + CR_H / k + 2 || p.y + p.h < C.y - 2 || !im.complete) continue;
    X.drawImage(im, 0, p.y, CR_P.w, p.h + 1);
    // dos lados, o mesmo desenho espelhado (a camera afastada ve mais largo que a imagem da pista), um pouco mais escuro
    if (C.x < 0) {X.save(); X.scale(-1, 1); X.drawImage(im, 0, p.y, CR_P.w, p.h + 1); X.restore(); X.fillStyle = 'rgba(3,6,18,.35)'; X.fillRect(-CR_P.w, p.y, CR_P.w, p.h + 1);}
    if (p.y === 0) {X.fillStyle = 'rgba(3,6,18,.82)'; X.fillRect(-CR_P.w, 0, CR_P.w, 300); X.fillRect(CR_P.w, 0, CR_P.w, 300);}   // o ceu da largada espelhado mostrava 3 luas: escurece
    if (C.x + CR_W / k > CR_P.w) {X.save(); X.translate(CR_P.w * 2, 0); X.scale(-1, 1); X.drawImage(im, 0, p.y, CR_P.w, p.h + 1); X.restore(); X.fillStyle = 'rgba(3,6,18,.35)'; X.fillRect(CR_P.w, p.y, CR_P.w, p.h + 1);}
  }
  if (CR_TESTE) {X.strokeStyle = 'rgba(255,0,0,.6)'; X.lineWidth = 2; X.beginPath(); for (const [y, l] of CR_P.bordas) X.lineTo(l, y); X.stroke(); X.beginPath(); for (const [y, , r] of CR_P.bordas) X.lineTo(r, y); X.stroke();}
  X.setTransform(CR_HD, 0, 0, CR_HD, 0, 0);
  const sx = x => (x - C.x) * k + ox, sy = y => (y - C.y) * k + oy, vis = y => y > C.y - 120 && y < C.y + CR_H / k + 120;
  // rastros no chao (embaixo de tudo)
  for (const f of CR.fx) if (f.tipo === 'rastro' && vis(f.y)) crQuadro('fx', f.f0 + Math.min(f.n - 1, f.t / f.dur * f.n), sx(f.x), sy(f.y) + 6 * k, k * .55 * f.s, 1 - f.t / f.dur, Math.PI / 2 - f.rot);
  // tudo que fica em pe, na ordem de y (quem esta mais embaixo na tela fica na frente)
  const L = [];
  for (const b of CR.tiros) if (vis(b.y)) L.push({y: b.y, d: () => crQuadro('pod', 4 + ((b.t * 10 | 0) % 2), sx(b.x), sy(b.y), k)});
  for (const o of CR_OBS) if (vis(o.y) && o.some <= 0 && o.t === 20) L.push({y: o.y, d: () => crQuadro('pod', (CR.t * 6 + o.y | 0) % 4, sx(o.x), sy(o.y) - Math.sin(CR.t * 4 + o.y) * 3 * k, k)});
  for (const v of CR.ventos || []) if (vis(v.y)) L.push({y: v.y + 2, d: () => crQuadro('pod', 7, sx(v.x), sy(v.y) - v.t * 60 * k, k * (1 + v.t), 1 - v.t / .9, v.t * 3)});
  for (const o of CR_OBS) if (vis(o.y) && o.some <= 0 && o.t !== 20) L.push(CR_RAMPA[o.t] ? {y: o.y, d: () => crQuadro('rampa', CR_RAMPA[o.t][0], sx(o.x), sy(o.y), k)} : {y: o.y, d: () => crQuadro('obst', o.t, sx(o.x), sy(o.y) + (o.t === 8 ? -6 + Math.sin(CR.t * 4 + o.y) * 3 : 0) * k, k)});
  for (const [y, lado, t] of CR_ENFEITES) if (vis(y)) {const b = crBorda(y), x = lado < 0 ? b[0] - 18 : b[1] + 18; L.push({y, d: () => crQuadro('obst', t, sx(x), sy(y), k * .9)});}
  for (const c of CR.corr) if (vis(c.y)) L.push({y: c.rampa ? c.rampa.o.y + .5 : c.y, d: () => crBoneco(c, sx, sy, k)});
  for (const F of CR_FRENTES) if (F.img.complete && F.y < C.y + CR_H / k + 20 && F.y + F.h > C.y - 20) L.push({y: F.chao, d: () => X.drawImage(F.img, sx(F.x), sy(F.y), F.w * k, F.h * k)});
  CR_FOGUEIRAS.forEach(([fx, fy, fe], i) => {if (vis(fy)) L.push({y: fy, d: () => crFogo(sx(fx), sy(fy), fe * k, i * 3)});});
  CR_TORCIDA.forEach(([tx, ty], i) => {if (vis(ty)) L.push({y: ty + 20, d: () => crQuadro('torcida', (CR.t * 5 + i * 2 | 0) % 4, sx(tx), sy(ty), k * 1.2, 1, 0, i === 1)});});
  if (vis(CR_VOVO[1])) L.push({y: CR_VOVO[1], d: () => crQuadro('vovo', crPoseVovo(), sx(CR_VOVO[0]), sy(CR_VOVO[1]), k)});
  const G = crFantasmaPos(); if (G && vis(G.y)) L.push({y: G.y, d: () => {crQuadro(G.fo, G.f, sx(G.x), sy(G.y), k * CR_ESC_BONECO, .32);
    CR_X.font = 'bold 11px "Trebuchet MS",sans-serif'; CR_X.textAlign = 'center'; CR_X.fillStyle = 'rgba(191,240,255,.7)'; CR_X.fillText('RECORDE', sx(G.x), sy(G.y) - CR_S.jux.h * k - 2);}});
  const A = CR.av; if (A && A.on && vis(A.y)) L.push({y: A.y + 2, d: () => crDesenhaAval(sx, sy, k)});
  for (const f of CR.fx) if (f.tipo !== 'rastro' && vis(f.y)) L.push({y: f.y + 1, d: () => crQuadro('fx', f.f0 + Math.min(f.n - 1, f.t / f.dur * f.n), sx(f.x), sy(f.y) + 10 * k, k * .6 * f.s, f.tipo === 'neve' ? 1 - f.t / f.dur * .6 : 1, f.rot)});
  L.sort((a, b) => a.y - b.y); for (const q of L) q.d();
  // por cima da pista (tela): confete e linhas de velocidade
  for (const p of CR.tela) crQuadro('fx', p.linha ? p.f : p.f, p.x, p.y, p.s * (p.linha ? 1.2 : 1), p.linha ? .55 : Math.min(1, (p.dur - p.t) * 2), p.r);
  if (CR.clima === 'nevasca' && CR.fase !== 'podio') crNevasca();
  crPlacar();
}
// NEVASCA (assets/corrida/nevasca_N.png): duas camadas de neve forte passando de lado + a tela um pouco mais escura e fechada
const CR_NEVE = [0, 1, 2, 3].map(i => Object.assign(new Image(), {src: 'assets/corrida/nevasca_' + i + '.png?v=1'}));
function crNevasca() {
  const X = CR_X; X.fillStyle = 'rgba(16,24,44,.22)'; X.fillRect(0, 0, CR_W, CR_H);
  for (const [vel, esc, al, fase] of [[220, 1, .55, 0], [360, 1.6, .4, 2]]) {
    const im = CR_NEVE[((CR.t * 8 | 0) + fase) % 4]; if (!im.complete || !im.naturalWidth) continue;
    const t = 384 * esc, ox = ((CR.t * vel * .9) % t) - t, oy = ((CR.t * vel * .55 + CR.cam.y * .3) % t) - t;
    X.globalAlpha = al; for (let x = ox; x < CR_W; x += t) for (let y = oy; y < CR_H; y += t) X.drawImage(im, x, y, t, t); X.globalAlpha = 1;
  }
  const g = X.createRadialGradient(CR_W / 2, CR_H * .42, CR_H * .35, CR_W / 2, CR_H * .42, CR_W * .62); g.addColorStop(0, 'rgba(10,16,32,0)'); g.addColorStop(1, 'rgba(10,16,32,.55)');
  X.fillStyle = g; X.fillRect(0, 0, CR_W, CR_H);
}
// tamanho dos patinadores na pista (2026-12-06, 'diminui os corredores para o mapa parecer mais largo'): 85% do tamanho da folha
const CR_ESC_BONECO = .85;
function crBoneco(c, sx, sy, k) {
  const J = c.id === 'jux', x = sx(c.x), y = sy(c.y), alt = (c.z + (c.rampa ? c.rampa.z : 0)) * k;
  // sombra: so os moradores (o Jux nao tem sombra)
  if (!J) {CR_X.fillStyle = 'rgba(10,20,40,' + (.32 - Math.min(.2, c.z / 300)) + ')'; CR_X.beginPath(); CR_X.ellipse(x, y, 17 * k * CR_ESC_BONECO * (1 - Math.min(.4, c.z / 200)), 6 * k * CR_ESC_BONECO, 0, 0, 7); CR_X.fill();}
  let f, folhaT = null;
  if (J) {
    if (c.cai > 0) f = c.cai > 1.05 ? 14 : 15;
    else if (c.ar) {
      if (c.truque) {const Tq = CR_TRUQUES[c.truque.tipo]; f = Tq.q[Math.min(Tq.q.length - 1, Math.floor(c.truque.t / Tq.dur * Tq.q.length))]; if (Tq.folha) folhaT = Tq.folha;}
      else f = c.saltoT < .12 ? 5 : 6;
    }
    else if (c.pousa > 0) f = 13;
    else if (c.trope > 0) f = 14;
    else if (c.fim != null && c.v <= 40 && CR_S.pd_jux && !CR_S.vit) {const pos = CR.chegada.indexOf(c); f = pos === 0 ? (CR.t * 2.3 | 0) % 4 : 4 + (CR.t * 1.8 | 0) % 2; folhaT = 'pd_jux';}
    else if (c.fim != null && CR_S.vit) f = -1;
    else if (c.incl < -.45) f = 2; else if (c.incl > .45) f = 3;
    else if (CR.fase === 'conta') f = 0;
    else if (CR_S.pat) {f = Math.floor(c.ciclo || 0) % 8; folhaT = 'pat';}   // a patinada de 8 quadros (ref/corrida/jux_patina.png)
    else if (CR.teclas.ArrowDown) f = (c.anim * 5 | 0) % 2;
    else if (c.v < 150 && CR.fase === 'corre') f = (c.anim * 3 | 0) % 2 ? 4 : 0;
    else f = (c.anim * 4 | 0) % 2;
  } else {
    if (c.fim != null && c.v <= 40 && CR_S['pd_' + c.id]) {const pos = CR.chegada.indexOf(c); f = pos === 0 ? (CR.t * 2.3 | 0) % 4 : pos < 3 ? 4 + (CR.t * 1.8 | 0) % 2 : 6 + (CR.t * 4 | 0) % 2; folhaT = 'pd_' + c.id;}
    else if (c.cai > 0) f = c.cai > 1.05 ? 6 : 7;
    else if (c.ar) f = 4; else if (c.pousa > 0) f = 5; else if (c.trope > 0) f = 6;
    else if (c.incl < -.45) f = 2; else if (c.incl > .45) f = 3;
    else if (CR_S['pt_' + c.id]) {f = Math.floor(c.ciclo || 0) % 8; folhaT = 'pt_' + c.id;}   // a patinada de 8 quadros do rival (ref/corrida/patina_<nome>.png)
    else f = (c.anim * 4 | 0) % 2;
  }
  const pisca = c.tPisca > 0 && (c.tPisca * 12 | 0) % 2;
  const esc = k * CR_ESC_BONECO * (1 + Math.min(.18, c.z / 400));   // no ar fica um pouco maior (mais perto de quem olha)
  const ay = c.pousa > 0 ? 1 - .14 * (c.pousa / .28) : 0, rot = c.cai > 0 || c.ar ? 0 : (c.incl || 0) * (c.drift > 0 ? .26 : .1);
  c.ultF = f; c.ultFolha = f === -1 ? 'vit' : folhaT || c.id; if (f === -1) c.ultF = crPoseVitoria(c);
  // FLUIDEZ (2026-12-06): quando o quadro muda, o antigo some devagar por cima do novo (fusao de 0,1 s) e, no chao,
  // o corpo balanca de leve no ritmo da patinada (sobe e desce + inclina) - assim 2 quadros de patinar parecem um movimento continuo
  const folhaQ = f === -1 ? 'vit' : folhaT || c.id, fQ = f === -1 ? crPoseVitoria(c) : f, chave = folhaQ + ':' + fQ;
  if (chave !== c.qAtual) {
    const ciclo = c.qAtual && ((folhaQ === 'pat' || folhaQ.startsWith('pt_')) && c.qAtual.startsWith(folhaQ + ':') || folhaQ === c.id && c.qAtual.startsWith(c.id + ':') && fQ < 2 && +c.qAtual.split(':')[1] < 2);
    c.qAnt = ciclo ? null : c.qAtual; c.qAtual = chave; c.qT = CR.t;}   // dentro do ciclo de patinar os quadros so trocam (senao o boneco ficava piscando, meio transparente)
  const noChao = !c.ar && c.cai <= 0 && c.fim == null && CR.fase !== 'conta';
  const passo = noChao ? Math.sin(c.anim * 6.3) * (folhaT === 'pat' ? .35 : 1) : 0, bob = noChao ? Math.abs(passo) * 1.6 * k : 0, balanco = noChao ? passo * .035 : 0;
  const giroR = !J && c.ar && c.giraR, rotQ = giroR ? Math.sin(c.saltoT * 9) * .25 : ((folhaT && folhaT !== 'pat' && !folhaT.startsWith('pt_')) || f === -1 ? 0 : rot + balanco), esp = giroR && (c.saltoT * 7 | 0) % 2 === 1;
  const escQ = f === -1 ? esc * CR_VIT_ESC : esc, al = pisca ? .45 : 1, fus = Math.min(1, (CR.t - (c.qT || -9)) / .1);
  crQuadro(folhaQ, fQ, x, y - alt - bob, escQ, al, rotQ, esp, (folhaT && folhaT !== 'pat') || f === -1 ? 0 : ay);   // o quadro novo sempre inteiro
  if (fus < 1 && c.qAnt) {const [fa, qa] = c.qAnt.split(':'); if (CR_S[fa]) crQuadro(fa, +qa, x, y - alt - bob, fa === 'vit' ? esc * CR_VIT_ESC : esc, al * (1 - fus) * .7, rotQ, esp, 0);}   // e o antigo sumindo por cima
  if (folhaT && folhaT !== 'pat' && CR.lento > 0 && Math.random() < .5) crFx('estrela', c.x + (Math.random() - .5) * 40, c.y - c.z - 30 - Math.random() * 30, .5);   // brilho atras dele no freestyle
  if (c.escudo > 0) crQuadro('pod', 6, x, y - alt + 8 * k, esc * 1.05, .5 + Math.sin(CR.t * 8) * .12);
  // o nome em cima dos rivais (quando perto do Jux)
  if (!J && CR.fase !== 'podio') {
    const ty = y - alt - CR_S[c.id].h * esc * .9 - 4;
    if (c.fala) {CR_X.font = 'bold 13px "Trebuchet MS",sans-serif'; const w = CR_X.measureText(c.fala.txt).width + 16, by = ty - 34;
      CR_X.fillStyle = 'rgba(255,255,255,.95)'; CR_X.beginPath(); CR_X.roundRect(x - w / 2, by, w, 22, 8); CR_X.fill();
      CR_X.beginPath(); CR_X.moveTo(x - 5, by + 22); CR_X.lineTo(x + 5, by + 22); CR_X.lineTo(x, by + 29); CR_X.fill();
      CR_X.fillStyle = '#1a2233'; CR_X.textAlign = 'center'; CR_X.fillText(c.fala.txt, x, by + 16);}
    CR_X.font = 'bold 12px "Trebuchet MS",sans-serif'; CR_X.textAlign = 'center';
    CR_X.fillStyle = 'rgba(0,0,0,.55)'; const w = CR_X.measureText(c.g.nome).width + 10; CR_X.fillRect(x - w / 2, ty - 11, w, 15);
    CR_X.fillStyle = c.g.cor; CR_X.fillText(c.g.nome, x, ty);
  }
}

// ---------- rostinhos (a cabeca do quadro 0 de cada folha, num circulo)
const CR_ROSTO = {};
function crRosto(id, x, y, r) {
  const S = CR_S[id], im = CR_IMG[id]; if (!im.complete) return;
  let R = CR_ROSTO[id];
  if (!R) {   // acha o topo do desenho no quadro 0 e recorta a cabeca
    const cw = S.w * S.r, ch = S.h * S.r, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext('2d');
    g.drawImage(im, 0, 0, cw, ch, 0, 0, cw, ch); const d = g.getImageData(0, 0, cw, ch).data; let topo = 0;
    achou: for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) if (d[(yy * cw + xx) * 4 + 3] > 120) {topo = yy; break achou;}
    const lado = ch * .34; R = CR_ROSTO[id] = {cv, sx: cw / 2 - lado / 2, sy: topo, l: lado};
  }
  const X = CR_X; X.save(); X.beginPath(); X.arc(x, y, r, 0, 7); X.closePath(); X.fillStyle = '#16233a'; X.fill(); X.clip();
  X.drawImage(R.cv, R.sx, R.sy, R.l, R.l, x - r, y - r * .95, r * 2, r * 2); X.restore();
}

// ---------- placar
const crFmtT = t => {t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', ',');};
function crCaixa(x, y, w, h, a) {const X = CR_X; X.fillStyle = 'rgba(6,14,30,' + (a || .72) + ')'; X.strokeStyle = 'rgba(127,214,245,.55)'; X.lineWidth = 1.5;
  X.beginPath(); X.roundRect(x, y, w, h, 8); X.fill(); X.stroke();}
function crTexto(t, x, y, tam, cor, al, sombra) {const X = CR_X; X.font = 'bold ' + tam + 'px "Trebuchet MS",sans-serif'; X.textAlign = al || 'left';
  if (sombra !== false) {X.fillStyle = 'rgba(0,0,0,.7)'; X.fillText(t, x + 2, y + 2);} X.fillStyle = cor || '#fff'; X.fillText(t, x, y);}
function crOrdem() {return CR.corr.slice().sort((a, b) => crPosicao(a) - crPosicao(b));}
function crPlacar() {
  const X = CR_X, J = crJux();
  if (CR.fase === 'intro') return crIntro();
  if (CR.fase === 'podio') return crDesenhaPodio();
  // posicao + rostinhos na ordem
  const pos = crPosicao(J), ord = crOrdem();
  crCaixa(12, 114, 160, 30, .7); crTexto('★ ' + CR.pts.toLocaleString('pt-BR') + ' pts', 24, 135, 16, '#ffe27a');
  if (J.item) {crCaixa(178, 114, 168, 30, .75); crQuadro('pod', J.item === 'bola' ? 4 : J.item === 'escudo' ? 6 : 7, 196, 141, J.item === 'escudo' ? .3 : .4); crTexto(CR_PODER_NOME[J.item] + ' (Z)', 214, 135, 12, '#d0b8ff');}
  crCaixa(12, 12, 250, 96);
  crTexto(pos + 'º', 50, 66, 44, pos === 1 ? '#ffe27a' : '#bff0ff', 'center');
  crTexto('de 6', 50, 94, 14, '#9fb8d0', 'center');
  for (let i = 0; i < ord.length; i++) {
    const c = ord[i], cx = 106 + (i % 3) * 52, cy = 36 + Math.floor(i / 3) * 46;
    crRosto(c.id, cx, cy, 18);
    X.strokeStyle = c.id === 'jux' ? '#7fd6f5' : c.g.cor; X.lineWidth = c.id === 'jux' ? 3 : 1.5; X.beginPath(); X.arc(cx, cy, 18, 0, 7); X.stroke();
    crTexto(String(i + 1), cx + 14, cy + 18, 11, '#fff', 'center');
  }
  // tempo, velocidade e distancia
  crCaixa(CR_W - 232, 12, 220, 96);
  crTexto('TEMPO', CR_W - 218, 34, 12, '#9fb8d0'); crTexto(crFmtT(CR.tc), CR_W - 24, 38, 22, '#fff', 'right');
  const kmh = Math.round(J.v * CR_MPX * 3.6);
  crTexto('VELOCIDADE', CR_W - 218, 62, 12, '#9fb8d0'); crTexto(kmh + ' km/h', CR_W - 24, 66, 20, J.turbo > 0 ? '#9fffe0' : '#fff', 'right');
  const resta = Math.max(0, CR_CHEGADA - J.y) * CR_MPX / 1000;
  crTexto('FALTAM', CR_W - 218, 90, 12, '#9fb8d0'); crTexto(resta.toFixed(2).replace('.', ',') + ' km', CR_W - 24, 94, 18, '#fff', 'right');
  // barra da velocidade
  const fr = Math.min(1, J.v / 330); X.fillStyle = 'rgba(255,255,255,.12)'; X.fillRect(CR_W - 218, 100, 196, 4);
  X.fillStyle = J.turbo > 0 ? '#9fffe0' : '#7fd6f5'; X.fillRect(CR_W - 218, 100, 196 * fr, 4);
  // a descida inteira na direita: um pontinho por corredor
  const bx = CR_W - 22, by0 = 126, by1 = CR_H - 30;
  X.fillStyle = 'rgba(6,14,30,.6)'; X.fillRect(bx - 4, by0 - 4, 8, by1 - by0 + 8);
  for (const cpy of CR_CPS) {const yy = by0 + (cpy - CR_LARGADA) / (CR_CHEGADA - CR_LARGADA) * (by1 - by0); X.fillStyle = '#5aa8ff'; X.fillRect(bx - 7, yy - 1, 14, 2);}
  X.fillStyle = '#fff'; X.fillRect(bx - 8, by1 - 1, 16, 3);
  const A = CR.av;
  if (A && A.on) {const fa = Math.max(0, Math.min(1, (A.y - CR_LARGADA) / (CR_CHEGADA - CR_LARGADA))), ya = by0 + fa * (by1 - by0);
    X.fillStyle = '#ffffff'; X.fillRect(bx - 9, ya - 3, 18, 6); X.fillStyle = '#ff6a6a'; X.fillRect(bx - 9, ya - 1, 18, 2);
    const d = (J.y - A.y) * CR_MPX;
    if (d < 90 && J.fim == null) {const pisca = (CR.t * (d < 35 ? 8 : 4) | 0) % 2;
      crCaixa(CR_W / 2 - 130, 78, 260, 34, .8); crTexto('⚠ AVALANCHE  ' + Math.max(0, Math.round(d)) + ' m', CR_W / 2, 102, 18, pisca ? '#ff8a8a' : '#ffffff', 'center');}}
  for (const c of ord.slice().reverse()) {const f = Math.max(0, Math.min(1, (c.y - CR_LARGADA) / (CR_CHEGADA - CR_LARGADA))), yy = by0 + f * (by1 - by0);
    X.fillStyle = c.id === 'jux' ? '#7fd6f5' : c.g.cor; X.beginPath(); X.arc(bx, yy, c.id === 'jux' ? 6 : 4, 0, 7); X.fill();
    if (c.id === 'jux') {X.strokeStyle = '#fff'; X.lineWidth = 2; X.stroke();}}
  // checkpoints (fita dos parciais)
  const cp = CR.cps[CR.cps.length - 1];
  if (cp && CR.tc - cp.t < 3.2) {
    const a = Math.min(1, (3.2 - (CR.tc - cp.t)) * 2);
    X.globalAlpha = a; crCaixa(CR_W / 2 - 170, 14, 340, cp.rec != null ? 76 : 54, .8);
    if (cp.rec != null) crTexto((cp.rec <= 0 ? '−' : '+') + Math.abs(cp.rec).toFixed(2).replace('.', ',') + ' s do seu recorde', CR_W / 2, 80, 15, cp.rec <= 0 ? '#7dff9a' : '#ff8a8a', 'center');
    crTexto('CHECKPOINT ' + (cp.i + 1) + '  ·  ' + cp.pos + 'º', CR_W / 2, 36, 15, '#9fd8ff', 'center');
    crTexto(crFmtT(cp.t) + (cp.dif == null ? '   NA FRENTE!' : '   +' + cp.dif.toFixed(2).replace('.', ',') + ' s do líder'), CR_W / 2, 58, 15, cp.dif == null ? '#ffe27a' : '#fff', 'center');
    X.globalAlpha = 1;
  }
  // mensagens no meio
  let my = 170;
  for (const m of CR.msgs) {const a = Math.min(1, (m.dur - m.t) * 3), s = 1 + Math.max(0, .25 - m.t) * 1.2;
    X.save(); X.globalAlpha = a; X.translate(CR_W / 2, my); X.scale(s, s); crTexto(m.txt, 0, 0, 30, m.cor, 'center'); X.restore(); my += 40;}
  // contagem
  if (CR.fase === 'conta') {
    const n = Math.ceil(CR.conta); if (n <= 3 && n > 0) {const fr2 = CR.conta - Math.floor(CR.conta), s = 1 + fr2 * .8;
      X.save(); X.translate(CR_W / 2, CR_H / 2 - 30); X.scale(s, s); X.globalAlpha = Math.min(1, fr2 * 3); crTexto(String(n), 0, 30, 90, '#bff0ff', 'center'); X.restore();}
    crTexto('Segure ▼ bem na hora do JÁ: largada perfeita!', CR_W / 2, CR_H - 40, 16, '#dff4ff', 'center');
  }
  if (CR.fase === 'corre' && CR.tc < 7) crTexto('◀ ▶ curva   ▼ acelera   ▲ freia   ESPAÇO no ar: manobra (cada vez uma diferente)', CR_W / 2, CR_H - 22, 14, '#dff4ff', 'center');
  if (CR.pausa) {X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(0, 0, CR_W, CR_H); crTexto('PAUSA', CR_W / 2, CR_H / 2 - 10, 40, '#bff0ff', 'center');
    crTexto('ESC: continuar   ·   ENTER: desistir e voltar', CR_W / 2, CR_H / 2 + 30, 16, '#fff', 'center');}
}

// ---------- tela de entrada (serve de tutorial)
function crIntro() {
  const X = CR_X; X.fillStyle = 'rgba(3,8,20,.7)'; X.fillRect(0, 0, CR_W, CR_H);
  crCaixa(150, 40, 660, 460, .85);
  crTexto('A GRANDE DESCIDA DO PICO', CR_W / 2, 86, 30, '#bff0ff', 'center');
  crTexto('Patins no gelo, pista abaixo, contra o pessoal da vila. Quem chegar primeiro ganha!', CR_W / 2, 114, 15, '#dff4ff', 'center');
  for (let i = 1; i < 6; i++) {crRosto(CR_GENTE[i].id, 230 + (i - 1) * 125, 160, 26); X.strokeStyle = CR_GENTE[i].cor; X.lineWidth = 2; X.beginPath(); X.arc(230 + (i - 1) * 125, 160, 26, 0, 7); X.stroke();
    crTexto(CR_GENTE[i].nome, 230 + (i - 1) * 125, 204, 14, CR_GENTE[i].cor, 'center');}
  const L = [['◀ ▶', 'fazer a curva'], ['▼', 'agachar e acelerar'], ['▲', 'frear'], ['▼ + ◀/▶', 'DERRAPAGEM na curva: ao soltar, turbo'],
    ['ESPAÇO no ar', 'freestyle (cada vez um diferente): pontos e turbo'], ['Z', 'usar o poder da caixa de gelo (bola de neve, escudo, vento)'],
    ['', 'Emende manobras no mesmo salto (x2, x3) e acabe antes de pousar: POUSO PERFEITO!'],
    ['', 'Tronco e pedra grande derrubam; pedrinha faz tropeçar; neve fofa freia.']];
  let y = 232;
  for (const [a, b] of L) {if (a) crTexto(a, 300, y, 15, '#ffe27a', 'right'); crTexto(b, a ? 314 : 200, y, 14, '#fff'); y += 22;}
  const R = JOGO.corrida || {}, D = CR_DIFS[CR.dif], rec = (R.recs || {})[CR.dif] || (CR.dif === 'normal' ? R.rec : null);
  crTexto('◀  ' + D.nome + '  ▶', CR_W / 2, 416, 20, D.cor, 'center');
  const pr = CR.dif === 'lenda' ? (R.cachecol ? '2 cristais + muito gil' : '★ Cachecol da Aurora') : CR.dif === 'facil' ? 'gil e cristal (sem peça rara)' : (R.botas ? 'gil + cristal' : '★ Botas do Vento Gelado');
  crTexto('Prêmio do 1º lugar: ' + pr, CR_W / 2, 436, 15, '#9fffe0', 'center');
  crTexto('Recorde: ' + (rec ? crFmtT(rec) : '—') + '   ·   Vitórias: ' + (R.vit || 0) + '   ·   Melhor pontuação: ' + (R.pts || 0), CR_W / 2, 460, 14, '#9fb8d0', 'center');
  crTexto('ENTER: correr   ·   ESC: voltar', CR_W / 2, 488, 16, (CR.t * 2 | 0) % 2 ? '#bff0ff' : '#fff', 'center');
}

// ---------- podio e premios
function crPodio() {
  CR.fase = 'podio'; CR.podioT = 0;
  const ord = CR.corr.slice().sort((a, b) => a.fim - b.fim), J = crJux(), pos = ord.indexOf(J) + 1;
  const R = JOGO.corrida = JOGO.corrida || {}; R.n = (R.n || 0) + 1;
  R.recs = R.recs || {}; if (R.rec && R.recs.normal == null) R.recs.normal = R.rec;
  const recorde = !R.recs[CR.dif] || J.fim < R.recs[CR.dif]; if (recorde) {R.recs[CR.dif] = J.fim; R.cpsRec = R.cpsRec || {}; R.cpsRec[CR.dif] = J.cp.slice();}
  if (CR.dif === 'normal') R.rec = R.recs.normal;
  R.pts = Math.max(R.pts || 0, CR.pts);
  {R.melhores = R.melhores || {}; for (const c of ord) if ((!R.melhores[c.id] || c.fim < R.melhores[c.id])) R.melhores[c.id] = Math.round(c.fim * 100) / 100;}   // o recorde de cada morador (quadro da praca e Diario)
  if (recorde && CR.grava.length > 20 && !window.__semSalvar) {CR_FANT = {t: J.fim, p: CR.grava}; try {localStorage.setItem(crFantK(), JSON.stringify(CR_FANT));} catch (e) {}}
  const premio = [], mult = {facil: .6, normal: 1, lenda: 1.8}[CR.dif]; let gil = Math.round([150, 80, 50, 20, 20, 20][pos - 1] * mult);
  if (pos === 1) {R.vit = (R.vit || 0) + 1;
    if (CR.dif === 'lenda' && !R.cachecol) {R.cachecol = true; JOGO.inv.cachecol_aurora = (JOGO.inv.cachecol_aurora || 0) + 1; premio.push('★ Cachecol da Aurora');}
    else if (CR.dif !== 'facil' && !R.botas) {R.botas = true; JOGO.inv.botas_vento = (JOGO.inv.botas_vento || 0) + 1; premio.push('★ Botas do Vento Gelado');}
    else {const n = CR.dif === 'lenda' ? 2 : 1; JOGO.inv.cristal = (JOGO.inv.cristal || 0) + n; premio.push(n + ' cristal');}}
  const gilPts = Math.floor(CR.pts / 40); if (gilPts) {gil += gilPts;}
  if (pos === 2) {JOGO.inv.minerio = (JOGO.inv.minerio || 0) + 1; premio.push('1 minério');}
  JOGO.gil += gil; premio.unshift(gil + ' gil');
  try {salvaJogo();} catch (e) {}
  CR.resultado = {ord, pos, recorde, premio, pts: CR.pts, combo: CR.melhorCombo, melhorSalto: CR.melhorSalto, gilPts};
  crSom(pos === 1 ? 'premio' : 'ok', .6);
}
// MELHORES MOMENTOS: no podio, um quadro passa de novo o salto do abismo, o maior combo e a chegada (em camera lenta, a partir do que foi gravado)
function crReplay() {
  const M = CR.momentos.slice().sort((a, b) => a.t - b.t); if (!M.length || CR.rep.length < 5) return;
  const tot = M.reduce((s, m) => s + m.d * 2, 0); let tt = (CR.podioT * .5 * 2) % tot, m = M[0];
  for (const q of M) {if (tt < q.d * 2) {m = q; break;} tt -= q.d * 2;}
  const tr = m.t - m.d / 2 + tt / 2, i = Math.max(0, Math.min(CR.rep.length - 2, Math.floor(tr / .1))), fr = Math.max(0, Math.min(1, tr / .1 - i));
  const A = CR.rep[i], B = CR.rep[i + 1] || A, bx = 676, by = 96, bw = 272, bh = 162, kp = .42;
  const J0 = [A[0][0] + (B[0][0] - A[0][0]) * fr, A[0][1] + (B[0][1] - A[0][1]) * fr], cx = J0[0] - bw / 2 / kp, cy = J0[1] - bh * .55 / kp;
  const X = CR_X; X.save(); crCaixa(bx - 4, by - 22, bw + 8, bh + 26, .85);
  crTexto('MELHORES MOMENTOS · ' + m.nome, bx + 4, by - 6, 12, '#ffe27a');
  X.beginPath(); X.rect(bx, by, bw, bh); X.clip();
  for (let p = 0; p < CR_P.pedacos.length; p++) {const P = CR_P.pedacos[p], im = CR_IMGS[p]; if (P.y > cy + bh / kp || P.y + P.h < cy || !im.complete) continue;
    X.drawImage(im, bx + (0 - cx) * kp, by + (P.y - cy) * kp, CR_P.w * kp, (P.h + 1) * kp);}
  const L = A.map((a, n) => {const b = B[n] || a; return {x: a[0] + (b[0] - a[0]) * fr, y: a[1] + (b[1] - a[1]) * fr, f: a[2], fo: a[3]};}).sort((p, q) => p.y - q.y);
  for (const r of L) if (CR_S[r.fo]) crQuadro(r.fo, r.f, bx + (r.x - cx) * kp, by + (r.y - cy) * kp, kp * (r.fo === 'jux' || r.fo === 'free' || r.fo === 'vit' ? 1.15 : 1));
  X.restore();
  X.strokeStyle = '#ffe27a'; X.lineWidth = 2; X.strokeRect(bx, by, bw, bh);
}
// FOGOS NO CEU DO PODIO: estouros que nascem, crescem e somem em varios pontos do ceu, com o som de tempos em tempos
// (usa a folha de fogos de artificio 'fogo2' quando ela existir; antes disso, o brilho de estrela da folha de efeitos)
const CR_FOGOS2 = Object.assign(new Image(), {src: 'assets/corrida/fogos_artificio.png?v=1'});
function crFogosCeu() {
  CR.fogosT = (CR.fogosT || 0) - 1 / 60; CR.fogosL = CR.fogosL || [];
  if (CR.fogosT < 0) {CR.fogosT = .35 + Math.random() * .5; CR.fogosL.push({x: 120 + Math.random() * 720, y: -10 + Math.random() * 70, t: 0, s: .55 + Math.random() * .6, cor: Math.random() * 360 | 0});
    if (Math.random() < .35) crSom('fogos', .25);}
  for (const p of CR.fogosL) {p.t += 1 / 60; const T = Math.min(1, p.t / 1.6);
    if (CR_FOGOS2.complete && CR_FOGOS2.naturalWidth) {const f = Math.min(7, T * 8 | 0), S = 190 * p.s;   // a folha: o rojao sobe, estoura e as faiscas caem
      CR_X.globalAlpha = f >= 6 ? 1 - (T * 8 - 6) / 2 * .5 : 1; CR_X.drawImage(CR_FOGOS2, (f % 4) * 207.5, (f / 4 | 0) * 207.5, 207.5, 207.5, p.x - S / 2, p.y - S * .35, S, S); CR_X.globalAlpha = 1;}
    else {CR_X.save(); CR_X.filter = 'hue-rotate(' + p.cor + 'deg) saturate(2.2)'; crQuadro('fx', 12 + ((p.t * 8 | 0) % 2), p.x, p.y + 40 * p.s * (.5 + T), p.s * (.6 + T * 1.6), 1 - T * T); CR_X.restore();}}
  CR.fogosL = CR.fogosL.filter(p => p.t < 1.6);
}
// PODIO (ref/corrida/podio.png -> assets/corrida/podio.webp): a imagem enche a tela; os 3 primeiros ficam em cima dos degraus
const CR_PODIO_IMG = Object.assign(new Image(), {src: 'assets/corrida/podio.webp?v=2'});
const CR_PODIO_K = 960 / 1536, CR_PODIO_OY = 40;   // a imagem 1536x1024 cobre a tela (corta um pouco em cima e embaixo)
const CR_PODIO_POVO = [[262, 246, .46, 1], [372, 236, .48, 2], [480, 232, .48, 0], [588, 236, .48, 3], [698, 246, .46, 1]];   // [x, y do pe, escala, fase] na tela
const CR_TOCHAS = [[348, 266, 1], [778, 288, 3], [928, 288, 5], [553, 342, 2], [1142, 342, 6], [1442, 271, 7]];   // as tochas da arquibancada (px da imagem)
const CR_DEGRAU = [[845, 482], [715, 540], [985, 545]];   // o pe de quem fica no 1o, 2o e 3o (px da imagem)
function crDesenhaPodio() {
  const X = CR_X, Rz = CR.resultado; CR.podioT += 1 / 60;
  if (CR_PODIO_IMG.complete && CR_PODIO_IMG.naturalWidth) X.drawImage(CR_PODIO_IMG, 0, -CR_PODIO_OY, 960, 640);
  else {X.fillStyle = 'rgba(3,8,20,.62)'; X.fillRect(0, 0, CR_W, CR_H);}
  // a torcida do fundo, viva (folha povo): tres pedacos por cima da arquibancada da imagem
  if (CR_S.povo) for (const [px, py, e, fs] of CR_PODIO_POVO) crQuadro('povo', (CR.t * 5 + fs | 0) % 4, px, py, e, 1, 0, fs % 2 === 1);
  // as duas fogueiras do podio, vivas (a folha de fogo da praca)
  crFogo(470 * CR_PODIO_K, 586 * CR_PODIO_K - CR_PODIO_OY, .42, 0); crFogo(1272 * CR_PODIO_K, 590 * CR_PODIO_K - CR_PODIO_OY, .42, 4);
  for (const [tx, ty, f] of CR_TOCHAS) crFogo(tx * CR_PODIO_K, ty * CR_PODIO_K - CR_PODIO_OY, .15, f);
  crFogosCeu();
  // as arquibancadas animadas da frente (cantos)
  crQuadro('torcida', (CR.t * 5 | 0) % 4, 868, 552, .98, 1, 0, true); crQuadro('torcida', (CR.t * 5 + 2 | 0) % 4, 142, 580, .7);
  // TODOS COMEMORANDO: os 3 do podio pulam de alegria (cada um no seu ritmo) e os outros 3 torcem no chao, na frente do podio
  for (let i = 5; i >= 0; i--) {
    const c = Rz.ord[i]; if (!c) continue;
    let px, py, e = 1.25;
    if (i < 3) {px = CR_DEGRAU[i][0] * CR_PODIO_K; py = CR_DEGRAU[i][1] * CR_PODIO_K - CR_PODIO_OY;}
    else {px = [300, 660, 560][i - 3]; py = [432, 432, 452][i - 3]; e = 1.1;}
    const rit = [5.2, 4.4, 4, 3.4, 3.8, 3.1][i], fase = i * 1.7, s = Math.sin(CR.t * rit + fase), pula = Math.max(0, s) * (i === 0 ? 14 : i < 3 ? 9 : 5);
    const noAr = s > .15, ag = !noAr && s > -.6 ? 0 : .1;   // ao tocar o chao, encolhe um pouquinho (amortece)
    const PD = CR_S['pd_' + c.id];
    if (PD) {   // a folha de podio do personagem: 1o = quadros 0-3 (campeao), 2o/3o = 4-5, os outros = 6-7 (palmas)
      const q = i === 0 ? (CR.t * 2.3 + fase | 0) % 4 : i < 3 ? 4 + (CR.t * 1.8 + fase | 0) % 2 : 6 + (CR.t * 4 + fase | 0) % 2;
      crQuadro('pd_' + c.id, q, px, py, e * .95);
    } else if (c.id === 'jux') {
      if (CR_S.vit) crQuadro('vit', i === 0 ? [3, 4, 5, 6][(CR.t * 2.2 | 0) % 4] : noAr ? 4 : 3, px, py - pula, e);
      else crQuadro('jux', noAr ? 6 : 13, px, py - pula, e, 1, Math.sin(CR.t * rit) * .05, false, ag ? 1 - ag : 0);
    } else crQuadro(c.id, noAr ? 4 : 5, px, py - pula, e, 1, Math.sin(CR.t * rit + 1) * .06, (CR.t * .7 + i | 0) % 2 === 1, ag ? 1 - ag : 0);
  }
  crReplay();
  // confete e estrelas por cima
  if (Math.random() < .25) CR.tela.push({f: 14 + (Math.random() * 2 | 0), x: Math.random() * CR_W, y: -20, vy: 70 + Math.random() * 90, vx: (Math.random() - .5) * 50, r: Math.random() * 6, vr: (Math.random() - .5) * 6, t: 0, dur: 7, s: .14 + Math.random() * .12});
  for (const p of CR.tela) if (!p.linha) crQuadro('fx', p.f, p.x, p.y, p.s, Math.min(1, (p.dur - p.t) * 2), p.r);
  // titulo
  crTexto(Rz.pos === 1 ? 'VITÓRIA!' : Rz.pos + 'º LUGAR', CR_W / 2, 52, 38, Rz.pos === 1 ? '#ffe27a' : '#bff0ff', 'center');
  if (Rz.recorde) crTexto('NOVO RECORDE!', CR_W / 2, 78, 16, (CR.t * 3 | 0) % 2 ? '#9fffe0' : '#fff', 'center');
  // tabela dos tempos, compacta, na esquerda
  crCaixa(12, 96, 262, 300, .8);
  const lider = Rz.ord[0].fim;
  for (let i = 0; i < Rz.ord.length; i++) {
    const c = Rz.ord[i], y = 126 + i * 45, eu = c.id === 'jux';
    if (eu) {X.fillStyle = 'rgba(127,214,245,.18)'; X.fillRect(18, y - 20, 250, 40);}
    crTexto((i + 1) + 'º', 36, y + 6, 18, i === 0 ? '#ffe27a' : i === 1 ? '#dfe8f0' : i === 2 ? '#e0a070' : '#9fb8d0', 'center');
    crRosto(c.id, 74, y - 1, 16); X.strokeStyle = eu ? '#7fd6f5' : c.g.cor; X.lineWidth = 2; X.beginPath(); X.arc(74, y - 1, 16, 0, 7); X.stroke();
    crTexto(c.g.nome, 98, y - 2, 15, eu ? '#7fd6f5' : '#fff');
    crTexto((c.estimado ? '≈ ' : '') + crFmtT(c.fim) + (i ? '  (+' + (c.fim - lider).toFixed(2).replace('.', ',') + ')' : ''), 98, y + 15, 12, '#bcd2e6');
  }
  crCaixa(CR_W / 2 - 230, 456, 460, 66, .8);
  crTexto('Prêmio: ' + Rz.premio.join(' + ') + (Rz.gilPts ? '  (' + Rz.gilPts + ' das manobras)' : ''), CR_W / 2, 482, 16, '#9fffe0', 'center');
  crCaixa(12, 402, 262, 46, .8); crTexto('★ ' + Rz.pts.toLocaleString('pt-BR') + ' pts de manobra', 24, 422, 15, '#ffe27a');
  crTexto('melhor combo x' + Rz.combo + '  ·  melhor salto ' + Rz.melhorSalto, 24, 440, 12, '#bcd2e6');
  crTexto('ENTER: correr de novo   ·   ESC: voltar', CR_W / 2, 508, 15, '#bff0ff', 'center');
}

// ---------- laco
let crUlt = performance.now();
function crQuadroLaco(agora) {
  let dt = Math.min(.05, (agora - crUlt) / 1000); crUlt = agora;
  if (CR.pausa || window.__crCongela) dt = 0;   // __crCongela: so para o teste tirar foto
  if (CR.lento > 0) {CR.lento -= dt; dt *= .38;}   // camera lenta da manobra (o jogo anda a 38%)
  if (CR.pronto) try {
    const n = Math.max(1, Math.ceil(dt / (1 / 120)));
    for (let i = 0; i < n; i++) crPasso(dt / n);
    if (CR.fase === 'intro') CR.t += dt;
    crDesenha();
    const J = crJux(), alvoV = CR.fase === 'corre' ? .15 + Math.min(.45, J.v / 600) : .12;
    crLoop('vento', 'assets/vila/vento_pico.mp3', alvoV);
    // musica dance (2026-12-06, 'muito infantil, coloca uma dance, um batidao'): na corrida 'Black Diamond' (drum & bass de gelo); na entrada e no podio 'Bouncer' (electro)
    const calma = CR.fase === 'intro' || CR.fase === 'podio';
    crLoop('musica', 'assets/musica/corrida_dance.mp3', calma ? 0 : .55); crLoop('musica2', 'assets/musica/corrida_dance2.mp3', calma ? .45 : 0);
    const noChao = (CR.fase === 'corre' || CR.fase === 'chegou') && !J.ar && J.cai <= 0 && J.v > 20;
    crLoop('patins', 'assets/sfx/corrida/patins_loop.mp3', noChao ? Math.min(.45, J.v / 600 + (J.lado ? .08 : 0)) : 0, .75 + Math.min(.6, J.v / 500));
    const A = CR.av, perto = A && A.on ? Math.max(0, Math.min(1, 1 - (J.y - A.y) / 900)) * A.alfa : 0;
    crLoop('ronco', 'assets/sfx/corrida/ronco_loop.mp3', perto * .9);
  } catch (e) {if (!CR.erro) {CR.erro = true; if (typeof mostraErro === 'function') mostraErro(e, 'corrida'); else console.error(e);}}
  requestAnimationFrame(crQuadroLaco);
}
function crComeca() {
  if (!JOGO.inv) JOGO.inv = {};
  CR.corr = CR_GENTE.map((g, i) => ({g, id: g.id, x: CR_GRADE[i][0], y: CR_LARGADA - CR_GRADE[i][1], v: 0, vx: 0, z: 0, anim: i, cp: [], lado: 0, fim: null}));
  crMontaObs(); crCamera(1, true);
  CR.pronto = true; document.getElementById('carregando').style.display = 'none';
}
try {if (typeof carregaJogo === 'function') carregaJogo();} catch (e) {}
(function espera() {
  const ok = CR_IMGS.slice(0, 1).every(i => i.complete) && Object.values(CR_IMG).every(i => i.complete);
  if (ok) crComeca(); else setTimeout(espera, 80);
})();
setInterval(() => {if (CR.fase !== 'corre' && CR.fase !== 'conta') try {salvaJogo();} catch (e) {}}, 15000);
requestAnimationFrame(crQuadroLaco);
// teste automatico (descida.html?teste): window.__cr para o robo de teste
window.__cr = CR;
