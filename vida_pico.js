/* ============ VENTANIA DO PICO DO UIVO, feita por CODIGO (2026-11-30, pedido: "o efeito do vento nao combina com o
   cenario, tem que ser mais realista"; antes era a folha desenhada ref/trilha/fx_vento_pico.png, com cara de desenho animado;
   a versao antiga esta no git).
   O vento sopra da DIREITA para a ESQUERDA (igual as folhas do Jux no vento). Tudo segue a FORCA das rajadas (VPICO.G, 0..1):
   - RISCOS de neve: flocos passando muito rapido, cada um um risco fino e curto (borrao do movimento);
   - NEVE VARRIDA: nuvens baixas e compridas de po de neve correndo (camada do chao, atras do Jux);
   - VEUS de neve: lencois grandes e quase transparentes que atravessam a tela nas rajadas fortes (camada do ar).
   A neve que cai na tela (flocos do vila_motor.js) fica diagonal pela forca (VPICO.forca -> vento).
   O BARULHO do vento (vila_motor.js, ligaAudio) usa o mesmo G: gravacao em loop + uivo de ruido filtrado.
   Ganchos em vila_motor.js: vidaPasso(dt), vidaDesenha('chao'|'ar'). */
'use strict';
const VPICO = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const riscos = [], varre = [], veus = [];
  let t = 0, G = .5, rajada = 0, proxRaj = rnd(3, 6);
  const vis = () => {const hw = W / (2 * Z), hh = H / (2 * Z); return {x0: cam.x - hw, x1: cam.x + hw, y0: cam.y - hh, y1: cam.y + hh};};
  function passo(dt) {
    dt = Math.min(dt, .05);
    t += dt;
    // forca: um fundo que sobe e desce devagar + rajadas fortes de tempos em tempos (sobem rapido, descem devagar)
    proxRaj -= dt;
    if (proxRaj <= 0) {rajada = rnd(.6, 1); proxRaj = rnd(4, 9);}
    rajada = Math.max(0, rajada - dt * .32);
    const fundo = .38 + .14 * Math.sin(t * .37) + .08 * Math.sin(t * 1.13 + 1.7);
    G += (Math.min(1, fundo + rajada * .62) - G) * Math.min(1, dt * 2.2);
    const v = vis(), lh = v.y1 - v.y0;
    // riscos: quantidade e velocidade pela forca
    const alvo = 70 + 170 * G;
    for (let n = 0; riscos.length < alvo && n < 12; n++) {
      const z = rnd(.4, 1);
      riscos.push({x: Math.random() < .7 ? v.x1 + rnd(0, 60) : rnd(v.x0, v.x1), y: rnd(v.y0 - 40, v.y1), z,
        vx: -(260 + 420 * z), vy: 40 + 70 * z, a: rnd(.45, .9) * (.5 + z * .5)});
    }
    for (let i = riscos.length - 1; i >= 0; i--) {
      const r = riscos[i], k = .55 + G * .9;
      r.x += r.vx * k * dt;
      r.y += r.vy * k * dt + Math.sin(t * 6 + i) * 8 * dt;
      if (r.x < v.x0 - 80 || r.y > v.y1 + 40) riscos.splice(i, 1);
    }
    // neve varrida rente ao chao
    if (varre.length < 6 + 12 * G && Math.random() < dt * (3 + 9 * G))
      varre.push({x: v.x1 + rnd(20, 160), y: rnd(v.y0 + lh * .1, v.y1 + 10), rx: rnd(50, 130), ry: rnd(5, 12), vx: -rnd(180, 300), a: rnd(.14, .26), o: rnd(0, 6)});
    for (let i = varre.length - 1; i >= 0; i--) {
      const e = varre[i];
      e.x += e.vx * (.6 + G * .8) * dt;
      if (e.x + e.rx < v.x0 - 20) varre.splice(i, 1);
    }
    // veus grandes nas rajadas
    if (G > .62 && veus.length < 3 && Math.random() < dt * 1.6 * G)
      veus.push({x: v.x1 + rnd(200, 360), y: rnd(v.y0 + lh * .15, v.y1 - lh * .1), rx: rnd(220, 380), ry: rnd(35, 70), vx: -rnd(380, 520), a: rnd(.08, .14)});
    for (let i = veus.length - 1; i >= 0; i--) {
      const e = veus[i];
      e.x += e.vx * dt;
      if (e.x + e.rx < v.x0 - 40) veus.splice(i, 1);
    }
  }
  function mancha(e, cor, alfa, achata) {
    const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.rx);
    g.addColorStop(0, `rgba(${cor},${alfa})`);
    g.addColorStop(.55, `rgba(${cor},${alfa * .45})`);
    g.addColorStop(1, `rgba(${cor},0)`);
    ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1, achata); ctx.translate(-e.x, -e.y);
    ctx.fillStyle = g; ctx.fillRect(e.x - e.rx, e.y - e.rx, e.rx * 2, e.rx * 2); ctx.restore();
  }
  function chao() {
    // neve varrida: cada nuvem e um rastro comprido (3 manchas em fila, a da frente mais densa)
    for (const e of varre) {
      const a = e.a * (.5 + G * .7);
      for (let k = 0; k < 3; k++)
        mancha({x: e.x + k * e.rx * .6, y: e.y - k * 1.5 + Math.sin(t * 3 + e.o + k) * 1.5, rx: e.rx * (1 - k * .18)}, '225,235,255', a * (1 - k * .3), e.ry / e.rx);
    }
  }
  // LUZ DA LUA no mirante da subida (2026-11-30, pedido: 'que tivesse a luz da lua ali, um lugar bonito'): um facho largo que desce
  // da lua (canto de cima a direita) ate o mirante e uma poca de luz prateada no chao dele, respirando devagar
  const LUA = {x: 764, y: 33}, MIR = {x: 690, y: 190};
  function luaMirante() {
    if (REGIAO !== 'pico1') return;
    const p = .85 + .15 * Math.sin(t * .6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // facho: um trapezio do tamanho da lua ate o mirante, que some nas pontas
    const g = ctx.createLinearGradient(LUA.x, LUA.y, MIR.x, MIR.y);
    g.addColorStop(0, `rgba(170,200,255,${.2 * p})`); g.addColorStop(.6, `rgba(170,200,255,${.13 * p})`); g.addColorStop(1, 'rgba(170,200,255,0)');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(LUA.x - 22, LUA.y); ctx.lineTo(LUA.x + 22, LUA.y); ctx.lineTo(MIR.x + 70, MIR.y + 10); ctx.lineTo(MIR.x - 75, MIR.y - 5); ctx.closePath(); ctx.fill();
    // poca de luz no chao do mirante
    const r = 78;
    const q = ctx.createRadialGradient(MIR.x, MIR.y, 4, MIR.x, MIR.y, r);
    q.addColorStop(0, `rgba(200,220,255,${.4 * p})`); q.addColorStop(.5, `rgba(180,205,255,${.18 * p})`); q.addColorStop(1, 'rgba(180,205,255,0)');
    ctx.save(); ctx.translate(MIR.x, MIR.y); ctx.scale(1, .55); ctx.translate(-MIR.x, -MIR.y);
    ctx.fillStyle = q; ctx.fillRect(MIR.x - r, MIR.y - r, r * 2, r * 2); ctx.restore();
    // pozinho de luz flutuando no facho
    for (let i = 0; i < 14; i++) {
      const u = ((t * .05 + i * .071) % 1), x = LUA.x + (MIR.x - LUA.x) * u + Math.sin(t * .7 + i * 2.1) * (10 + 50 * u), y = LUA.y + (MIR.y - LUA.y) * u;
      const a = Math.sin(Math.PI * u) * .5;
      ctx.fillStyle = `rgba(230,240,255,${a})`; ctx.fillRect(x, y, 1.2, 1.2);
    }
    ctx.restore();
  }
  function ar() {
    luaMirante();
    for (const e of veus) mancha(e, '215,228,250', e.a * G, e.ry / e.rx);
    ctx.save(); ctx.lineCap = 'round';
    const k = .55 + G * .9, L = .03 + .035 * G;   // L = segundos de borrao do risco
    for (const r of riscos) {
      ctx.strokeStyle = `rgba(235,244,255,${r.a})`;
      ctx.lineWidth = .8 + r.z * 1.3;
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.vx * k * L, r.y - r.vy * k * L); ctx.stroke();
    }
    ctx.restore();
  }
  return {passo, chao, ar, get G() {return G;}, forca: () => .9 + 1.6 * G};
})();
const PICO_VENTO = ['pico', 'pico1', 'pico2'];
function vidaPasso(dt) {if (PICO_VENTO.includes(REGIAO)) VPICO.passo(dt);}
function vidaDesenha(camada) {if (PICO_VENTO.includes(REGIAO)) VPICO[camada]();}
