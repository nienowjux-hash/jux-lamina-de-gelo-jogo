// FILA DE TURNOS NA TELA (2026-12-06, como no FFX): no canto de cima, os rostinhos na ordem de quem age a seguir.
// A conta e a MESMA da luta (updateBattle): cada um enche a barra na velocidade dele (statsDe/vel do inimigo x estados x nevasca);
// aqui simulamos as proximas vezes a partir das barras de agora. O primeiro (maior) e quem esta agindo ou vai agir ja.
'use strict';
const FILA_IMG = {};
function filaImg(src) {if (!src) return null; if (!FILA_IMG[src]) FILA_IMG[src] = Object.assign(new Image(), {src}); const im = FILA_IMG[src]; return im.complete && im.naturalWidth ? im : null;}
function filaVel(a, inimigo) {
  try {
    if (inimigo) return .2 * (a.vel * statusBase(prog.nivel).vel) / 10 * multVelEst(a) * (a.nevasca > 0 ? .5 : 1);
    return .2 * statsDe(a).vel / 10 * multVelEst(a);
  } catch (e) {return .05;}
}
function filaOrdem(n) {
  const L = [];
  for (const a of aliados()) if (a.hp > 0 && !a.dead) L.push({o: a, al: true, atb: a.atb, v: filaVel(a, false)});
  for (const e of inimigos()) L.push({o: e, al: false, atb: e.atb, v: filaVel(e, true)});
  if (!L.length) return [];
  const out = [];
  if (typeof hero === 'object' && hero && (G.busy || (typeof menu === 'object' && menu.open)) && L.some(q => q.o === hero)) {const q = L.find(q => q.o === hero); out.push(q.o); q.atb = 0;}
  else if (G.busy && G.falante && L.some(q => q.o === G.falante)) {const q = L.find(q => q.o === G.falante); out.push(q.o); q.atb = 0;}
  while (out.length < n) {
    let best = null, tb = 1e9;
    for (const q of L) {const t = q.atb >= 1 ? 0 : (1 - q.atb) / Math.max(.001, q.v); if (t < tb - 1e-9 || (Math.abs(t - tb) < 1e-9 && q.al && best && !best.al)) {tb = t; best = q;}}
    for (const q of L) q.atb = Math.min(1, q.atb + q.v * tb);
    out.push(best.o); best.atb = 0;
  }
  return out;
}
function filaRosto(c, o, x, y, r) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.closePath(); c.fillStyle = '#16233a'; c.fill(); c.clip();
  let D = null, cabeca = true;
  if (o.quem === 'jux') D = window.JUX_BAT; else if (o.quem === 'bino') D = window.JUX_BINO; else if (o.quem === 'felipe') D = window.JUX_FELIPE;
  else {const d = typeof DESENHO_INIM === 'object' && DESENHO_INIM[o.tipo], nm = d && d[0] && d[0].nome; D = nm && window.JUX_INIM && window.JUX_INIM[nm]; cabeca = false;}
  const im = D && filaImg(D.atlas);
  if (im) {
    const rr = D.r || 1, cw = D.w * rr, ch = D.h * rr;
    if (cabeca) {   // acha a cabeca: a primeira linha com desenho no quadro 0 (guardado por folha)
      if (!im.__topo) {try {const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, cw, ch, 0, 0, cw, ch);
        const d = g.getImageData(0, 0, cw, ch).data; let top = 0, xs = 0, n = 0;
        achou: for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) if (d[(yy * cw + xx) * 4 + 3] > 120) {top = yy; break achou;}
        for (let yy = top; yy < Math.min(ch, top + ch * .2); yy++) for (let xx = 0; xx < cw; xx++) if (d[(yy * cw + xx) * 4 + 3] > 120) {xs += xx; n++;}
        im.__topo = [top, n ? xs / n : cw / 2];} catch (e) {im.__topo = [ch * .1, cw / 2];}}
      const [top, mx] = im.__topo, s = ch * .3; c.drawImage(im, mx - s / 2, top - s * .08, s, s, x - r, y - r, r * 2, r * 2);}
    else {const s = Math.max(cw, ch) * .9; c.drawImage(im, cw / 2 - s / 2, ch - s, s, s, x - r * 1.05, y - r * 1.05, r * 2.1, r * 2.1);}
  } else {c.fillStyle = '#fff'; c.font = 'bold ' + r + 'px "Trebuchet MS"'; c.textAlign = 'center'; c.fillText((o.letra || o.quem || '?').slice(0, 1).toUpperCase(), x, y + r * .35);}
  c.restore();
}
function drawFilaTurnos(c) {
  if (G.scene !== 'battle' || (typeof cine !== 'undefined' && cine) || G.fim || (typeof TESTE !== 'undefined' && TESTE && !G.lutaReal)) return;
  let L; try {L = filaOrdem(7);} catch (e) {return;}
  if (!L.length) return;
  // na DIREITA, em coluna (como no FFX): o de cima e quem age agora; embaixo, os proximos
  const X = (typeof menu === 'object' && menu.open) ? 600 : (typeof W === 'number' ? W : 960) - 30, Y0 = 92;   // menu aberto (630..950): a fila vai para a esquerda dele
  c.save();
  c.fillStyle = 'rgba(6,14,30,.55)'; c.beginPath(); c.roundRect(X - 24, Y0 - 26, 48, 40 + (L.length - 1) * 33 + 18, 10); c.fill();
  c.font = 'bold 9px "Trebuchet MS"'; c.textAlign = 'center'; c.fillStyle = '#9fd8ff'; c.fillText('VEZ', X, Y0 - 14);
  L.forEach((o, i) => {
    const r = i === 0 ? 17 : 13, x = X, y = Y0 + 8 + (i === 0 ? 0 : 6 + i * 33);
    filaRosto(c, o, x, y, r);
    const al = aliados().includes(o);
    c.strokeStyle = i === 0 ? '#ffe27a' : al ? '#7fd6f5' : '#ff8a7a'; c.lineWidth = i === 0 ? 3 : 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    if (!al && o.letra && inimigos().length > 1) {c.font = 'bold 10px "Trebuchet MS"'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,20,.9)'; c.strokeText(o.letra, x + r * .75, y + r); c.fillStyle = '#fff'; c.fillText(o.letra, x + r * .75, y + r);}
  });
  c.restore();
}
