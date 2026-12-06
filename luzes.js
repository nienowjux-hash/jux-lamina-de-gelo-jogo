// ILUMINACAO DOS MAPAS (2026-12-06, antes da demo). Tudo por IMAGEM (regra do cenario):
//  - halos de luz da folha ref/luz/luz_fogo.png (assets/vila/luz_fogo.jpg, 8 quadros; o fundo preto nao soma nada no modo 'lighter');
//    o azul das lanternas de gelo e a mesma folha pintada de ciano (assets/vila/luz_gelo.jpg)
//  - onde: luzes_dados.js (tools/luzes_mapa.py acha o FOGO das janelas, barracas e fogueiras nas imagens) + LUZES_MAO (lanternas de gelo,
//    marcadas a mao: a cor delas e igual a da neve e a deteccao nao separa)
//  - a neve caindo em 2 camadas (ref/luz/neve_camadas.png): a de tras pequena e lenta, a da frente grande, borrada e rapida
'use strict';
const LUZ_IMG = {fogo: Object.assign(new Image(), {src: 'assets/vila/luz_fogo.jpg?v=1'}), gelo: Object.assign(new Image(), {src: 'assets/vila/luz_gelo.jpg?v=1'})};
// as lanternas de gelo: lanternas_dados.js (tools/lanternas_mapa.py, achadas por molde e conferidas a mao mapa a mapa)
function luzesDaqui() {
  if (luzesDaqui.l) return luzesDaqui.l;
  const auto = ((window.JUX_LUZES || {})[REGIAO] || []).filter(q => q[3] === 0);   // do automatico, so o fogo
  const lant = ((window.JUX_LANTERNAS || {})[REGIAO] || []).map(([x, y]) => [x, y, 26, 1]);
  return (luzesDaqui.l = auto.concat(lant));
}
function desenhaLuzesMapa() {
  // os bairros da vila (NOVO2) sao de DIA: as janelas acesas so existem no mapa da noite do festival -> halos so a noite
  const dia = typeof NOVO2 !== 'undefined' && NOVO2 && !(typeof noite2 === 'function' && noite2());
  const L = luzesDaqui().filter(q => !dia || q[3] === 1); if (!L.length) return;   // de dia so as lanternas de gelo (elas brilham de dia tambem)
  const tt = performance.now() / 1000;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < L.length; i++) {
    const [x, y, r, tipo] = L[i], im = tipo ? LUZ_IMG.gelo : LUZ_IMG.fogo; if (!im.complete || !im.naturalWidth) continue;
    const q = Math.floor(tt * (tipo ? 5 : 10) + i * 3) % 8, s = r * (tipo ? 3.2 : 2.8);
    ctx.globalAlpha = tipo ? .42 : .5;
    ctx.drawImage(im, q * 192, 0, 192, 192, x - s / 2, y - s / 2, s, s);
  }
  ctx.restore();
}
// NEVE EM CAMADAS (na tela, por cima do mapa): devolve true quando desenhou (o motor deixa de desenhar os pontinhos de codigo)
const NEVE_IMG = ['tras', 'tras2', 'frente', 'frente2'].map(n => Object.assign(new Image(), {src: 'assets/vila/neve_' + n + '.png?v=1'}));
function desenhaNeveCamadas(ventoF) {
  if (!NEVE_IMG.every(i => i.complete && i.naturalWidth)) return false;
  const tt = performance.now() / 1000, W0 = typeof W === 'number' ? W : 960, H0 = typeof H === 'number' ? H : 540;
  const camadas = [[NEVE_IMG[0], 420, 20, 6, .32]]   // (2026-12-06 'ficou muito poluido') so a camada de tras, pequena, espalhada e fraquinha;   // [img, tamanho, desce px/s, de lado px/s, alfa]
  ctx.save();
  for (const [im, tam, vy, vx, al] of camadas) {
    const ox = ((-(vx + (ventoF || 0) * 160) * tt) % tam + tam) % tam - tam, oy = ((vy * tt) % tam + tam) % tam - tam;
    ctx.globalAlpha = al;
    for (let x = ox; x < W0; x += tam) for (let y = oy; y < H0; y += tam) ctx.drawImage(im, x, y, tam, tam);
  }
  ctx.restore(); return true;
}
