/* O RIO (Capitulo 3, Parte A: FICHA_CAP3_RIO.md). O Jux pilota o barco Halvard rio abaixo.
   Tudo o que aparece e IMAGEM (regra do usuario); o codigo so anima e da a fisica:
   - barco: folha de balanco (parado) e de remada (andando), 4 direcoes; esteira atras, respingo a cada remada
   - correnteza: puxa rio abaixo, mais forte no meio do rio (segue a linha do meio, tools/cut_rio.py)
   - troncos e placas de gelo BOIAM e descem com a correnteza; o barco EMPURRA (troncos giram); o gelo grande e parede
   - peixes pulando, brilhos na agua, a raposa da margem (anda, para e olha, foge) e passarinhos
   Dados: rio_dados.js (mapa, mascara da agua, folhas recortadas). Sons: assets/sfx/rio_*.  */
const W = 960, H = 540, cv = document.getElementById('c'), ctx = cv.getContext('2d');
// HD (2026-11-23): a tela do rio tem o DOBRO de pixels; as coordenadas continuam 960x540
const HD = 2; cv.width = W * HD; cv.height = H * HD; window.HD_TELA = HD;
ctx.imageSmoothingEnabled = false;
const R = window.JUX_RIO; let Z = .72;   // camera mais longe (2026-11-21: 'da para afastar um pouco, nao da para ver o mapa')
const rnd = (a, b) => a + Math.random() * (b - a);
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const img = s => { const i = new Image(); i.src = s; return i; };
const MAPAS = R.trechos.map(tr => img(tr.mapa)), F = {};
const FRENTES = R.trechos.map(tr => (tr.frentes || []).map(f => Object.assign({ i: img(f.img) }, f)));   // copas que ficam na frente do barco
let TR = 0;   // trecho atual do rio (0 = o rio de gelo, 1 = o degelo, 2 = as aguas quentes)
// MUNDO NOVO (2026-12-07): cada trecho tem o seu tamanho (o trecho 1 novo e 1536x1024; os antigos, 1448x1086). R.w/R.h = os do trecho atual
const W0 = R.w, H0 = R.h, TW = n => R.trechos[n].w || W0, TH = n => R.trechos[n].h || H0;
Object.defineProperty(R, 'w', { get: () => TW(TR) }); Object.defineProperty(R, 'h', { get: () => TH(TR) });
// barco novo (realista, F.rema2): no trecho novo ele tem uns 230 px; nos trechos antigos (escala antiga) fica do tamanho do barco antigo
const KB = () => R.trechos[TR].novo ? .65 : .625;   // 2026-12-08 ('o barco ta muito grande pro cenario'): ~150 px no trecho novo
// no trecho NOVO nada do grafico antigo aparece (peixes, passaros, espuma, correnteza, brilhos, respingos): tudo vai ser refeito do zero
const NOVO = () => !!R.trechos[TR].novo;
// folha de 12 quadros de uma direcao: [folha, espelhar]. Indo para a direita usa a da esquerda espelhada (enquanto nao houver uma propria)
const DIAG = { baixo_esq: ['diag_baixo', false], baixo_dir: ['diag_baixo', true], cima_esq: ['diag_cima', false], cima_dir: ['diag_cima', true],
  // VIRADA LISA (2026-12-08): angulos do MEIO entre as 8 direcoes (16 no total); so entram no giro se a folha ja existir
  m1_esq: ['meio_1', false], m1_dir: ['meio_1', true], m2_esq: ['meio_2', false], m2_dir: ['meio_2', true],
  m3_esq: ['meio_3', false], m3_dir: ['meio_3', true], m4_esq: ['meio_4', false], m4_dir: ['meio_4', true] };
const folhaDe = (P, d) => DIAG[d] ? (F[P + DIAG[d][0]] ? [F[P + DIAG[d][0]], DIAG[d][1]] : [null, false]) : F[P + d] ? [F[P + d], false] : d === 'direita' && F[P + 'esquerda'] ? [F[P + 'esquerda'], true] : d === 'esquerda' && F[P + 'direita'] ? [F[P + 'direita'], true] : [null, false];
const folha12 = d => folhaDe('b_', d), folhaP = d => folhaDe('p_', d);   // b_ = remando, p_ = parado (sem remar)
for (const k in R.folhas) F[k] = Object.assign({ i: img(R.folhas[k].atlas), nome: k }, R.folhas[k]);

// ---------- mascara da agua (onde o barco anda) ----------
let AGUA = null; const AGUAS = [];
R.trechos.forEach((tr, n) => { const m = img(tr.agua); m.onload = () => { const c = document.createElement('canvas'); c.width = TW(n); c.height = TH(n); const g = c.getContext('2d'); g.drawImage(m, 0, 0);
  const d = g.getImageData(0, 0, TW(n), TH(n)).data, A = new Uint8Array(TW(n) * TH(n)); for (let i = 0; i < A.length; i++) A[i] = d[i * 4] > 127 ? 1 : 0; AGUAS[n] = A; if (n === TR) AGUA = A; }; });
const agua = (x, y) => { if (!AGUA) return false; x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < R.w && y < R.h && AGUA[y * R.w + x] === 1; };
// o casco: uma elipse de pontos que precisa estar toda na agua
// o casco muda com a direcao: de lado o barco e comprido; de frente/de costas ele e estreito (passa nos canais apertados)
const casco = (rx, ry) => { const c = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.push([Math.cos(a) * rx, Math.sin(a) * ry + 4]); } return c; };
let CASCO = { lado: casco(44, 15), frente: casco(24, 18), diag: casco(36, 17) };   // 2026-11-21 (parede invisivel entre o cais e a ilha do salgueiro): casco um pouco menor que o desenho
const forma = d => (d === 'esquerda' || d === 'direita') ? 'lado' : d.indexOf('_') > 0 ? 'diag' : 'frente';   // 2026-12-08: diagonais (baixo_esq, cima_dir...)
// o gelo GRANDE (que nao se mexe) conta como parede para o casco (assim o barco desliza nele como na margem)
let FIXOS = [];
const livreB = (x, y) => agua(x, y) && !FIXOS.some(o => ((x - o.x) / o.r) ** 2 + ((y - o.y) / (o.r * .62)) ** 2 < 1);
// 2026-12-08 ('o barco se tranca em algumas pedras'): o casco e UMA elipse que gira junto com o barco (comprimento 44,
// largura 24, achatada pela vista de cima-de-lado); antes eram 3 formas fixas e o barco nao conseguia girar onde a de frente
// nao cabia (ficava preso virado)
let K_CASCO = 1; const CASCO_A = {};
function cascoA(a) { const n = ((Math.round(a / (Math.PI / 32)) % 64) + 64) % 64; if (CASCO_A[n] && CASCO_A[n].k === K_CASCO) return CASCO_A[n];
  const r = n * Math.PI / 32, c = Math.cos(r), sn = Math.sin(r), L = 44 * K_CASCO, B = 24 * K_CASCO, pts = [];
  for (let i = 0; i < 16; i++) { const u = Math.cos(i / 16 * Math.PI * 2) * L, v = Math.sin(i / 16 * Math.PI * 2) * B; pts.push([u * c - v * sn, (u * sn + v * c) * .42 + 4 * K_CASCO]); }
  pts.k = K_CASCO; return CASCO_A[n] = pts; }
const angDe = d => d ? ANG_DIR[d] : barco.ang != null ? barco.ang : ANG_DIR[barco.dir];
const barcoCabe = (x, y, d) => cascoA(angDe(d)).every(([dx, dy]) => livreB(x + dx, y + dy));
const bloqB = (x, y, a) => cascoA(a).reduce((n, [dx, dy]) => n + (livreB(x + dx, y + dy) ? 0 : 1), 0);
// gira para o angulo a; se o casco virado encostar em terra, empurra o barco para fora (ate ~14 px). Nunca trava o giro.
function giraPara(a) { if (bloqB(barco.x, barco.y, a) === 0) { barco.ang = a; return; }
  let wx = 0, wy = 0; for (const [dx, dy] of cascoA(a)) if (!livreB(barco.x + dx, barco.y + dy)) { wx += dx; wy += dy; }
  const wn = Math.hypot(wx, wy) || 1; wx /= wn; wy /= wn;
  for (let s = 1; s <= 14; s++) if (bloqB(barco.x - wx * s, barco.y - wy * s, a) === 0) { barco.x -= wx * s; barco.y -= wy * s; barco.ang = a; return; }
  barco.ang = a; }

// ---------- correnteza: rio abaixo, seguindo o meio do rio; forte no meio, fraca na beira ----------
// a agua em volta de (x,y) na mesma linha: [esquerda, direita] do canal onde o barco esta (2026-11-21: no canal estreito
// do trecho 3 a correnteza seguia o OUTRO canal e empurrava o barco contra as pedras)
function vao(x, y) { if (!agua(x, y)) return null; let a = x, b = x; while (a > x - 420 && agua(a - 2, y)) a -= 2; while (b < x + 420 && agua(b + 2, y)) b += 2; return [a, b]; }
function corrente(x, y) {
  const L = R.trechos[TR].linha, i = cl(Math.round(y / R.passo), 1, L.length - 2), mid = L[i];
  const v0 = vao(x, y), v1 = vao(x, y - 16), v2 = vao(x, y + 16);
  if (v0 && v1 && v2 && Math.abs((v0[0] + v0[1]) / 2 - mid) > 60) {   // fora do canal principal: segue o canal em que esta
    const m0 = (v0[0] + v0[1]) / 2, larg = v0[1] - v0[0];
    let tx = ((v2[0] + v2[1]) / 2 - (v1[0] + v1[1]) / 2) / 32, ty = 1; const n = Math.hypot(tx, ty); tx /= n; ty /= n;
    const f = 26, centro = larg < 240 ? cl((m0 - x) * .9, -40, 40) : 0;   // canal estreito: puxa de leve para o meio dele
    return [tx * f + centro, ty * f];
  }
  let tx = (L[i + 1] - L[i - 1]) / (2 * R.passo), ty = 1; const n = Math.hypot(tx, ty); tx /= n; ty /= n;
  const f = 14 + 34 * Math.max(0, 1 - Math.abs(x - mid) / 300);
  const centro = v0 && v0[1] - v0[0] < 240 ? cl(((v0[0] + v0[1]) / 2 - x) * .9, -40, 40) : 0;
  return [tx * f + centro, ty * f];
}

// ---------- sons (livres: assets/musica/CREDITOS.txt) ----------
const SOM = {};
function som(nome, vol, varia) { if (nome && typeof nome === 'object') { try { const c = nome.cloneNode(); c.volume = Math.max(0, Math.min(1, vol == null ? .8 : vol)); c.play().catch(() => {}); } catch (e) {} return; }   // o menu da vila passa o audio direto
  try { let a = SOM[nome]; if (!a) { a = SOM[nome] = new Audio('assets/sfx/' + nome + '.mp3'); a.onerror = () => { a.morto = true; }; }
  if (a.morto) return; const b = a.cloneNode(); b.volume = cl(vol == null ? .7 : vol, 0, 1); if (varia) b.playbackRate = rnd(.9, 1.12); b.play().catch(() => {}); } catch (e) {} }
const AMB = new Audio('assets/sfx/rio_ambiente.mp3'); AMB.loop = true; AMB.volume = .45;
const MUS = new Audio('assets/musica/musica_rio.mp3'); MUS.loop = true; MUS.volume = .55;
let musLigada = localStorage.getItem('jux_mus_rio') !== '0', comecou = false;
function liga() { if (comecou) return; comecou = true; AMB.play().catch(() => {}); if (musLigada) MUS.play().catch(() => {}); }
const btMus = document.getElementById('musica');
const marcaMus = () => { btMus.textContent = '♫ Música: ' + (musLigada ? 'ligada' : 'desligada'); };
btMus.onclick = e => { e.stopPropagation(); musLigada = !musLigada; localStorage.setItem('jux_mus_rio', musLigada ? '1' : '0'); if (musLigada && comecou) MUS.play().catch(() => {}); else MUS.pause(); marcaMus(); btMus.blur(); };
marcaMus();
document.getElementById('voltar').onclick = () => { location.href = 'vila.html?t=' + Date.now(); };

// ---------- o barco ----------
const DIR = { baixo: 0, esquerda: 1, direita: 2, cima: 3 };
const barco = { x: 640, y: 372, vx: 0, vy: 0, dir: 'baixo', rema: 0, remaQ: -1, balanco: 0 };
const ACEL = 260, VMAX = 155, ATRITO = 1.6, ESC_BARCO = .82;
const teclas = {};
addEventListener('keydown', e => { const k = e.key.toLowerCase(); teclas[k] = true; liga(); if (k === 'enter' || k === 'e' || k === ' ') usa(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault(); });
addEventListener('keyup', e => { teclas[e.key.toLowerCase()] = false; });
addEventListener('pointerdown', () => liga());

// ---------- coisas que boiam (troncos e gelo); o gelo GRANDE nao sai do lugar ----------
// tipo: [linha da folha 'flut', raio (colisao), massa (0 = fixo)]
const TIPO = { tronco: [0, 0, 1], gelo_p: [2, 34, 1.6], gelo_m: [3, 48, 2.6], gelo_g: [4, 66, 0] };
// cada trecho: o que boia, os baus, o cais, se tem a raposa, quais peixes pulam, de onde volta a boiar o que desceu
const TRECHOS = [
  // trecho 1 NOVO (2026-12-07, ref/rio2/trecho1a.png): rio largo e cristalino; o cais de Invernália no alto a esquerda.
  // Sem troncos/gelo/baus/raposa por enquanto: as coisas vivas (peixes no fundo, algas, o que boia) entram com folhas novas.
  { boia: [], baus: [], cais: { x: 560, y: 345, tipo: 'vila' }, raposa: false, peixes: [0, 1], semPeixe: [[130, 0, 600, 440]] /* sem peixe embaixo do cais (desenhado no mapa) */, volta: [560, 900, 120, 200], inicio: [660, 380] },
  { boia: [],   // trecho 2 limpo, sem troncos nem gelo (pedido do usuario: 'deixa mais limpo, preenche com visual')
    baus: [{ id: 'rio_bau3', x: 858, y: 640, itens: { pocao: 3 }, gil: 200, txt: '3 Poções e 200 gil' }],
    cais: { x: 575, y: 585, tipo: 'meio' }, raposa: false, peixes: [0], volta: [680, 840, 30, 90], inicio: [760, 90] },
  // trecho 3: as aguas quentes (ref/rio/trecho3.png): a ilhota grande do meio e onde a Tartarok fica presa; o Porto de Cinzas embaixo
  { boia: [], baus: [{ id: 'rio_bau4', x: 1022, y: 470, itens: { hipocao: 2, remedio: 1 }, gil: 300, txt: '2 Hi-Poções, 1 Remédio e 300 gil' }],
    cais: { x: 725, y: 780, tipo: 'porto' }, raposa: false, peixes: [0], volta: [700, 860, 30, 90], inicio: [760, 70] },
];
// LUTAS ALEATORIAS no barco (FICHA_CAP3_RIO.md): os bichos do rio aparecem depois de uns 1400 a 2600 px navegados
// (uns 15 a 30 s remando); perto do cais e logo depois de chegar/lutar nao tem luta. Repelente vale (1 passo = 16 px).
const ENC_RIO = [
  { nv: [13, 15], grupos: [[['piranha', 'piranha', 'piranha'], 4], [['agua_viva'], 3], [['lontra'], 2], [['piranha', 'agua_viva'], 2], [['agua_viva', 'agua_viva'], 1], [['lontra', 'piranha'], 1]] },
  { nv: [14, 16], grupos: [[['caranguejo'], 3], [['caranguejo', 'piranha'], 2], [['lontra', 'agua_viva'], 2], [['agua_viva', 'agua_viva'], 2], [['piranha', 'piranha', 'piranha'], 2], [['caranguejo', 'lontra'], 1]] },
  // trecho 3 (aguas quentes): bichos de fogo e vapor (pedido do usuario: os de gelo nao fazem sentido na agua quente)
  { nv: [15, 17], grupos: [[['enguia', 'enguia'], 3], [['sapo_fervente'], 2], [['caramujo', 'morcego'], 2], [['morcego', 'morcego', 'enguia'], 2], [['sapo_fervente', 'enguia'], 2], [['caramujo'], 1], [['morcego', 'morcego', 'morcego'], 1]] },
];
let encDist = 0, encAlvo = 1800, encPasso16 = 0, lutando = null;
const sorteiaEnc = () => 1400 + Math.random() * 1200;
function contaEncontro(andou) {
  if (lutando || troca) return;
  const E = ENC_RIO[TR]; if (!E || NOVO()) return;   // 2026-12-08: no trecho 1 novo nao tem luta (so testar o barco); lutas a partir do trecho 2
  encPasso16 += andou; while (encPasso16 >= 16) { encPasso16 -= 16; if ((JOGO.repelente || 0) > 0) { JOGO.repelente--; if (!JOGO.repelente) avisa('O Repelente acabou.', 3); } }
  if ((JOGO.repelente || 0) > 0) return;
  if (CAIS && Math.hypot(barco.x - CAIS.x, barco.y - CAIS.y) < 230) return;   // perto do cais e seguro
  encDist += andou; if (encDist < encAlvo) return;
  encDist = 0; encAlvo = sorteiaEnc();
  let r = Math.random() * E.grupos.reduce((a, g) => a + g[1], 0), tipos = E.grupos[0][0]; for (const g of E.grupos) { r -= g[1]; if (r <= 0) { tipos = g[0]; break; } }
  const nv = Math.round(E.nv[0] + Math.random() * (E.nv[1] - E.nv[0]));
  guardaRio(); lutando = { t: 0 }; som('rio_splash_grande', .8); MUS.pause();
  try { localStorage.setItem('jux_encontro', JSON.stringify({ regiao: 'rio', trecho: TR, tipos, nv, volta: 'rio.html' })); } catch (e) {}
  setTimeout(() => { AMB.pause(); location.href = 'batalha.html?t=' + Date.now(); }, 1100);
}
let BOIA = [], BAUS = [], CAIS = null, CONF = TRECHOS[0];
function montaTrecho(n) {
  TR = n; CONF = TRECHOS[n]; AGUA = AGUAS[n] || null;
  Z = R.trechos[n].novo ? 960 / TW(n) : .72;   // 2026-12-08: no trecho novo a camera mostra o rio inteiro de margem a margem
  { const k = KB() * 1.6; K_CASCO = k; CASCO = { lado: casco(44 * k, 15 * k), frente: casco(24 * k, 18 * k), diag: casco(36 * k, 17 * k) }; }   // o casco acompanha o tamanho do barco
  BOIA = CONF.boia.map(([t, x, y, a]) => ({ t, x, y, x0: x, y0: y, vx: 0, vy: 0, ang: a || 0, va: 0, fase: rnd(0, 4), r: TIPO[t][1], m: TIPO[t][2] }));
  FIXOS = BOIA.filter(o => !o.m); BAUS = CONF.baus; CAIS = CONF.cais; PEIXE.length = 0; PX.length = 0; FX.length = 0;
}
const TRONCO_L = 66, TRONCO_R = 20;   // meio-comprimento e raio do tronco (capsula)
function pontaTronco(o) { const c = Math.cos(o.ang), s = Math.sin(o.ang); return [o.x - c * TRONCO_L, o.y - s * TRONCO_L, o.x + c * TRONCO_L, o.y + s * TRONCO_L]; }
function maisPerto(o, px, py) {   // ponto do objeto mais perto de (px,py) e o raio ali
  if (o.t !== 'tronco') return [o.x, o.y, o.r];
  const [ax, ay, bx, by] = pontaTronco(o), dx = bx - ax, dy = by - ay, t = cl(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
  return [ax + dx * t, ay + dy * t, TRONCO_R];
}
const cabeObj = (o, x, y) => { if (o.t !== 'tronco') { for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; if (!agua(x + Math.cos(a) * o.r * .75, y + Math.sin(a) * o.r * .45 + 4)) return false; } return true; }
  const c = Math.cos(o.ang), s = Math.sin(o.ang);   // o tronco inteiro (ao longo dele e dos lados) tem que estar na agua
  for (const f of [-1, -.6, -.3, 0, .3, .6, 1]) for (const l of [-1, 1]) if (!agua(x + c * TRONCO_L * f - s * TRONCO_R * l, y + s * TRONCO_L * f + c * TRONCO_R * l + 4)) return false; return true; };

// ---------- efeitos ----------
const FX = [];   // {lin, x, y, t, dur, esc, ang, al}
const fx = (lin, x, y, dur, esc, ang, al) => FX.push({ lin, x, y, t: 0, dur, esc: esc || 1, ang: ang || 0, al: al == null ? 1 : al });
const CORR = []; for (let k = 0; k < 9; k++) CORR.push({ x: 0, y: 0, t: rnd(0, 2), vida: 0 });   // a correnteza (A2)
const BOLHAS = []; for (let k = 0; k < 11; k++) BOLHAS.push({ x: 0, y: 0, t: rnd(0, 1.5), vida: 0 });   // A6: bolhas fervendo (so no trecho 3)
let bolhaSom = 0;
const ONDAS = []; for (let k = 0; k < 26; k++) ONDAS.push({ x: 0, y: 0, t: rnd(0, 3), vida: 0 });   // a agua viva (A1)
const BRILHO = []; for (let k = 0; k < 7; k++) BRILHO.push({ x: 0, y: 0, t: rnd(0, 1), dur: rnd(.8, 1.3) });
const PEIXE = []; let peixeT = 2;
// ---------- 2026-12-08 R9: PEIXES NO FUNDO do rio novo (ref/rio2/peixes.png, folha 'peixe2' 4x8, cabeca para a direita) ----------
// Vistos de cima: nadam em curvas pelo fundo, o desenho gira para onde vao; embaixo da agua (um pouco azulados, as causticas
// passam por cima, sombra nas pedras); truta/salmao sozinhos ou em dupla, peixinhos em CARDUME, o dourado do gelo e raro;
// fogem do barco e depois voltam a nadar calmos. Linha da folha: 0 truta, 1 salmao, 2 peixinho, 3 dourado.
const PX = [];
const PX_TIPO = [{ esc: .88, v: [16, 30], vida: [14, 26] }, { esc: 1.02, v: [12, 24], vida: [16, 30] }, { esc: .6, v: [24, 40], vida: [14, 24] }, { esc: .88, v: [12, 22], vida: [18, 30] }];
let pxT = 0, pxSom = 0, pxId = 0;
const fundoOk = (x, y, m) => !(CONF.semPeixe || []).some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]) && agua(x, y) && agua(x - m, y) && agua(x + m, y) && agua(x, y - m) && agua(x, y + m);
function novoPeixe(tipo, x, y, ang, lider) {
  const T = PX_TIPO[tipo], o = { tipo, x, y, ang, v: rnd(T.v[0], T.v[1]), vg: 0, fase: rnd(0, 8), al: 0, vida: rnd(T.vida[0], T.vida[1]), t: 0, foge: 0, lider: lider || null,
    off: lider ? [rnd(-38, 6), rnd(-22, 22)] : null, esc: T.esc * rnd(.88, 1.1) };
  o.id = ++pxId; PX.push(o); return o; }
function nascePeixes() {   // mantem o fundo com vida: uns peixes soltos + 1 ou 2 cardumes perto da camera
  const soltos = PX.filter(o => o.tipo !== 2).length, cards = PX.filter(o => o.tipo === 2 && !o.lider).length;
  const p = pontoAgua(150); if (!p || !fundoOk(p[0], p[1], 34)) return;
  const ang = rnd(-Math.PI, Math.PI);
  if (cards < 2 && Math.random() < .45) { const L = novoPeixe(2, p[0], p[1], ang); const n = 5 + ((Math.random() * 6) | 0);
    for (let k = 0; k < n; k++) novoPeixe(2, p[0] + rnd(-30, 30), p[1] + rnd(-20, 20), ang, L); return; }
  if (soltos < 6) { const tipo = Math.random() < .07 ? 3 : Math.random() < .55 ? 0 : 1; const a = novoPeixe(tipo, p[0], p[1], ang);
    if (tipo !== 3 && Math.random() < .3) novoPeixe(tipo, p[0] - 30, p[1] + rnd(-16, 16), ang, a); }
}
function passoPeixes(dt) {
  if (!F.peixe2) return;
  pxT -= dt; if (pxT <= 0) { pxT = rnd(.6, 1.6); nascePeixes(); }
  const bv = Math.hypot(barco.vx, barco.vy);
  // 2026-12-08 (usuario: 'o peixe grande treme e fica preso nas pedras'): o peixe tem RUMO (para onde quer ir) e vira ate
  // ele com velocidade de giro limitada (peixe grande vira devagar); para desviar escolhe UM lado e mantem um tempo (antes
  // alternava de lado a cada quadro = tremia); a folga das pedras depende do tamanho do corpo; preso = some devagar
  for (let i = PX.length - 1; i >= 0; i--) { const o = PX[i]; o.t += dt;
    if (o.lider && PX.indexOf(o.lider) < 0) { o.lider = null; o.off = null; o.rumo = o.ang; }   // o lider sumiu: segue sozinho
    if (o.rumo == null) o.rumo = o.ang;
    const raio = 6 + o.esc * 18, olha = 18 + o.esc * 46;
    const db = Math.hypot(o.x - barco.x, o.y - barco.y);
    if (db < 95 + bv * .35 && o.foge <= 0) { o.foge = rnd(.8, 1.2); o.rumo = Math.atan2(o.y - barco.y, o.x - barco.x) + rnd(-.4, .4);
      if (db < 120 && t - pxSom > .7) { pxSom = t; som('rio_splash_peq', .07, true); } }
    let alvoV = o.v, alvo = o.rumo;
    if (o.foge > 0) { o.foge -= dt; alvoV = o.v * 3.2; }
    else if (o.lider) {   // cardume: vai para o seu lugar atras/do lado do lider, virando junto
      const L = o.lider, c = Math.cos(L.ang), s_ = Math.sin(L.ang), tx = L.x + o.off[0] * c - o.off[1] * s_, ty = L.y + o.off[0] * s_ + o.off[1] * c;
      const d = Math.hypot(tx - o.x, ty - o.y);
      const pe = Math.min(1, d / 18);   // longe do lugar: vai ate ele; perto: nada na direcao do lider (mistura suave, sem pulo)
      alvo = Math.atan2((ty - o.y) / Math.max(d, 1) * pe + Math.sin(L.ang) * (1 - pe), (tx - o.x) / Math.max(d, 1) * pe + Math.cos(L.ang) * (1 - pe)); alvoV = L.vel ? L.vel * cl(.75 + d / 40, .6, 1.7) : L.v;
    } else { o.vg = cl((o.vg || 0) + rnd(-1.4, 1.4) * dt - (o.vg || 0) * .6 * dt, -.6, .6); o.rumo += o.vg * dt; alvo = o.rumo; }   // passeia em curvas suaves
    // desvio: olha a frente; se ali nao cabe o corpo, vira para UM lado (o que tem agua) e mantem esse lado um tempo
    const livre = a => fundoOk(o.x + Math.cos(a) * olha, o.y + Math.sin(a) * olha, raio * .8);
    o.ladoT = (o.ladoT || 0) - dt;
    const escolheLado = () => { o.lado = 0; for (const d of [.6, 1.1, 1.7, 2.4, 3]) { if (livre(o.ang + d)) { o.lado = 1; break; } if (livre(o.ang - d)) { o.lado = -1; break; } }
      if (!o.lado) o.lado = Math.random() < .5 ? 1 : -1; o.ladoT = 1.4; };
    const sai = () => { if (o.lider) { o.lider = null; o.off = null; } };   // bateu na pedra: sai do cardume e se vira sozinho (senao o lugar no cardume puxa de volta para a pedra)
    if (!livre(o.ang)) { sai();
      if (!o.lado || o.ladoT <= 0) { o.lado = 0; for (const d of [.6, 1.1, 1.7, 2.4, 3]) { if (livre(o.ang + d)) { o.lado = 1; break; } if (livre(o.ang - d)) { o.lado = -1; break; } }
        if (!o.lado) o.lado = Math.random() < .5 ? 1 : -1; o.ladoT = 1.4; }
      alvo = o.ang + o.lado * 1.3; alvoV *= .55; o.rumo = alvo;
    } else if (o.ladoT <= 0) o.lado = 0;
    else if (o.lado) { alvo = o.rumo; }   // ja desviou: segue o rumo novo ate passar o tempo (nao volta para a pedra)
    // giro com velocidade limitada e suave (o grande vira mais devagar)
    const giroMax = (o.foge > 0 ? 3.6 : 1.7) / (.55 + o.esc * .55);
    const quer = cl(difAng(alvo, o.ang) * 2.4, -giroMax, giroMax);
    o.va = (o.va || 0) + (quer - (o.va || 0)) * Math.min(1, 5 * dt); o.ang += o.va * dt;
    o.vel = (o.vel == null ? alvoV : o.vel) + (alvoV - (o.vel == null ? alvoV : o.vel)) * Math.min(1, 2.5 * dt);
    const [cx, cy] = corrente(o.x, o.y), k = .2 / (.6 + o.esc);   // a correnteza leva um pouco (menos o peixe grande)
    const nx = o.x + Math.cos(o.ang) * o.vel * dt + cx * k * dt, ny = o.y + Math.sin(o.ang) * o.vel * dt + cy * k * dt;
    if (fundoOk(nx, ny, raio * .55)) { o.x = nx; o.y = ny; o.preso = Math.max(0, (o.preso || 0) - dt); }
    else {   // encostou: escorrega ao longo da pedra (so x ou so y) e vira para o lado livre
      sai(); if (!o.lado || o.ladoT <= 0) escolheLado(); o.rumo = o.ang + o.lado * 1.6;
      if (fundoOk(nx, o.y, raio * .55)) o.x = nx; else if (fundoOk(o.x, ny, raio * .55)) o.y = ny;
      o.vel *= .85; o.preso = (o.preso || 0) + dt; if (o.preso > 2.5 && o.t < o.vida) o.vida = o.t; }   // preso: some devagar
    o.fase += dt * (4.5 + o.vel * .2) / (.6 + o.esc * .5);   /* o peixe grande bate o rabo mais devagar */   // o rabo bate mais rapido quando ele corre
    o.al = cl(o.al + dt * (o.t > o.vida ? -.7 : .8), 0, 1);
    if (!naTela(o.x, o.y, 160) || (o.t > o.vida && o.al <= 0)) PX.splice(i, 1); }
}
// a folha dos peixes preparada uma vez: tingida pela agua (estao no fundo) e a SOMBRA (silhueta escura borrada)
let PXC = null;
function prepPeixes() { const f = F.peixe2; if (PXC || !f || !f.i.complete || !f.i.naturalWidth) return PXC;
  const w = f.i.naturalWidth, h = f.i.naturalHeight, tin = document.createElement('canvas'), sb = document.createElement('canvas'), b = document.createElement('canvas');
  tin.width = sb.width = b.width = w; tin.height = sb.height = b.height = h;
  let g = tin.getContext('2d'); g.drawImage(f.i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,120,135,.12)'; g.fillRect(0, 0, w, h);
  g = b.getContext('2d'); g.drawImage(f.i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#04202a'; g.fillRect(0, 0, w, h);
  g = sb.getContext('2d'); g.filter = 'blur(2.5px)'; g.drawImage(b, 0, 0);
  PXC = { tin, sombra: sb }; return PXC; }
function desenhaPeixes() { const f = F.peixe2, P = prepPeixes(); if (!P || !PX.length) return;
  for (const pass of [0, 1]) for (const o of PX) { if (!naTela(o.x, o.y, 60)) continue;
    // 2026-12-08 (usuario: 'o peixe grande fica se tremendo'): os 8 quadros da folha NAO sao um ciclo de nado (barbatanas e
    // curva do corpo mudam ao acaso de um quadro para outro = tranco). Agora usa UM quadro bom e o corpo ONDULA por codigo:
    // fatias verticais, a cabeca parada e a onda crescendo ate o rabo (mais lenta e mais larga no peixe grande)
    const q = 3, w = f.fw * o.esc * Z, h = f.fh * o.esc * Z, [sx, sy] = tela(o.x + (pass ? 0 : 7), o.y + (pass ? 0 : 13));
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(o.ang); ctx.globalAlpha = o.al * (pass ? .96 : .42);
    const img = pass ? P.tin : P.sombra, N = 14, fs = f.fw / N, ws = w / N, A = h * (.07 + Math.min(o.vel || 0, 60) * .0012), ph = o.fase * .85;
    for (let k = 0; k < N; k++) { const u = 1 - (k + .5) / N, dy = A * Math.pow(u, 1.7) * Math.sin(ph - u * 2.6);   // u: 0 cabeca .. 1 rabo
      ctx.drawImage(img, q * f.fw + k * fs, o.tipo * f.fh, fs + .6, f.fh, -w / 2 + k * ws, -h / 2 + dy, ws + .6 * w / f.fw, h); }
    ctx.restore(); } }
const AVES = []; let avesT = 6;
const raposa = { x: 120, y: 842, dir: 1, est: 'anda', t: 0, q: 0, sumida: 0, a: 40, b: 330 };

// ---------- baus nas ilhotas ----------
const pego = id => typeof JOGO === 'object' && (JOGO.pegos || []).includes(id);
let avisoR = null;   // {txt, t}
const avisa = (txt, t) => { avisoR = { txt, t: t || 3 }; };
let perto = null;   // o que da para usar agora
function usa() {
  if (!perto || FILME.on || escolha || evento || (typeof fala !== 'undefined' && fala)) return;
  if (perto.tipo === 'bau') { const b = perto.b; if (pego(b.id)) return; JOGO.pegos = JOGO.pegos || []; JOGO.pegos.push(b.id);
    for (const k in b.itens) daItem(k, b.itens[k]); if (b.gil) JOGO.gil = (JOGO.gil || 0) + b.gil; salvaJogo(); som('novos/ui_vez', .7); avisa('Baú da ilhota: ' + b.txt + '!'); }
  else if (perto.tipo === 'cais' && CAIS.tipo === 'vila') { guardaRio(); location.href = 'vila.html?t=' + Date.now(); }
  else if (perto.tipo === 'cais' && CAIS.tipo === 'porto') {
    if (!serpVencida()) { avisa('A Serpente do Degelo bloqueia o porto!', 3); return; }
    if (!C3().tartarok) { avisa('Antes, a tartaruga da ilhota…', 3); return; }
    if (C3().parteA) { vaiCinzas(); return; }   // a Parte A ja acabou: desce no cais e segue a pe (cinzas.html)
    chegaPorto(); }
  else if (perto.tipo === 'cais') { guardaRio(); if (typeof uiFala === 'function') uiFala('marta'); }   // a Marta pescando na pontezinha: a loja dela
}


// ---------- A MARTA, pescadora do cais do meio (trecho 2; ref/rio/marta.png, 3x4) ----------
// Sentada na ponta da pontezinha, pescando (linha 1, em loop). De vez em quando fisga um peixe (linha 2). Quando o barco
// chega perto ela vira e acena (linha 3: 9-10); com a loja aberta fica de pe apontando para a barraca (11-12).
const MARTA = { x: 528, y: 566, est: 'pesca', t: 0, prox: 9 };
function passoMarta(dt) {
  if (TR !== 1 || !F.marta) return; const M = MARTA; M.t += dt;
  const perto = Math.hypot(barco.x - CAIS.x, barco.y - CAIS.y) < 210, loja = typeof uiAberto === 'function' && (UI.loja || UI.escolha) && Math.hypot(barco.x - CAIS.x, barco.y - CAIS.y) < 120;
  if (loja) { if (M.est !== 'loja') { M.est = 'loja'; M.t = 0; } return; }
  if (perto && M.est !== 'acena' && M.est !== 'peixe') { M.est = 'acena'; M.t = 0; return; }
  if (!perto && (M.est === 'acena' || M.est === 'loja')) { M.est = 'pesca'; M.t = 0; M.prox = rnd(6, 12); return; }
  if (M.est === 'pesca') { M.prox -= dt; if (M.prox <= 0) { M.est = 'peixe'; M.t = 0; } }
  else if (M.est === 'peixe') { if (M.t > .9 && !M.splash) { M.splash = true; fx(2, M.x + 40, M.y + 18, .5, .35); if (naTela(M.x, M.y)) som('rio_splash_peq', .35, true); }
    if (M.t > 3) { M.est = perto ? 'acena' : 'pesca'; M.t = 0; M.prox = rnd(10, 20); M.splash = false; } }
}
function desenhoMarta() {
  if (TR !== 1 || !F.marta) return []; const M = MARTA;
  return [[M.y, () => { let lin = 0, q = Math.floor(t * 2.6) % 4;
    if (M.est === 'peixe') { lin = 1; q = Math.min(3, Math.floor(M.t / .5)); }
    else if (M.est === 'acena') { lin = 2; q = M.t < .5 ? 0 : 1; }
    else if (M.est === 'loja') { lin = 2; q = M.t < .8 ? 2 : 3; }
    if (typeof UI === 'object' && (UI.loja || UI.escolha) && Math.hypot(barco.x - CAIS.x, barco.y - CAIS.y) < 120) { lin = 2; q = UI.loja ? 3 : 2; }   // loja aberta: de pe, apontando a barraca
    quadro(F.marta, lin, q, M.x, M.y - 20, 1); }]];
}

// ---------- O FIM DO RIO (FICHA_CAP3_RIO.md: a Tartarok, a Serpente e a chegada) ----------
// A Tartarok dorme presa no gelo na ilhota grande do trecho 3. Chegando perto do Porto de Cinzas a Serpente do Degelo
// surge (cutscene na 1a vez) e bloqueia o porto: luta de chefe. Vencendo, o gelo da ilhota quebra, a Tartarok acorda
// (cutscene) e vira o Eco do Guardiao. So entao da para atracar: cutscene do porto e fim da Parte A.
const TARTA = { x: 765, y: 240 };
const C3 = () => { if (typeof JOGO !== 'object') return {}; JOGO.cap3 = JOGO.cap3 || {}; return JOGO.cap3; };
const serpVencida = () => typeof JOGO === 'object' && (JOGO.provas || {}).serpente === 'vencida';
const ZONA_SERP = () => TR === 2 && barco.y > 600;
let serpArmada = true, evento = null, escolha = null, foco = null, tartAnim = null, tartAviso = false;
function desenhoTartarok() {   // [y, desenha] para ordenar com o barco
  if (TR !== 2 || !F.tartarok || (C3().tartarok && !tartAnim)) return [];
  return [[TARTA.y + 80, () => {
    if (tartAnim) { const q = Math.min(3, Math.floor(tartAnim.t / .7)); quadro(F.tartarok, 1, q, TARTA.x, TARTA.y, 1); return; }
    quadro(F.tartarok, 0, Math.floor(t * 2.2) % 4, TARTA.x, TARTA.y + Math.sin(t * .8) * 1.2, 1); }]];
}
function grupoFerido() { if (typeof vidaAtual !== 'function') return false; const g = ['jux']; if (JOGO.bino && JOGO.bino.ativo) g.push('bino');
  return g.some(q => { const v = vidaAtual(q); return v.hp <= 0 || v.hp < v.max * .7; }); }
function curaParaLutaRio() {   // igual a vila: Pena de Fenix em quem caiu, depois Hi-Pocao/Pocao ate encher
  const gasto = {}, usa1 = id => { tiraItem(id); gasto[id] = (gasto[id] || 0) + 1; }, g = ['jux']; if (JOGO.bino && JOGO.bino.ativo) g.push('bino');
  for (const q of g) { const v = vidaAtual(q); let hp = v.hp;
    if (hp <= 0) { if (qtd('fenix') > 0) { usa1('fenix'); hp = Math.round(v.max * ITENS.fenix.revive); } else continue; }
    for (let n = 0; n < 60 && hp < v.max; n++) { const falta = v.max - hp, id = falta > ITENS.pocao.cura && qtd('hipocao') > 0 ? 'hipocao' : qtd('pocao') > 0 ? 'pocao' : qtd('hipocao') > 0 ? 'hipocao' : null;
      if (!id) break; usa1(id); hp = Math.min(v.max, hp + ITENS[id].cura); }
    if (hp !== v.hp) guardaVida(q, hp, v.mp); }
  const l = Object.keys(gasto).map(id => gasto[id] + 'x ' + ITENS[id].nome); salvaJogo();
  avisa(l.length ? 'Curados! Gastou: ' + l.join(', ') + '.' : 'Sem poções na bolsa: vão assim mesmo.', 3); }
function lutaSerpente() {
  const vai = () => { escolha = null; guardaRio(); lutando = { t: 0 }; som('novos/serpente_rugido', .9); MUS.pause();
    try { localStorage.setItem('jux_encontro', JSON.stringify({ regiao: 'rio', trecho: 2, tipos: ['serpente'], nv: 17, volta: 'rio.html', prova: 'serpente', chefe: { nome: 'Serpente do Degelo', hp: 4.5, forca: 1.2, exp: 6 } })); } catch (e) {}
    setTimeout(() => { AMB.pause(); location.href = 'batalha.html?t=' + Date.now(); }, 1100); };
  if (grupoFerido()) escolha = { titulo: 'Vocês estão feridos. Curar antes de lutar contra a Serpente?', ops: ['Curar com poções', 'Lutar assim'], sel: 0,
    fn: i => { if (i === 0) { curaParaLutaRio(); escolha = null; setTimeout(vai, 1200); } else vai(); } };
  else vai();
}
function surgeSerpente() {
  serpArmada = false; evento = 'serpente'; barco.vx = 0; barco.vy = 0;
  if (!C3().serpVista) { filmeRio('serpente', () => { C3().serpVista = true; salvaJogo(); lutaSerpente(); }); return; }
  som('novos/serpente_rugido', 1); som('rio_splash_grande', .8); avisa('A Serpente do Degelo surge de novo na frente do porto!', 3); setTimeout(lutaSerpente, 1600);
}
function libertaTartarok() {   // voltou da luta vencida: o gelo da ilhota quebra e a Tartarok acorda
  evento = 'tartarok'; foco = { x: TARTA.x, y: TARTA.y + 60 }; tartAnim = { t: 0 };
  avisa('A Serpente afundou! O gelo da ilhota está rachando…', 3.5); som('novos/gelo_quebra', .8);
  setTimeout(() => som('novos/gelo_quebra2', .7), 1300); setTimeout(() => som('novos/magia_brilho', .7), 2200);
  setTimeout(() => filmeRio('tartarok', () => {
    const c = C3(); c.tartarok = true; JOGO.ecos = JOGO.ecos || { equip: null, tem: [], pe: {}, equipadas: [] };
    if (!JOGO.ecos.tem.includes('guardiao')) JOGO.ecos.tem.push('guardiao'); salvaJogo();
    tartAnim = null; foco = null; evento = null; avisa('A Tartarok virou o Eco do Guardião! (equipe no menu Ecos) · Agora atraque no Porto de Cinzas.', 6); }), 3200);
}
function chegaPorto() {
  evento = 'porto'; guardaRio();
  filmeRio('porto', () => { const c = C3(); c.fase = 'porto'; c.parteA = true; salvaJogo(); evento = null; vaiCinzas(); });
}
// PARTE A2 (FICHA_CAP3_CINZAS.md): depois do "Fim da Parte A" o time desce no cais do Porto de Cinzas e segue a pe pela trilha
function vaiCinzas() {
  guardaRio(); const c = C3(); if (c.fase !== 'brasaria') c.fase = 'cinzas';
  if (!JOGO.cinzas) JOGO.cinzas = { x: 686, y: 985 };   // no cais, ao lado do barco
  JOGO.local = 'cinzas'; salvaJogo(); avisa('Porto de Cinzas: a trilha das cinzas…', 3);
  setTimeout(() => { location.href = 'cinzas.html?t=' + Date.now(); }, 700); }
function aoCarregarFimRio() {   // voltou da batalha (ou abriu o jogo) no trecho 3
  if (TR !== 2) return;
  if (!serpVencida() && ZONA_SERP()) { let y = 470; while (y > 360 && !barcoCabe(barco.x, y, 'cima')) y -= 6; if (!barcoCabe(barco.x, y, 'cima')) barco.x = 760; barco.y = y; barco.dir = 'cima'; cam.y = y; serpArmada = true;
    if (C3().serpVista) avisa('A Serpente do Degelo ainda bloqueia o porto. Cure-se e volte!', 5); }
  else if (serpVencida() && !C3().tartarok) setTimeout(libertaTartarok, 900);
}
function passoFimRio(dt) {   // chamado no passo: gatilhos da Serpente e a Tartarok
  if (TR !== 2 || evento) return;
  if (!serpVencida()) {
    if (!ZONA_SERP()) serpArmada = true;
    else if (serpArmada) surgeSerpente();
    if (!tartAviso && Math.hypot(barco.x - TARTA.x, barco.y - TARTA.y - 90) < 230) { tartAviso = true; avisa('Essa ilhota… é uma tartaruga gigante presa no gelo?! Ela está dormindo.', 4.5); }
  }
}
addEventListener('keydown', e => { if (!escolha || FILME.on) return; const k = e.key.toLowerCase();
  if (k === 'arrowup' || k === 'w' || k === 'arrowleft' || k === 'a') escolha.sel = (escolha.sel + escolha.ops.length - 1) % escolha.ops.length;
  else if (k === 'arrowdown' || k === 's' || k === 'arrowright' || k === 'd') escolha.sel = (escolha.sel + 1) % escolha.ops.length;
  else if (k === 'enter' || k === ' ' || k === 'e') { const f = escolha.fn, i = escolha.sel; f(i); }
  e.preventDefault(); e.stopImmediatePropagation(); }, true);
function desenhaEscolhaR() { if (!escolha) return; ctx.save(); ctx.fillStyle = 'rgba(3,6,14,.6)'; ctx.fillRect(0, 0, W, H);
  const w = 560, h = 70 + escolha.ops.length * 34, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ctx.fillStyle = 'rgba(6,16,40,.95)'; ctx.strokeStyle = '#8fdcff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = 'bold 17px "Trebuchet MS",sans-serif'; ctx.fillStyle = '#ffe27a'; ctx.fillText(escolha.titulo, W / 2, y + 34);
  escolha.ops.forEach((o, i) => { ctx.fillStyle = i === escolha.sel ? '#8fe9ff' : '#cfd8e8'; ctx.font = (i === escolha.sel ? 'bold ' : '') + '17px "Trebuchet MS",sans-serif'; ctx.fillText((i === escolha.sel ? '▶ ' : '') + o, W / 2, y + 72 + i * 34); });
  ctx.restore(); }

// ---------- passo ----------
let t = 0, fimAvisado = false, troca = null;
function guardaRio() { if (typeof JOGO !== 'object') return; JOGO.rio = { trecho: TR, x: Math.round(barco.x), y: Math.round(barco.y) }; JOGO.local = 'rio'; salvaJogo(); }
function entraTrecho(n, lado, xAntes, vAntes) {   // poe o barco na entrada do trecho n (em cima ou embaixo): perto do x em que ele saiu
  montaTrecho(n); const y = lado === 'cima' ? 70 : R.h - 92, meio = R.trechos[n].linha[Math.round(y / R.passo)], alvo = xAntes == null ? meio : xAntes * .5 + meio * .5;
  let melhor = null; for (let x = 0; x < R.w; x += 6) { const d = Math.abs(x - alvo); if (barcoCabe(x, y, 'baixo') && (!melhor || d < melhor[1])) melhor = [x, d]; }
  barco.x = melhor ? melhor[0] : R.w / 2; barco.y = y; barco.dir = lado === 'cima' ? 'baixo' : 'cima';
  const v = vAntes || [0, 0]; barco.vx = v[0] * .5; barco.vy = lado === 'cima' ? Math.max(70, v[1]) : Math.min(-55, v[1]);   // o barco chega andando
  cam.x = barco.x; cam.y = barco.y + (lado === 'cima' ? -110 : 110); fimAvisado = false; guardaRio();   // a camera ja vem deslizando atras dele
  nomeTrecho = { t0: t, n };
}
let nomeTrecho = null;   // o nome do trecho aparece em cima, no mapa, depois de entrar (nao mais na tela preta)
function passo(dt) {
  t += dt;
  if (lutando) return;
  if (escolha) return;
  if ((typeof uiAberto === 'function' && uiAberto()) || (typeof fala !== 'undefined' && fala)) { barco.vx *= .9; barco.vy *= .9; return; }   // menu ou loja abertos: o barco para
  if (tartAnim) tartAnim.t += dt;
  if (troca) { troca.t += dt;   // a nevoa do rio passa pela tela (0,35 s fechando, 0,45 s abrindo) e o barco continua andando
    if (!troca.feito) { barco.x += barco.vx * dt; barco.y += Math.sign(troca.entra === 'cima' ? 1 : -1) * Math.max(60, Math.abs(barco.vy)) * dt; }
    if (troca.t >= .35 && !troca.feito) { troca.feito = true; if (AGUAS[troca.para]) { entraTrecho(troca.para, troca.entra, barco.x, [barco.vx, barco.vy]); passoEnfeites(0); } }
    if (troca.t >= .8) troca = null; else if (!troca.feito) return; }
  // controle
  let ix = 0, iy = 0;
  const tk = evento ? {} : teclas;   // durante os eventos do fim do rio o barco nao rema
  if (tk.arrowleft || tk.a) ix--; if (tk.arrowright || tk.d) ix++;
  if (tk.arrowup || tk.w) iy--; if (tk.arrowdown || tk.s) iy++;
  const remando = !!(ix || iy);
  if (remando) {
    const n = Math.hypot(ix, iy); ix /= n; iy /= n;
    // 2026-12-08 ('quando eu viro ele some e reaparece; tem que girar em tempo real'): o barco GIRA passando pelas 8 direcoes
    // (frente, diagonal, lado...) ate apontar para onde o jogador quer; nada de esmaecer um desenho no outro
    const alvoA = Math.atan2(iy, ix); sincAng();
    // 2026-12-08 ('gira muito estranho, muito rapido, sem fluidez'): o giro tem VELOCIDADE ANGULAR com aceleracao e freio
    // (comeca devagar, embala e freia chegando no rumo), no maximo ~150 graus por segundo
    const dA = difAng(alvoA, barco.ang), wAlvo = Math.sign(dA) * Math.min(GIRO_MAX, Math.sqrt(2 * GIRO_AC * Math.abs(dA)));
    barco.w = (barco.w || 0) + Math.max(-GIRO_AC * dt, Math.min(GIRO_AC * dt, wAlvo - (barco.w || 0)));
    const novoA = barco.ang + (Math.abs(dA) < .004 && Math.abs(barco.w) < .3 ? dA : barco.w * dt), nd = dirDoAng(novoA);
    giraPara(novoA); barco.dir = nd;
    barco.rema += dt / .9; barco.semRemo = 0;   // uma remada a cada 0,9 s
    const q = Math.floor(barco.rema * 6) % 6, forca = 1 + .22 * Math.sin(barco.rema * Math.PI * 2 - 1);   // empurra o tempo todo, um pouco mais na puxada (sem tranco)
    // empurra para onde a PROA aponta (nao de lado): virando, o barco descreve uma curva; de costas para o rumo, quase nao anda
    const fr = Math.max(.15, Math.cos(difAng(alvoA, barco.ang)));
    barco.vx += Math.cos(barco.ang) * ACEL * forca * fr * dt; barco.vy += Math.sin(barco.ang) * ACEL * forca * fr * dt;
    const D12 = folha12(barco.dir)[0], q12 = Math.floor(barco.rema * 12) % 12;   // folha de 12 quadros (2026-12-08): a pa entra no quadro 5 e sai no 10
    const entra = D12 ? q12 === 4 && barco.remaQ12 !== 4 : q === 1 && barco.remaQ !== 1, sai = D12 ? q12 === 9 && barco.remaQ12 !== 9 : q === 4 && barco.remaQ !== 4;
    barco.remaQ12 = q12;
    if (entra) {   // a pa entra na agua: respingo e som
      const P = ({ baixo: [-34, 30], esquerda: [-6, 34], direita: [6, 34], cima: [36, 22], baixo_esq: [-20, 32], baixo_dir: [20, 32], cima_esq: [24, 26], cima_dir: [-24, 26] }[barco.dir] || [0, 30]).map(v => v * KB() * 1.6);
      if (NOVO()) { const pp = pontoPa(); if (pp) SPL.push({ x: pp[0], y: pp[1], t: 0, flip: pp[2] }); } else fx(1, barco.x + P[0], barco.y + P[1], .55, .55);
      som(Math.random() < .5 ? 'rio_remo_1' : 'rio_remo_2', .75, true);
    }
    if (sai) som('rio_splash_peq', .22, true);   // a pa saindo da agua: um pinguinho
    barco.remaQ = q;
  } else { barco.remaQ = -1; barco.semRemo = (barco.semRemo || 0) + dt; barco.w = (barco.w || 0) * Math.exp(-6 * dt);
    if (barco.ang != null && ANG_DIR[barco.dir] != null) {   // parado: endireita devagar para a direcao das 8 mais perto (ela tem o desenho parado)
      let alvo = barco.dir, bd = 9; if (PRINC.indexOf(alvo) < 0) for (const d of PRINC) { if (d.indexOf('_') > 0 && !folha12(d)[0]) continue; const x = Math.abs(difAng(barco.ang, ANG_DIR[d])); if (x < bd) { bd = x; alvo = d; } }
      giraPara(barco.ang + difAng(ANG_DIR[alvo], barco.ang) * Math.min(1, dt * 2.5)); barco.dir = dirDoAng(barco.ang); } }   // parado: endireita devagar
  const sp = Math.hypot(barco.vx, barco.vy); if (sp > VMAX) { barco.vx *= VMAX / sp; barco.vy *= VMAX / sp; }
  const k = Math.exp(-ATRITO * dt); barco.vx *= k; barco.vy *= k;
  const [cx, cy] = corrente(barco.x, barco.y);
  let nx = barco.x + (barco.vx + cx) * dt, ny = barco.y + (barco.vy + cy) * dt;
  if (!troca && ny > R.h - 62 && TR + 1 < TRECHOS.length && R.trechos[TR + 1]) troca = { t: 0, para: TR + 1, entra: 'cima' };
  else if (!troca && ny < 38 && TR > 0) troca = { t: 0, para: TR - 1, entra: 'baixo' };
  if (!troca && !fimAvisado && ny > R.h - 62 && !R.trechos[TR + 1]) { fimAvisado = true; avisa('Fim do trecho ' + (TR + 1) + '. O próximo trecho do rio vem na próxima parte!', 5); }
  ny = cl(ny, 30, R.h - 50);
  if (barcoCabe(nx, ny)) { barco.x = nx; barco.y = ny; }
  else {   // bateu na margem/pedra: acha o lado da parede (pontos do casco em terra) e DESLIZA ao longo dela, sem travar
    const forte = Math.hypot(barco.vx, barco.vy);
    let wx = 0, wy = 0; for (const [dx, dy] of cascoA(angDe())) if (!livreB(nx + dx, ny + dy)) { wx += dx; wy += dy; }
    const wn = Math.hypot(wx, wy) || 1; wx /= wn; wy /= wn;   // aponta para a parede
    const mx = nx - barco.x, my = ny - barco.y, contra = mx * wx + my * wy;
    const sx = barco.x + mx - wx * Math.max(0, contra) - wx * .6, sy = barco.y + my - wy * Math.max(0, contra) - wy * .6;   // tira o pedaco que entra na parede e afasta um pouquinho
    if (barcoCabe(sx, sy)) { barco.x = sx; barco.y = sy; }
    else if (barcoCabe(barco.x - wx * .8, barco.y - wy * .8)) { barco.x -= wx * .8; barco.y -= wy * .8; }
    else { const a = angDe(), b0 = bloqB(barco.x, barco.y, a);   // ja encostado (ex.: girou num canal apertado): qualquer passo que encoste MENOS vale -> nunca fica preso
      for (const [px, py] of [[nx, ny], [sx, sy], [barco.x - wx * 1.5, barco.y - wy * 1.5], [nx, barco.y], [barco.x, ny]]) if (bloqB(px, py, a) < b0 || (b0 > 0 && bloqB(px, py, a) === b0 && (px - barco.x) * wx + (py - barco.y) * wy < 0)) { barco.x = px; barco.y = py; break; } }
    const vc = barco.vx * wx + barco.vy * wy; if (vc > 0) { barco.vx -= wx * vc * 1.25; barco.vy -= wy * vc * 1.25; }
    if (forte > 55 && t - (barco.bateu || 0) > .5) { barco.bateu = t; fx(2, nx, ny + 10, .5, .45); som('rio_splash_grande', cl(forte / 220, .15, .7)); }
  }
  { const andou = Math.hypot(barco.x - (barco.ex == null ? barco.x : barco.ex), barco.y - (barco.ey == null ? barco.y : barco.ey)); barco.ex = barco.x; barco.ey = barco.y; if (andou < 40) contaEncontro(andou); }
  // coisas que boiam: descem com a correnteza, deslizam nas margens e nas pedras (nunca encalham de vez)
  for (const o of BOIA) {
    o.fase += dt;
    if (!o.ok) { o.ok = true; if (!cabeObj(o, o.x, o.y)) achaLugar(o); }   // comeca num lugar onde cabe inteiro na agua
    if (!o.m) continue;
    if (o.sub > 0) { o.sub -= dt; if (o.sub <= 0 && encostaBarco(o)) o.sub = .3; }   // embaixo da agua: so volta quando o barco saiu de cima
    const [fx_, fy_] = corrente(o.x, o.y), kk = 1 - Math.exp(-(o.t === 'tronco' ? .9 : .7) * dt);
    o.vx += (fx_ * .85 - o.vx) * kk; o.vy += (fy_ * .85 - o.vy) * kk; o.va *= Math.exp(-1.6 * dt);
    if (o.t === 'tronco') { o.va -= o.ang * .6 * dt; if (Math.abs(o.ang) > .7) { o.ang = Math.sign(o.ang) * .7; o.va *= -.2; } }   // gira so um pouco e volta a deitar
    moveObj(o, o.vx * dt, o.vy * dt, o.va * dt);
    if (o.y > R.h + 40 || o.y > R.h - 40 && !cabeObj(o, o.x, o.y + 20)) volta(o);
    const mv = Math.hypot(o.x - (o.px || o.x), o.y - (o.py || o.y)); o.px = o.x; o.py = o.y; o.par = mv < .05 ? (o.par || 0) + dt : 0;
    if (o.par > 12 && !naTela(o.x, o.y, 90)) volta(o);   // parado ha muito tempo fora da tela: volta a boiar la em cima
  }
  // barco x coisas que boiam: o barco EMPURRA (o objeto anda junto e desliza); se o objeto nao tem para onde ir, ele MERGULHA e o barco passa
  for (const o of BOIA) {
    if (o.sub > 0) continue;
    const [px, py, r] = maisPerto(o, barco.x, barco.y + 4);
    let dx = barco.x - px, dy = (barco.y + 4 - py) / .62;   // a vista e achatada: distancia na "agua"
    const d = Math.hypot(dx, dy), min = (forma(barco.dir) === 'lado' ? 40 : forma(barco.dir) === 'diag' ? 33 : 26) + r;
    if (d >= min || d < .01) { o.preso = 0; continue; }
    dx /= d; dy /= d; const pen = min - d, nyS = dy * .62;
    const rel = (barco.vx - o.vx) * -dx + (barco.vy - o.vy) * -nyS;   // velocidade de choque (barco indo contra o objeto)
    if (!o.m) {   // gelo grande: e parede (no barcoCabe); aqui so o barulho da batida
      if (rel > 55 && t - (o.som || 0) > .6) { o.som = t; som('rio_gelo_' + (1 + (Math.random() * 3 | 0)), cl(rel / 260, .12, .5)); fx(2, px, py, .5, .35); }
      continue;
    }
    // o objeto leva quase todo o empurrao (desliza na margem se precisar); o barco so desacelera um pouco
    const ax = o.x, ay = o.y;
    moveObj(o, -dx * pen * .9, -nyS * pen * .9, 0);
    const andou = Math.hypot(o.x - ax, o.y - ay);
    if (rel > 0) {
      const leve = o.t === 'tronco' ? 1 : o.t === 'gelo_p' ? .75 : .55;
      o.vx -= dx * rel * leve; o.vy -= nyS * rel * leve;   // sai andando para o lado, suave
      barco.vx += dx * rel * (1 - leve) * .7; barco.vy += nyS * rel * (1 - leve) * .7;
      if (o.t === 'tronco') { const off = (px - o.x) * Math.cos(o.ang) + (py - o.y) * Math.sin(o.ang); o.va += cl(-off * (dx * Math.sin(o.ang) - nyS * Math.cos(o.ang)) * rel * .00035, -.9, .9); }
      if (rel > 50 && t - (o.som || 0) > .5) { o.som = t; som(o.t === 'tronco' ? 'rio_madeira' : 'rio_gelo_' + (1 + (Math.random() * 3 | 0)), cl(rel / 240, .1, .5), true); fx(2, (px + barco.x) / 2, (py + barco.y) / 2 + 6, .45, .28); }
      else if (rel > 12 && t - (o.somE || 0) > 1.1) { o.somE = t; som('rio_empurra', .22, true); }
    }
    // nao saiu do lugar e o jogador continua remando contra: preso entre o objeto e a margem -> o objeto mergulha e o barco passa
    o.preso = andou < pen * .3 && remando ? (o.preso || 0) + dt : 0;
    if (o.preso > .45) mergulha(o);
  }
  // coisa x coisa (troncos e gelo se empurram e deslizam um no outro)
  for (let i = 0; i < BOIA.length; i++) for (let j = i + 1; j < BOIA.length; j++) {
    const a = BOIA[i], b = BOIA[j]; if ((!a.m && !b.m) || a.sub > 0 || b.sub > 0) continue;
    const [px, py, ra] = maisPerto(a, b.x, b.y), [qx, qy, rb] = maisPerto(b, px, py);
    let dx = qx - px, dy = (qy - py) / .62; const d = Math.hypot(dx, dy), min = ra + rb; if (d >= min || d < .01) continue;
    dx /= d; dy /= d; const pen = (min - d) * .5;
    if (a.m && b.m) { moveObj(a, -dx * pen, -dy * .62 * pen, 0); moveObj(b, dx * pen, dy * .62 * pen, 0); }
    else if (a.m) moveObj(a, -dx * pen * 2, -dy * .62 * pen * 2, 0); else moveObj(b, dx * pen * 2, dy * .62 * pen * 2, 0);
    const rel = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy * .62; if (rel > 0) { const ma = a.m || 1e9, mb2 = b.m || 1e9, jj = rel / (1 / ma + 1 / mb2);
      a.vx -= dx * jj / ma; a.vy -= dy * .62 * jj / ma; b.vx += dx * jj / mb2; b.vy += dy * .62 * jj / mb2; }
  }
  // esteira: espuma e marolinhas saindo da popa (fica bonita em qualquer direcao)
  { const sp = Math.hypot(barco.vx, barco.vy); barco.espuma = (barco.espuma || 0) + dt;
    if (sp > 28 && barco.espuma > .06) { barco.espuma = 0; const a = Math.atan2(barco.vy, barco.vx), lado_ = forma(barco.dir) === 'lado', atras = lado_ ? 62 : 8;   // de frente/de costas a espuma sai dos lados do casco (atras ela ficaria escondida pela vela)
      const bx = barco.x - Math.cos(a) * atras, by = barco.y + 12 - Math.sin(a) * atras * .62, lx = -Math.sin(a), ly = Math.cos(a) * .62;
      for (const lado of [-1, 1]) { const e = lado_ ? rnd(8, 20) : rnd(30, 40); FX.push({ lin: 3, x: bx + lx * lado * e, y: by + ly * lado * e, t: 0, dur: rnd(.9, 1.3), esc: rnd(.26, .36), ang: 0, al: Math.min(.95, sp / 115), some: true, vx: lx * lado * 14 - Math.cos(a) * 8, vy: ly * lado * 14 - Math.sin(a) * 5 }); } } }
  // esteira, brilhos, peixes, raposa, passaros
  if (NOVO()) passoAguaBarco(dt);
  for (const e of FX) { e.t += dt; if (e.vx) { e.x += e.vx * dt; e.y += e.vy * dt; } } for (let i = FX.length - 1; i >= 0; i--) if (FX[i].t >= FX[i].dur) FX.splice(i, 1);
  // AGUA VIVA A1 (ref/rio/agua_ondas.png): ondinhas com brilho espalhadas pela agua visivel; cada uma nasce, anda com a
  // correnteza por ~2 voltas da animacao e some (aparecendo de novo em outro lugar). Mais delas onde a agua e larga.
  // A2: riscos de correnteza: nascem onde a agua corre mais (canais estreitos e o meio do rio), viram para o lado da correnteza
  for (const o of CORR) { o.t += dt; if (o.t >= o.vida || !o.x) { let best = null, bf = 0;
      for (let k = 0; k < 6; k++) { const p = pontoAgua(40); if (!p) continue; const [cx, cy] = corrente(p[0], p[1]), f = Math.hypot(cx, cy) * (0.7 + Math.random() * .6); if (f > bf) { bf = f; best = p; } }
      if (best) { o.x = best[0]; o.y = best[1]; o.t = 0; o.vida = rnd(1.3, 2.2); o.esc = rnd(.8, 1.15); o.flip = Math.random() < .5; o.forca = bf; } else o.t = 0; continue; }
    const [cx, cy] = corrente(o.x, o.y); o.ang = Math.atan2(-cx, cy); o.x += cx * .9 * dt; o.y += cy * .9 * dt; }
  if (TR === 2) for (const o of BOLHAS) { o.t += dt; if (o.t >= o.vida || !o.x) { const p = pontoAgua(50); if (p) { o.x = p[0]; o.y = p[1]; o.t = 0; o.espera = rnd(0, 1.2); o.vida = o.espera + rnd(1.2, 1.6); o.esc = rnd(.75, 1.2); o.flip = Math.random() < .5; } else o.t = 0; continue; }
    if (o.t > o.espera && !o.som && Math.hypot(o.x - barco.x, o.y - barco.y) < 320 && t - bolhaSom > 1.4) { o.som = true; bolhaSom = t; som('novos/sapo_borbulha', .12, true); }
    if (o.t <= dt) o.som = false; }
  for (const o of ONDAS) { o.t += dt; if (o.t >= o.vida || !o.x) { const p = pontoAgua(0); if (p) { o.x = p[0]; o.y = p[1]; o.t = 0; o.vida = rnd(2.2, 3.6); o.esc = rnd(.75, 1.25); o.q0 = Math.floor(rnd(0, 8)); o.flip = Math.random() < .5; } else o.t = 0; continue; }
    const [cx, cy] = corrente(o.x, o.y); o.x += cx * .35 * dt; o.y += cy * .35 * dt; }
  for (const b of BRILHO) { b.t += dt / b.dur; if (b.t >= 1 || !b.x) { b.t = 0; b.dur = rnd(.8, 1.4); const p = pontoAgua(60); if (p) { b.x = p[0]; b.y = p[1]; } } }
  if (NOVO()) passoPeixes(dt);
  if (!NOVO()) { peixeT -= dt; if (peixeT <= 0) { peixeT = rnd(1.4, 3.6); const p = pontoAgua(130); if (p) PEIXE.push({ x: p[0], y: p[1], t: 0, tipo: CONF.peixes[(Math.random() * CONF.peixes.length) | 0], flip: Math.random() < .5 }); }
  for (let i = PEIXE.length - 1; i >= 0; i--) { const p = PEIXE[i]; const q0 = Math.floor(p.t / .11); p.t += dt; const q = Math.floor(p.t / .11);
    if (q0 < 6 && q >= 6) { fx(3, p.x + (p.flip ? -20 : 20), p.y + 6, .9, .45); const d = Math.hypot(p.x - barco.x, p.y - barco.y); som('rio_splash_peq', cl(.55 - d / 900, .05, .5), true); }
    if (q >= 8) PEIXE.splice(i, 1); } }   // (os peixes antigos que pulam: so nos trechos antigos)
  if (CONF.raposa) passoRaposa(dt);
  passoEnfeites(dt);
  avesT -= dt; if (avesT <= 0) { avesT = rnd(9, 17); const dir = Math.random() < .5 ? 1 : -1, y0 = cam.y - H / (2 * Z) + rnd(40, 200), x0 = dir > 0 ? cam.x - W / (2 * Z) - 40 : cam.x + W / (2 * Z) + 40;
    for (let k = 0; k < 3; k++) AVES.push({ x: x0 - dir * k * rnd(30, 55), y: y0 + rnd(-25, 25), dir, f: rnd(0, 6), v: rnd(105, 130) }); if (Math.random() < .7) som('rio_passaros', .35); }
  for (let i = AVES.length - 1; i >= 0; i--) { const a = AVES[i]; a.x += a.dir * a.v * dt; a.y += Math.sin(t * 2 + i) * 6 * dt; a.f += dt * 11; if (Math.abs(a.x - cam.x) > W / Z) AVES.splice(i, 1); }
  // o que da para usar (bau, cais)
  passoFimRio(dt);
  passoMarta(dt);
  perto = null;
  for (const b of BAUS) if (Math.hypot(b.x - barco.x, (b.y - barco.y) / .7) < 175) perto = { tipo: 'bau', b };   // encostar o barco na ilhota
  if (!perto && Math.hypot(CAIS.x - barco.x, CAIS.y - barco.y) < 95) perto = { tipo: 'cais' };
  if (avisoR) { avisoR.t -= dt; if (avisoR.t <= 0) avisoR = null; }
  // camera
  { const ax = foco ? foco.x : barco.x, ay = foco ? foco.y : barco.y + 30, v = foco ? 2 : 4; cam.x += (ax - cam.x) * Math.min(1, dt * v); cam.y += (ay - cam.y) * Math.min(1, dt * v); }
  cam.x = cl(cam.x, W / (2 * Z), R.w - W / (2 * Z)); cam.y = cl(cam.y, H / (2 * Z), R.h - H / (2 * Z));
}
// move o objeto; se bater na margem, DESLIZA ao longo dela (acha o lado da parede pelos pontos fora da agua)
function moveObj(o, mx, my, ma) {
  const a0 = o.ang; o.ang += ma;
  if (cabeObj(o, o.x + mx, o.y + my)) { o.x += mx; o.y += my; return true; }
  o.ang = a0;
  if (ma && cabeObj(o, o.x + mx, o.y + my)) { o.x += mx; o.y += my; o.va *= -.3; return true; }
  const n = normalParede(o, o.x + mx, o.y + my);
  if (n) { const c = mx * n[0] + my * n[1]; const sx = mx - n[0] * Math.max(0, c) - n[0] * .3, sy = my - n[1] * Math.max(0, c) - n[1] * .3;
    if (cabeObj(o, o.x + sx, o.y + sy)) { o.x += sx; o.y += sy; const vc = o.vx * n[0] + o.vy * n[1]; if (vc > 0) { o.vx -= n[0] * vc * 1.2; o.vy -= n[1] * vc * 1.2; } return true; } }
  if (cabeObj(o, o.x + mx, o.y)) { o.x += mx; o.vy *= .5; return true; }
  if (cabeObj(o, o.x, o.y + my)) { o.y += my; o.vx *= .5; return true; }
  o.vx *= .5; o.vy *= .5; return false;
}
function normalParede(o, x, y) {   // direcao (unitaria) de onde esta a parede em volta do objeto
  let wx = 0, wy = 0; const pts = [];
  if (o.t === 'tronco') { const c = Math.cos(o.ang), s = Math.sin(o.ang); for (const f of [-1, -.5, 0, .5, 1]) for (const l of [-1, 1]) pts.push([c * TRONCO_L * f - s * TRONCO_R * l, s * TRONCO_L * f + c * TRONCO_R * l + 4]); }
  else for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; pts.push([Math.cos(a) * o.r * .75, Math.sin(a) * o.r * .45 + 4]); }
  for (const [dx, dy] of pts) if (!agua(x + dx, y + dy)) { wx += dx; wy += dy; }
  const n = Math.hypot(wx, wy); return n ? [wx / n, wy / n] : null;
}
function encostaBarco(o) { const [px, py, r] = maisPerto(o, barco.x, barco.y + 4); return Math.hypot(barco.x - px, (barco.y + 4 - py) / .62) < (forma(barco.dir) === 'lado' ? 40 : forma(barco.dir) === 'diag' ? 33 : 26) + r + 6; }
function mergulha(o) { if (o.sub > 0) return; o.sub = 1.6; o.preso = 0; fx(2, o.x, o.y, .5, .4); fx(3, o.x, o.y + 6, .9, .5); som('rio_splash_peq', .45, true); }
function achaLugar(o) { for (let r = 4; r < 160; r += 4) for (let k = 0; k < 16; k++) { const x = o.x + Math.cos(k / 16 * 6.283) * r, y = o.y + Math.sin(k / 16 * 6.283) * r * .7; if (cabeObj(o, x, y)) { o.x = x; o.y = y; return; } } }
const naTela = (x, y, m) => Math.abs(x - cam.x) < W / (2 * Z) + (m || 0) && Math.abs(y - cam.y) < H / (2 * Z) + (m || 0);
function afunda(o) { fx(2, o.x, o.y, .6, .6); fx(3, o.x, o.y + 6, 1, .7); som('rio_splash_grande', .5); o.contato = 0; volta(o); }
function volta(o) {   // desceu o rio todo: volta a boiar la em cima (o rio nunca fica vazio)
  const V = CONF.volta; for (let k = 0; k < 30; k++) { const x = rnd(V[0], V[1]), y = rnd(V[2], V[3]); if (cabeObj(o, x, y) && Math.hypot(x - barco.x, y - barco.y) > 160) { o.x = x; o.y = y; o.vx = o.vy = o.va = 0; o.par = 0; o.ang = 0; return; } }
  o.x = o.x0; o.y = o.y0; o.vx = o.vy = 0;
}
function pontoAgua(longe) {   // um ponto de agua visivel na tela, longe do barco
  for (let k = 0; k < 25; k++) { const x = cam.x + rnd(-W / (2 * Z) + 30, W / (2 * Z) - 30), y = cam.y + rnd(-H / (2 * Z) + 30, H / (2 * Z) - 30);
    if (agua(x, y) && agua(x - 25, y) && agua(x + 25, y) && Math.hypot(x - barco.x, y - barco.y) > longe && !BOIA.some(o => Math.hypot(o.x - x, o.y - y) < 80)) return [x, y]; }
  return null;
}
function passoRaposa(dt) {
  const r = raposa; r.t += dt;
  if (r.est === 'sumida') { if ((r.sumida -= dt) <= 0) { r.est = 'anda'; r.x = r.a; r.dir = 1; r.t = 0; } return; }
  const d = Math.hypot(barco.x - r.x, barco.y - r.y);
  if (r.est !== 'corre' && d < 175) { r.est = 'corre'; r.t = 0; r.dir = barco.x > r.x ? -1 : 1; }
  if (r.est === 'anda') { r.x += r.dir * 34 * dt; if (r.x > r.b) r.dir = -1; if (r.x < r.a) r.dir = 1; if (d < 330) { r.est = 'olha'; r.t = 0; r.dir = barco.x > r.x ? 1 : -1; } }
  else if (r.est === 'olha') { r.dir = barco.x > r.x ? 1 : -1; if (d > 420) { r.est = 'anda'; r.t = 0; } }
  else if (r.est === 'corre') { r.x += r.dir * 150 * dt; if (r.x < -60 || r.x > 420) { r.est = 'sumida'; r.sumida = 18; } }
}

// ---------- BICHOS DE ENFEITE do trecho 2 (o degelo): patos, cervo, garca, sapo, libelulas e borboletas, a cachoeira ----------
// (pedido do usuario: 'deixa o trecho 2 limpo e enriquece com visual'). Cada um tem um jeito de reagir quando o barco chega perto.
const CACH = new Audio('assets/sfx/novos/cachoeira.mp3'); CACH.loop = true; CACH.volume = 0;
const ENF = { patos: null, cervo: null, garca: null, sapo: null, insetos: [] };
function montaEnfeites() {
  ENF.patos = { cx: 700, cy: 850, rx: 95, ry: 40, a: 0, est: 'nada', t: 0, mae: { x: 0, y: 0, vx: 0, vy: 0 }, filhos: [0, 1, 2].map(i => ({ x: 0, y: 0, vx: 0, vy: 0 })) };
  ENF.cervo = { x: 190, y: 702, x0: 190, dir: 1, est: 'bebe', t: 0 };
  ENF.garca = { x: 1236, y: 560, x0: 1236, y0: 560, est: 'espreita', t: 0, prox: rnd(5, 9) };
  ENF.sapo = { x: 402, y: 708, x0: 402, y0: 708, est: 'parado', t: 0, prox: rnd(4, 8) };
  ENF.insetos = [
    { lin: 0, cx: 560, cy: 470, r: 120, v: .9, f: 0 }, { lin: 0, cx: 840, cy: 300, r: 140, v: .7, f: 2 },
    { lin: 1, cx: 140, cy: 660, r: 50, v: .5, f: 1 }, { lin: 2, cx: 300, cy: 930, r: 45, v: .6, f: 3 },
    { lin: 1, cx: 1330, cy: 880, r: 55, v: .45, f: 4 }, { lin: 2, cx: 1370, cy: 640, r: 40, v: .55, f: 0 },
  ].map(o => Object.assign(o, { a: rnd(0, 6.28), x: o.cx, y: o.cy, vx: 0 }));
}
const pertoB = (x, y) => Math.hypot(barco.x - x, (barco.y - y) / .8);
function passoEnfeites(dt) {
  if (TR !== 1) { CACH.volume = 0; return; }
  if (!ENF.patos) montaEnfeites();
  if (comecou && CACH.paused) CACH.play().catch(() => {});
  CACH.volume = cl(.55 - Math.hypot(barco.x - 1135, barco.y - 420) / 1100, 0, .55);
  // patos (2026-11-21: 'sem massa e sem fisica'): cada pato tem corpo e velocidade. Eles nadam atras de um ponto (a fila em volta
  // da pata), FOGEM do barco quando ele chega perto e, se o barco encosta, sao EMPURRADOS (com respingo e um quac); nunca saem da agua.
  { const P = ENF.patos; P.t += dt;
    const nada = (o, tx, ty, raio, forca) => {
      let ax = (tx - o.x) * 1.6 - o.vx * 1.4, ay = (ty - o.y) * 1.6 - o.vy * 1.4;
      const dx = o.x - barco.x, dy = (o.y - barco.y - 4) / .62, d = Math.hypot(dx, dy) || 1;
      if (d < 150) { const k = (150 - d) * forca; ax += dx / d * k; ay += dy / d * k * .62; }   // foge do barco
      o.vx += ax * dt; o.vy += ay * dt; const sp = Math.hypot(o.vx, o.vy); if (sp > 160) { o.vx *= 160 / sp; o.vy *= 160 / sp; }
      if (d < raio) {   // encostou: o barco empurra (o pato leva o empurrao todo)
        const pen = raio - d; o.x += dx / d * pen; o.y += dy / d * pen * .62;
        o.vx += dx / d * 90 + barco.vx * .6; o.vy += dy / d * 55 + barco.vy * .6;
        if (t - (o.bateu || 0) > .9) { o.bateu = t; fx(1, o.x, o.y + 4, .5, .3); som('novos/pato', .45, true); } }
      const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt;
      if (agua(nx, ny + 4)) { o.x = nx; o.y = ny; } else if (agua(nx, o.y + 4)) { o.x = nx; o.vy *= -.4; } else if (agua(o.x, ny + 4)) { o.y = ny; o.vx *= -.4; } else { o.vx *= -.4; o.vy *= -.4; }
      if (Math.hypot(o.vx, o.vy) > 70 && t - (o.esp || 0) > .35) { o.esp = t; FX.push({ lin: 3, x: o.x, y: o.y + 6, t: 0, dur: .7, esc: .12, ang: 0, al: .6, some: true }); }
    };
    if (!P.ok) { P.ok = true; P.mae.vy = 0; P.mae.x = P.cx + P.rx; P.mae.y = P.cy; P.filhos.forEach((f, i) => { f.vy = 0; f.x = P.mae.x - 30 * (i + 1); f.y = P.cy; }); }
    if (P.est === 'nada') {
      P.a += dt * .32; nada(P.mae, P.cx + Math.cos(P.a) * P.rx, P.cy + Math.sin(P.a) * P.ry, 40, 2.2);
      if (pertoB(P.mae.x, P.mae.y) < 95) { P.est = 'voa'; P.t = 0; som('novos/pato', .6); }
    } else if (P.est === 'voa') { P.mae.x -= 150 * dt; P.mae.y -= 70 * dt; P.mae.vx = -1;
      if (P.t > 15 && pertoB(P.cx, P.cy) > 380) { P.est = 'nada'; P.t = 0; P.mae.x = P.cx - P.rx - 120; P.mae.y = P.cy; P.mae.vx = P.mae.vy = 0; } }
    P.filhos.forEach((f, i) => {   // os patinhos seguem a mae (ou o lugar dela) em fila; sozinhos, ficam juntinhos e fogem mais
      const lider = i === 0 ? (P.est === 'nada' ? P.mae : { x: P.cx, y: P.cy }) : P.filhos[i - 1], ang = Math.atan2(lider.vy || 0, lider.vx || 1);
      nada(f, lider.x - Math.cos(ang) * 26, lider.y - Math.sin(ang) * 16, 30, P.est === 'nada' ? 3 : 4.5); });
  }
  // cervo: bebe na beira; barco perto -> levanta a cabeca e olha; mais perto -> foge para o mato; volta depois
  { const C = ENF.cervo; C.t += dt; const d = pertoB(C.x, C.y);
    if (C.est === 'bebe' && d < 360) { C.est = 'alerta'; C.t = 0; }
    else if (C.est === 'alerta' && d < 230) { C.est = 'corre'; C.t = 0; som('novos/cervo', .55); }
    else if (C.est === 'alerta' && d > 460) { C.est = 'bebe'; C.t = 0; }
    else if (C.est === 'corre') { C.x -= 170 * dt; if (C.x < -120) { C.est = 'sumido'; C.t = 0; } }
    else if (C.est === 'sumido' && C.t > 25 && d > 500) { C.est = 'bebe'; C.t = 0; C.x = C.x0; } }
  // garca: espreita, de vez em quando pesca um peixinho; barco perto -> voa embora; volta depois
  { const G = ENF.garca; G.t += dt; const d = pertoB(G.x, G.y);
    if ((G.est === 'espreita' || G.est === 'pesca') && d < 250) { G.est = 'voa'; G.t = 0; som('novos/garca', .5); }
    else if (G.est === 'espreita' && G.t > G.prox) { G.est = 'pesca'; G.t = 0; }
    else if (G.est === 'pesca' && G.t > 6 / 5) { G.est = 'espreita'; G.t = 0; G.prox = rnd(6, 11); }
    else if (G.est === 'voa') { if (G.t > .5) { G.x += 140 * dt; G.y -= 75 * dt; } if (G.y < -150) { G.est = 'sumida'; G.t = 0; } }
    else if (G.est === 'sumida' && G.t > 30 && d > 520) { G.est = 'espreita'; G.t = 0; G.x = G.x0; G.y = G.y0; }
    if (G.est === 'pesca' && G.t > .2 && !G.pegou) { G.pegou = true; fx(1, G.x + 40, G.y + 6, .5, .3); } if (G.est !== 'pesca') G.pegou = false; }
  // sapo: coaxa (som quando o barco esta por perto), pega mosca; barco perto -> pula na agua; volta depois
  { const S = ENF.sapo; S.t += dt; const d = pertoB(S.x, S.y);
    if ((S.est === 'parado' || S.est === 'mosca') && d < 175) { S.est = 'pula'; S.t = 0; }
    else if (S.est === 'parado' && S.t > S.prox) { S.est = 'mosca'; S.t = 0; }
    else if (S.est === 'mosca' && S.t > 1) { S.est = 'parado'; S.t = 0; S.prox = rnd(5, 9); }
    else if (S.est === 'pula') { S.x += 60 * dt; if (S.t > .75) { S.est = 'sumido'; S.t = 0; fx(3, S.x + 10, S.y + 8, .9, .3); som('rio_splash_peq', .35, true); } }
    else if (S.est === 'sumido' && S.t > 15 && d > 400) { S.est = 'parado'; S.t = 0; S.x = S.x0; }
    if (S.est === 'parado') { const q = Math.floor(S.t * 3) % 6; if (q === 3 && S.ultQ !== 3 && d < 650 && Math.random() < .5) som('novos/sapo', cl(.4 - d / 1800, .05, .35)); S.ultQ = q; } }
  // libelulas e borboletas: voam em volta de um ponto (as libelulas rasantes na agua, as borboletas nas flores)
  for (const o of ENF.insetos) { o.a += dt * o.v; o.f += dt * (o.lin === 0 ? 18 : 8);
    const x = o.cx + Math.cos(o.a) * o.r + Math.sin(o.a * 2.3) * o.r * .3, y = o.cy + Math.sin(o.a * 1.4) * o.r * .45; o.vx = x - o.x; o.x = x; o.y = y; }
}
function desenhosEnfeites() {   // [y, desenha] para ordenar por profundidade com o barco
  if (TR !== 1 || !ENF.patos) return [];
  const L = [], P = ENF.patos;
  L.push([P.mae.y, () => { if (P.est === 'voa') { const q = P.t < .45 ? Math.min(2, Math.floor(P.t / .15)) : 3 + Math.floor(P.t * 9) % 3; quadro(F.patos, 2, q, P.mae.x, P.mae.y - 18, 1, true); }
    else quadro(F.patos, 0, Math.floor(P.t * 5) % 6, P.mae.x, P.mae.y - 14, 1, P.mae.vx < 0); }]);
  P.filhos.forEach((f, i) => L.push([f.y, () => quadro(F.patos, 1, Math.floor(P.t * 7 + i * 2) % 6, f.x, f.y - 10, 1, f.vx < 0)]));
  const C = ENF.cervo;
  if (C.est !== 'sumido') L.push([C.y, () => { let lin = 0, q;
    if (C.est === 'bebe') q = C.t < .75 ? Math.floor(C.t / .25) : 2 + Math.floor((C.t - .75) * 2.5) % 4;
    else if (C.est === 'alerta') { lin = 1; q = Math.min(2, Math.floor(C.t * 4)); }
    else { lin = 2; q = Math.floor(C.t * 11) % 6; }
    quadro(F.cervo, lin, q, C.x, C.y - 60, 1, C.est === 'corre'); }]);
  const G = ENF.garca;
  if (G.est !== 'sumida') L.push([G.y, () => { let lin = 0, q;
    if (G.est === 'espreita') q = Math.floor(G.t * 1.6) % 6;
    else if (G.est === 'pesca') { lin = 1; q = Math.min(5, Math.floor(G.t * 5)); }
    else { lin = 2; q = G.t < .5 ? Math.min(2, Math.floor(G.t / .17)) : 3 + Math.floor(G.t * 8) % 3; }
    quadro(F.garca, lin, q, G.x, G.y - 50, 1); }]);
  const S = ENF.sapo;
  if (S.est !== 'sumido') L.push([S.y, () => { let lin = 0, q;
    if (S.est === 'parado') q = Math.floor(S.t * 3) % 6; else if (S.est === 'mosca') { lin = 1; q = Math.min(5, Math.floor(S.t * 6)); } else { lin = 2; q = Math.min(5, Math.floor(S.t * 8)); }
    quadro(F.sapo, lin, q, S.x, S.y - 16, 1); }]);
  return L;
}
function desenhaCachoeira() {   // a agua animada COBRINDO a cachoeira pintada (2026-11-21: 'da para ver o sprite parado por baixo'):
  // o desenho do quadro (caixa 3..193 x 2..211 da celula) e esticado ate a caixa da pintada no mapa, espelhado (o degrau de cima e o da direita)
  if (TR !== 1) return; const f = F.cachoeira; if (!f.i.complete) return; const i = Math.floor(t * 8) % 6, q = i % 3, lin = Math.floor(i / 3);
  const bx0 = 1015, by0 = 330, bx1 = 1245, by1 = 505, kx = (bx1 - bx0) / 190, ky = (by1 - by0) / 209;
  const [sx, sy] = tela(bx1 + 3 * kx, by0 - 2 * ky);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(-1, 1); ctx.drawImage(f.i, q * f.fw, lin * f.fh, f.fw, f.fh, 0, 0, f.fw * kx * Z, f.fh * ky * Z); ctx.restore();
}
function desenhaInsetos() { if (TR !== 1 || !ENF.patos) return; for (const o of ENF.insetos) quadro(F.insetos, o.lin, Math.floor(o.f) % 6, o.x, o.y, 1, o.vx < 0); }

// ---------- desenho ----------
const cam = { x: barco.x, y: barco.y };
const tela = (x, y) => [W / 2 + (x - cam.x) * Z, H / 2 + (y - cam.y) * Z];
// BARCO (2026-12-08): desenhado UMA vez, direto da folha, com suavizacao de alta qualidade (a 'grade de pixel' que reduzia
// duas vezes estragou a qualidade e fazia tremer: o barco andava de 2 em 2 px e a agua deslizava). Posicao no pixel inteiro
// da tela, como o mapa (que e desenhado sem suavizar), para os dois andarem juntos
function quadroBarco(f, lin, q, x, y, esc, flip, al, kx, ax) {
  if (!f.i.complete) return; let [sx, sy] = tela(x, y); const w = f.fw * esc * Z * HD * (kx || 1), h = f.fh * esc * Z * HD;
  if (kx && ax != null) { const [px] = tela(ax, 0); sx = px + (sx - px) * kx; }   // estreita/alarga em volta do barco
  const X = Math.round(sx * HD - w / 2), Y = Math.round(sy * HD - h / 2);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (al != null) ctx.globalAlpha = al;
  if (flip) { ctx.translate(X + w, Y); ctx.scale(-1, 1); ctx.drawImage(f.i, q * f.fw, lin * f.fh, f.fw, f.fh, 0, 0, w, h); }
  else ctx.drawImage(f.i, q * f.fw, lin * f.fh, f.fw, f.fh, X, Y, w, h);
  ctx.restore();
  // LABORATORIO DO BARCO (tools/lab_barco.mjs): guarda o que foi desenhado em cada quadro (folha, quadro, posicao na tela,
  // tamanho, espelho) + a posicao do mapa na tela e do barco no mundo -> o lab mede tamanho, saltos e tremor
  if (window.__LABLOG) { const [mx, my] = tela(0, 0); window.__LABLOG.push([f.nome, lin, q, X, Y, w, h, flip ? 1 : 0, mx * HD, my * HD, barco.x, barco.y, barco.dir, +barco.ang.toFixed(4), performance.now()].concat(window.__LABKE || [])); window.__LABKE = null; } }
function quadro(f, lin, q, x, y, esc, flip, al, ang) {   // desenha o quadro (lin,q) da folha f centrado em (x,y) do mundo
  if (!f.i.complete) return; const [sx, sy] = tela(x, y), w = f.fw * (esc || 1) * Z, h = f.fh * (esc || 1) * Z;
  ctx.save(); ctx.translate(sx, sy); if (ang) ctx.rotate(ang); if (flip) ctx.scale(-1, 1); if (al != null) ctx.globalAlpha = al;
  ctx.drawImage(f.i, q * f.fw, lin * f.fh, f.fw, f.fh, -w / 2, -h / 2, w, h); ctx.restore();
}
// A3: os pontos de ESPUMA de cada trecho: agua com terra logo ACIMA (o pe de uma pedra, de uma ilha ou da margem, do lado
// de baixo, que e o que aparece no angulo do mapa). Achados na mascara da agua, um a cada ~40 px de beira.
const ESPUMAS = [];
function espumasDe(n) { if (ESPUMAS[n]) return ESPUMAS[n]; const A = AGUAS[n]; if (!A) return [];
  const ag = (x, y) => x >= 0 && y >= 0 && x < TW(n) && y < TH(n) && A[y * TW(n) + x], r = [];
  for (let y = 40; y < TH(n) - 20; y += 10) for (let x = 20; x < TW(n) - 20; x += 10)
    if (ag(x, y) && ag(x, y + 10) && !ag(x, y - 12) && !ag(x, y - 22) && ag(x - 12, y) && ag(x + 12, y) && !r.some(p => Math.abs(p.x - x) < 40 && Math.abs(p.y - y) < 24))
      r.push({ x, y: y + 2, f: Math.random() * 8, v: rnd(5, 8), e: rnd(.8, 1.15), flip: Math.random() < .5 });
  return ESPUMAS[n] = r; }
// A4: VAPOR no trecho 3: em cima das colunas de vapor pintadas no mapa (achadas pela cor), das 3 pocas termais das margens
// e de alguns pontos da agua quente. [x, y da base, escala]
const VAPORES = { 2: [[1161, 555, 1.1], [608, 240, 1.1], [563, 448, 1], [924, 176, .9], [452, 602, .9], [178, 400, 1.2], [1195, 282, 1.2], [200, 1030, 1.1],
  [700, 560, .8], [1000, 640, .75], [480, 700, .8], [650, 700, .75], [1080, 420, .7]].map(([x, y, e], i) => ({ x, y, e, f: i * 1.7, v: rnd(4.5, 6.5), flip: i % 2 === 1 })) };
// A5: as 3 POCAS TERMAIS do trecho 3 (achadas pela cor turquesa no mapa): [x, y, largura]
const POCAS = { 2: [[1181, 298, 81], [167, 416, 81], [188, 1044, 68]].map(([x, y, w], i) => ({ x, y, e: w / 82, f: i * 2.3 })) };
// A7: CORREDEIRAS na entrada de cada trecho: a primeira faixa de agua la em cima (no trecho 1, logo abaixo da ponte),
// coberta de ponta a ponta por corredeiras lado a lado, em 2 fileiras (a de cima mais forte)
const CORREDEIRAS = [];
function corredeirasDe(n) { if (CORREDEIRAS[n]) return CORREDEIRAS[n]; const A = AGUAS[n], fc = F.corredeira; if (!A || !fc) return [];
  const ag = (x, y) => x >= 0 && y >= 0 && x < TW(n) && y < TH(n) && A[y * TW(n) + x], r = [], larg = fc.fw * .62;
  const y00 = R.trechos[n].novo ? 76 : n === 0 ? 256 : 14; let y0 = y00; while (y0 < 200 + y00) { let tem = 0; for (let x = 0; x < TW(n); x += 8) if (ag(x, y0)) tem++; if (tem > 6) break; y0 += 4; }
  [[y0 + 16, 1, .95], [y0 + 46, .8, .6]].forEach(([y, e, al], fila) => { let x = 0;
    while (x < TW(n)) { if (!ag(x, y)) { x += 6; continue; } let b = x; while (b < TW(n) && ag(b + 6, y)) b += 6;
      const nPecas = Math.max(1, Math.round((b - x) / larg)); for (let k = 0; k < nPecas; k++) r.push({ x: x + (k + .5) * (b - x) / nPecas, y, e: e * Math.min(1.15, (b - x) / nPecas / larg), al, f: Math.random() * 8, flip: (k + fila) % 2 === 1 });
      x = b + 6; } });
  return CORREDEIRAS[n] = r; }
const TERRAS = [];   // por trecho: o mapa so com a terra (a agua fica transparente), feito uma vez quando o mapa e a mascara carregam
function terraDe(n) { if (TERRAS[n] !== undefined) return TERRAS[n]; const M = MAPAS[n], A = AGUAS[n]; if (!M || !M.complete || !A) return null;
  const c = document.createElement('canvas'); c.width = TW(n); c.height = TH(n); const g = c.getContext('2d'); g.drawImage(M, 0, 0, TW(n), TH(n));
  const im = g.getImageData(0, 0, TW(n), TH(n)), d = im.data; for (let i = 0; i < A.length; i++) if (A[i]) d[i * 4 + 3] = 0; g.putImageData(im, 0, 0);
  return TERRAS[n] = c; }
setTimeout(function preparaTerras() { let falta = false; for (let n = 0; n < R.trechos.length; n++) if (!TERRAS[n] && !terraDe(n)) falta = true; if (falta) setTimeout(preparaTerras, 500); }, 1500);
// ---------- 2026-12-08: a AGUA DO BARCO no trecho novo (ref/rio2/agua_barco.png, folha 'aguab' 4x8) ----------
// linha 0 = a proa rasgando a agua (V), 1 = a esteira, 2 = o remo entrando, 3 = ondulacoes. As folhas apontam para CIMA.
const ANG_DIR = { baixo: Math.PI / 2, cima: -Math.PI / 2, esquerda: Math.PI, direita: 0, baixo_esq: Math.PI * .75, baixo_dir: Math.PI * .25, cima_esq: -Math.PI * .75, cima_dir: -Math.PI * .25 };
const P8 = Math.PI / 8, GIRO_MAX = 2.6, GIRO_AC = 7;   // os angulos do meio (16 direcoes)
Object.assign(ANG_DIR, { m1_esq: 5 * P8, m1_dir: 3 * P8, m2_esq: 7 * P8, m2_dir: P8, m3_esq: -7 * P8, m3_dir: -P8, m4_esq: -5 * P8, m4_dir: -3 * P8 });
const PRINC = ['baixo', 'cima', 'esquerda', 'direita', 'baixo_esq', 'baixo_dir', 'cima_esq', 'cima_dir'];   // as 8 que tem desenho parado
const SPL = [], ANEIS = [];
const difAng = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
function dirDoAng(a) { let best = 'baixo', bd = 9; for (const d in ANG_DIR) { if (d.indexOf('_') > 0 && !folha12(d)[0]) continue; const x = Math.abs(difAng(a, ANG_DIR[d])); if (x < bd) { bd = x; best = d; } } return best; }
// RAMPA DE TAMANHO DO GIRO (2026-12-08, lab do barco): R.giro_r[i] = quanto o barco da folha i+1 da volta parece maior que
// o da folha i. Perto da troca, a folha atual cresce/encolhe ate o meio-termo entre as duas -> o tamanho nunca salta
const GIRO_ESQ = ['baixo', 'm1_esq', 'baixo_esq', 'm2_esq', 'esquerda', 'm3_esq', 'cima_esq', 'm4_esq', 'cima'];
const GIRO_DIR = ['baixo', 'm1_dir', 'baixo_dir', 'm2_dir', 'direita', 'm3_dir', 'cima_dir', 'm4_dir', 'cima'];
function rampaGiro(d) { const G = R.giro_r; if (!G || barco.ang == null || ANG_DIR[d] == null) return 1;
  const dif = difAng(barco.ang, ANG_DIR[d]), t = cl(Math.abs(dif) / (P8 / 2), 0, 1); if (t < .02) return 1;
  let L = GIRO_ESQ.indexOf(d) >= 0 ? GIRO_ESQ : GIRO_DIR, i = L.indexOf(d);
  if (d === 'baixo' || d === 'cima') L = (d === 'baixo' ? dif > 0 : dif < 0) ? GIRO_ESQ : GIRO_DIR;   // de que lado ele esta virando
  const vEsq = L[i + 1] && Math.abs(difAng(barco.ang, ANG_DIR[L[i + 1]])) < Math.abs(difAng(barco.ang, ANG_DIR[L[i - 1] || L[i + 1]])) || !L[i - 1];
  const r = vEsq ? G[i] : 1 / G[i - 1], u = t * t * (3 - 2 * t);   // curva em S: comeca e termina sem tranco (linear dava um 'bico' = tremor na curva)
  return r ? Math.pow(r, u / 2) : 1; }
function sincAng() { if (barco.ang == null || Math.abs(difAng(barco.ang, ANG_DIR[barco.dir])) > Math.PI / 4 + .02) barco.ang = ANG_DIR[barco.dir]; }   // outra parte do codigo pos o barco numa direcao
// onde a pa do remo toca a agua em cada folha de 12 quadros (fracao do quadro: x da esquerda, y de cima), no quadro 5
const PALA = { b_meio_1: [.68, .86], b_meio_2: [.74, .95], b_meio_3: [.71, .96], b_meio_4: [.36, .95], b_baixo: [.1, .83], b_cima: [.85, .88], b_esquerda: [.69, .97], b_diag_baixo: [.66, .82], b_diag_cima: [.45, .9] };
function pontoPa() { const [f, esp] = folha12(barco.dir); if (!f) return null; const nome = Object.keys(F).find(k => F[k] === f), fr = PALA[nome]; if (!fr) return null;
  const e = barco.esc, fx_ = esp ? 1 - fr[0] : fr[0], hx = f.hx != null ? (esp ? f.fw - f.hx : f.hx) : f.fw / 2, hy = f.hy != null ? f.hy : f.fh * .75;
  return [barco.x + (fx_ * f.fw - hx) * e, barco.y - 14 * KB() * 1.6 + (fr[1] * f.fh - hy) * e, esp]; }
function passoAguaBarco(dt) {
  for (const s of SPL) s.t += dt; for (let i = SPL.length - 1; i >= 0; i--) if (SPL[i].t > .9) SPL.splice(i, 1);
  for (const a of ANEIS) a.t += dt; for (let i = ANEIS.length - 1; i >= 0; i--) if (ANEIS[i].t > 1.6) ANEIS.splice(i, 1);
  barco.anelT = (barco.anelT || 0) - dt;   // parado, o barco balanca e solta aneis devagar em volta do casco
  if (barco.anelT <= 0 && Math.hypot(barco.vx, barco.vy) < 25) { barco.anelT = rnd(1.1, 1.8); const k = KB() * 1.6; ANEIS.push({ x: barco.x + rnd(-40, 40) * k, y: barco.y + rnd(-4, 10) * k, t: 0, e: rnd(.7, 1) }); }
  // RASTRO (2026-12-08: 'o efeito de tras passa por cima de pedra, parece colado'): o barco DEIXA marolas na agua por onde
  // passou -- duas fileiras saindo dos lados da popa e se abrindo (o V de verdade fica desenhado pelo caminho, inclusive
  // nas curvas); cada marola fica onde nasceu, cresce e some. Cortadas pela mascara da agua (nunca em cima de pedra).
  // velocidade REAL do barco (remo + correnteza): parado e levado pela agua ele tambem rasga a agua (2026-12-08)
  if (barco.px != null && dt > 0) { const ax = (barco.x - barco.px) / dt, ay = (barco.y - barco.py) / dt, kk = Math.min(1, dt * 8);
    if (Math.hypot(ax, ay) < 600) { barco.mvx = (barco.mvx || 0) + (ax - (barco.mvx || 0)) * kk; barco.mvy = (barco.mvy || 0) + (ay - (barco.mvy || 0)) * kk; } }
  barco.px = barco.x; barco.py = barco.y;
  for (const m of RASTRO) { m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vx *= 1 - dt * 1.2; m.vy *= 1 - dt * 1.2; }
  for (let i = RASTRO.length - 1; i >= 0; i--) if (RASTRO[i].t > RASTRO[i].vida) RASTRO.splice(i, 1);
  const sp = Math.hypot(barco.mvx || 0, barco.mvy || 0); barco.rastroT = (barco.rastroT || 0) - dt;
  if (sp > 14 && barco.rastroT <= 0) { barco.rastroT = sp < 60 ? .11 : .075; const k = KB() * 1.6, a = Math.atan2(barco.mvy, barco.mvx), c = Math.cos(a), s_ = Math.sin(a), f = Math.min(1, sp / 120);
    const [hx, hy] = cascoC(), px = hx - c * 70 * k, py = hy - s_ * 36 * k, lx = -s_, ly = c;
    for (const lado of [-1, 1]) RASTRO.push({ x: px + lx * lado * 16 * k, y: py + ly * lado * 9 * k, vx: lx * lado * 22 * f, vy: ly * lado * 13 * f, t: 0, vida: 1.5, e: .45 * k, al: .3 + .55 * f });
    // trilha de espuma branca (a esteira da folha, pequena) que fica no caminho e vai abrindo: segue as curvas do barco
    RASTRO.push({ x: px, y: py, vx: 0, vy: 0, t: 0, vida: 1.4, e: .38 * k, al: .8 * f + .25, trilha: true, ang: a + Math.PI / 2, q0: Math.floor(Math.random() * 8) });
  }
}
const RASTRO = [];
// centro do casco na tela do mundo (o mesmo ponto em que o desenho do barco fica preso)
const cascoC = () => [barco.x, barco.y - 14 * KB() * 1.6];
function desenhaAguaBarco() { const f = F.aguab, M = mascaraDe(TR); if (!f || !M) return;
  if (!OFF.barco) { OFF.barco = document.createElement('canvas'); OFF.barco.width = W; OFF.barco.height = H; }
  const g = OFF.barco.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  // rastro: marolas (aneis da folha) crescendo e sumindo onde o barco passou
  for (const m of RASTRO) { const k = m.t / m.vida;
    if (m.trilha) quadroEm(g, f, 1, (m.q0 + Math.floor(m.t * 8)) % 8, m.x, m.y, m.e * (1 + k * 1.1), m.al * Math.min(1, k * 10) * (1 - k) * (1 - k), m.ang);
    else quadroEm(g, f, 3, Math.min(7, 1 + Math.floor(k * 7)), m.x, m.y, m.e * (1 + k * 1.3), Math.min(1, m.al * 1.5) * Math.min(1, k * 8) * (1 - k * k), 0); }
  // proa: o V na frente do casco, preso ao angulo REAL do barco (gira junto, sem pular na troca de desenho)
  const sp = Math.hypot(barco.mvx || 0, barco.mvy || 0), forca = Math.min(1, Math.max(0, (sp - 12) / 100));
  if (forca > .02) { const k = KB() * 1.6, a = barco.ang != null ? barco.ang : ANG_DIR[barco.dir], c = Math.cos(a), s = Math.sin(a), [hx, hy] = cascoC();
    const px = hx + c * 78 * k, py = hy + 6 * k + s * 40 * k, fq = Math.floor(t * 10) % 8, e = .9 * k;
    quadroEm(g, f, 0, fq, px - c * f.fh * e * .2, py - s * f.fh * e * .2, e * (.8 + .4 * forca), Math.min(.85, forca * 1.2), a + Math.PI / 2); }
  for (const a2 of ANEIS) quadroEm(g, f, 3, Math.min(7, Math.floor(a2.t / 1.6 * 8)), a2.x, a2.y, a2.e * KB() * 1.6 * .8, .7, 0);
  for (const sp2 of SPL) { g.save(); const [sx, sy] = tela(sp2.x, sp2.y); g.translate(sx, sy); if (sp2.flip) g.scale(-1, 1); g.translate(-sx, -sy);
    quadroEm(g, f, 2, Math.min(7, Math.floor(sp2.t / .9 * 8)), sp2.x, sp2.y, .8 * KB() * 1.6, 1, 0); g.restore(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; const [mx, my] = tela(0, 0); g.drawImage(M, mx, my, R.w * Z, R.h * Z);
  ctx.drawImage(OFF.barco, 0, 0); }
// ---------- W1 (2026-12-08): AS CAUSTICAS, a rede de luz do sol tremendo no fundo da agua cristalina ----------
// Duas camadas da textura que emenda (folha 'caust', 8 quadros) em tamanhos e velocidades diferentes, uma passando por
// cima da outra (o cruzamento das duas e o que faz a luz parecer viva); trocam de quadro misturando (sem piscar);
// so onde e agua (mascara do trecho) e somadas com 'lighter' por cima do fundo.
const TEX_T = {}, OFF = {}, MASC = [];
function mascaraDe(n) { if (MASC[n]) return MASC[n]; const A = AGUAS[n]; if (!A) return null;
  const c = document.createElement('canvas'); c.width = TW(n); c.height = TH(n); const g = c.getContext('2d'), im = g.createImageData(c.width, c.height);
  for (let i = 0; i < A.length; i++) if (A[i]) im.data[i * 4 + 3] = 255; g.putImageData(im, 0, 0); return MASC[n] = c; }
const CAMADAS = [{ s: 1.55, vx: 5, vy: 16, al: .55, r: 2.2, f0: 0 }, { s: 2.15, vx: -8, vy: 10, al: .4, r: 1.6, f0: 3 }];
// W2 (2026-12-08): a SUPERFICIE (brilhos do sol e ondinhas) desce mais rapido que a luz do fundo, como a correnteza
const SUPERF = [{ s: 1.15, vx: 3, vy: 34, al: .45, r: 3, f0: 0 }, { s: 1.7, vx: -5, vy: 24, al: .22, r: 2.2, f0: 5 }];
function camadaAgua(nome, camadas, alF) { const f = F[nome]; if (!f || !f.i.complete) return; const M = mascaraDe(TR); if (!M) return;
  const n = f.lin * f.col;
  if (!TEX_T[nome]) { TEX_T[nome] = []; for (let q = 0; q < n; q++) { const c = document.createElement('canvas'); c.width = f.fw; c.height = f.fh;
    c.getContext('2d').drawImage(f.i, (q % f.col) * f.fw, Math.floor(q / f.col) * f.fh, f.fw, f.fh, 0, 0, f.fw, f.fh); TEX_T[nome].push(ctx.createPattern(c, 'repeat')); } }
  const T = TEX_T[nome];
  if (!OFF[nome]) { OFF[nome] = document.createElement('canvas'); OFF[nome].width = W; OFF[nome].height = H; }
  const g = OFF[nome].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (const L of camadas) { const fr = t * L.r + L.f0, q = Math.floor(fr) % n, k = fr - Math.floor(fr), ox = t * L.vx, oy = t * L.vy;
    g.setTransform(Z * L.s, 0, 0, Z * L.s, W / 2 + (ox - cam.x) * Z, H / 2 + (oy - cam.y) * Z);
    const x0 = (cam.x - ox - W / Z) / L.s, y0 = (cam.y - oy - H / Z) / L.s, w = 2 * W / Z / L.s, h = 2 * H / Z / L.s;
    g.globalAlpha = L.al * (1 - k); g.fillStyle = T[q]; g.fillRect(x0, y0, w, h);
    g.globalAlpha = L.al * k; g.fillStyle = T[(q + 1) % n]; g.fillRect(x0, y0, w, h); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in';
  const [mx, my] = tela(0, 0); g.drawImage(M, mx, my, R.w * Z, R.h * Z);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alF; ctx.drawImage(OFF[nome], 0, 0); ctx.restore(); }
function desenhaCausticas() { camadaAgua('caust', CAMADAS, .9); }
// W3 (2026-12-08): ESPUMA viva -- anel em volta de cada pedra/ilhota e faixas que lambem a margem (folha espuma.png).
// Desenhada numa tela a parte e cortada pela mascara da agua: a parte do anel que cai em cima da pedra some sozinha.
const ESP_FASE = [];
function quadroEm(g, f, lin, q, x, y, esc, al, ang) { if (!f.i.complete) return; const [sx, sy] = tela(x, y), w = f.fw * esc * Z, h = f.fh * esc * Z;
  g.save(); g.translate(sx, sy); if (ang) g.rotate(ang); g.globalAlpha = al; g.drawImage(f.i, q * f.fw, lin * f.fh, f.fw, f.fh, -w / 2, -h / 2, w, h); g.restore(); }
function desenhaEspuma() { const A = F.esp_anel, B = F.esp_marg, T = R.trechos[TR]; if (!A || !B || !T.ilhas) return; const M = mascaraDe(TR); if (!M) return;
  if (!OFF.esp) { OFF.esp = document.createElement('canvas'); OFF.esp.width = W; OFF.esp.height = H; }
  const g = OFF.esp.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  T.ilhas.forEach(([x, y, w], i) => { const lw = Math.min(w, 180) * 1.12, e = lw / (A.fw * .92), fr = t * 6 + i * 2.7, q = Math.floor(fr) % 8;
    if (!naTela(x, y, lw)) return; quadroEm(g, A, q >> 2, q & 3, x, y - A.fh * e * .2, e, .9); });
  T.margens.forEach(([x, y, a], i) => { if (!naTela(x, y, 90)) return; const fr = t * 5 + i * 1.9, q = Math.floor(fr) % 8;
    quadroEm(g, B, q >> 2, q & 3, x, y, .46, .6, a); });
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; const [mx, my] = tela(0, 0); g.drawImage(M, mx, my, R.w * Z, R.h * Z);
  ctx.save(); ctx.globalAlpha = .9; ctx.drawImage(OFF.esp, 0, 0); ctx.restore(); }
function desenha() {
  ctx.fillStyle = '#081224'; ctx.fillRect(0, 0, W, H);
  { const M = MAPAS[TR]; if (M.complete) { const [x0, y0] = tela(0, 0); ctx.drawImage(M, Math.round(x0 * HD) / HD, Math.round(y0 * HD) / HD, R.w * Z, R.h * Z); } }
  if (NOVO()) desenhaPeixes();   // no fundo: a luz das causticas e a superficie passam por cima deles
  if (NOVO()) desenhaCausticas();
  desenhaCachoeira();
  // brilhos na agua
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (!NOVO()) for (const b of BRILHO) if (b.x) quadro(F.fx, 4, Math.min(5, Math.floor(b.t * 6)), b.x, b.y, .5, false, .8);
  if (F.poca) for (const p of POCAS[TR] || []) if (naTela(p.x, p.y, 60)) { const q = Math.floor(p.f + t * 5) % 8; quadro(F.poca, q >> 2, q & 3, p.x, p.y + 2, p.e, false, .75); }
  if (!NOVO()) if (F.corredeira) for (const p of corredeirasDe(TR)) if (naTela(p.x, p.y, 120)) { const q = Math.floor(p.f + t * 7) % 8; quadro(F.corredeira, q >> 2, q & 3, p.x, p.y, p.e, p.flip, p.al); }
  if (!NOVO()) if (F.espuma) for (const p of espumasDe(TR)) if (naTela(p.x, p.y, 60)) { const q = Math.floor(p.f + t * p.v) % 8; quadro(F.espuma, q >> 2, q & 3, p.x, p.y, p.e, p.flip, .8); }
  if (F.bolhas && TR === 2) for (const o of BOLHAS) if (o.x && o.t > o.espera) { const k = (o.t - o.espera) / (o.vida - o.espera || 1), q = Math.min(7, Math.floor(k * 8)); quadro(F.bolhas, q >> 2, q & 3, o.x, o.y, o.esc, o.flip, .9); }
  if (!NOVO()) if (F.corrente) for (const o of CORR) if (o.x) { const k = o.t / o.vida, al = Math.min(1, k * 5, (1 - k) * 4) * Math.min(.9, .35 + (o.forca || 0) / 70), q = Math.min(7, Math.floor(k * 8));
    quadro(F.corrente, q >> 2, q & 3, o.x, o.y, o.esc, o.flip, al, o.ang || 0); }
  if (!NOVO()) if (F.ondas) for (const o of ONDAS) if (o.x) { const k = o.t / o.vida, al = Math.min(1, k * 4, (1 - k) * 4) * .85;
    const q = (o.q0 + Math.floor(o.t * 6)) % 8; quadro(F.ondas, q >> 2, q & 3, o.x, o.y, o.esc, o.flip, al); }
  ctx.restore();
  // a esteira (espuma da popa) vem embaixo do barco
  if (NOVO()) camadaAgua('superf', SUPERF, .7);
  if (NOVO()) desenhaEspuma();   // superficie por cima do fundo (e dos peixes, quando vierem)
  if (NOVO()) desenhaAguaBarco();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (!NOVO()) for (const e of FX) if (e.some) quadro(F.fx, e.lin, Math.min(5, Math.floor(e.t / e.dur * 6)), e.x, e.y, e.esc, false, e.al * (1 - e.t / e.dur));
  ctx.restore();
  // o que boia + o barco, por profundidade
  const L = BOIA.map(o => [o.y, () => {
    const f = F.flut, bob = Math.sin(o.fase * 1.7) * 1.4 + (o.sub > 0 ? 7 : 0), q = 0, al = o.sub > 0 ? .32 : null, bal = Math.sin(o.fase * 1.3) * .025;
    if (o.t === 'tronco') { const D = .42; if (Math.abs(o.ang) < D / 2) quadro(f, 0, q, o.x, o.y + bob, 1, false, al, o.ang + bal);
      else if (o.ang > 0) quadro(f, 1, q, o.x, o.y + bob, 1, false, al, o.ang - D + bal); else quadro(f, 1, q, o.x, o.y + bob, 1, true, al, o.ang + D + bal); }
    else quadro(f, TIPO[o.t][0], q, o.x, o.y + bob, 1, false, al, o.m ? bal * .6 : 0);
  }]);
  L.push([barco.y, () => {
    const r = DIR[barco.dir] != null ? DIR[barco.dir] : 0, bob = Math.sin(t * 2.4) * 1.6;
    // TAMANHO FIXO do barco (2026-11-21: 'mantenha esse tamanho fixo, sem ficar aumentando e diminuindo'): um pouco menor que a
    // folha, para caber nos canais estreitos do rio (antes ele encolhia so nos estreitos)
    barco.esc = ESC_BARCO * KB();
    const FB = F.rema2 || F.rema;   // o barco novo (mundo novo): o fundo do casco fica um pouco abaixo de barco.y
    const yB = barco.y + (F.rema2 ? 20 * KB() - FB.fh * barco.esc / 2 : -48 * barco.esc) + bob, qB = barco.remaQ >= 0 ? barco.remaQ : 0, inc = Math.sin(t * 1.9) * .012;
    sincAng();
    // VIRADA LISA (2026-12-08: 'quando eu viro ainda pula pixel'): cada desenho inclina pelo angulo que falta ate o angulo
    // REAL do barco (assim os dois desenhos apontam para o mesmo lado na hora da troca) e, na troca, o desenho antigo fica
    // embaixo, inteiro, enquanto o novo aparece por cima em 0,16 s (nunca fica transparente, nao some)
    const modo = barco.remaQ < 0 && (barco.semRemo || 0) > .3 ? 'p' : 'b';
    const vis = barco.dir + '|' + (folhaP(barco.dir)[0] ? modo : 'b');   // troca de direcao OU de remando/parado: sobrepoe rapido
    if (barco.dirVis !== vis) { barco.dirAnt = barco.dirVis; barco.trocaV = t; barco.dirVis = vis; }
    const q12 = barco.remaQ >= 0 ? Math.floor(barco.rema * 12) % 12 : 0;
    // PARADO (2026-12-08: 'se eu nao remo nao tem movimentacao nenhuma deles'): solto o remo por 0,3 s, entra a folha de
    // descanso daquela direcao (respiram, olham em volta, o porquinho mexe as orelhas), se ela ja existir
    const um = (d, al, md) => { const [fp, espP] = md === 'p' ? folhaP(d) : [null, false]; const [f12, esp] = fp ? [fp, espP] : folha12(d), qq = fp ? Math.floor(t * 3.4) % 12 : q12;   /* parado: 3,4 quadros/s (a 7 o Jux virava a cabeca rapido demais, usuario 2026-12-08) */   // folha de 12 quadros daquela direcao (se ja existir); senao a rema2 (6 quadros)
      if (f12) { const e = barco.esc, hx = f12.hx != null ? (esp ? f12.fw - f12.hx : f12.hx) : f12.fw / 2, hy = f12.hy != null ? f12.hy : f12.fh * .75;
        // o CENTRO DO CASCO fica sempre no mesmo ponto (barco.y - 14): ao trocar de folha o barco nao pula (2026-12-08)
        const cx = barco.x - (hx - f12.fw / 2) * e, cy0 = barco.y - 14 * KB() * 1.6 + bob, cy = cy0 - (hy - f12.fh / 2) * e;
        // 2026-12-08 ('uma animacao maior que a outra, pulando pixel'): SEM girar o desenho e COM suavizacao (o jogo desenha
        // tudo sem suavizar; no barco, que e reduzido, isso fazia sumir/duplicar linhas de pixel a cada quadro)
        // (testado 2026-12-08: estreitar/alargar o desenho entre as folhas para 'girar aos poucos' PIOROU os saltos no lab)
        const ke = rampaGiro(d), e2 = e * ke;   // rampa de tamanho perto da troca (R.giro_r, tools/cut_rio.py)
        if (window.__LABLOG) { const [px_, py_] = tela(barco.x, cy0); window.__LABKE = [ke, px_ * HD, py_ * HD]; }   // so o laboratorio
        quadroBarco(f12, qq >> 2, qq & 3, barco.x - (barco.x - cx) * ke, cy0 + (cy - cy0) * ke, e2, esp, al); }
      else quadro(FB, DIR[d] != null ? DIR[d] : 0, qB, barco.x, yB, barco.esc, false, al, inc); };
    // troca de folha NA HORA: as folhas tem o mesmo tamanho (mastro) e encaixam (ENCAIXE no cut_rio); qualquer mistura de
    // duas folhas mostrava 'dois barcos' (testado 2026-12-08: dissolver em 0,09 s ainda mostra dois porcos)
    um(barco.dir, null, modo);
  }]);
  L.push(...desenhosEnfeites());
  L.push(...desenhoTartarok());
  L.push(...desenhoMarta());
  for (const f of FRENTES[TR] || []) L.push([f.base, () => { if (!f.i.complete) return; const [sx, sy] = tela(f.x, f.y), w = f.i.width * Z, h = f.i.height * Z;
    const atras = barco.y < f.base && barco.x > f.x - 40 && barco.x < f.x + f.i.width + 40 && barco.y > f.y - 20;   // o barco embaixo da copa: ela fica meio transparente
    ctx.save(); ctx.globalAlpha = atras ? .55 : 1; ctx.drawImage(f.i, sx, sy, w, h); ctx.restore(); }]);
  L.sort((a, b) => a[0] - b[0]); for (const [, f] of L) f();
  // o vapor sobe por cima de tudo (passa na frente do barco), leve e meio transparente
  if (F.vapor) for (const v of VAPORES[TR] || []) if (naTela(v.x, v.y, 140)) { const q = Math.floor(v.f + t * v.v) % 8, fh = F.vapor.fh * v.e;
    quadro(F.vapor, q >> 2, q & 3, v.x, v.y - fh / 2 + 6, v.e, v.flip, .55); }
  // TERRA NA FRENTE DO BARCO (2026-11-21: 'nesse lado esta estreito, o barco passa por cima das pedras'): o casco cabe na agua,
  // mas o desenho do barco e mais largo. A terra e as pedras que ficam ABAIXO da linha d'agua do barco (mais perto da camera,
  // no angulo do mapa) sao redesenhadas por cima dele: ele passa POR TRAS das pedras em vez de por cima.
  { const T = terraDe(TR); if (T && !troca) { const kk = KB() * 1.6, x0 = Math.round(barco.x - 96 * kk), y0 = Math.round(barco.y + 14 * kk), w = Math.round(192 * kk), h = Math.round(46 * kk), [sx, sy] = tela(x0, y0);
    ctx.drawImage(T, x0, y0, w, h, sx, sy, w * Z, h * Z); } }
  // efeitos (respingos, splash, marola)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (!NOVO()) for (const e of FX) if (!e.some) quadro(F.fx, e.lin, Math.min(5, Math.floor(e.t / e.dur * 6)), e.x, e.y, e.esc, false, e.al, e.ang);
  ctx.restore();
  // peixes
  if (!NOVO()) for (const p of PEIXE) quadro(F.peixes, p.tipo, Math.min(7, Math.floor(p.t / .11)), p.x, p.y - 14, 1, p.flip);
  // raposa
  { const r = raposa; if (CONF.raposa && r.est !== 'sumida') { let lin = 0, q = Math.floor(r.t * 8) % 6;
    if (r.est === 'olha') { lin = 1; q = Math.min(5, Math.floor(r.t * 2.2)); if (q === 5) q = 3 + Math.floor(t * 1.2) % 3; }
    else if (r.est === 'corre') { lin = 2; q = Math.floor(r.t * 14) % 6; }
    quadro(F.bichos, lin, q, r.x, r.y - 20, 1, r.dir < 0); } }
  // passaros
  if (!NOVO()) for (const a of AVES) quadro(F.bichos, 3, Math.floor(a.f) % 6, a.x, a.y, .7, a.dir < 0);
  desenhaInsetos();
  // textos
  if (perto && !(typeof uiAberto === 'function' && uiAberto()) && !(typeof fala !== 'undefined' && fala)) { const txt = perto.tipo === 'bau' ? (pego(perto.b.id) ? 'Baú vazio' : 'ENTER: abrir o baú') : CAIS.tipo === 'vila' ? 'ENTER: descer do barco (voltar para a vila)' : CAIS.tipo === 'porto' ? 'ENTER: atracar no Porto de Cinzas' : 'ENTER: falar com a Marta (loja e salvar o jogo)';
    const p = perto.tipo === 'bau' ? perto.b : CAIS, [sx, sy] = tela(p.x, p.y - 60); faixa(txt, sx, sy); }
  if (avisoR) faixa(avisoR.txt, W / 2, H - 46, '#ffe27a');
  if (lutando) { lutando.t += 1 / 60; const k = Math.min(1, lutando.t / .9); ctx.fillStyle = 'rgba(190,230,255,' + (k < .3 ? k / .3 * .7 : .7 * (1 - (k - .3) / .7)) + ')'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(3,6,14,' + Math.max(0, (k - .35) / .65) + ')'; ctx.fillRect(0, 0, W, H); faixa('Algo se mexe embaixo do barco!', W / 2, H / 2, '#ffe27a', Math.min(1, k * 3)); }
  if (troca) { const a = Math.max(0, Math.min(1, troca.t < .35 ? troca.t / .35 : (.8 - troca.t) / .45)), cor = troca.para === 2 || TR === 2 ? '235,215,200' : '215,235,248';
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(' + cor + ',' + a + ')'); g.addColorStop(.5, 'rgba(' + cor + ',' + Math.min(1, a * 1.08) + ')'); g.addColorStop(1, 'rgba(' + cor + ',' + a + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (nomeTrecho) { const k = t - nomeTrecho.t0, al = k < .6 ? k / .6 : k > 3 ? Math.max(0, (3.6 - k) / .6) : 1; if (k > 3.6) nomeTrecho = null;
    else faixa(['Trecho 1 — O rio de gelo', 'Trecho 2 — O degelo', 'Trecho 3 — As águas quentes'][nomeTrecho.n] || '', W / 2, 62, '#bff4ff', al); }
  desenhaEscolhaR();
  if (typeof desenhaFalaRio === 'function' && !FILME.on) desenhaFalaRio();   // a caixa de conversa (igual a da vila)
  if (typeof uiDesenha === 'function' && !FILME.on) uiDesenha();   // o menu da vila (M) e a loja da Marta
  if (t < 7 && !(typeof uiAberto === 'function' && uiAberto()) && !(typeof fala !== 'undefined' && fala)) faixa('Setas / WASD: remar · a correnteza leva rio abaixo · encoste nos troncos para abrir caminho', W / 2, 26, '#bff4ff', Math.min(1, (7 - t) / 1.5));
}
function faixa(txt, x, y, cor, al) {
  ctx.save(); ctx.globalAlpha = al == null ? 1 : al; ctx.font = 'bold 15px "Trebuchet MS",sans-serif'; const w = ctx.measureText(txt).width + 24;
  ctx.fillStyle = 'rgba(6,14,30,.82)'; ctx.fillRect(x - w / 2, y - 16, w, 26); ctx.strokeStyle = 'rgba(127,214,245,.6)'; ctx.strokeRect(x - w / 2 + .5, y - 15.5, w - 1, 25);
  ctx.fillStyle = cor || '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, x, y + 2); ctx.restore();
}

// ---------- laco ----------
let ultimo = performance.now();
function frame(agora) {
  const dt = Math.min(.05, Math.max(0, (agora - ultimo) / 1000)); ultimo = agora;
  ctx.setTransform(HD, 0, 0, HD, 0, 0);
  if (filmeQuadro(dt)) { requestAnimationFrame(frame); return; }
  if (typeof uiPasso === 'function') uiPasso(dt);
  if (AGUA) passo(dt);
  desenha();
  requestAnimationFrame(frame);
}
window.__rio = { barco, get BOIA() { return BOIA; }, frame, passo, desenha, teclas, agua, cam, entraTrecho, get TR() { return TR; } };
let PRONTO = false;
function preDecodifica() { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
  return Promise.all([...MAPAS, ...Object.values(F).map(f => f.i)].map(im => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { try { g.drawImage(im, 0, 0, 64, 64); } catch (e) {} }))); }
(function espera() { if (!PRONTO && AGUAS.length === R.trechos.length && AGUAS.every(Boolean) && MAPAS.every(m => m.complete) && Object.values(F).every(f => f.i.complete)) { PRONTO = true; preDecodifica().then(() => espera()); return; }
  if (PRONTO && AGUAS.every(Boolean) && MAPAS.every(m => m.complete)) {
  { const G = typeof JOGO === 'object' && JOGO.rio; const n = G && R.trechos[G.trecho] ? G.trecho : 0; montaTrecho(n);
    if (G && R.trechos[G.trecho] && barcoCabe(G.x, G.y, 'baixo')) { barco.x = G.x; barco.y = G.y; } else { barco.x = CONF.inicio[0]; barco.y = CONF.inicio[1]; } cam.x = barco.x; cam.y = barco.y; aoCarregarFimRio(); } document.getElementById('carregando').style.display = 'none'; requestAnimationFrame(frame); } else setTimeout(espera, 80); })();
