/* EFEITOS NOVOS DOS GOLPES DO ACÓLITO (2026-11-30, FICHA_ACOLITO_LUTA.md, parte 3: "as habilidades do acólito estão muito
   feias, refaz os efeitos"). Tudo desenhado por código, na cor da magia da Ordem (o roxo do cristal drenado), em
   coordenadas do MUNDO da luta. Substitui os efeitos antigos de fumaça cinza do fx_codigo.js (que chama ACFX quando existe):
   - ESFERA DE TREVAS: um sol negro do tamanho de uma cabeça (miolo preto, borda roxa acesa, coroa de raios girando e anéis
     de energia em volta) voa deixando faíscas e fumaça roxa; no alvo ela IMPLODE um instante e EXPLODE: anel de choque no
     chão, fios de sombra que chicoteiam para fora, faíscas, fumaça e uma marca roxa queimada no chão.
   - DRENAR CRISTAL: a luz do herói sai do peito em gotas azul-claras que correm por três fitas até a ponta do cajado,
     ficando roxas no caminho; o herói pisca roxo; no fim o cajado absorve com um clarão. No santuário o cristal pulsa junto.
   - TOQUE DO VAZIO: um portal preto abre no chão embaixo do herói (borda roxa, anel de runas girando, um olho no fundo);
     tentáculos de sombra sobem, se enrolam nele e apertam; o portal implode e fecha.
   Ganchos (batalha.html e index.html): ACFX.chao(c, dt) antes dos personagens (portal e marcas no chão) e
   ACFX.frente(c, dt) depois deles (esfera, fitas, tentáculos, explosões, faíscas e fumaça). */
'use strict';
window.ACFX = (function () {
  const R = (a, b) => a + Math.random() * (b - a);
  const ease = t => 1 - Math.pow(1 - t, 3);
  const P = [], FR = [], CH = [];   // partículas, formas da frente, formas do chão
  const VIOLETA = [168, 84, 255], LILAS = [232, 196, 255], AZUL = [170, 225, 255];
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  // (2026-11-30: os sons dos golpes vem do efeitos_inimigos.js: acolito_carga, _esfera, _explode, _drenar, _vazio)
  const som = (n, v, d) => {try {if (window.FXC && FXC.som) FXC.som(n, v, d);} catch (e) {}};
  const treme = v => {try {if (typeof shake !== 'undefined') shake = Math.max(shake, v);} catch (e) {}};
  const clarao = (cor, a, ms) => {try {if (typeof fxFlash === 'function') fxFlash(cor, a, ms);} catch (e) {}};
  // ---------- partículas ----------
  function faisca(x, y, vx, vy, vida, tam, cor, g) {P.push({k: 'f', x, y, vx, vy, vida, idade: 0, tam, cor: cor || VIOLETA, g: g || 0});}
  function fumo(x, y, vx, vy, vida, tam) {P.push({k: 's', x, y, vx, vy, vida, idade: 0, tam, g: -20});}
  // ponta do cajado do Acólito no quadro que ele está mostrando (medida na folha)
  function ponta(e) {
    if (!e) return null;
    const q = e.quadro != null ? e.quadro : (e.glow > .9 || (e.lunge || 0) > 70) ? 5 : (e.glow > .15 || (e.lunge || 0) > 12) ? 4 : 0;
    const d = {0: [50, -204], 4: [40, -177], 5: [88, -118]}[q] || [40, -177];
    return [e.x + (e.lunge || 0) + (e.kx || 0) + d[0], e.y + (e.ly || 0) + d[1]];}

  // ================= ESFERA DE TREVAS =================
  function esferaVoo(c, tms, px, py) {const t = tms / 1000, R0 = 50;
    // rastro
    for (let i = 0; i < 2; i++) faisca(px + R(-16, 16), py + R(-16, 16), R(-90, 10), R(-50, 50), R(.35, .8), R(3, 6), i ? LILAS : VIOLETA);
    if (Math.random() < .55) fumo(px + R(-10, 10), py + R(-10, 10), R(-40, 0), R(-30, 10), R(.6, 1), R(18, 30));
    c.save(); c.translate(px, py);
    // halo roxo
    c.globalCompositeOperation = 'lighter';
    let g = c.createRadialGradient(0, 0, R0 * .5, 0, 0, R0 * 2.6); g.addColorStop(0, rgba(VIOLETA, .9)); g.addColorStop(.45, rgba(VIOLETA, .35)); g.addColorStop(1, rgba(VIOLETA, 0));
    c.fillStyle = g; c.fillRect(-R0 * 2.6, -R0 * 2.6, R0 * 5.2, R0 * 5.2);
    // coroa de raios girando (o sol negro)
    c.lineCap = 'round';
    for (let k = 0; k < 12; k++) {const a = k / 12 * 6.283 + t * 1.6, l = R0 * (1.25 + .25 * Math.sin(t * 9 + k * 1.7));
      c.strokeStyle = rgba(k % 2 ? LILAS : VIOLETA, .85); c.lineWidth = k % 2 ? 4 : 7;
      c.beginPath(); c.moveTo(Math.cos(a) * R0 * .95, Math.sin(a) * R0 * .95); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.stroke();}
    // anéis de energia em volta, em ângulos diferentes
    for (let k = 0; k < 3; k++) {const a0 = t * (4 + k * 1.3) + k * 2.1;
      c.strokeStyle = rgba(k === 1 ? LILAS : VIOLETA, .85); c.lineWidth = 5;
      c.beginPath(); c.ellipse(0, 0, R0 * 1.45, R0 * (.35 + k * .18), k * 1.05 + t * .8, a0, a0 + 2.4); c.stroke();}
    c.globalCompositeOperation = 'source-over';
    // miolo preto com a borda acesa
    g = c.createRadialGradient(0, 0, 1, 0, 0, R0); g.addColorStop(0, '#030106'); g.addColorStop(.72, '#0d0616'); g.addColorStop(.9, rgba(VIOLETA, .95)); g.addColorStop(1, rgba(VIOLETA, 0));
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R0, 0, 6.283); c.fill();
    // o olho no meio (a marca da Ordem)
    c.globalCompositeOperation = 'lighter';
    const pisca = .7 + .3 * Math.sin(t * 11);
    c.strokeStyle = rgba(LILAS, .75 * pisca); c.lineWidth = 2.2; c.beginPath(); c.ellipse(0, 0, R0 * .42, R0 * .2, 0, 0, 6.283); c.stroke();
    g = c.createRadialGradient(0, 0, 0, 0, 0, R0 * .2); g.addColorStop(0, rgba([255, 235, 255], .95 * pisca)); g.addColorStop(1, rgba(VIOLETA, 0));
    c.fillStyle = g; c.fillRect(-R0 * .2, -R0 * .2, R0 * .4, R0 * .4);
    c.restore();}
  function estoura(x, y, chao) {
        // implode: os raios correm para o centro
    FR.push({k: 'implode', x, y, t: 0, ms: 150});
    setTimeout(() => {
      treme(14); clarao('150,70,255', .28, 380);
      CH.push({k: 'anel', x, y: chao, t: 0, ms: 700, r1: 340});
      CH.push({k: 'marca', x, y: chao, t: 0, ms: 2400, r: 110});
      FR.push({k: 'bola', x, y, t: 0, ms: 520, r1: 210}); FR.push({k: 'coluna', x, y: chao, t: 0, ms: 600});
      for (let i = 0; i < 10; i++) FR.push({k: 'chicote', x, y, t: 0, ms: R(500, 720), ang: i / 10 * 6.283 + R(-.2, .2), len: R(170, 280), curva: R(-1, 1), larg: R(16, 26)});
      for (let i = 0; i < 70; i++) {const a = R(0, 6.283), v = R(200, 700); faisca(x, y, Math.cos(a) * v, Math.sin(a) * v * .7 - 80, R(.45, 1), R(3, 7), i % 3 ? VIOLETA : LILAS, 260);}
      for (let i = 0; i < 8; i++) {const a = R(0, 6.283); fumo(x + Math.cos(a) * 20, y + Math.sin(a) * 14, Math.cos(a) * R(80, 200), Math.sin(a) * 50 - 40, R(.7, 1.2), R(30, 50));}
    }, 150);}

  // ================= DRENAR CRISTAL =================
  function drena(hx, hy, e, ms) {
    ms = Math.max(900, ms || 1200);
    const peito = [hx, hy - 95];
        if (window.SANT_VIVO && typeof G === 'object' && G.fundo === 'santuario') SANT_VIVO.pulso(.9);
    FR.push({k: 'dreno', hx: peito[0], hy: peito[1], e, t: 0, ms, fitas: [0, 1, 2].map(i => ({curva: (i - 1) * .9 + R(-.2, .2), fase: R(0, 6.3)}))});
    FR.push({k: 'aura', x: hx, y: hy, t: 0, ms: ms + 200});
    setTimeout(() => {const p = ponta(e) || peito; clarao('160,80,255', .18, 260);       FR.push({k: 'bola', x: p[0], y: p[1], t: 0, ms: 380, r1: 70});
      for (let i = 0; i < 22; i++) {const a = R(0, 6.283), v = R(80, 260); faisca(p[0], p[1], Math.cos(a) * v, Math.sin(a) * v, R(.3, .6), R(2, 4), LILAS);}}, ms);}
  function pontoFita(f, k, a, b, t) {
    const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 70 + f.curva * 60, u = 1 - k;
    const x = u * u * a[0] + 2 * u * k * mx + k * k * b[0], y = u * u * a[1] + 2 * u * k * my + k * k * b[1], o = Math.sin(k * 8 - t * 6 + f.fase) * 14 * Math.sin(Math.PI * k);
    return [x + o * .3, y + o];}

  // ================= TOQUE DO VAZIO =================
  function vazio(x, chao, ms) {
    ms = Math.max(1000, ms || 1200);
        CH.push({k: 'portal', x, y: chao, t: 0, ms: ms + 700, r: 150});
    for (let i = 0; i < 7; i++) {const lado = i % 2 ? 1 : -1, dx = lado * R(40, 125);
      FR.push({k: 'tentaculo', x: x + dx, y: chao, alvoX: x + dx * .1, altura: R(110, 200), t: -i * 70, ms: ms * .95, lado, fase: R(0, 6.3), larg: R(12, 20)});}
    setTimeout(() => {treme(12); clarao('110,40,200', .22, 320);       FR.push({k: 'bola', x, y: chao - 95, t: 0, ms: 360, r1: 95});
      for (let i = 0; i < 30; i++) {const a = R(0, 6.283), v = R(120, 380); faisca(x, chao - 95, Math.cos(a) * v, Math.sin(a) * v * .8, R(.35, .8), R(2, 4.5), i % 3 ? VIOLETA : LILAS, 200);}
      for (let i = 0; i < 9; i++) fumo(x + R(-70, 70), chao - R(10, 160), R(-90, 90), -R(20, 90), R(.9, 1.4), R(30, 55));}, ms * .62);}

  // ================= DESENHO =================
  const DES = {
    implode(c, f, p) {c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 14; k++) {const a = k / 14 * 6.283, r0 = 120 * (1 - ease(p)), r1 = r0 + 40;
        c.strokeStyle = rgba(VIOLETA, .7 * p); c.lineWidth = 3; c.beginPath(); c.moveTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1 * .8); c.lineTo(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0 * .8); c.stroke();}
      c.restore();},
    // coluna de luz roxa que sobe do chão no estouro
    coluna(c, f, p) {const a = Math.sin(Math.PI * Math.min(1, p * 1.6)) * (1 - p), w = 70 + 60 * p, h = 380 * ease(Math.min(1, p * 2)); c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createLinearGradient(f.x - w, 0, f.x + w, 0); g.addColorStop(0, rgba(VIOLETA, 0)); g.addColorStop(.5, rgba(LILAS, .55 * a)); g.addColorStop(1, rgba(VIOLETA, 0));
      c.fillStyle = g; c.fillRect(f.x - w, f.y - h, w * 2, h); c.restore();},
    bola(c, f, p) {const r = f.r1 * ease(p), a = 1 - p; c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, r + 1); g.addColorStop(0, rgba([255, 240, 255], .95 * a)); g.addColorStop(.3, rgba(LILAS, .75 * a)); g.addColorStop(.6, rgba(VIOLETA, .45 * a)); g.addColorStop(1, rgba(VIOLETA, 0));
      c.fillStyle = g; c.fillRect(f.x - r - 1, f.y - r - 1, r * 2 + 2, r * 2 + 2); c.restore();},
    chicote(c, f, p) {const cres = ease(Math.min(1, p / .4)), a = p > .55 ? 1 - (p - .55) / .45 : 1; if (a <= 0) return;
      const N = 12, pts = [];
      for (let i = 0; i <= N; i++) {const u = i / N * cres, d = f.len * u, curv = f.curva * Math.sin(u * 3 + p * 6) * 40 * u;
        pts.push([f.x + Math.cos(f.ang) * d - Math.sin(f.ang) * curv, f.y + Math.sin(f.ang) * d * .75 + Math.cos(f.ang) * curv]);}
      fitaAfinada(c, pts, f.larg, a);},
    dreno(c, f, p) {const a = p < .15 ? p / .15 : p > .85 ? (1 - p) / .15 : 1, b = ponta(f.e) || [f.hx - 300, f.hy - 60], t = f.t / 1000, peito = [f.hx, f.hy];
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (const fi of f.fitas) {const N = 24;
        for (let s = 0; s < N; s++) {const k0 = s / N, k1 = (s + 1) / N, p0 = pontoFita(fi, k0, peito, b, t), p1 = pontoFita(fi, k1, peito, b, t), cor = mix(AZUL, VIOLETA, k0);
          c.strokeStyle = rgba(cor, .22 * a); c.lineWidth = 24; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
          c.strokeStyle = rgba(cor, .85 * a * (.6 + .4 * Math.sin(k0 * 10 - t * 9 + fi.fase))); c.lineWidth = 6; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();}
        // gotas de luz correndo do herói para o cajado
        if (!fi.gotas) fi.gotas = [];
        if (p < .85 && Math.random() < .35) fi.gotas.push(0);
        for (let i = fi.gotas.length - 1; i >= 0; i--) {fi.gotas[i] += .016 * 1.3; const k = fi.gotas[i]; if (k >= 1) {fi.gotas.splice(i, 1); continue;}
          const q = pontoFita(fi, k, peito, b, t), cor = mix(AZUL, VIOLETA, k), r = 12, g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
          g.addColorStop(0, rgba(mix([255, 255, 255], cor, .55), .75 * a)); g.addColorStop(1, rgba(cor, 0)); c.fillStyle = g; c.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);}}
      // brilho na ponta do cajado, crescendo
      const r = 20 + 30 * p, g = c.createRadialGradient(b[0], b[1], 0, b[0], b[1], r * 1.8);
      g.addColorStop(0, rgba(LILAS, .85 * a)); g.addColorStop(.35, rgba(VIOLETA, .55 * a)); g.addColorStop(1, rgba(VIOLETA, 0)); c.fillStyle = g; c.fillRect(b[0] - r * 1.8, b[1] - r * 1.8, r * 3.6, r * 3.6);
      c.restore();},
    aura(c, f, p) {const a = Math.sin(Math.PI * p) * (.6 + .4 * Math.sin(f.t / 60)); c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(f.x, f.y - 95, 10, f.x, f.y - 95, 120); g.addColorStop(0, rgba(VIOLETA, .22 * a)); g.addColorStop(1, rgba(VIOLETA, 0));
      c.fillStyle = g; c.fillRect(f.x - 120, f.y - 215, 240, 240);
      if (Math.random() < .5) faisca(f.x + R(-40, 40), f.y - R(20, 170), R(-20, 20), -R(40, 100), R(.4, .8), R(1.5, 3), AZUL);
      c.restore();},
    tentaculo(c, f, p) {if (p < 0) return; const sobe = ease(Math.min(1, p / .32)), a = p > .78 ? 1 - (p - .78) / .22 : 1; if (a <= 0) return;
      const aperta = p > .45 && p < .7 ? Math.sin((p - .45) / .25 * Math.PI) : 0, t = f.t / 1000, N = 16, pts = [];
      for (let i = 0; i <= N; i++) {const u = i / N * sobe, alt = f.altura * u;
        // sobe em curva e se enrola para dentro, em volta do herói
        const enrola = Math.sin(u * 4.2 + f.fase + t * 3) * 26 * (1 - u * .4), dentro = (f.alvoX - f.x) * u * u * (1 + aperta * .5);
        pts.push([f.x + dentro + enrola * f.lado, f.y - alt]);}
      fitaAfinada(c, pts, f.larg * (1 + aperta * .3), a);},
  };
  // uma fita de sombra que afina na ponta: corpo quase preto e a borda roxa acesa
  function fitaAfinada(c, pts, larg, a) {
    const esq = [], dir = [];
    for (let i = 0; i < pts.length; i++) {const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)], ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + Math.PI / 2;
      const w = larg * (1 - i / pts.length) * .5 + .8; esq.push([pts[i][0] + Math.cos(ang) * w, pts[i][1] + Math.sin(ang) * w]); dir.push([pts[i][0] - Math.cos(ang) * w, pts[i][1] - Math.sin(ang) * w]);}
    const forma = () => {c.beginPath(); c.moveTo(esq[0][0], esq[0][1]); for (const q of esq) c.lineTo(q[0], q[1]); for (let i = dir.length - 1; i >= 0; i--) c.lineTo(dir[i][0], dir[i][1]); c.closePath();};
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(12,5,22,.95)'; forma(); c.fill();
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(VIOLETA, .8); c.lineWidth = 3.5; forma(); c.stroke();
    c.strokeStyle = rgba(LILAS, .35); c.lineWidth = 1; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.stroke();
    c.restore();}
  const DES_CHAO = {
    anel(c, f, p) {const r = f.r1 * ease(p), a = 1 - p; c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = rgba(VIOLETA, .9 * a); c.lineWidth = 16 * a + 3; c.beginPath(); c.ellipse(f.x, f.y, r, r * .24, 0, 0, 6.283); c.stroke();
      c.strokeStyle = rgba(LILAS, .5 * a); c.lineWidth = 2; c.beginPath(); c.ellipse(f.x, f.y, r * .92, r * .22, 0, 0, 6.283); c.stroke(); c.restore();},
    marca(c, f, p) {const a = p < .1 ? p / .1 : 1 - (p - .1) / .9, r = f.r; c.save();
      let g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); g.addColorStop(0, `rgba(10,4,18,${.55 * a})`); g.addColorStop(.7, `rgba(40,14,70,${.3 * a})`); g.addColorStop(1, 'rgba(40,14,70,0)');
      c.translate(f.x, f.y); c.scale(1, .26); c.translate(-f.x, -f.y); c.fillStyle = g; c.fillRect(f.x - r, f.y - r, r * 2, r * 2);
      c.globalCompositeOperation = 'lighter'; g = c.createRadialGradient(f.x, f.y, r * .5, f.x, f.y, r); g.addColorStop(0, rgba(VIOLETA, 0)); g.addColorStop(.8, rgba(VIOLETA, .22 * a * (.6 + .4 * Math.sin(f.t / 90)))); g.addColorStop(1, rgba(VIOLETA, 0));
      c.fillStyle = g; c.fillRect(f.x - r, f.y - r, r * 2, r * 2); c.restore();},
    portal(c, f, p) {const ab = p < .18 ? ease(p / .18) : p > .82 ? 1 - ease((p - .82) / .18) : 1, r = f.r * ab, t = f.t / 1000; if (r < 2) return;
      c.save(); c.translate(f.x, f.y); c.scale(1, .27);
      let g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(2,0,5,.97)'); g.addColorStop(.72, 'rgba(14,5,26,.92)'); g.addColorStop(.92, rgba(VIOLETA, .55)); g.addColorStop(1, rgba(VIOLETA, 0));
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill();
      c.globalCompositeOperation = 'lighter';
      // anel de runas girando
      c.strokeStyle = rgba(VIOLETA, .8); c.lineWidth = 7; c.beginPath(); c.arc(0, 0, r * .86, 0, 6.283); c.stroke();
      c.strokeStyle = rgba(LILAS, .7); c.lineWidth = 4;
      for (let k = 0; k < 12; k++) {const a0 = k / 12 * 6.283 + t * 1.4; c.beginPath(); c.arc(0, 0, r * .74, a0, a0 + .26); c.stroke();}
      // um olho no fundo do vazio, que se abre e olha
      const olho = Math.max(0, Math.sin(Math.PI * Math.min(1, p * 1.4)));
      c.strokeStyle = rgba(LILAS, .6 * olho); c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, r * .36, r * .36 * olho, 0, 0, 6.283); c.stroke();
      g = c.createRadialGradient(0, 0, 0, 0, 0, r * .16); g.addColorStop(0, rgba([255, 230, 255], .9 * olho)); g.addColorStop(1, rgba(VIOLETA, 0)); c.fillStyle = g; c.fillRect(-r * .16, -r * .16, r * .32, r * .32);
      c.restore();
      if (Math.random() < .4 * ab) faisca(f.x + R(-r, r) * .8, f.y + R(-8, 8), R(-15, 15), -R(60, 140), R(.5, .9), R(1.5, 3));},
  };
  function passa(lista, c, dt, des) {for (let i = lista.length - 1; i >= 0; i--) {const f = lista[i]; f.t += dt * 1000; if (f.t >= f.ms) {lista.splice(i, 1); continue;}
      const d = des[f.k]; if (d) d(c, f, f.t / f.ms);}}
  function chao(c, dt) {dt = Math.min(dt || .016, .05); passa(CH, c, dt, DES_CHAO);}
  function frente(c, dt) {dt = Math.min(dt || .016, .05);
    // fumaça primeiro (escura, por baixo do brilho)
    c.save();
    for (let i = P.length - 1; i >= 0; i--) {const q = P[i]; q.idade += dt; if (q.idade >= q.vida) {P.splice(i, 1); continue;}
      q.vx *= 1 - dt * 1.8; q.vy = q.vy * (1 - dt * 1.8) + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.k !== 's') continue;
      const k = q.idade / q.vida, r = q.tam * (1 + k * 1.2), a = Math.sin(Math.PI * k) * .45, g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
      g.addColorStop(0, `rgba(36,14,58,${a})`); g.addColorStop(.6, `rgba(60,24,96,${a * .5})`); g.addColorStop(1, 'rgba(60,24,96,0)'); c.fillStyle = g; c.fillRect(q.x - r, q.y - r, r * 2, r * 2);}
    c.restore();
    passa(FR, c, dt, DES);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const q of P) {if (q.k !== 'f') continue; const k = q.idade / q.vida, a = 1 - k, r = q.tam * 2.6, g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
      g.addColorStop(0, rgba(mix([255, 255, 255], q.cor, .35), .95 * a)); g.addColorStop(.4, rgba(q.cor, .6 * a)); g.addColorStop(1, rgba(q.cor, 0)); c.fillStyle = g; c.fillRect(q.x - r, q.y - r, r * 2, r * 2);}
    c.restore();}
  function limpa() {P.length = FR.length = CH.length = 0;}
  return {esferaVoo, estoura, drena, vazio, chao, frente, limpa};
})();
