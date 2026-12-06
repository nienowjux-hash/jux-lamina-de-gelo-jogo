// ENTRADA DA CORRIDA (A Grande Descida do Pico, corrida.js): um ponto no Pico do Uivo (pico1), na beira do mirante, que leva a descida.html.
// Quem volta da corrida (sessionStorage chega2 = 'descida') aparece ali.
// 2026-12-06: a corrida tambem comeca NA VILA (praca), sem precisar subir ate o Pico; no fim volta para onde saiu
const DESCIDA_PONTO = {praca: {x: 585, y: 182, r: 26}};   // (o portal do Pico foi tirado: 'pode tirar do abismo aquela placa', 2026-12-06)
const DESCIDA_FALA = [
  ['✦', window.REGIAO === 'praca' ? 'Um portal de madeira com um patim pendurado: a largada da Grande Descida. Um trenó leva o pessoal da vila até o alto do Pico.' : 'Uma largada de madeira na beira do Pico. Lá embaixo, uma pista de gelo desce a montanha inteira.'],
  ['Tico', 'JUX! A Grande Descida! O pessoal da vila tá todo aqui. Quem chegar primeiro lá embaixo ganha!'],
  ['Bino', '...'],
  ['Tico', 'O Bino disse que vai ganhar. Eu acho que ele vai cair na primeira curva!']];
// a chegada tem de existir antes do mundo2Inicio (que roda logo depois do vila_motor.js): vai direto nos dados do mapa
try {const P0 = DESCIDA_PONTO[window.REGIAO], D = window.JUX_VILA; if (P0 && D) {D.chegadas = D.chegadas || {}; D.chegadas.descida = [P0.x - 20, P0.y + 18];}} catch (e) {}
const descidaIv = setInterval(() => {
  if (typeof V !== 'object' || !V.pontos || typeof REGIAO === 'undefined') return; clearInterval(descidaIv);
  const P = DESCIDA_PONTO[REGIAO]; if (!P) return;
  if (typeof NOMES === 'object') NOMES.descida = 'A Grande Descida (corrida)';
  if (typeof FALAS === 'object') FALAS.descida_ola = DESCIDA_FALA;
  if (!V.pontos.some(p => p.id === 'descida')) V.pontos.push({id: 'descida', x: P.x, y: P.y, r: P.r});
  V.chegadas = V.chegadas || {}; V.chegadas.descida = [P.x - 20, P.y + 18];
}, 200);
// (2026-12-06, 'nessa parte da invasao tem que tirar isto') na VILA EM ATAQUE o portal da corrida some (desenho e conversa)
const descidaFora = () => (typeof ataque2 === 'function' && ataque2()) || (typeof emAtaque === 'function' && emAtaque());
setInterval(() => {if (typeof V !== 'object' || !V.pontos) return; const p = V.pontos.find(q => q.id === 'descida'), P = DESCIDA_PONTO[REGIAO]; if (p && P) p.r = descidaFora() ? 0 : P.r;}, 250);
// (2026-12-06) ao chegar no portal PERGUNTA antes de ir (antes ia direto para a corrida)
function abreDescida() {
  passa('descida_ola', () => {
    UI.escolha = {id: 'descida', ops: ['Correr agora', 'Agora não'], sel: 0, acao: i => {
      UI.escolha = null; if (i !== 0) return;
      try {sessionStorage.setItem('chega2', 'descida'); sessionStorage.setItem('descida_de', REGIAO);} catch (e) {} vaiPara('descida.html');}};
    if (typeof som === 'function' && typeof SOM === 'object') som(SOM.ui_vez, .5);
  });
}
// a largada desenhada no mapa (ref/corrida/largada_pico.png -> assets/corrida/largada_pico.png): o portal de madeira com o patim pendurado
const DESCIDA_IMG = Object.assign(new Image(), {src: 'assets/corrida/largada_pico.png?v=1'});
function desenhaLargadaMundo() {
  const P = DESCIDA_PONTO[REGIAO]; if (!P || descidaFora() || !DESCIDA_IMG.complete || !DESCIDA_IMG.naturalWidth) return;
  const w = 80, h = w * DESCIDA_IMG.naturalHeight / DESCIDA_IMG.naturalWidth;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(DESCIDA_IMG, P.x - w / 2, P.y + 14 - h, w, h); ctx.restore();
  // RECORDES DA DESCIDA: quando o Jux chega perto do portal, um quadrinho com os 3 melhores tempos da vila (JOGO.corrida.melhores)
  if (typeof hero !== 'object' || Math.hypot(hero.x - P.x, hero.y - P.y) > 95) return;
  const RC = (typeof JOGO === 'object' && JOGO.corrida) || {}, MM = Object.assign({}, RC.melhores || {});
  const jr = [RC.rec, ...Object.values(RC.recs || {})].filter(t => t > 0); if (jr.length) MM.jux = Math.min(MM.jux || 1e9, ...jr);
  const M = Object.entries(MM).sort((a, b) => a[1] - b[1]).slice(0, 3);
  const NOME = {jux: 'Jux', bino: 'Bino', ingrid: 'Ingrid', tico: 'Tico', oskar: 'Oskar', borin: 'Borin'};
  const fm = t => {const m = Math.floor(t / 60), q = t - m * 60; return m + ':' + (q < 10 ? '0' : '') + q.toFixed(2).replace('.', ',');};
  const bw = 96, bh = 16 + Math.max(1, M.length) * 10, bx = P.x - bw / 2, by = P.y + 14 - h - bh - 4;
  ctx.save(); ctx.fillStyle = 'rgba(6,14,30,.85)'; ctx.strokeStyle = 'rgba(127,214,245,.7)'; ctx.lineWidth = .8;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 4); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = 'bold 7px "Trebuchet MS",sans-serif'; ctx.fillStyle = '#ffe27a'; ctx.fillText('RECORDES DA DESCIDA', P.x, by + 9);
  ctx.font = 'bold 6.5px "Trebuchet MS",sans-serif';
  if (!M.length) {ctx.fillStyle = '#9fb3d9'; ctx.fillText('Ninguém correu ainda!', P.x, by + 19);}
  M.forEach(([id, t], i) => {ctx.textAlign = 'left'; ctx.fillStyle = id === 'jux' ? '#7fd6f5' : '#fff'; ctx.fillText((i + 1) + 'º ' + (NOME[id] || id), bx + 6, by + 19 + i * 10);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffe27a'; ctx.fillText(fm(t), bx + bw - 6, by + 19 + i * 10);});
  ctx.restore();
}
