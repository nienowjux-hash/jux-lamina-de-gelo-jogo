/* ENTRADA DO ACÓLITO NA LUTA DO SANTUÁRIO (2026-11-30, FICHA_ACOLITO_LUTA.md, parte 2: "quando a gente entrar, uma
   animação do Acólito, não um cinemático, uma animação mesmo, tipo as de finalização, sugando a energia do cristal para
   começar a batalha"). Roda no próprio motor da luta (como a finalização do Bolotão), antes da primeira barra encher:
     1. o cristal aceso, azul; o Acólito ergue o cajado (quadro 4 da folha dele);
     2. fios de luz saem do cristal e correm até a ponta do cajado, azuis no começo e roxos no fim; o cristal vai ficando roxo
        (SANT_VIVO.dreno), o chão treme cada vez mais e uma aura roxa cresce em volta dele;
     3. o cristal racha com um estalo e um clarão roxo; ele baixa o cajado, os olhos acendem e ele fala;
     4. aparece o nome dele e a luta começa.
   ENTER, ESPAÇO, ESC ou clique pulam para o fim. Enquanto roda, G.busy segura as barras de tempo.
   Ganchos no batalha.html e no index.html: newBattle() chama ACOI.quer()/ACOI.roda(); o desenho do campo chama
   ACOI.frente(c, dt) depois dos personagens (coordenadas do mundo). */
'use strict';
window.ACOI = (function () {
  const R = (a, b) => a + Math.random() * (b - a);
  const S = (n, v) => {try {if (typeof som === 'function') som(n, v == null ? .8 : v);} catch (e) {}};
  // ponta do cajado e olhos, em px do mundo a partir dos pés (medidos na folha: quadro 4 = cajado erguido)
  const CAJADO = [40, -177], OLHOS = [16, -196];
  let ativo = false, fase = 0, tf = 0, pular = false, ac = null, forca = 0, aura = 0, olhos = 0, ondas = [];
  const fios = [], gotas = [];
  // o cristal (px da tela, do fundo vivo) em coordenadas do mundo
  function cristalMundo() {
    const cx = window.SANT_VIVO ? SANT_VIVO.CX : 482, cy = (window.SANT_VIVO ? SANT_VIVO.CY : 108) + 12;
    return [CAM.cx + (cx - CAM.sx) / CAM.zoom, CAM.cy + (cy - CAM.sy) / CAM.zoom];}
  const ponta = () => [ac.x + CAJADO[0], ac.y + CAJADO[1]];
  function quer() {
    const enc = typeof G === 'object' && G.encontro;
    return !!(enc && enc.prova === 'acolito' && G.fundo === 'santuario' && typeof ENEMIES !== 'undefined' && ENEMIES[0] && ENEMIES[0].tipo === 'acolito');}
  const espera = ms => new Promise(r => {const t0 = performance.now(); (function v() {if (pular || performance.now() - t0 >= ms) r(); else setTimeout(v, 30);})();});
  function teclaPula(ev) {if (!ativo) return; if (['Enter', ' ', 'Escape'].includes(ev.key)) {pular = true; ev.stopPropagation(); ev.preventDefault();}}
  function cliquePula() {if (ativo) pular = true;}
  // um fio de luz: curva do cristal até a ponta do cajado, com a ponta solta ondulando; cada um vive um pouco e some
  function novoFio() {fios.push({t: 0, max: R(1, 1.7), curva: R(-1, 1), lado: R(-26, 26), fase: R(0, 6.3), larg: R(3, 5.5)});}
  function ponto(f, k, cr, pt, t) {
    const mx = (cr[0] + pt[0]) / 2 + f.curva * 90, my = Math.min(cr[1], pt[1]) - 60 + f.lado;
    const a = 1 - k, x = a * a * cr[0] + 2 * a * k * mx + k * k * pt[0], y = a * a * cr[1] + 2 * a * k * my + k * k * pt[1];
    const o = Math.sin(k * 9 + t * 7 + f.fase) * 10 * Math.sin(Math.PI * k);
    return [x + o, y - o * .4];}
  const cor = (k, al) => `rgba(${Math.round(130 + 80 * k)},${Math.round(225 - 150 * k)},255,${al})`;
  async function roda() {
    if (ativo) return; ac = ENEMIES[0]; ativo = true; pular = false; fase = 1; tf = 0; forca = 0; aura = 0; olhos = 0; fios.length = gotas.length = 0; ondas = [];
    G.busy = true; if (typeof menu === 'object') menu.open = false;
    G.bannerT = 0;   // o nome dele aparece no fim
    addEventListener('keydown', teclaPula, true); addEventListener('pointerdown', cliquePula, true);
    if (window.SANT_VIVO) SANT_VIVO.dreno(0);
    try {
      await espera(900);
      // 1. ergue o cajado
      ac.quadro = 4; S('whoosh2', .5); S('telepatia_gelo', .45);
      await espera(500);
      // 2. drena: os fios correm, o cristal fica roxo, tudo treme
      fase = 2; S('acolito_drenar', .9);
      const t0 = performance.now(), DUR = 3800;
      while (!pular) {
        const k = Math.min(1, (performance.now() - t0) / DUR); forca = k; aura = k;
        if (window.SANT_VIVO) SANT_VIVO.dreno(Math.min(.95, k * 1.05));
        if (typeof shake !== 'undefined') shake = Math.max(shake, 2 + k * 7);
        if (k > .45 && Math.random() < .05) S('magia_brilho', .25 + k * .25);
        if (k >= 1) break;
        await espera(40);}
      // 3. o cristal racha: estalo, clarão roxo, onda de choque
      fase = 3; S('gelo_quebra', .9); S('acolito_explode', .7);
      if (window.SANT_VIVO) {SANT_VIVO.pulso(1.2); SANT_VIVO.racha && SANT_VIVO.racha();}
      if (typeof fxFlash === 'function') fxFlash('170,90,255', .45, 520);
      if (typeof shake !== 'undefined') shake = Math.max(shake, 16);
      ondas.push({r: 10, a: 1});
      fios.length = 0;
      await espera(650);
      // ele baixa o cajado; os olhos acendem; a fala
      ac.quadro = null; fase = 4;
      for (let i = 0; i < 10 && !pular; i++) {olhos = (i + 1) / 10; await espera(40);}
      if (!pular && typeof ecoPensa === 'function') ecoPensa('A luz deste lugar agora é da Ordem. E a sua também será, Portador.', 3400, 'Acólito', '#c9a6ff', true);
      await espera(2600);
    } catch (e) {console.error(e);}
    // 4. fim: tudo no lugar e a luta começa
    removeEventListener('keydown', teclaPula, true); removeEventListener('pointerdown', cliquePula, true);
    ac.quadro = null; fios.length = 0; forca = 0; olhos = Math.max(olhos, 1); fase = 5;
    if (window.SANT_VIVO) {SANT_VIVO.dreno(null); if (SANT_VIVO.racha) SANT_VIVO.racha();}
    if (typeof banner === 'function') banner('Acólito do Eclipse (Nv ' + ac.nv + ') apareceu!');
    ativo = false; G.busy = false;}
  // desenho por cima dos personagens (coordenadas do mundo)
  function frente(c, dt) {
    if (!ac || (ac.dead && fase < 5)) return;
    dt = Math.min(dt || .016, .05); tf += dt;
    const t = tf, pt = ponta();
    // fios de luz do cristal até o cajado
    if (fase === 2) {
      const cr = cristalMundo();
      if (fios.length < 3 + forca * 7 && Math.random() < dt * (6 + forca * 14)) novoFio();
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let i = fios.length - 1; i >= 0; i--) {const f = fios[i]; f.t += dt; if (f.t > f.max) {fios.splice(i, 1); continue;}
        const vis = Math.sin(Math.PI * f.t / f.max), N = 26;
        for (let s = 0; s < N; s++) {const k0 = s / N, k1 = (s + 1) / N, [x0, y0] = ponto(f, k0, cr, pt, t), [x1, y1] = ponto(f, k1, cr, pt, t);
          const br = .35 + .65 * Math.max(0, Math.sin((k0 * 6 - t * 5 + f.fase)));
          c.strokeStyle = cor(k0, .16 * vis); c.lineWidth = f.larg * 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
          c.strokeStyle = cor(k0, .75 * vis * br); c.lineWidth = f.larg; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();}
        // gotas de luz correndo pelo fio
        if (Math.random() < dt * 9) gotas.push({f, k: 0, v: R(.5, .9)});}
      for (let i = gotas.length - 1; i >= 0; i--) {const g = gotas[i]; g.k += g.v * dt; if (g.k >= 1 || !fios.includes(g.f)) {gotas.splice(i, 1); continue;}
        const [x, y] = ponto(g.f, g.k, cr, pt, t), r = 14, gr = c.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, cor(g.k, .9)); gr.addColorStop(1, cor(g.k, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);}
      c.restore();}
    // a esfera na ponta do cajado, crescendo com o que ele bebe
    if (fase === 2 || fase === 3) {const r = 10 + forca * 26 + Math.sin(t * 13) * 3, g = c.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], r * 2.2);
      c.save(); c.globalCompositeOperation = 'lighter';
      g.addColorStop(0, 'rgba(240,210,255,.95)'); g.addColorStop(.3, `rgba(170,80,255,${.6 + .3 * forca})`); g.addColorStop(1, 'rgba(90,20,160,0)');
      c.fillStyle = g; c.fillRect(pt[0] - r * 2.2, pt[1] - r * 2.2, r * 4.4, r * 4.4); c.restore();}
    // aura roxa em volta dele (fumaça subindo da barra do manto)
    if (aura > 0 && fase < 5) {const x = ac.x, y = ac.y; c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7; i++) {const ph = (t * .7 + i / 7) % 1, ox = Math.sin(i * 2.1 + t * 1.3) * 46, r = 34 + ph * 40, yy = y - 20 - ph * 190;
        const g = c.createRadialGradient(x + ox, yy, 0, x + ox, yy, r); g.addColorStop(0, `rgba(150,60,240,${.16 * aura * Math.sin(Math.PI * ph)})`); g.addColorStop(1, 'rgba(90,20,160,0)');
        c.fillStyle = g; c.fillRect(x + ox - r, yy - r, r * 2, r * 2);}
      c.restore();}
    // onda de choque roxa no chão quando o cristal racha
    for (let i = ondas.length - 1; i >= 0; i--) {const o = ondas[i]; o.r += dt * 900; o.a -= dt * 1.4; if (o.a <= 0) {ondas.splice(i, 1); continue;}
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(190,110,255,${.6 * o.a})`; c.lineWidth = 6 * o.a + 1;
      c.beginPath(); c.ellipse(ac.x, ac.y, o.r, o.r * .2, 0, 0, 6.283); c.stroke(); c.restore();}
    // os olhos acesos sob o capuz (somem quando ele morre)
    if (olhos > 0 && !ac.dead && !ac.morrendo) {const [ex, ey] = [ac.x + ac.lunge + OLHOS[0], ac.y + (ac.ly || 0) + OLHOS[1] + Math.sin((t + ac.x * .01) * 2.4) * 5];
      const pis = .75 + .25 * Math.sin(t * 3.1);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const dx of [-5, 5]) {const g = c.createRadialGradient(ex + dx, ey, 0, ex + dx, ey, 9); g.addColorStop(0, `rgba(235,190,255,${.9 * olhos * pis})`); g.addColorStop(.4, `rgba(170,80,255,${.5 * olhos * pis})`); g.addColorStop(1, 'rgba(120,40,220,0)');
        c.fillStyle = g; c.fillRect(ex + dx - 9, ey - 9, 18, 18);}
      c.restore();}
  }
  function limpa() {ativo = false; fase = 0; ac = null; fios.length = gotas.length = 0; ondas = []; olhos = 0; aura = 0; forca = 0;}
  return {quer, roda, frente, limpa, rodando: () => ativo, estado: () => ({fase, forca, fios: fios.length})};
})();
