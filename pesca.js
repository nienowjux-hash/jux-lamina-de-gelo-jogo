/* PESCA NO LAGO, NO PRÓPRIO MAPA (PLANO_ATIVIDADES.md parte 4; refeito 2026-12-05, pedido: "nao gostei do sistema, esta meio confuso
   e faltou o som da linha, da agua etc; quero o boneco de fato pescando, nao abrir uma janela").
   ENTER no buraco no gelo (margem sul do lago grande, Trilha 2): o Jux senta no banquinho e pesca ALI, no mapa (folha ref/pesca/jux_pesca.png).
   1) LANÇA: a linha vai (whoosh) e a boia cai na água (plop). A água mexe embaixo do gelo (som em loop baixo).
   2) ESPERA: às vezes o peixe só belisca (ploc-ploc, sem "!"). Uma hora ele MORDE: "!" em cima do Jux + respingo.
   3) ENTER na hora (1 s). Apertou antes: o peixe se assusta e a espera recomeça (sem castigo).
   4) PUXA: aperte ENTER várias vezes. Cada aperto gira o molinete (catraca) e enche a barrinha em cima do Jux; o peixe puxa de volta
      (peixe raro puxa mais forte). Cheia = PEGOU (ergue o peixe e guarda no balde). Vazia ou 7 s = ESCAPOU (ele bufa).
   5) Continua pescando sozinho. Setas ou ESC: levanta e sai.
   Sons: PESCA_SONS (assets/sfx/novos/pesca_*) + whoosh e respingos do rio. Peixes (ITENS) em jogo.js. */
'use strict';
const PESCA_PONTO = {trilha2: {x: 475, y: 408, r: 42}};   // longe do brilho t_lago (361,400): o balao dele aparecia em cima do Jux pescando
// [id, chance, força do peixe (0-1)]
const PEIXES_LUGAR = {trilha2: [['peixe_gelo', 55, .15], ['truta_prata', 28, .3], ['salmao_neve', 12, .45], ['enguia_azul', 4, .62], ['lucio_anciao', 1, .8]]};
const PESCA_K = .125;                       // escala da folha no mapa (o Jux sentado do tamanho do Jux do mapa)
const PESCA_BURACO = [256, 345, 176, 58];   // o buraco no gelo dentro da celula da folha (quadro 7: sem boia, sem respingo)
const PESCA_CENTRO = [344, 374];            // o meio do buraco na celula: fica em cima do ponto do mapa
const PESCA_BANCO = [150, 362];             // o banquinho na celula: onde o Jux "esta" enquanto pesca
const PM = {on: false};                      // estado da pesca no mapa
let PESCA_S = null;
function pescaSom(n, v) {
  if (!PESCA_S && typeof arq === 'function') {const a = x => arq('assets/sfx/novos/' + x);
    PESCA_S = {molinete: a('pesca_molinete'), boia: a('pesca_boia'), belisca: a('pesca_belisca'), agua: a('pesca_agua'), linha: a('pesca_linha'), whoosh: a('whoosh'),
      splash: a('pesca_escapa'), splashG: a('pesca_peixe')}; PESCA_S.agua.loop = true;}
  if (!PESCA_S || !PESCA_S[n]) return;
  if (n === 'agua') {try {PESCA_S.agua.volume = Math.max(0, Math.min(1, v * ((typeof VOL === 'object' && VOL.sfx != null) ? VOL.sfx : 1))); PESCA_S.agua.currentTime = 0; PESCA_S.agua.play().catch(() => {});} catch (e) {} return;}
  som(PESCA_S[n], v);
}
function pescaAguaPara() {if (PESCA_S && PESCA_S.agua) try {PESCA_S.agua.pause();} catch (e) {}}
if (typeof NOMES === 'object') NOMES.pesca = 'Buraco no gelo (pescar)';
const pescaIv = setInterval(() => {
  if (typeof V !== 'object' || !V.pontos || typeof REGIAO === 'undefined') return; clearInterval(pescaIv);
  if (typeof NOMES === 'object') NOMES.pesca = 'Buraco no gelo (pescar)';
  const P = PESCA_PONTO[REGIAO]; if (P && !V.pontos.some(p => p.id === 'pesca')) V.pontos.push({id: 'pesca', x: P.x, y: P.y, r: P.r});
}, 200);
// ARTE (ref/pesca/jux_pesca.png -> tools/cut_pesca.py -> pesca_jux.js), carregada so nas paginas com lago de pesca
let PESCA_IMG = null, PESCA_PEDIU = false;
function pescaFolha() {
  if (window.JUX_PESCA) {if (!PESCA_IMG) {PESCA_IMG = new Image(); PESCA_IMG.src = window.JUX_PESCA.atlas;} return PESCA_IMG.complete && PESCA_IMG.naturalWidth ? PESCA_IMG : null;}
  if (!PESCA_PEDIU) {PESCA_PEDIU = true; const s = document.createElement('script'); s.src = 'pesca_jux.js?v=pj2'; document.head.appendChild(s);}
  return null;
}
// TUTORIAL (tutorial.js): o cartão aparece na 1ª pesca; enquanto ele está aberto a pesca espera (window.__tut)
if (typeof TUTS === 'object') TUTS.pesca = {t: 'Pescando no gelo', l: ['Espere a boia. Às vezes o peixe só BELISCA: não puxe ainda!',
  'Apareceu o "!" em cima do Jux? Ele MORDEU: ENTER na hora!',
  'Depois aperte ENTER sem parar para puxar até a barrinha encher. Peixe raro puxa mais forte.', 'Setas ou ESC: o Jux levanta e para de pescar.']};
// tamanho (cm) e peso (kg) de cada peixe: [cm min, cm max, kg min, kg max]. Peixe grande é mais raro (sorte sobe a chance).
const FAIXA_PEIXE = {peixe_gelo: [12, 26, .08, .45], truta_prata: [25, 52, .4, 2.2], salmao_neve: [45, 88, 1.5, 7.5], enguia_azul: [55, 125, .6, 3.4], lucio_anciao: [95, 145, 8, 22]};
function medePeixe(id) {const F = FAIXA_PEIXE[id] || [10, 30, .1, 1], r = Math.pow(Math.random(), 1.7), cm = F[0] + (F[1] - F[0]) * r;
  const kg = (F[2] + (F[3] - F[2]) * Math.pow(r, 1.25)) * (.92 + Math.random() * .16); return {cm: Math.round(cm), kg: Math.round(kg * (kg < 1 ? 100 : 10)) / (kg < 1 ? 100 : 10)};}
const fmtKg = kg => String(kg).replace('.', ',') + ' kg';
function sorteiaPeixe() {const L = PEIXES_LUGAR[REGIAO] || PEIXES_LUGAR.trilha2, tot = L.reduce((s, p) => s + p[1], 0); let r = Math.random() * tot;
  for (const p of L) {if ((r -= p[1]) < 0) return p;} return L[0];}
const novaEspera = () => 3 + Math.random() * 5;
function pescaLanca() {pescaSom('whoosh', .55); setTimeout(() => {if (PM.on) pescaSom('boia', .7);}, 450);}
// começa: o Jux vai para o banquinho, o boneco normal some e aparece o da folha
function abrePesca() {
  const P = PESCA_PONTO[REGIAO]; if (!P) return;
  if (typeof tutMostra === 'function') tutMostra('pesca');   // 1ª vez: o cartão explicando (a pesca espera ele fechar)
  Object.assign(PM, {on: true, fase: 'lanca', t: 0, espera: novaEspera(), belis: 1 + Math.floor(Math.random() * 2), barra: 0, peixe: null, msg: '', msgT: 0, ult: 0, treme: 0});
  hero.alvo = null; hero.pontoAlvo = null; hero.colhe = true; hero.olha = 'direita';
  {const pt = V.pontos.find(q => q.id === 'pesca'); if (pt) {PM.r0 = pt.r; pt.r = 0;}}   // pescando: o ponto do buraco some (sem o balao em cima do Jux)
  if (typeof teclas === 'object') for (const k in teclas) teclas[k] = false;
  pescaLanca(); setTimeout(() => {if (PM.on) pescaSom('agua', .28);}, 500);
}
function fechaPesca() {if (!PM.on) return; PM.on = false; hero.colhe = false; {const pt = V.pontos.find(q => q.id === 'pesca'); if (pt && PM.r0) pt.r = PM.r0;} pescaAguaPara(); const P = PESCA_PONTO[REGIAO]; if (P) {hero.x = P.x - 34; hero.y = P.y + 4;} som(SOM.ui_mover, .35);}
// teclas enquanto pesca (vila_menu.js uiTecla chama isto antes de tudo)
function teclaPescaMapa(k) {
  if (!PM.on) return false;
  if (PM.carta && ['escape', 'backspace'].includes(k)) {PM.carta = null; PM.t = 1.3; return true;}
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's', 'escape', 'backspace'].includes(k)) {if (PM.fase !== 'puxa' && !PM.carta) fechaPesca(); return true;}
  if (k === 'm' || k === 'i' || k === 'tab') {fechaPesca(); return false;}   // o menu abre normalmente
  if (!(k === 'enter' || k === ' ' || k === 'e')) return true;
  if (PM.fase === 'espera') {PM.msg = 'Cedo demais… o peixe se assustou.'; PM.msgT = 1.6; PM.espera = PM.t + novaEspera(); pescaSom('linha', .4); return true;}
  if (PM.fase === 'morde') {const [id, , f] = sorteiaPeixe(); Object.assign(PM, {fase: 'puxa', t: 0, peixe: id, forca: f, barra: .3, ultMol: -1}); pescaSom('linha', .6); pescaSom('molinete', .7); return true;}
  if (PM.carta) {if (PM.carta.t > .5) {PM.carta = null; PM.t = 1.3; som(SOM.ui_mover, .4);} return true;}   // fecha o cartao do peixe
  if (PM.fase === 'puxa') {PM.puxao = .18; PM.ciclo = (PM.ciclo || 0) + 1; PM.barra = Math.min(1, PM.barra + .085); if (PM.barra > .99) PM.barra = 1; if (PM.t - PM.ultMol > .22) {PM.ultMol = PM.t; pescaSom('molinete', .55);} return true;}
  return true;
}
function passoPescaMapa(dt) {
  if (!PM.on) return; if (window.__tut) return;   // o cartão do tutorial aberto: tudo espera
  if (PM.carta) {PM.carta.t += dt; passoGotas(dt); return;}   // o cartão do peixe aberto: espera o ENTER
  PM.t += dt; if (PM.puxao > 0) PM.puxao -= dt; passoGotas(dt); if (PM.msgT > 0) PM.msgT -= dt; if (PM.treme > 0) PM.treme -= dt;
  const P = PESCA_PONTO[REGIAO]; if (P) {hero.x = P.x + (PESCA_BANCO[0] - PESCA_CENTRO[0]) * PESCA_K; hero.y = P.y + (PESCA_BANCO[1] - PESCA_CENTRO[1]) * PESCA_K; hero.colhe = true;}
  if (PM.fase === 'lanca' && PM.t > .7) {PM.fase = 'espera'; PM.t = 0;}
  else if (PM.fase === 'espera') {
    if (PM.belis > 0 && PM.t > PM.espera * (.3 + .25 * (2 - PM.belis))) {PM.belis--; pescaSom('belisca', .55); PM.treme = .4;}
    if (PM.t >= PM.espera) {PM.fase = 'morde'; PM.t = 0; pescaSom('splash', .6); pescaSom('belisca', .7);}}
  else if (PM.fase === 'morde' && PM.t > 1.1) {PM.fase = 'espera'; PM.t = 0; PM.espera = novaEspera(); PM.belis = 1; PM.msg = 'Demorou… ele levou a isca. Já tem outra no anzol.'; PM.msgT = 2;}
  else if (PM.fase === 'puxa') {
    if (Math.random() < dt * 2.2) pescaSom('linha', .25);
    if (PM.barra < .995) PM.barra -= (.07 + PM.forca * .22) * dt;   // o peixe puxa de volta (raro puxa mais); cheia (1) = pegou: confere antes de puxar de volta
    if (PM.barra >= .995) {PM.fase = 'pegou'; PM.t = 0; daItem(PM.peixe, 1); JOGO.peixes = JOGO.peixes || {}; JOGO.peixes[PM.peixe] = (JOGO.peixes[PM.peixe] || 0) + 1;
      const m = medePeixe(PM.peixe), RC = JOGO.recPeixe = JOGO.recPeixe || {}, ant = RC[PM.peixe], rec = !ant || m.kg > ant.kg; if (rec) RC[PM.peixe] = m;
      PM.carta = {id: PM.peixe, cm: m.cm, kg: m.kg, rec: rec && !!ant, primeiro: !ant, ant, t: 0}; salvaJogo();
      pescaSom('splashG', .7); setTimeout(() => {if (PM.carta) {som(SOM.ui_vez, .7); if (ITENS[PM.carta.id].rara || PM.carta.rec) som(SOM.ui_vez, .5);}}, 500); }
    else if (PM.barra <= 0 || PM.t > 7) {PM.fase = 'escapou'; PM.t = 0; pescaSom('splash', .6); PM.msg = 'Escapou! A linha ficou frouxa.'; PM.msgT = 2;}}
  else if (PM.fase === 'pegou' && !PM.carta && PM.t > 1.6) {PM.fase = 'lanca'; PM.t = 0; PM.espera = novaEspera(); PM.belis = 1 + Math.floor(Math.random() * 2); pescaLanca();}
  else if (PM.fase === 'escapou' && PM.t > 1.4) {PM.fase = 'lanca'; PM.t = 0; PM.espera = novaEspera(); PM.belis = 1; pescaLanca();}
}
function quadroPescaMapa() {
  // folha 2 (16 quadros): 8-9 respirando, 10 belisco, 11-14 ciclo do puxão (anda a cada ENTER), 15 o peixe saindo da água
  const tem2 = window.JUX_PESCA && JUX_PESCA.n >= 16, ag = performance.now();
  if (PM.fase === 'lanca') return 2;
  if (PM.fase === 'espera') {if (tem2 && PM.treme > 0) return 10; const c = Math.floor(ag / 900) % 10; return c === 9 ? 1 : tem2 ? 8 + (c % 2) : 0;}
  if (PM.fase === 'morde') return 3;
  if (PM.fase === 'puxa') return tem2 ? 11 + ((PM.ciclo || 0) % 4) : (PM.puxao > 0 ? 4 : 3);
  if (PM.fase === 'pegou') return tem2 && PM.t < .45 ? 15 : PM.t < 1.3 ? 5 : 7; return 6;}
// no mapa (vila_menu.js uiMundo, antes do heroi): o buraco sozinho, ou o Jux inteiro pescando (o boneco normal some: hero.colhe)
function desenhaPescaMundo() {
  const P0 = PESCA_PONTO[REGIAO]; if (!P0) return;
  {const ag = performance.now(); passoPescaMapa(PM.ult ? Math.min(.1, (ag - PM.ult) / 1000) : 0); PM.ult = ag;}
  const D = window.JUX_PESCA, im = pescaFolha(); if (!(im && D)) return;
  const c = D.cols || 1e9;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (!PM.on) {const [sx, sy, sw, sh] = PESCA_BURACO, k = 44 / sw;
    ctx.drawImage(im, (7 % c) * D.w + sx, Math.floor(7 / c) * D.h + sy, sw, sh, P0.x - sw * k / 2, P0.y - sh * k / 2, sw * k, sh * k); ctx.restore(); return;}
  const q = quadroPescaMapa(), k = PESCA_K, agora = performance.now();
  if (q !== PM.q) {PM.qAnt = PM.q; PM.q = q; PM.qT = agora;}   // FUSÃO: o quadro novo aparece por cima do antigo em 0,12 s (sem pulo seco)
  const tr = (PM.treme > 0 ? Math.sin(agora / 20) * .6 : 0) + (PM.fase === 'puxa' ? Math.sin(agora / 35) * (.35 + (PM.forca || 0) * .5) : 0);
  const resp = PM.fase === 'espera' ? Math.sin(agora / 600) * .25 : 0;   // respirando enquanto espera
  const x0 = P0.x - PESCA_CENTRO[0] * k + tr, y0 = P0.y - PESCA_CENTRO[1] * k + resp;
  // (sem ondinhas/gotas por código: regra do cenário por imagem; os respingos vêm dos quadros da folha)
  const fu = PM.qAnt != null ? Math.min(1, (agora - PM.qT) / 120) : 1;
  if (fu < 1) {const qa = PM.qAnt; ctx.drawImage(im, (qa % c) * D.w, Math.floor(qa / c) * D.h, D.w, D.h, x0, y0, D.w * k, D.h * k); ctx.globalAlpha = fu;}
  ctx.drawImage(im, (q % c) * D.w, Math.floor(q / c) * D.h, D.w, D.h, x0, y0, D.w * k, D.h * k); ctx.globalAlpha = 1;
  ctx.restore();
  // em cima do Jux: o "!" quando morde e a barrinha do puxão
  const hx = P0.x + (190 - PESCA_CENTRO[0]) * k, hy = y0 + 70 * k;
  if (PM.fase === 'morde') {const b = Math.sin(performance.now() / 70) * 1.5; ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1a2a44'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(hx - 6, hy - 22 + b, 12, 15, 4); ctx.fill(); ctx.stroke(); ctx.restore(); texto('!', hx, hy - 10 + b, 12, '#e0453a', 'center');}
  if (PM.fase === 'puxa') {const w = 40, bx = hx - w / 2, by = hy - 16; ctx.save(); ctx.fillStyle = 'rgba(6,16,40,.85)'; ctx.fillRect(bx - 1, by - 1, w + 2, 7);
    ctx.fillStyle = PM.barra > .66 ? '#7dffa8' : PM.barra > .33 ? '#ffe27a' : '#ff9a9a'; ctx.fillRect(bx, by, w * Math.max(0, PM.barra), 5); ctx.restore();}
}
// a dica embaixo da tela (no lugar do "ENTER para examinar")
function dicaPesca() {
  if (!PM.on || PM.carta) return ''; if (PM.msgT > 0 && PM.msg) return PM.msg;
  return PM.fase === 'morde' ? 'MORDEU! Aperte ENTER!' : PM.fase === 'puxa' ? 'Aperte ENTER sem parar para puxar!' : PM.fase === 'pegou' ? '' : PM.fase === 'escapou' ? 'Escapou!' :
    'Esperando o peixe morder…  ·  setas ou ESC: levantar';
}

// GOTAS: respingos de água saindo do buraco (mordida, puxão, peixe saindo)
const GOTAS = [];
function pescaRespingo(n) {for (let i = 0; i < n; i++) GOTAS.push({x: 5 + (Math.random() - .5) * 6, y: 0, vx: (Math.random() - .5) * 40, vy: -40 - Math.random() * 55, v: .5 + Math.random() * .4});}
function passoGotas(dt) {for (const g of GOTAS) {g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 160 * dt; g.v -= dt;} for (let i = GOTAS.length - 1; i >= 0; i--) if (GOTAS[i].v <= 0 || GOTAS[i].y > 4) GOTAS.splice(i, 1);
}
function desenhaGotas(P0) {ctx.fillStyle = 'rgba(210,240,255,.9)'; for (const g of GOTAS) {ctx.globalAlpha = Math.min(1, g.v * 2); ctx.fillRect(P0.x + g.x, P0.y + g.y, 1.4, 1.4);} ctx.globalAlpha = 1;}
// O CARTÃO DO PEIXE (tela; vila_menu.js uiDesenha): o peixe grande, nome, tamanho, peso e recorde. ENTER fecha e o Jux volta a pescar.
const RARIDADE_PEIXE = {peixe_gelo: 1, truta_prata: 2, salmao_neve: 3, enguia_azul: 4, lucio_anciao: 5};
function desenhaCartaPeixe() {
  const C = PM.on && PM.carta; if (!C) return; const it = ITENS[C.id]; if (!it) return;
  const k = Math.min(1, C.t / .25), es = .7 + .3 * (1 - Math.pow(1 - k, 3)), w = 380, h = 236, x = W / 2 - w / 2, y = H / 2 - h / 2 - 20, ag = performance.now() / 1000;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, y + h / 2); ctx.scale(es, es); ctx.translate(-W / 2, -(y + h / 2));
  painel(x, y, w, h);
  const ouro = it.rara || C.rec; texto(it.rara ? '★ PEIXE LENDÁRIO! ★' : C.primeiro ? 'Peixe novo!' : 'Pegou!', W / 2, y + 30, 16, ouro ? '#ffd36a' : '#9fe8ff', 'center');
  // o peixe grande com um brilho girando atrás
  const cx = x + 86, cy = y + 120; ctx.save(); ctx.translate(cx, cy); ctx.rotate(ag * .6);
  for (let i = 0; i < 8; i++) {ctx.rotate(Math.PI / 4); ctx.fillStyle = ouro ? 'rgba(255,211,106,.16)' : 'rgba(143,220,255,.13)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(70, -9); ctx.lineTo(70, 9); ctx.fill();}
  ctx.restore(); iconeItem(ctx, C.id, cx - 46, cy - 46 + Math.sin(ag * 3) * 3, 92);
  const tx = x + 170; textoCabe(it.nome, tx, y + 74, 20, ouro ? '#ffd36a' : '#ffffff', w - 186);
  {const n = RARIDADE_PEIXE[C.id] || 1; ctx.font = 'bold 17px "Trebuchet MS"'; const sw = ctx.measureText('★').width + 3;   // raridade: as cheias em ouro, as vazias apagadas (★☆ de 14 px nao dava para ler)
    for (let i = 0; i < 5; i++) texto('★', tx + i * sw, y + 101, 17, i < n ? '#ffd36a' : 'rgba(159,179,217,.32)');}
  texto('Tamanho', tx, y + 128, 13, '#9fb3d9'); texto(C.cm + ' cm', tx + 190, y + 128, 17, '#ffffff', 'right');
  texto('Peso', tx, y + 154, 13, '#9fb3d9'); texto(fmtKg(C.kg), tx + 190, y + 154, 17, '#ffffff', 'right');
  if (C.rec) texto('★ NOVO RECORDE! (antes: ' + fmtKg(C.ant.kg) + ')', tx, y + 182, 12, '#7dffa8');
  else if (C.ant) texto('Recorde: ' + fmtKg(Math.max(C.ant.kg, C.kg)) + ' · pegos: ' + ((JOGO.peixes || {})[C.id] || 1), tx, y + 182, 12, '#9fb3d9');
  else texto('Primeiro dessa espécie!', tx, y + 182, 12, '#9fe8ff');
  if (C.t > .5) texto('ENTER: continuar pescando', W / 2, y + h - 14, 13, 'rgba(255,255,255,.7)', 'center');
  ctx.restore();
}
