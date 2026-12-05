/* CAMERA DA LUTA e PESO DOS GOLPES (2026-12-05, pedido: camera mais perto sem perder o cenario + golpes com mais peso;
   decisao do usuario: "Jux leve" = o Jux ganha zoom bem leve e impacto pequeno no ponto do acerto, sem clarao na tela toda;
   Bino, Felipe e inimigos com o pacote completo).
   - Parada, a luta fica ABERTA (o CAM de sempre: cenario inteiro, 4 herois, Ecos e 4 inimigos).
   - Golpe num alvo so (FOCO_GOLPE e o turno do inimigo): a camera chega um pouco perto de quem bate e de quem apanha e volta
     sozinha. Fica POR CIMA dos zooms das habilidades (CAM.zoom): camEf() = CAM x CAML. O fundo acompanha (camFundo) e a camera
     fica presa para o fundo nunca mostrar a borda.
   - Nao e camera lenta: o tempo nao para (camera lenta so no chefe final).
   - Desliga no menu -> Sistema -> 'Camera da luta' (OPC.camera = false): desliga tambem os zooms das habilidades (camK).
   Usa globais do index.html (CAM, W, H, hero, FX, fxAdd, cam0) so na hora de rodar. */
'use strict';
const CAML = {k: 1, dx: 0, dy: 0, tk: 1, tdx: 0, tdy: 0};
const camLigada = () => !(typeof OPC === 'object' && OPC.camera === false);
// quanto a camera chega perto em cada golpe de um alvo so (o Jux bem leve)
const FOCO_GOLPE = {attack: 1.05, b_atq: 1.08, b_marreta: 1.09, f_atq: 1.04, f_certeira: 1.05};
const FOCO_INIMIGO = 1.06;
function camFoco(a, b, z) {
  if (!camLigada() || !a) return; const C0 = cam0();
  const ax = a.x - (a.lunge || 0), ay = a.y - 90, bx = b ? b.x - (b.lunge || 0) : ax, by = b ? b.y - 90 : ay;
  CAML.tk = z || 1.06; CAML.tdx = ((ax + bx) / 2 - C0.cx) * .45; CAML.tdy = ((ay + by) / 2 - C0.cy) * .45;
}
function camSolta() {CAML.tk = 1; CAML.tdx = 0; CAML.tdy = 0;}
// chega e volta macio (sem tween: nao briga com os zooms das habilidades)
function camPasso(dt) {
  if (!camLigada()) camSolta();
  const v = Math.min(1, (dt || 0) * 6); CAML.k += (CAML.tk - CAML.k) * v; CAML.dx += (CAML.tdx - CAML.dx) * v; CAML.dy += (CAML.tdy - CAML.dy) * v;
}
// a camera de verdade (a de sempre x o foco), presa para o fundo cobrir a tela toda
function camEf() {
  const C0 = cam0(), z = CAM.zoom * CAML.k, s = Math.max(1, z / C0.zoom);
  let cx = CAM.cx + CAML.dx, cy = CAM.cy + CAML.dy;
  cx = Math.max(C0.cx - CAM.sx * (s - 1) / z, Math.min(C0.cx + (W - CAM.sx) * (s - 1) / z, cx));
  cy = Math.max(C0.cy - CAM.sy * (s - 1) / z, Math.min(C0.cy + (H - CAM.sy) * (s - 1) / z, cy));
  return {zoom: z, cx, cy};
}
// o fundo e desenhado em coordenadas de tela: aqui ele ganha o mesmo zoom e o mesmo deslocamento do campo
function camFundo(c) {
  const C0 = cam0(), E = camEf(), s = E.zoom / C0.zoom;
  if (Math.abs(s - 1) < .001 && Math.abs(E.cx - C0.cx) < .1 && Math.abs(E.cy - C0.cy) < .1) return;
  c.translate(CAM.sx + (C0.cx - E.cx) * E.zoom, CAM.sy + (C0.cy - E.cy) * E.zoom); c.scale(s, s); c.translate(-CAM.sx, -CAM.sy);
}
// ESTOURO NO PONTO DO ACERTO (golpe forte, critico, fraqueza): brilho branco rapido + anel; menor para o Jux (visual limpo)
const COR_PESO = {jux: '170,230,255', bino: '255,196,130', felipe: '190,255,210'};
function impactoPeso(x, y, forca, quem) {
  if (typeof fxAdd !== 'function' || typeof FX !== 'object') return;
  const r = (quem === 'jux' ? 70 : 110) * (forca || 1), cor = COR_PESO[quem] || '255,220,200';
  fxAdd(FX.mundo, 150, (c, k) => {
    const rr = r * (.5 + k * .6); c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(255,255,255,${.85 * (1 - k)})`);
    g.addColorStop(.35, `rgba(${cor},${.5 * (1 - k)})`); g.addColorStop(1, `rgba(${cor},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, 6.283); c.fill(); c.restore();
  });
  fxAdd(FX.mundo, 260, (c, k) => {
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${cor},${.7 * (1 - k)})`; c.lineWidth = 5 * (1 - k) + 1;
    c.beginPath(); c.ellipse(x, y, r * (.4 + k * 1.3), r * (.4 + k * 1.3) * .8, 0, 0, 6.283); c.stroke(); c.restore();
  });
}
