// TELA DE FIM DA DEMO (2026-12-06): depois da partida (fim do Capitulo 2), em vez de so uma fala, uma tela de verdade:
// a ultima cena da partida ao fundo (assets/cine_partida/partida3.jpg), "Obrigado por jogar", o tempo de jogo, o resumo da aventura,
// o que vem no Capitulo 3 e o convite para contar o que achou. ENTER/ESC fecha e o jogo continua na vila.
'use strict';
const FIM_DEMO = {on: false, t: 0, img: null};
function abreFimDemo() {
  if (!FIM_DEMO.img) FIM_DEMO.img = Object.assign(new Image(), {src: 'assets/cine_partida/partida3.jpg'});
  FIM_DEMO.on = true; FIM_DEMO.t = 0; try {if (typeof som === 'function' && SOM.ui_vez) som(SOM.ui_vez, .6);} catch (e) {}
}
function teclaFimDemo(k) {
  if (!FIM_DEMO.on) return false;
  if (FIM_DEMO.t > 1.2 && (k === 'enter' || k === ' ' || k === 'escape' || k === 'e')) {FIM_DEMO.on = false; try {som(SOM.ui_ok, .5);} catch (e) {}}
  return true;
}
function desenhaFimDemo() {
  if (!FIM_DEMO.on) return;
  FIM_DEMO.t += 1 / 60; const a = Math.min(1, FIM_DEMO.t / 1.2), W0 = 960, H0 = 540, J = JOGO;
  ctx.save(); ctx.setTransform(window.HD_TELA || 1, 0, 0, window.HD_TELA || 1, 0, 0); ctx.globalAlpha = a;
  ctx.fillStyle = '#03050c'; ctx.fillRect(0, 0, W0, H0);
  const im = FIM_DEMO.img;
  if (im && im.complete && im.naturalWidth) {   // a cena da partida, devagar se aproximando, escurecida
    const z = 1.04 + FIM_DEMO.t * .004, w = W0 * z, h = w * im.naturalHeight / im.naturalWidth;
    ctx.globalAlpha = a * .55; ctx.drawImage(im, (W0 - w) / 2, (H0 - h) / 2, w, h); ctx.globalAlpha = a;
  }
  const g = ctx.createLinearGradient(0, 0, 0, H0); g.addColorStop(0, 'rgba(3,5,12,.35)'); g.addColorStop(.5, 'rgba(3,5,12,.7)'); g.addColorStop(1, 'rgba(3,5,12,.92)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W0, H0);
  const T = (s, x, y, tam, cor, al) => {ctx.font = 'bold ' + tam + 'px "Trebuchet MS",sans-serif'; ctx.textAlign = al || 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,20,.85)'; ctx.strokeText(s, x, y); ctx.fillStyle = cor; ctx.fillText(s, x, y);};
  T('FIM DA DEMO', W0 / 2, 70, 16, '#9fd8ff');
  T('Obrigado por jogar!', W0 / 2, 116, 42, '#ffe27a');
  T('JUX E A LÂMINA DE GELO', W0 / 2, 146, 15, '#bff0ff');
  // a aventura em numeros
  const desc = (J.desc || []).length, raros = Object.keys(J.inv || {}).filter(k => typeof ITENS === 'object' && ITENS[k] && ITENS[k].rara).length;
  const L = [['Tempo de jogo', typeof fmtTempo === 'function' ? fmtTempo(J.tempo) : '—'], ['Nível do Jux', String(J.nivel || 1)], ['Batalhas vencidas', String(J.vitorias || 0)],
    ['Descobertas', String(desc)], ['Peças raras', String(raros)], ['Corridas na Grande Descida', String((J.corrida || {}).n || 0)]];
  ctx.fillStyle = 'rgba(6,14,30,.72)'; ctx.strokeStyle = 'rgba(127,214,245,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(W0 / 2 - 230, 172, 460, 184, 10); ctx.fill(); ctx.stroke();
  L.forEach(([k, v], i) => {const y = 202 + i * 28; T(k, W0 / 2 - 200, y, 16, '#c8d8f0', 'left'); T(v, W0 / 2 + 200, y, 17, '#fff', 'right');});
  T('No Capítulo 3: um novo continente, Brasária, a cidade do fogo — e a Ordem do Eclipse continua solta.', W0 / 2, 392, 15, '#ffd6a0');
  T('Conte para o Jux o que você achou: o que gostou, o que travou, o que faltou!', W0 / 2, 420, 15, '#dfe8ff');
  if (FIM_DEMO.t > 1.2) T('ENTER: voltar para a vila', W0 / 2, 482, 16, (FIM_DEMO.t * 2 | 0) % 2 ? '#bff0ff' : '#fff');
  ctx.restore();
}
