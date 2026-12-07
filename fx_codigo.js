/* EFEITOS DAS HABILIDADES DO JUX FEITOS POR CODIGO (2026-11-28/29). Primeiro teste: a LAMINA GLACIAL.
   Versao 2 (2026-11-29, "os efeitos nao condizem com o ambiente; mais realista, nao tao desenhado"; "tira o efeito em
   volta da espada"): cores do proprio lugar (neve branco-acinzentada, sombra azul-cinza, gelo translucido), sem neon,
   sem contorno preto e sem brilho na espada. Neve de verdade: po levantando, nuvem de neve, gelo que racha e cai.
   Liga/desliga: localStorage 'jux_fx_codigo' ('1' = por codigo, '0' = o antigo). O lab dos lobos tem o botao.
   Tudo em coordenadas do MUNDO da batalha (desenhado dentro da camera, depois dos efeitos antigos). */
'use strict';
const FXC = (() => {
  const P = [];          // particulas (po de neve, cacos de gelo, flocos)
  const F = [];          // formas (nuvens de neve, corte, cristais, geada no chao)
  // 2026-11-29 ("o Felipe e de elemento vento: um efeito sutil de verde nos ataques"): o que nasce durante uma acao do Felipe
  // ganha .verde; so o vento (faixas, riscos, redemoinho, tornado, ondas de ar e nuvens de neve) usa esse tom verde-acinzentado.
  const doFelipe = () => o.mudo && o.quem === 'felipe';
  const marcaVerde = arr => {const ori = arr.push; arr.push = function (...it) {if (doFelipe()) for (const x of it) if (x && typeof x === 'object') x.verde = true; return ori.apply(this, it);};};
  marcaVerde(P); marcaVerde(F);
  const o = {on: (() => {try {return localStorage.getItem('jux_fx_codigo') !== '0';} catch (e) {return true;}})()};
  const R = (a, b) => a + Math.random() * (b - a);
  const ease = t => 1 - Math.pow(1 - t, 3);
  // paleta tirada do fundo da trilha (neve no sol fraco, sombra fria, gelo do riacho)
  const NEVE = ['#e9eef6', '#dde4ef', '#cfd8e6'], SOMBRA = '#8f9cb6', GELO_CLARO = [214, 228, 240], GELO_MEIO = [160, 186, 210], GELO_ESC = [104, 132, 166];
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  // nuvens: [centro, meio, borda, opacidade]
  const CORES_NUVEM = {neve: ['240,244,250', '214,222,236', '200,210,228', .75], cinza: ['150,158,178', '128,138,160', '120,130,152', .55],
    poeira: ['176,168,160', '150,142,134', '140,132,124', .6], fumaca: ['92,90,96', '72,70,78', '60,58,66', .62], sombra: ['58,48,72', '44,36,58', '30,24,40', .6],
    vapor: ['236,238,242', '214,218,226', '200,206,216', .55], agua: ['200,214,228', '170,190,210', '150,172,196', .5],
    vento: ['234,243,236', '210,226,214', '192,210,198', .7], terra: ['158,128,98', '132,104,80', '110,86,66', .62], cinzaC: ['122,114,110', '98,92,90', '80,74,72', .62]};

  // ---------- particulas ----------
  function po(x, y, vx, vy, vida, tam, g) {P.push({tipo: 'po', x, y, vx, vy, vida, idade: 0, tam, g: g == null ? 380 : g, cor: NEVE[(Math.random() * 3) | 0], chao: y + R(4, 30)});}
  function caco(x, y, vx, vy, vida, tam, chao) {P.push({tipo: 'caco', x, y, vx, vy, vida, idade: 0, tam, g: 900, rot: R(0, 6.28), vr: R(-12, 12), chao, parado: false});}
  function floco(x, y, vx, vy, vida) {P.push({tipo: 'floco', x, y, vx, vy, vida, idade: 0, tam: R(1.5, 3), g: 30, fase: R(0, 6)});}

  // ---------- formas ----------
  function nuvem(x, y, r, ms, vx, vy, escura) {F.push({tipo: 'nuvem', x, y, r, ms, vx: vx || 0, vy: vy || -12, t: 0, cor: escura === true ? 'cinza' : (escura || 'neve'), bolhas: Array.from({length: 7}, () => [R(-1, 1), R(-.5, .3), R(.45, .9)])});}
  function corte(x, y, raio, ang0, ang1, ms) {F.push({tipo: 'corte', x, y, raio, ang0, ang1, ms, t: 0});}
  function cristal(x, y, alt, larg, incl, atraso, dura) {F.push({tipo: 'cristal', x, y, alt, larg, incl, atraso, dura, t: 0, quebrou: false});}
  function geada(x, y, raio, ms) {const pts = Array.from({length: 22}, (_, i) => {const a = i / 22 * 6.283; return [Math.cos(a) * raio * R(.65, 1.15), Math.sin(a) * raio * .3 * R(.7, 1.2)];});
    F.push({tipo: 'geada', x, y, pts, ms, t: 0});}

  function atualiza(dt) {
    for (let i = P.length - 1; i >= 0; i--) {const p = P[i]; p.idade += dt; if (p.idade >= p.vida) {P.splice(i, 1); continue;}
      if (p.parado) continue;
      if (p.tipo === 'brasa') {p.vx += Math.sin(p.idade * 7 + p.fase) * 40 * dt;}
      if (p.tipo === 'gira') {p.a += p.va * dt; p.h += p.vh * dt; p.x = p.cx + Math.cos(p.a) * p.r; p.y = p.cy - p.h + Math.sin(p.a) * p.r * .3; continue;}
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.tipo === 'po') {p.vx *= Math.pow(.15, dt); p.vy *= Math.pow(.5, dt); if (p.y > p.chao) {p.y = p.chao; p.vy = 0; p.vx *= .5;}}
      else if (p.tipo === 'gota') {if (p.y > p.chao) {p.idade = p.vida;}}
      else if (p.tipo === 'caco' || p.tipo === 'lasca') {p.rot += p.vr * dt; if (p.y > p.chao) {p.y = p.chao; if (Math.abs(p.vy) > 120) {p.vy *= -.25; p.vx *= .5; p.vr *= .4;} else {p.parado = true;}}}
      else if (p.tipo === 'floco') {p.x += Math.sin(p.idade * 3 + p.fase) * 12 * dt;}}
    for (let i = F.length - 1; i >= 0; i--) {const f = F[i]; f.t += dt * 1000;
      if (f.tipo === 'cristal') {
        if (!f.quebrou && f.t > f.atraso + f.dura) {f.quebrou = true;
          for (let k = 0; k < 10; k++) {const h = R(.05, .95) * f.alt; caco(f.x + R(-f.larg, f.larg) * .5 + h * f.incl, f.y - h, R(-140, 140), R(-240, -40), R(1.4, 2.2), R(3, 7), f.y + R(-3, 10));}
          nuvem(f.x, f.y - 8, f.larg * 1.1, 900, R(-10, 10), -14);}
        if (f.t > f.atraso + f.dura + 60) {F.splice(i, 1); continue;}}
      else if (f.t > f.ms) {F.splice(i, 1); continue;}}
  }

  function desenha(c, dt) {
    atualiza(dt);
    desenhaObjetos(c, dt);
    // primeiro o que fica no chao (geada, cacos parados)
    for (const f of F) if (f.tipo === 'geada') desenhaGeada(c, f);
    for (const f of F) {
      if (DES[f.tipo]) {DES[f.tipo](c, f); continue;}
      if (f.tipo === 'aurora') desenhaAurora(c, f);
      else if (f.tipo === 'nevoaC') {const p = f.t / f.ms, a = Math.sin(Math.min(1, p) * Math.PI) * f.a, x = f.x + f.vx * f.t / 1000; c.save(); const g = c.createRadialGradient(x, f.y, 0, x, f.y, f.r);
        g.addColorStop(0, 'rgba(222,230,242,' + a + ')'); g.addColorStop(1, 'rgba(222,230,242,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, f.y, f.r, f.r * .35, 0, 0, 6.283); c.fill(); c.restore();}
      else if (f.tipo === 'vento') {const p = f.t / f.ms, a = Math.sin(Math.min(1, p) * Math.PI) * .18 * f.forca; c.save(); c.fillStyle = 'rgba(214,222,236,' + a + ')'; c.fillRect(-5000, -5000, 10000, 10000); c.restore();}
      else if (f.tipo === 'nuvem') desenhaNuvem(c, f);
      else if (f.tipo === 'racha' && f.L && o.desenhaRacha) o.desenhaRacha(c, f);
      else if (f.tipo === 'corte') desenhaCorte(c, f);
      else if (f.tipo === 'cristal') desenhaCristal(c, f);}
    c.save();
    for (const p of P) {const a = Math.min(1, (1 - p.idade / p.vida) * 1.6);
      if (p.tipo === 'po') {c.globalAlpha = a * .9; c.fillStyle = p.cor; c.beginPath(); c.arc(p.x, p.y, p.tam, 0, 6.283); c.fill();}
      else if (p.tipo === 'brasa') {const fl = .6 + .4 * Math.sin(p.idade * 30 + p.fase); c.globalAlpha = a * fl; c.fillStyle = p.idade / p.vida < .5 ? '#ffb45a' : '#d8622e'; c.fillRect(p.x, p.y, p.tam, p.tam);}
      else if (p.tipo === 'gota') {c.globalAlpha = a * .8; c.fillStyle = p.cor; c.beginPath(); c.ellipse(p.x, p.y, p.tam * .7, p.tam, Math.atan2(p.vy, p.vx) + 1.57, 0, 6.283); c.fill();}
      else if (p.tipo === 'lasca') {c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = a; c.fillStyle = p.cor; c.fillRect(-p.tam / 2, -p.tam / 3, p.tam, p.tam * .66); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-p.tam / 2, -p.tam / 3, p.tam, 1.5); c.restore();}
      else if (p.tipo === 'fagulha') {c.globalAlpha = a; c.strokeStyle = p.idade / p.vida < .4 ? '#fff6d8' : '#ffb24a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .025, p.y - p.vy * .025); c.stroke();}
      else if (p.tipo === 'gira') {c.globalAlpha = a * .85; c.fillStyle = p.verde && /^#[c-f]/i.test(p.cor || '') ? '#d4ead8' : p.cor; c.beginPath(); c.arc(p.x, p.y, p.tam, 0, 6.283); c.fill();}
      else if (p.tipo === 'risco') {c.globalAlpha = a * .45; c.strokeStyle = p.verde ? '#73907f' : '#6f7f9c'; c.lineWidth = p.grosso ? 6 : 2.4; c.beginPath(); c.moveTo(p.x, p.y + 2); c.lineTo(p.x - p.tam, p.y + 2 - p.tam * .2); c.stroke(); c.globalAlpha = a * .75; c.strokeStyle = p.verde ? '#eefaf0' : '#f4f7fb'; c.lineWidth = p.grosso ? 3.5 : 1.6; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.tam, p.y - p.tam * .2); c.stroke();}
      else if (p.tipo === 'floco') {c.globalAlpha = a * .85; c.fillStyle = '#f2f6fb'; c.fillRect(p.x, p.y, p.tam, p.tam);}
      else if (p.tipo === 'caco') {c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = a;
        c.fillStyle = rgba(GELO_MEIO, .85); c.beginPath(); c.moveTo(0, -p.tam); c.lineTo(p.tam * .6, p.tam * .45); c.lineTo(-p.tam * .55, p.tam * .5); c.closePath(); c.fill();
        c.fillStyle = rgba(GELO_CLARO, .9); c.beginPath(); c.moveTo(0, -p.tam); c.lineTo(-p.tam * .55, p.tam * .5); c.lineTo(-p.tam * .1, p.tam * .1); c.closePath(); c.fill(); c.restore();}}
    c.restore();
  }

  // aurora: faixas onduladas e suaves, verde-agua e azul, que aparecem e somem devagar (sem brilho forte)
  function desenhaAurora(c, f) {const p = f.t / f.ms, a = Math.sin(Math.min(1, p) * Math.PI), t = f.t / 1000 + f.fase;
    c.save();
    for (let b = 0; b < 3; b++) {const y0 = -40 + b * 38, cor = b === 1 ? '120,200,190' : '110,170,210';
      for (let x = -40; x < Wd() + 40; x += 6) {const y = y0 + Math.sin(x * .012 + t * .9 + b) * 26 + Math.sin(x * .031 - t * .6) * 10, h = 70 + 40 * Math.sin(x * .02 + t + b * 2);
        const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(' + cor + ',0)'); g.addColorStop(.6, 'rgba(' + cor + ',' + (.16 * a) + ')'); g.addColorStop(1, 'rgba(' + cor + ',0)');
        c.fillStyle = g; c.fillRect(x, y, 7, h);}}
    c.restore();}

  // nuvem de neve: varias bolhas brancas-acinzentadas, base mais escura, abrem e se desfazem
  function desenhaNuvem(c, f) {if (f.verde && f.cor === 'neve') f.cor = 'vento'; const p = f.t / f.ms, cres = ease(Math.min(1, p * 1.6)), a = p < .35 ? 1 : Math.max(0, 1 - (p - .35) / .65);
    const x = f.x + f.vx * f.t / 1000, y = f.y + f.vy * f.t / 1000, r = f.r * (.45 + .75 * cres);
    c.save();
    for (const [bx, by, br] of f.bolhas) {const cx = x + bx * r * .8, cy = y + by * r * .6, rr = r * br;
      const g = c.createRadialGradient(cx, cy - rr * .2, 0, cx, cy, rr);
      const C = CORES_NUVEM[f.cor] || CORES_NUVEM.neve;
      g.addColorStop(0, `rgba(${C[0]},${C[3] * a})`); g.addColorStop(.6, `rgba(${C[1]},${C[3] * .66 * a})`); g.addColorStop(1, `rgba(${C[2]},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rr, 0, 6.283); c.fill();}
    c.restore();}

  // corte: o rastro de ar da lamina, fino e translucido (como o borrao de um movimento rapido), com po de neve nele
  function desenhaCorte(c, f) {const p = f.t / f.ms, varre = ease(Math.min(1, p / .25)), a = p < .25 ? 1 : Math.max(0, 1 - (p - .25) / .75);
    const a0 = f.ang0, a1 = f.ang0 + (f.ang1 - f.ang0) * varre, n = 36;
    c.save(); c.translate(f.x, f.y);
    for (const [esp, cor, al] of [[26, '205,216,232', .22], [12, '232,238,246', .45], [3.5, '255,255,255', .85]]) {c.beginPath();
      for (let k = 0; k <= n; k++) {const u = k / n, an = a0 + (a1 - a0) * u, e = esp * Math.sin(Math.PI * Math.pow(u, .8)); c.lineTo(Math.cos(an) * (f.raio + e / 2), Math.sin(an) * (f.raio + e / 2) * .58);}
      for (let k = n; k >= 0; k--) {const u = k / n, an = a0 + (a1 - a0) * u, e = esp * Math.sin(Math.PI * Math.pow(u, .8)); c.lineTo(Math.cos(an) * (f.raio - e / 2), Math.sin(an) * (f.raio - e / 2) * .58);}
      c.closePath(); c.fillStyle = `rgba(${cor},${al * a})`; c.fill();}
    c.restore();}

  // cristal de gelo: translucido (deixa ver o fundo), faces com degrade suave, sem contorno preto; reflexo fino de luz
  function desenhaCristal(c, f) {
    const t = f.t - f.atraso; if (t <= 0 || f.quebrou) return;
    const cres = ease(Math.min(1, t / 130)), h = f.alt * cres, w = f.larg, tx = f.incl * h;
    c.save(); c.translate(f.x, f.y);
    c.fillStyle = 'rgba(90,104,140,.28)'; c.beginPath(); c.ellipse(0, 2, w * .85, w * .2, 0, 0, 6.283); c.fill();
    const topo = [tx, -h], esq = [-w / 2, 0], dir = [w / 2, 0], meio = [w * .06 + tx * .2, -h * .2];
    let g = c.createLinearGradient(-w / 2, 0, tx, -h); g.addColorStop(0, rgba(GELO_MEIO, .7)); g.addColorStop(1, rgba(GELO_CLARO, .85));
    c.fillStyle = g; c.beginPath(); c.moveTo(...esq); c.lineTo(...topo); c.lineTo(...meio); c.closePath(); c.fill();
    g = c.createLinearGradient(w / 2, 0, tx, -h); g.addColorStop(0, rgba(GELO_ESC, .7)); g.addColorStop(1, rgba(GELO_MEIO, .75));
    c.fillStyle = g; c.beginPath(); c.moveTo(...meio); c.lineTo(...topo); c.lineTo(...dir); c.closePath(); c.fill();
    c.fillStyle = rgba(GELO_ESC, .6); c.beginPath(); c.moveTo(...esq); c.lineTo(...meio); c.lineTo(...dir); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-w * .2, -h * .08); c.lineTo(tx * .85, -h * .85); c.stroke();
    // neve grudada na base
    c.fillStyle = 'rgba(232,238,246,.9)'; c.beginPath(); c.ellipse(0, -1, w * .55, w * .14, 0, 0, 6.283); c.fill();
    c.restore();
  }

  // geada: a neve em volta fica branca e brilhante (congelou), mancha irregular que some devagar
  function desenhaGeada(c, f) {const p = f.t / f.ms, cres = ease(Math.min(1, p * 4)), a = p < .5 ? .55 : .55 * (1 - (p - .5) / .5);
    c.save(); c.translate(f.x, f.y); c.scale(cres, cres);
    c.fillStyle = `rgba(236,242,250,${a})`; c.beginPath(); f.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
    c.fillStyle = `rgba(160,180,206,${a * .45})`; c.beginPath(); f.pts.forEach(([x, y], i) => i ? c.lineTo(x * .6, y * .6) : c.moveTo(x * .6, y * .6)); c.closePath(); c.fill();
    c.restore();}

  // ---------- LAMINA GLACIAL por codigo ----------
  async function lamina() {
    hero.mp -= 8; banner('Lâmina Glacial'); som('magia_gelo', .6); golpeSfx(1, 990); setFrame('lamina', 0);
    const ex = enemy.x, eAlt = (typeof ALT_INIM === 'object' && ALT_INIM[enemy.tipo]) || 150, ey = enemy.y, emy = ey - eAlt * .5;
    // 1) CARGA: o frio junta em volta dele: a neve do chao levanta devagar e flocos rodam (sem brilho na espada)
    let hx = hero.x - hero.lunge;
    for (let k = 0; k < 26; k++) po(hx + R(-90, 90), hero.y + R(-4, 6), R(-30, 30), R(-120, -40), R(.6, 1), R(1.5, 3.5), 60);
    for (let k = 0; k < 14; k++) floco(hx + R(-120, 120), hero.y - R(60, 200), R(-20, 20), R(10, 40), R(.8, 1.3));
    nuvem(hx, hero.y - 4, 70, 900, 0, -6);
    await wait(500);
    // 2) INVESTIDA: neve espirrando dos pes a cada passo
    setFrame('lamina', 1);
    const corre = setInterval(() => {const x = hero.x - hero.lunge; for (let k = 0; k < 5; k++) po(x + R(-14, 14), hero.y + R(-3, 3), R(60, 220), R(-200, -60), R(.4, .8), R(1.5, 3.5));
      if (Math.random() < .5) nuvem(x + 20, hero.y - 6, 26, 500, 40, -10);}, 45);
    await vaiAte(alc(-30), 300, easeOut);
    clearInterval(corre);
    // 3) CORTE: o rastro de ar da lamina, com neve fina sendo cortada junto
    setFrame('lamina', 2); swordSfx();
    corte(ex + 40, emy, 180, -2.45, .95, 460);
    for (let k = 0; k < 18; k++) {const a = R(-2.3, .8); po(ex + 40 + Math.cos(a) * 180, emy + Math.sin(a) * 180 * .58, R(-260, -80), R(-120, 40), R(.5, .9), R(1.5, 3), 200);}
    await wait(150);
    setFrame('lamina', 3); if (BAT && BAT.anims.lamina) setTimeout(() => {if (hero.anim === 'lamina' && hero.at === 3) setFrame('lamina', 5);}, 120);
    // 4) IMPACTO: a neve explode em volta, estacas de gelo rompem o chao e quebram, a neve congela em volta, cacos caem
    shake = Math.max(shake, 16);
    nuvem(ex, ey - 20, 120, 1300, 0, -16); nuvem(ex - 70, ey - 6, 70, 1100, -30, -8); nuvem(ex + 70, ey - 6, 70, 1100, 30, -8);
    for (let k = 0; k < 46; k++) {const a = R(Math.PI * 1.05, Math.PI * 1.95), v = R(160, 460); po(ex + R(-30, 30), ey - R(0, 20), Math.cos(a) * v, Math.sin(a) * v, R(.6, 1.2), R(1.5, 4));}
    const lados = [[-95, 64, 26, -.2, 0], [-45, 108, 32, -.08, 30], [8, 136, 38, .03, 10], [58, 100, 30, .12, 50], [104, 68, 24, .22, 80], [-138, 44, 18, -.32, 110], [146, 48, 18, .3, 130]];
    for (const [dx, alt, larg, incl, atr] of lados) cristal(ex + dx, ey + 6, alt, larg, incl, atr, 700);
    geada(ex, ey + 6, 200, 2600);
    hitEnemy(dmg(62, .15), true, true); poeEstado(enemy, 'lento', 2, 1, enemy.tipo);
    await wait(450); hero.charge = 0;
    setFrame('lamina', 4); await wait(280);
    await backHome();
  }


  // ================= AS OUTRAS HABILIDADES (2026-11-29, "faz as outras assim") =================
  // Enquanto uma habilidade do Jux roda, o.mudo desliga os efeitos antigos (efeitos_fx.js, playFx, spark, slashFx) e
  // entram estes, no mesmo estilo: neve, nevoa, vento, gelo translucido. comeca(kind) = o ambiente da habilidade;
  // acerto(e, crit) = o que aparece em cada inimigo atingido (depende da habilidade).
  const Wd = () => (typeof W === 'number' ? W : 960);
  // vento de nevasca: riscos de neve atravessando o campo inteiro na diagonal
  function nevasca(ms, forca) {F.push({tipo: 'vento', ms, t: 0, forca: forca || 1}); o.sopra(ms, 1.2 * (forca || 1));
    const n = Math.round(90 * (forca || 1)), fim = performance.now() + ms;
    const gera = setInterval(() => {if (performance.now() > fim) {clearInterval(gera); return;}
      for (let k = 0; k < n / 12; k++) P.push({tipo: 'risco', x: R(-120, Wd()), y: R(-40, 560), vx: R(700, 1100), vy: R(120, 220), vida: R(.5, .9), idade: 0, tam: R(10, 26), g: 0});}, 60);}
  // redemoinho de neve em volta de um ponto (Tempestade)
  function redemoinho(x, y, ms) {const fim = performance.now() + ms;
    const gera = setInterval(() => {if (performance.now() > fim) {clearInterval(gera); return;}
      for (let k = 0; k < 9; k++) P.push({tipo: 'gira', cx: x, cy: y, a: R(0, 6.28), r: R(30, 150), h: R(0, 40), vh: R(160, 360), va: R(5, 9), vida: R(.6, 1.1), idade: 0, tam: R(2.5, 5), cor: NEVE[(Math.random() * 3) | 0]});}, 40);
    nuvem(x, y - 10, 110, ms, 0, -4);}
  // aurora: cortinas suaves no ceu
  function aurora(ms) {F.push({tipo: 'aurora', ms, t: 0, fase: R(0, 6)});}
  // nevoa baixa cobrindo o campo
  function nevoaCampo(ms, a) {for (let k = 0; k < 9; k++) F.push({tipo: 'nevoaC', x: R(0, Wd()), y: R(380, 520), r: R(120, 220), vx: R(-20, 20), ms: ms * R(.8, 1.1), t: 0, a: a || .35});}
  // flocos subindo (cura)
  function sobe(x, y, n, ms) {for (let k = 0; k < n; k++) setTimeout(() => P.push({tipo: 'floco', x: x + R(-70, 70), y: y - R(0, 20), vx: R(-10, 10), vy: R(-90, -40), vida: R(1, 1.6), idade: 0, tam: R(2, 3.5), g: -10, fase: R(0, 6)}), R(0, ms));}
  // cacos e nuvem num ponto (estouro de gelo)
  function estouro(x, y, chao, forca) {forca = forca || 1;
    for (let k = 0; k < 10 * forca; k++) caco(x + R(-20, 20), y + R(-20, 20), R(-220, 220) * forca, R(-320, -60), R(1.2, 2), R(3, 7), chao + R(-4, 10));
    for (let k = 0; k < 18 * forca; k++) {const a = R(Math.PI * 1.05, Math.PI * 1.95), v = R(120, 360) * forca; po(x + R(-20, 20), chao - R(0, 15), Math.cos(a) * v, Math.sin(a) * v, R(.5, 1), R(1.5, 3.5));}
    nuvem(x, chao - 16, 60 * forca, 900 + 300 * forca, 0, -12);}
  // estacas em volta de um inimigo (quantas e de que tamanho depende da forca)
  function estacas(x, chao, forca, atraso) {if (o.quem === 'jux' || o.quem == null) marca('gelo', x, chao + 4, {forca: Math.min(1.3, .8 + (forca || 1) * .3)});const n = Math.round(3 + 3 * forca);
    for (let k = 0; k < n; k++) {const u = (k / (n - 1)) * 2 - 1, alt = (70 + 70 * forca) * (1 - Math.abs(u) * .55) * R(.85, 1.1);
      cristal(x + u * (70 + 50 * forca), chao + 6 + R(-4, 4), alt, 18 + 14 * forca * (1 - Math.abs(u) * .4), u * .28, (atraso || 0) + Math.abs(u) * 90 + R(0, 30), 640 + 120 * forca);}
    geada(x, chao + 6, 110 + 90 * forca, 2400);}
  function cortes(x, y, n, raio) {for (let k = 0; k < n; k++) {const a0 = R(-3, -1.8), d = R(2.6, 3.4); setTimeout(() => corte(x + R(-20, 20), y + R(-20, 20), raio * R(.8, 1.1), a0, a0 + d, 420), k * 70);}}

  const ALT = e => (typeof ALT_INIM === 'object' && ALT_INIM[e.tipo]) || 150;
  o.mudo = false; o.kind = null;
  o.comeca = kind => {o.mudo = true; o.kind = kind; const hx = hero.x - hero.lunge, hy = hero.y;
    const alvos = typeof inimigos === 'function' ? inimigos() : [enemy], cx = alvos.reduce((s, e) => s + e.x, 0) / Math.max(1, alvos.length), cy = alvos.reduce((s, e) => s + e.y, 0) / Math.max(1, alvos.length);
    for (let k = 0; k < 18; k++) po(hx + R(-80, 80), hy + R(-4, 6), R(-25, 25), R(-110, -40), R(.6, 1), R(1.5, 3.2), 60);
    nuvem(hx, hy - 4, 60, 800, 0, -6);
    if (kind === 'storm') {setTimeout(() => redemoinho(enemy.x, enemy.y, 2000), 450); setTimeout(() => o.ventoLongo(2600, .75), 350);}
    else if (kind === 'nevasca') setTimeout(() => {nevasca(2600, 1.2); nevoaCampo(3000, .3); o.ventoLongo(3400, .9);}, 300);


    else if (kind === 'estalactites') {o.som('swing', .7); o.ventoLongo(3000, .55); for (let k = 0; k < 5; k++) setTimeout(() => nuvem(cx + R(-160, 160), -60 + R(-20, 20), R(110, 170), 3200, R(-8, 8), 2, true), 600 + k * 60);}
    else if (kind === 'aurora_b') aurora(3000);
    else if (kind === 'coracao') setTimeout(() => {sobe(hx, hy, 40, 1500); geada(hx, hy + 6, 150, 2600); nuvem(hx, hy - 6, 90, 1600, 0, -10);}, 700);
    else if (kind === 'escudo') setTimeout(() => {geada(hx, hy + 6, 140, 2000); const n = 7; for (let k = 0; k < n; k++) {const a = k / n * 6.283; cristal(hx + Math.cos(a) * 95, hy + 6 + Math.sin(a) * 22, R(50, 80), R(14, 20), Math.cos(a) * .15, k * 40, 700);}}, 500);

    else if (kind === 'prisao') setTimeout(() => {const n = 9; for (let k = 0; k < n; k++) {const u = k / (n - 1); cristal(hx + (enemy.x - hx) * u, hy + 6 + (enemy.y - hy) * u, 26 + 30 * u, 10 + 6 * u, R(-.1, .1), k * 45, 420);}}, 600);

  };
  o.termina = () => {o.mudo = false; o.kind = null;};
  o.acerto = (e, crit) => {const k = o.kind, x = e.x, chao = e.y, my = e.y - ALT(e) * .5, f = crit ? 1.25 : 1;
    if (k === 'danca') {cortes(x + 30, my, 1, 170); estouro(x, my, chao, .5 * f);}
    else if (k === 'storm') estouro(x, my, chao, .55 * f);
    else if (k === 'estalactites') {o.som('quebra', .9); o.som('terra', .55, 30); cristal(x + R(-20, 20), chao + 4, R(80, 120), R(16, 22), R(-.08, .08), 0, 900); estouro(x, chao - 40, chao, .7 * f); shake = Math.max(shake, 9);}
    else if (k === 'res' || k === 'res3' || k === 'final' || k === 'zero' || k === 'lanca' || k === 'kelvin' || k === 'espelho' || k === 'espelho_reflexo') {estouro(x, my, chao, .5 * f);}
    else if (k === 'prisao' || k === 'aurora_b') {estacas(x, chao, 1 * f); estouro(x, my, chao, .9 * f);}
    else if (k === 'espelho_reflexo' || k === 'espelho') {cortes(x + 20, my, 1, 160); estouro(x, my, chao, .8 * f);}
    else if (k === 'nevasca') {estouro(x, my, chao, .8 * f); estacas(x, chao, .6 * f); o.som('quebra', .65); o.som('terra', .35, 40);}   // espinhos rompendo o chao: gelo rachando + baque
    else {estouro(x, my, chao, .8 * f); estacas(x, chao, .6 * f);}
  };

  // ================= O QUE FICA NA TELA (2026-11-29): cupula do Escudo, jaula da Prisao, espelho, domo, clima da Nevasca ====
  // gelo translucido da cor do riacho, sem neon: deixa ver o que esta atras, so com reflexos finos
  function blocoGelo(c, x, chao, larg, alt, a, rachado) {
    c.save(); c.translate(x, chao);
    const g = c.createLinearGradient(-larg / 2, -alt, larg / 2, 0);
    g.addColorStop(0, rgba(GELO_CLARO, .42 * a)); g.addColorStop(.5, rgba(GELO_MEIO, .3 * a)); g.addColorStop(1, rgba(GELO_ESC, .4 * a));
    c.fillStyle = g; c.beginPath(); c.moveTo(-larg / 2, 0); c.lineTo(-larg / 2 + 8, -alt * .82); c.lineTo(-larg * .15, -alt); c.lineTo(larg * .22, -alt * .95);
    c.lineTo(larg / 2 - 6, -alt * .78); c.lineTo(larg / 2, 0); c.closePath(); c.fill();
    c.strokeStyle = rgba(GELO_CLARO, .55 * a); c.lineWidth = 2; c.stroke();
    c.strokeStyle = `rgba(255,255,255,${.5 * a})`; c.lineWidth = 2; c.beginPath(); c.moveTo(-larg * .3, -alt * .2); c.lineTo(-larg * .18, -alt * .85); c.stroke();
    c.beginPath(); c.moveTo(larg * .25, -alt * .3); c.lineTo(larg * .3, -alt * .6); c.stroke();
    if (rachado) {c.strokeStyle = `rgba(255,255,255,${.7 * a})`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -alt * .9); c.lineTo(-larg * .1, -alt * .55); c.lineTo(larg * .08, -alt * .35); c.lineTo(-larg * .04, -alt * .1); c.stroke();}
    c.fillStyle = `rgba(232,238,246,${.85 * a})`; c.beginPath(); c.ellipse(0, -2, larg * .55, 7, 0, 0, 6.283); c.fill();
    c.restore();}
  o.jaula = (c, e, t, alfa) => {const alt = ALT(e) * 1.15, larg = Math.max(110, alt * .9); blocoGelo(c, e.x, e.y + 6, larg, alt, alfa == null ? 1 : alfa, false);};
  o.cupula = (c, x, chao, rachada, t) => {c.save(); c.translate(x, chao); const r = 120, h = 210;
    const g = c.createRadialGradient(-30, -h * .7, 10, 0, -h * .45, r * 1.3);
    g.addColorStop(0, rgba(GELO_CLARO, .4)); g.addColorStop(.7, rgba(GELO_MEIO, .26)); g.addColorStop(1, rgba(GELO_ESC, .45));
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, h, 0, Math.PI, 2 * Math.PI); c.closePath(); c.fill();
    c.strokeStyle = rgba(GELO_CLARO, .7); c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, r * .8, h * .88, 0, Math.PI * 1.2, Math.PI * 1.45); c.stroke();
    if (rachada) {c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-r * .4, -h * .8); c.lineTo(-r * .2, -h * .5); c.lineTo(-r * .45, -h * .3); c.moveTo(-r * .2, -h * .5); c.lineTo(r * .1, -h * .45); c.stroke();}
    c.fillStyle = 'rgba(232,238,246,.7)'; c.beginPath(); c.ellipse(0, -2, r, 10, 0, 0, 6.283); c.fill();
    c.restore();};
  o.espelho = (c, x, chao, t) => o.espelhoDes(c, x, chao, 1);
  o.domo = (c, x, chao, t) => {c.save(); const g = c.createRadialGradient(x, chao - 90, 10, x, chao - 90, 150); g.addColorStop(0, 'rgba(230,240,246,.0)'); g.addColorStop(.8, 'rgba(220,234,240,.12)'); g.addColorStop(1, 'rgba(220,234,240,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, chao - 90, 150, 150, 0, 0, 6.283); c.fill(); c.restore();};
  // clima da Nevasca: ceu mais cinza (nuvem baixa), geada branca no chao e nevoa arrastando; a neve caindo continua a do jogo
  o.climaFundo = (c, clima) => {const f = clima.forca; c.save();
    c.fillStyle = `rgba(150,160,180,${.22 * f})`; c.fillRect(-5000, -5000, 10000, 5120);
    for (const g of clima.geada) {c.fillStyle = `rgba(236,242,250,${.5 * f})`; c.beginPath(); c.ellipse(g.x, g.y, 70 * g.s / 2.4, 12, 0, 0, 6.283); c.fill();}
    c.restore();};
  o.climaFrente = (c, n, f) => {const g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, 150 * n.s / 2.6); g.addColorStop(0, `rgba(222,230,242,${n.a * f * .8})`); g.addColorStop(1, 'rgba(222,230,242,0)');
    c.save(); c.fillStyle = g; c.beginPath(); c.ellipse(n.x, n.y, 150 * n.s / 2.6, 50 * n.s / 2.6, 0, 0, 6.283); c.fill(); c.restore();};

  // ================= TODO MUNDO (2026-11-29, "os efeitos de ataque de todo mundo, ate dos inimigos") =================
  // Bino = pancada bruta (neve, terra, pedra, poeira); Felipe = vento e flecha; inimigos = o "material" de cada um.
  // Os efeitos antigos ficam mudos durante a acao (o.mudo); os projeteis que sao objetos (flecha, pedra, bola) continuam.
  const brasas = (x, y, n, sobe) => {for (let k = 0; k < n; k++) P.push({tipo: 'brasa', x: x + R(-25, 25), y: y + R(-15, 15), vx: R(-60, 60), vy: R(-180, -60) * (sobe || 1), g: -20, vida: R(.6, 1.3), idade: 0, tam: R(2, 3.5), fase: R(0, 6)});};
  const gotas = (x, y, chao, n, cor) => {for (let k = 0; k < n; k++) P.push({tipo: 'gota', x: x + R(-15, 15), y: y + R(-15, 15), vx: R(-240, 240), vy: R(-340, -80), g: 950, vida: 1.4, idade: 0, tam: R(2, 4), cor: cor || 'rgba(176,196,216,1)', chao: chao + R(-4, 8)});};
  const lascas = (x, y, chao, n, cor, forca) => {for (let k = 0; k < n; k++) P.push({tipo: 'lasca', x: x + R(-15, 15), y: y + R(-15, 15), vx: R(-260, 260) * (forca || 1), vy: R(-380, -100) * (forca || 1), g: 950, vida: R(1.2, 2), idade: 0, tam: R(3, 7), rot: R(0, 6), vr: R(-10, 10), cor: cor || ['#6e6258', '#857868', '#5a5048'][(Math.random() * 3) | 0], chao: chao + R(-3, 10), parado: false});};
  const fagulhas = (x, y, n) => {for (let k = 0; k < n; k++) {const a = R(0, 6.28), v = R(250, 600); P.push({tipo: 'fagulha', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 700, vida: R(.25, .5), idade: 0, tam: 1});}};
  // CHAO DO MAPA (2026-11-29, "depois a gente vai entrar em outros biomas"): o que sobe do chao nos golpes depende do fundo da luta.
  // neve (trilhas, garganta, vale, pico), pedra (salao do Ignarok, vila atacada, caverna, Skoll, santuario), cinza (cinzas, ninho),
  // madeira (conves do barco no rio); qualquer outro = terra.
  const CHAO_DE = {trilha_acamp: 'neve', trilha: 'neve', trilha2: 'neve', garganta: 'neve', vale: 'neve', pico: 'neve',
    ignarok: 'pedra', ataque: 'pedra', caverna: 'pedra', skoll: 'pedra', santuario: 'pedra', cinzas: 'cinza', ninho: 'cinza', rio: 'madeira', rio_quente: 'madeira', lago_gelo: 'gelo'};   // lago_gelo: o lago congelado do trecho 2 (o gelo risca e racha)
  const chaoAtual = () => (typeof G === 'object' && G && CHAO_DE[G.fundo]) || 'terra';
  o.chaoAtual = chaoAtual; o.poChao = (x, chao, n, f) => poNeve(x, chao, n, f);
  const PO_CHAO = {neve: NEVE, pedra: ['#aaa59f', '#8e8984', '#c4bfb8'], cinza: ['#4c4644', '#6c6462', '#2f2b2a'], madeira: ['#cbb08a', '#aa8c64', '#e2cdaa'], terra: ['#8a6f55', '#a08468', '#6e5642'], gelo: ['#eaf7ff', '#bfe3ff', '#ffffff']};
  const NUVEM_CHAO = {neve: 'neve', pedra: 'poeira', cinza: 'cinzaC', madeira: 'poeira', terra: 'terra', gelo: 'neve'};
  const poC = (x, y, vx, vy, vida, tam, g) => {const L = PO_CHAO[chaoAtual()] || NEVE; P.push({tipo: 'po', x, y, vx, vy, vida, idade: 0, tam, g: g == null ? 380 : g, cor: L[(Math.random() * 3) | 0], chao: y + R(4, 30)});};
  const nuvemChao = (x, y, r, ms, vx, vy) => nuvem(x, y, r, ms, vx, vy, NUVEM_CHAO[chaoAtual()] || 'terra');
  // "poNeve" virou "o chao espirrando": neve, poeira de pedra com pedrinhas, cinza com brasas ou lascas de madeira
  const poNeve = (x, chao, n, forca) => {const m = chaoAtual();
    for (let k = 0; k < n; k++) {const a = R(Math.PI * 1.05, Math.PI * 1.95), v = R(120, 340) * (forca || 1); poC(x + R(-25, 25), chao - R(0, 12), Math.cos(a) * v, Math.sin(a) * v, R(.5, 1), R(1.5, 3.5));}
    if (m === 'pedra') lascas(x, chao - 6, chao, Math.ceil(n / 6), ['#8e8984', '#6e6a66', '#a9a49e'][(Math.random() * 3) | 0], .7 * (forca || 1));
    else if (m === 'madeira') lascas(x, chao - 6, chao, Math.ceil(n / 7), ['#a8845a', '#8a6a44'][(Math.random() * 2) | 0], .6 * (forca || 1));
    else if (m === 'cinza' && Math.random() < .6) brasas(x, chao - 8, Math.ceil(n / 10), .6);
    else if (m === 'gelo') lascas(x, chao - 6, chao, Math.ceil(n / 5), ['#dff3ff', '#a9d8ff', '#ffffff'][(Math.random() * 3) | 0], .7 * (forca || 1));};
  // racha escura no chao (pancada forte): linhas curtas que somem devagar
  function racha(x, y, n, larg) {const L = [];
    for (let i = 0; i < n; i++) {const a = Math.PI + (i / Math.max(1, n - 1)) * Math.PI + R(-.2, .2), pts = [[0, 0]]; let px = 0, py = 0;
      for (let k = 0; k < 4; k++) {const d = larg / 4 * R(.7, 1.3), aa = a + R(-.4, .4); px += Math.cos(aa) * d; py += Math.abs(Math.sin(aa)) * d * .25 + R(-2, 2); pts.push([px, py]);}
      L.push(pts);}
    F.push({tipo: 'racha', x, y, L, ms: 2200, t: 0}); if (larg >= 120) marca('racha', x, y, {L});}
  function desenhaRacha(c, f) {const p = f.t / f.ms, cres = ease(Math.min(1, p * 5)), a = p < .6 ? 1 : 1 - (p - .6) / .4;
    c.save(); c.translate(f.x, f.y); c.lineCap = 'round';
    const gl = chaoAtual() === 'gelo';
    for (const [w, cor] of (gl ? [[4, `rgba(140,205,255,${.35 * a})`], [1.5, `rgba(240,250,255,${.9 * a})`]] : [[4, `rgba(70,64,72,${.55 * a})`], [1.5, `rgba(36,32,40,${.8 * a})`]])) {c.strokeStyle = cor; c.lineWidth = w;
      for (const pts of f.L) {const n = Math.max(1, Math.round(pts.length * cres)); c.beginPath(); c.moveTo(0, 0); for (let k = 1; k < n; k++) c.lineTo(pts[k][0], pts[k][1]); c.stroke();}}
    c.restore();}
  o.desenhaRacha = desenhaRacha;
  // rajada de vento: linhas curvas translucidas passando (Felipe)
  function rajada(x0, y0, x1, y1, n) {for (let k = 0; k < (n || 4); k++) setTimeout(() => {const dy = R(-40, 40); corte((x0 + x1) / 2, (y0 + y1) / 2 + dy, Math.abs(x1 - x0) / 2, -2.9 + R(-.1, .1), -.25 + R(-.1, .1), 380);}, k * 50);}

  const ELEM = {lobo: 'neve', bolota: 'neve', bolotao: 'neve', skoll: 'neve', fenrir_prova: 'neve', presa: 'neve', goblin: 'terra', capitao: 'terra', goblin_rei: 'terra', lontra: 'agua',
    acolito: 'sombra', vesper: 'sombra', morcego_rei: 'neve', sombra_borin: 'sombra', sombra_ingrid: 'sombra', sombra_oskar: 'sombra', morcego: 'sombra', salamandra: 'fogo', mae_salamandra: 'fogo',
    ignarok: 'fogo', ignarok_chefe: 'fogo', ignarok_f2: 'fogo', fuligem: 'fuligem', forjado: 'metal', agua_viva: 'agua', enguia: 'fogo', serpente: 'agua', serpente_f2: 'agua',
    caranguejo: 'agua', caramujo: 'vapor', piranha: 'agua', sapo_fervente: 'vapor'};
  // impacto de um material num ponto (corpo atingido em y, pes em chao)
  function impacto(mat, x, y, chao, forca) {forca = forca || 1; if (mat === 'fogo' && forca >= .9) marca('queimado', x, chao + 4);
    if (mat === 'neve') {poNeve(x, chao, 16 * forca, forca); nuvem(x, y, 40 * forca, 700, 0, -10);}
    else if (mat === 'terra') {lascas(x, y, chao, 6 * forca, null, forca); poNeve(x, chao, 10 * forca, forca); nuvem(x, chao - 10, 50 * forca, 900, 0, -10, 'poeira');}
    else if (mat === 'sombra') {nuvem(x, y, 50 * forca, 1000, R(-10, 10), -20, 'sombra'); nuvem(x + R(-20, 20), y + 15, 35 * forca, 800, 0, -30, 'sombra');}
    else if (mat === 'fogo') {brasas(x, y, 14 * forca); nuvem(x, y - 10, 45 * forca, 1100, 0, -30, 'fumaca'); poNeve(x, chao, 6, .6);}
    else if (mat === 'fuligem') {nuvem(x, y, 60 * forca, 1300, 0, -12, 'fumaca'); nuvem(x + 25, y + 10, 40 * forca, 1000, 15, -8, 'fumaca');}
    else if (mat === 'metal') {fagulhas(x, y, 14 * forca); nuvem(x, chao - 8, 35 * forca, 700, 0, -8, 'poeira');}
    else if (mat === 'agua') {gotas(x, y, chao, 16 * forca); nuvem(x, y, 35 * forca, 700, 0, -10, 'agua');}
    else if (mat === 'vapor') {gotas(x, y, chao, 8 * forca); nuvem(x, y - 10, 55 * forca, 1300, 0, -25, 'vapor');}
    else {poNeve(x, chao, 12 * forca, forca);}
    if (chaoAtual() === 'gelo') trincaGelo(x, chao + 4, forca);}
  o.impacto = impacto;
  // GELO DO LAGO (2026-11-29, "no gelo nao fica pegada: tem que ficar riscado o gelo, ir se rachando"): cada golpe deixa uma trinca
  // branca que fica ate o fim da luta (golpes no mesmo lugar vao rachando mais); quem avanca risca o gelo (o.risca, batalha.html)
  function trincaGelo(x, y, forca) {const n = 4 + ((Math.random() * 3) | 0), larg = R(75, 120) * Math.min(1.8, forca || 1), L = [];
    for (let i = 0; i < n; i++) {const a = R(0, 6.283), pts = [[0, 0]]; let px = 0, py = 0;
      for (let k = 0; k < 4; k++) {const d = larg / 4 * R(.6, 1.3), aa = a + R(-.5, .5); px += Math.cos(aa) * d; py += Math.sin(aa) * d * .28 + R(-1.5, 1.5); pts.push([px, py]);
        if (k === 1 && Math.random() < .5) L.push([[px, py], [px + Math.cos(aa + 1) * d * .7, py + Math.sin(aa + 1) * d * .2]]);}
      L.push(pts);}
    marca('racha', x + R(-10, 10), y + R(-4, 6), {L, gelo: true});}
  o.trincaGelo = trincaGelo;
  o.risca = (x0, y0, x1, y1) => {if (chaoAtual() !== 'gelo') return false; const dx = x1 - x0, dy = y1 - y0; if (Math.hypot(dx, dy) < 6) return true;
    marca('risco', x0, y0, {dx, dy, curva: R(-6, 6)}); return true;};
  // projetil de magia de um inimigo: em vez da bola de luz, o material dele viajando (neve, sombra, brasa, fumaca, agua)
  o.projetil = (x0, y0, x1, y1, ms, cor, escuro) => {
    let m = o.inim ? (ELEM[o.inim.tipo] || 'neve') : 'neve';
    if (escuro || /200,150,255|150,80,230/.test(cor || '')) m = 'sombra'; else if (/^25\d,1\d\d|255,1|255,9|255,7/.test(cor || '')) m = 'fogo';
    const t0 = performance.now(), pos = q => ({x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 34});
    const gera = setInterval(() => {const q = Math.min(1, (performance.now() - t0) / ms), p = pos(q);
      if (m === 'sombra') nuvem(p.x, p.y, 22, 600, R(-10, 10), -8, 'sombra');
      else if (m === 'fogo') {brasas(p.x, p.y, 3); nuvem(p.x, p.y, 16, 500, 0, -20, 'fumaca');}
      else if (m === 'fuligem') nuvem(p.x, p.y, 24, 700, 0, -6, 'fumaca');
      else if (m === 'agua' || m === 'vapor') {gotas(p.x, p.y, p.y + 60, 3); nuvem(p.x, p.y, 14, 400, 0, -6, 'agua');}
      else {nuvem(p.x, p.y, 18, 500, 0, -6); for (let k = 0; k < 3; k++) po(p.x, p.y, R(-60, 60), R(-60, 20), R(.4, .7), R(1.5, 3), 120);}
      if (q >= 1) clearInterval(gera);}, 30);};

  // --- acoes do time: comeca(kind) ja trata o Jux; aqui o Bino e o Felipe ---
  const BINO_FORTE = ['b_esmaga', 'b_queda', 'b_ariete', 'b_onda', 'b_giratoria'];
  o.comecaTime = (quem, kind) => {o.mudo = true; o.kind = kind; o.quem = quem; const x = hero.x - hero.lunge, y = hero.y;
    if (quem === 'bino') {poNeve(x, y, 10, .6); nuvem(x, y - 4, 50, 700, 0, -6, 'poeira'); if (typeof temEst === 'function' && temEst(hero, 'furia')) brasas(x, y - 80, 10);}
    else if (quem === 'felipe') {nuvem(x, y - 4, 45, 700, -20, -6); for (let k = 0; k < 8; k++) floco(x + R(-60, 60), y - R(40, 160), R(-80, -30), R(-10, 10), R(.6, 1));}
    else if (kind === 'attack') {poNeve(x, y, 6, .5);}};
  function acertoTime(e, crit) {const x = e.x, chao = e.y, my = e.y - ALT(e) * .5, f = crit ? 1.25 : 1, k = o.kind || '';
    if (o.quem === 'bino') {const forte = BINO_FORTE.includes(k), furia = typeof temEst === 'function' && temEst(hero, 'furia');
      impacto('terra', x, my, chao, (forte ? 1.6 : 1) * f); racha(x, chao + 4, forte ? 7 : 4, forte ? 150 : 90); if (forte) {nuvem(x, chao - 20, 140, 1400, 0, -10, 'poeira'); shake = Math.max(shake, 16);}
      if (furia) brasas(x, my, 12);}
    else if (o.quem === 'felipe') {lascas(x, my, chao, 3, '#8a6a48', .7); impacto(ELEM[e.tipo] || 'terra', x, my, chao, .7 * f); if (/chuva|ceu|brisa/.test(k)) rajada(x + 220, my - 40, x - 60, my, 3);}
    else if (k === 'attack') {corte(x + 30, my, 150, -2.5, .8, 380); impacto('neve', x, my, chao, .8 * f);}}
  // --- turno de um inimigo: o material dele aparece ao se preparar e no golpe ---
  o.inimigoComeca = e => {if (!e) return; o.mudo = true; o.kind = 'inim'; o.quem = 'inim'; o.inim = e; const m = ELEM[e.tipo] || 'neve', x = e.x, y = e.y;
    if (m === 'fogo') brasas(x, y - ALT(e) * .5, 8); else if (m === 'sombra') nuvem(x, y - ALT(e) * .4, 50, 900, 0, -15, 'sombra'); else if (m === 'fuligem') nuvem(x, y - ALT(e) * .4, 50, 900, 0, -10, 'fumaca');
    else if (m === 'vapor') nuvem(x, y - ALT(e) * .4, 45, 900, 0, -20, 'vapor'); else poNeve(x, y, 6, .5);};
  o.acertoHeroi = (h, e) => {if (!h) return; const m = ELEM[(e || {}).tipo] || 'neve', x = h.x - (h.lunge || 0), chao = h.y, my = h.y - 95;
    impacto(m === 'neve' || m === 'terra' ? m : m, x, my, chao, 1); if (m === 'neve' || m === 'terra') nuvem(x, chao - 8, 40, 700, 0, -8);};
  const acerto0 = o.acerto;
  o.acerto = (e, crit) => {if (o.quem === 'bino' || o.quem === 'felipe' || o.kind === 'attack') return acertoTime(e, crit); if (o.quem === 'inim') return impacto('neve', e.x, e.y - ALT(e) * .5, e.y, .6); return acerto0(e, crit);};
  const comeca0 = o.comeca;
  o.comeca = kind => {o.quem = 'jux'; if (kind === 'attack') return o.comecaTime('jux', 'attack'); return comeca0(kind);};
  const termina0 = o.termina;
  o.termina = () => {termina0(); o.quem = null; o.inim = null;};

  // ================= SONS REALISTAS (2026-11-29, "sons mais realistas, tem uns muito cartunescos") =================
  // gravacoes de verdade (assets/sfx/real, ver assets/sfx/CREDITOS.txt): cada categoria tem algumas variacoes sorteadas
  const NSOM = {corte: 4, swing: 6, pancada: 4, terra: 3, soco: 6, flecha: 3, gelo: 3, quebra: 3, fogo: 3, vento: 3, agua: 3, metal: 4, sombra: 2, neve: 4, espada: 4};
  const BANCO = {}; const ext = (() => {try {return new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3';} catch (e) {return '.mp3';}})();
  for (const k in NSOM) BANCO[k] = Array.from({length: NSOM[k]}, (_, i) => {const a = new Audio(); a.preload = 'auto'; a.src = 'assets/sfx/real/' + k + '_' + i + ext; return a;});
  const ultSom = {};
  o.som = (cat, vol, atraso) => {const L = BANCO[cat]; if (!L) return; const agora = performance.now(); if (agora - (ultSom[cat] || 0) < 60) return; ultSom[cat] = agora;
    const toca = () => {try {const a = L[(Math.random() * L.length) | 0].cloneNode(); a.volume = Math.max(0, Math.min(1, vol == null ? .8 : vol)); a.playbackRate = R(.92, 1.08); a.play().catch(() => {});} catch (e) {}};
    if (atraso) setTimeout(toca, atraso); else toca();};
  // sons antigos que soavam de desenho animado -> gravacoes (o resto, vozes de bichos etc., continua)
  o.troca = {magia_brilho: ['gelo', .5], magia_raio: ['gelo', .6], whoosh: ['swing', .7], whoosh2: ['swing', .7], bino_whoosh: ['swing', .8], inimigo_ataca: ['soco', .8],
    carga_gelo: ['vento', .45], gelo_quebra: ['quebra', .8], gelo_quebra2: ['quebra', .8], neve_pancada: ['neve', .9], pedras: ['terra', .7], bino_pedras: ['terra', .7]};
  // som do golpe que acerta, por quem bate (no lugar do som antigo do golpe)
  o.somGolpe = (quem, acao, mat) => {
    if (quem === 'bino') {o.som('pancada', .95); if (BINO_FORTE.includes(acao)) o.som('terra', .8, 30);}
    else if (quem === 'felipe') {o.som('flecha', .9); if (/chuva|tempestade|furacao|rajada|ceu|brisa/.test(acao || '')) o.som('vento', .5, 40);}
    else if (!acao || acao === 'attack' || acao === 'danca' || acao === 'kelvin' || acao === 'blade') {o.som('corte', .9); if (acao && acao !== 'attack') o.som('gelo', .5, 40);}
    else if (acao === 'estalactites') {o.som('quebra', .9); o.som('terra', .55, 30);}   // estaca de gelo cravando: gelo estilhacando + baque no chao
    else if (acao === 'nevasca') {o.som('neve', .6); o.som('quebra', .65, 20); o.som('terra', .35, 40);}   // 2026-11-29: os espinhos de gelo rompendo o chao e cravando (antes so se ouvia o vento)
    else o.som('gelo', .6);};
  // som do material quando um inimigo acerta o time
  o.somMaterial = mat => {o.som('soco', .85);
    const m = {neve: 'neve', terra: 'terra', fogo: 'fogo', sombra: 'sombra', fuligem: 'sombra', metal: 'metal', agua: 'agua', vapor: 'agua'}[mat]; if (m) o.som(m, m === 'neve' ? .9 : .6, 20);};
  const acertoHeroi0 = o.acertoHeroi;
  // 2026-11-30: o Acolito so usa magia; o som do acerto ja vem do golpe dele (acolito_explode/_drenar/_vazio), sem soco por cima
  o.acertoHeroi = (h, e) => {acertoHeroi0(h, e); if ((e || {}).tipo === 'acolito') return; o.somMaterial(ELEM[(e || {}).tipo] || 'neve');};

  // ================= OBJETOS QUE VOAM, MURALHA E FURIA FEITOS POR CODIGO (nada de folha antiga) =================
  const OBJ = [];
  // o: {x1, y1, fim (parte do tempo voando), flip}: o objeto vai de (x,y) ate (x1,y1) e some no impacto
  o.objeto = (nome, x, y, ms, op) => {op = op || {};
    if (nome === 'sapo_cuspe') {const e = o.inim, bx = e ? e.x + 40 : x - 400, by = e ? e.y - ALT(e) * .55 : y - 40; bolhaFervente(bx, by, op.x1 == null ? x : op.x1, op.y1 == null ? y : op.y1, Math.min(ms * .5, 560)); return true;} const x1 = op.x1 == null ? x : op.x1, y1 = op.y1 == null ? y : op.y1, voa = ms * (op.fim || 1);
    OBJ.push({nome, x0: x, y0: y, x1, y1, voa, t: 0, feito: false});
    if (nome === 'felipe_flecha') o.som('swing', .6);
    return true;};
  function chegou(b) {const x = b.x1, y = b.y1, chao = y + 95;
    if (b.nome === 'felipe_flecha') {lascas(x, y, chao, 4, '#8a6a48', .6); poNeve(x, chao, 6, .5);}
    else if (b.nome === 'pedrada') {lascas(x, y, chao, 8, null, 1); nuvem(x, y, 40, 700, 0, -10, 'poeira'); o.som('terra', .7);}
    else if (b.nome === 'bolotao_bola') {poNeve(x, chao, 30, 1.3); nuvem(x, y, 70, 900, 0, -10); o.som('neve', 1);}
    else if (b.nome === 'esfera_trevas') esferaEstoura(x, y, chao);
    else if (b.nome === 'sapo_cuspe') {gotas(x, y, chao, 18); nuvem(x, y, 40, 900, 0, -25, 'vapor'); o.som('agua', .7);}
    else if (b.nome === 'corte_voador') {gotas(x, y, chao, 22); o.som('agua', .6);}
    else if (b.nome === 'felipe_falcao') {o.som('corte', .7); for (let k = 0; k < 6; k++) po(x, y, R(-120, 120), R(-120, 40), R(.5, .9), R(2, 3), 300);}}
  function desenhaObjetos(c, dt) {for (let i = OBJ.length - 1; i >= 0; i--) {const b = OBJ[i]; b.t += dt * 1000; const q = Math.min(1, b.t / Math.max(1, b.voa));
      const arco = b.nome === 'felipe_flecha' ? 40 : b.nome === 'bolotao_bola' || b.nome === 'pedrada' ? 90 : b.nome === 'felipe_falcao' ? -60 : 30;
      const px = b.x0 + (b.x1 - b.x0) * q, py = b.y0 + (b.y1 - b.y0) * q - Math.sin(q * Math.PI) * arco;
      const nx = b.x0 + (b.x1 - b.x0) * Math.min(1, q + .02), ny = b.y0 + (b.y1 - b.y0) * Math.min(1, q + .02) - Math.sin(Math.min(1, q + .02) * Math.PI) * arco, ang = Math.atan2(ny - py, nx - px);
      if (q >= 1) {if (!b.feito) {b.feito = true; chegou(b);} OBJ.splice(i, 1); continue;}
      c.save(); c.translate(px, py); c.rotate(ang);
      if (b.nome === 'felipe_flecha') {   // haste de madeira, ponta de ferro, penas; rastro de ar fino
        c.strokeStyle = 'rgba(230,236,244,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-70, 0); c.lineTo(-30, 0); c.stroke();
        c.strokeStyle = '#7a5a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, 0); c.lineTo(18, 0); c.stroke();
        c.fillStyle = '#9aa4ae'; c.beginPath(); c.moveTo(26, 0); c.lineTo(16, -4); c.lineTo(16, 4); c.closePath(); c.fill();
        c.fillStyle = '#e4e0d6'; c.beginPath(); c.moveTo(-30, 0); c.lineTo(-40, -6); c.lineTo(-24, 0); c.lineTo(-40, 6); c.closePath(); c.fill();}
      else if (b.nome === 'pedrada') {c.rotate(b.t / 90); c.fillStyle = '#6e6258'; c.beginPath(); c.moveTo(-10, -7); c.lineTo(6, -11); c.lineTo(12, 0); c.lineTo(4, 10); c.lineTo(-9, 8); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-6, -8, 8, 3);}
      else if (b.nome === 'bolotao_bola') {c.rotate(b.t / 120); const g = c.createRadialGradient(-8, -8, 4, 0, 0, 28); g.addColorStop(0, '#f6f9fc'); g.addColorStop(1, '#b8c4d6');
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, 26, 0, 6.283); c.fill(); if (Math.random() < .5) po(px, py, R(-40, 40), R(-30, 30), R(.3, .6), R(1.5, 3), 200);}
      else if (b.nome === 'esfera_trevas') {c.restore(); esferaVoo(c, b, px, py); c.save();}
      else if (b.nome === 'sapo_cuspe') {c.fillStyle = 'rgba(176,196,180,.85)'; c.beginPath(); c.ellipse(0, 0, 12, 7, 0, 0, 6.283); c.fill(); if (Math.random() < .6) gotas(px, py, py + 80, 1);}
      else if (b.nome === 'corte_voador') {c.restore(); corte(px, py, 90, -2.6, -.4, 260); c.save();}
      else if (b.nome === 'felipe_falcao') {const bat = Math.sin(b.t / 40) * 10; c.fillStyle = '#5a4634'; c.beginPath(); c.ellipse(0, 0, 14, 6, 0, 0, 6.283); c.fill();
        c.beginPath(); c.moveTo(-2, 0); c.lineTo(-14, -14 - bat); c.lineTo(8, -2); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-2, 0); c.lineTo(-12, 12 + bat * .4); c.lineTo(8, 2); c.closePath(); c.fill();
        c.fillStyle = '#c8a060'; c.beginPath(); c.moveTo(14, -2); c.lineTo(20, 0); c.lineTo(14, 2); c.closePath(); c.fill();}
      c.restore();}}
  o.desenhaObjetos = desenhaObjetos;
  // FURIA BARBARA: calor de verdade em volta do Bino (brasas subindo e um ar mais quente, avermelhado, bem leve)
  o.furia = (c, x, y, t) => {if (Math.random() < .35) brasas(x + R(-40, 40), y - R(20, 160), 1, .6);
    c.save(); const g = c.createRadialGradient(x, y - 90, 10, x, y - 90, 130); g.addColorStop(0, 'rgba(200,80,40,.10)'); g.addColorStop(1, 'rgba(200,80,40,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y - 90, 110, 140, 0, 0, 6.283); c.fill(); c.restore();};
  // MURALHA: um muro de pedras empilhadas na frente do Bino (racha quando so falta 1 golpe)
  // MURALHA DE TERRA em PIXEL ART (2026-11-29, "ta por ai, mas nao combina com o jogo; tem que dar uma polida"):
  // gerada uma vez num canvas pequeno (1 pixel do muro = 2 unidades do mundo, o mesmo pixel dos personagens) e desenhada sem
  // suavizar. Terra com textura pontilhada (dither) e camadas, luz da esquerda e sombra fria na direita, pedras irregulares com
  // volume, raizes finas, neve grossa no topo escorrendo e neve acumulada na base. Versao rachada separada.
  const rnd = k => {const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v);};
  const MW = 118, MH = 100;   // pixels do muro
  const hx2 = (x, y) => rnd(x * 7.13 + y * 113.7);
  const vn = (x, y, s) => {const gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy, h = (a, b) => rnd(a * 31.7 + b * 97.3 + 5);
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (h(gx, gy) * (1 - sx) + h(gx + 1, gy) * sx) * (1 - sy) + (h(gx, gy + 1) * (1 - sx) + h(gx + 1, gy + 1) * sx) * sy;};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TERRA = ['#2b211b', '#3a2c23', '#4a382c', '#5a4535', '#6b533f', '#7c624b', '#8f7459'];
  const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const TERRA_RGB = TERRA.map(hexRgb);
  const topoPx = x => {const u = x / (MW - 1), arco = Math.pow(Math.sin(u * Math.PI), .7);
    return Math.round(MH - (46 + 44 * arco) - (vn(x, 3, 5) - .5) * 12 - (rnd(Math.floor(x / 4) + 77) > .75 ? 3 : 0));};
  const ladoE = y => Math.round(2 + Math.pow((MH - y) / MH, 1.3) * 16 + (vn(1, y, 6) - .5) * 7);   // lateral esquerda: irregular, afina para cima
  const ladoD = y => Math.round(2 + Math.pow((MH - y) / MH, 1.3) * 13 + (vn(9, y, 5) - .5) * 7);   // lateral direita
  const ladoPx = y => Math.min(ladoE(y), ladoD(y));
  function geraMuro(rachada) {const cv = document.createElement('canvas'); cv.width = MW; cv.height = MH + 4; const c = cv.getContext('2d'), img = c.createImageData(MW, MH + 4), d = img.data;
    const dentro = (x, y) => y < MH && y >= topoPx(x) && x >= ladoE(y) && x < MW - ladoD(y);
    const pinta = (x, y, rgb, a) => {if (x < 0 || y < 0 || x >= MW || y >= MH + 4) return; const k = (y * MW + x) * 4; d[k] = rgb[0]; d[k + 1] = rgb[1]; d[k + 2] = rgb[2]; d[k + 3] = a == null ? 255 : a;};
    // terra
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {if (!dentro(x, y)) continue;
      const t = topoPx(x), prof = (y - t) / Math.max(1, MH - t), dir = MW - ladoD(y) - 1 - x, esq = x - ladoE(y);
      let v = .62 - prof * .3 + (1 - x / MW) * .14;
      v += (vn(x, y, 13) - .5) * .26 + (vn(x, y, 4) - .5) * .07;   // manchas grandes e pouco granulado
      v += Math.sin(y * .5 + vn(x, 0, 14) * 4) * .06;            // camadas (estratos)
      if (dir < 7) v -= (7 - dir) * .035; if (esq < 3) v += .05;  // sombra na direita, luz na borda esquerda
      if (MH - y < 6) v -= (6 - (MH - y)) * .04;                  // escuro na base
      if (y - t < 2) v += .1;                                     // borda de cima pegando luz
      const lim = (BAYER[(y % 4) * 4 + (x % 4)] / 16 - .5) * .09;  // dither leve
      const idx = Math.max(0, Math.min(TERRA.length - 1, Math.round((v + lim) * (TERRA.length - 1))));
      let rgb = TERRA_RGB[idx]; 
      pinta(x, y, rgb);}
    // torroes de terra com volume (luz em cima/esquerda, sombra embaixo/direita)
    for (let k = 0; k < 30; k++) {const cx = Math.round(8 + rnd(k + 600) * (MW - 16)), cy = Math.round(topoPx(cx) + 4 + rnd(k + 610) * (MH - topoPx(cx) - 8)), rx = 3 + Math.round(rnd(k + 620) * 4), ry = 2 + Math.round(rnd(k + 630) * 2), base = 2 + Math.round(rnd(k + 640) * 3);
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {const e = (x * x) / (rx * rx) + (y * y) / (ry * ry) + (hx2(cx + x, cy + y) - .5) * .45; if (e > 1 || !dentro(cx + x, cy + y)) continue;
        const borda = e > .55, tom = borda ? (y < 0 || x < -rx * .5 ? base + 2 : base - 2) : base; pinta(cx + x, cy + y, TERRA_RGB[Math.max(0, Math.min(6, tom))]);}}
    // pedras irregulares (3 tons + contorno embaixo/direita)
    for (let k = 0; k < 16; k++) {const cx = Math.round(10 + rnd(k + 300) * (MW - 20)), cy = Math.round(topoPx(cx) + 8 + rnd(k + 310) * (MH - topoPx(cx) - 14)), rx = 2 + Math.round(rnd(k + 320) * 3), ry = 1 + Math.round(rnd(k + 330) * 2);
      for (let y = -ry - 1; y <= ry + 1; y++) for (let x = -rx - 1; x <= rx + 1; x++) {const e = (x * x) / (rx * rx) + (y * y) / (ry * ry) + (hx2(cx + x, cy + y) - .5) * .5; if (!dentro(cx + x, cy + y)) continue;
        if (e <= 1) pinta(cx + x, cy + y, hexRgb(x + y < -1 ? '#a39d95' : x + y > 1 ? '#5e5853' : '#807a73'));
        else if (e <= 1.7 && (x > 0 || y > 0)) pinta(cx + x, cy + y, hexRgb('#2a211b'));}}
    // raizes finas
    for (let k = 0; k < 5; k++) {let x = Math.round(12 + rnd(k + 400) * (MW - 24)), y = Math.round(topoPx(x) + 10 + rnd(k + 410) * 30); const s = rnd(k + 420) > .5 ? 1 : -1;
      for (let n = 0; n < 9; n++) {if (dentro(x, y)) pinta(x, y, hexRgb('#241a14')); x += s; if (rnd(k * 9 + n) > .55) y += 1; if (n === 4 && dentro(x, y + 1)) pinta(x - s, y + 2, hexRgb('#241a14'));}}
    // rachaduras (so na versao rachada)
    if (rachada) {const fenda = (x, y, n, dx) => {for (let k = 0; k < n; k++) {if (dentro(x, y)) {pinta(x, y, [18, 12, 8]); if (dentro(x - 1, y)) pinta(x - 1, y, hexRgb('#9a8064'));} y += 1; x += rnd(k * 3 + x) > .5 ? dx : 0; if (rnd(k * 7 + y) > .85) x -= dx;}};
      fenda(52, topoPx(52) + 1, 60, 1); fenda(64, topoPx(64) + 14, 26, -1); fenda(82, topoPx(82) + 2, 34, 1); fenda(30, topoPx(30) + 20, 22, 1);}
    // contorno escuro da silhueta (menos no topo, que vai ter neve)
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (dentro(x, y) && (!dentro(x - 1, y) || !dentro(x + 1, y)) && y > topoPx(x)) pinta(x, y, hexRgb('#211812'));
    // 2026-11-29: sem neve (o muro tem que servir em qualquer bioma): o topo ganha so a borda de terra mais clara e o contorno
    for (let x = 0; x < MW; x++) {const t = topoPx(x); if (!dentro(x, t)) continue; pinta(x, t, hexRgb('#211812')); if (dentro(x, t + 1)) pinta(x, t + 1, TERRA_RGB[6]);}
    c.putImageData(img, 0, 0); return cv;}
  let MURO_IMG = null, MURO_IMG_R = null;
  let murT0 = 0, murAntes = 0;
  o.muralha = (c, x, chao, rachada) => {
    if (!MURO_IMG) {MURO_IMG = geraMuro(false); MURO_IMG_R = geraMuro(true);}
    const agora = performance.now(); if (agora - murAntes > 400) {murT0 = agora;   // acabou de aparecer: sobe do chao espirrando terra
      for (let k = 0; k < 12; k++) nuvem(x + R(-120, 120), chao - R(0, 20), R(36, 60), R(900, 1400), R(-90, 90), -R(20, 60), 'terra');
      lascas(x, chao - 20, chao, 22, '#4a382c', 1.1); lascas(x, chao - 20, chao, 10, null, .9); o.som('terra', 1); o.som('terra', .7, 120);
      shake = Math.max(shake, 10);}
    murAntes = agora;
    const sobe = ease(Math.min(1, (agora - murT0) / 420)), treme = sobe < 1 ? Math.round(Math.sin(agora / 16) * 2) : 0, ESC = 2, W = MW * ESC, H = MH * ESC;
    if (sobe < 1 && Math.random() < .5) P.push({tipo: 'lasca', x: x + R(-W / 2, W / 2), y: chao - H * sobe, vx: R(-120, 120), vy: R(-260, -80), g: 950, vida: 1.2, idade: 0, tam: R(3, 7), rot: 0, vr: R(-8, 8), cor: ['#4a382c', '#5a4535', '#6b533f'][(Math.random() * 3) | 0], chao: chao + R(-3, 10), parado: false});
    if (rachada && Math.random() < .06) P.push({tipo: 'lasca', x: x + R(-30, 60), y: chao - R(60, 150), vx: R(-30, 30), vy: R(-40, 0), g: 900, vida: 1, idade: 0, tam: R(2, 4), rot: 0, vr: R(-6, 6), cor: '#4a382c', chao: chao + R(-3, 8), parado: false});
    c.save(); c.translate(Math.round(x + treme), Math.round(chao));
    c.fillStyle = 'rgba(30,34,52,.32)'; c.beginPath(); c.ellipse(6, 4, W * .56, 16, 0, 0, 6.283); c.fill();   // sombra no chao (fria, como a dos personagens)
    c.save(); c.beginPath(); c.rect(-W, -H - 40, W * 2, H + 48); c.clip();   // so aparece o que ja saiu do chao
    c.imageSmoothingEnabled = false;
    c.drawImage(rachada ? MURO_IMG_R : MURO_IMG, Math.round(-W / 2), Math.round(-H + 6 + (1 - sobe) * (H + 10)), W, (MH + 4) * ESC);
    c.restore(); c.restore();};


  // ================= CENAS PROPRIAS DE CADA HABILIDADE (2026-11-29, pedidos: "Lanca Boreal feia", "Espelho feio",
  // "Zero Kelvin ruim", "Era do Gelo tem que ser muito mais foda", "Ressonancias I, II e III iguais", "Rajada e Tempestade
  // do Sul"). As acoes antigas chamam playFx/fxiPlay no instante certo de cada golpe; com o modo realista, cada chamada vira
  // um MOMENTO daqui (mesma hora, mesma posicao), entao a cena acompanha a pose do personagem.
  const DES = {}; o.DES = DES;
  const viva = () => (typeof inimigos === 'function' ? inimigos() : []);
  const perto = x => viva().reduce((b, e) => (!b || Math.abs(e.x - x) < Math.abs(b.x - x)) ? e : b, null);
  const tinta = (cor, a, ms) => F.push({tipo: 'tinta', cor, a, ms, t: 0});
  DES.tinta = (c, f) => {const p = f.t / f.ms, a = f.a * (p < .15 ? p / .15 : p > .7 ? (1 - p) / .3 : 1); c.save(); c.fillStyle = `rgba(${f.cor},${a})`; c.fillRect(-5000, -5000, 10000, 10000); c.restore();};

  // --- LANCA BOREAL: lanca de gelo de verdade (prisma longo e translucido) voando com rastro de geada ---
  function lanca(x0, y0, x1, y1, ms) {F.push({tipo: 'lanca', x0, y0, x1, y1, ms, t: 0});}
  DES.lanca = (c, f) => {const q = Math.min(1, f.t / f.ms), x = f.x0 + (f.x1 - f.x0) * q, y = f.y0 + (f.y1 - f.y0) * q, ang = Math.atan2(f.y1 - f.y0, f.x1 - f.x0);
    if (Math.random() < .8) {nuvem(x - Math.cos(ang) * 60, y - Math.sin(ang) * 60, 18, 500, 0, -4); po(x, y, R(-40, 40), R(-30, 30), R(.3, .6), R(1.5, 3), 80);}
    c.save(); c.translate(x, y); c.rotate(ang); const L = 190, w = 13;
    let g = c.createLinearGradient(-L, 0, 30, 0); g.addColorStop(0, rgba(GELO_ESC, 0)); g.addColorStop(.25, rgba(GELO_MEIO, .55)); g.addColorStop(1, rgba(GELO_CLARO, .95));
    c.fillStyle = g; c.beginPath(); c.moveTo(-L, 0); c.lineTo(-L + 30, -w); c.lineTo(0, -w * .8); c.lineTo(38, 0); c.lineTo(0, w * .8); c.lineTo(-L + 30, w); c.closePath(); c.fill();
    c.fillStyle = rgba(GELO_ESC, .45); c.beginPath(); c.moveTo(-L + 30, 0); c.lineTo(0, 0); c.lineTo(38, 0); c.lineTo(0, w * .8); c.lineTo(-L + 30, w); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-L + 40, -w * .45); c.lineTo(20, -w * .2); c.stroke(); c.restore();};

  // --- RESSONANCIA I, REI DO INVERNO: uma espada de gelo GIGANTE cai do ceu, crava, a tumba de gelo fecha e estilhaca ---
  function espadaGigante(x, chao, ms) {F.push({tipo: 'espada', x, chao, ms: ms + 4000, cai: ms, t: 0, fim: false});}
  DES.espada = (c, f) => {const q = Math.min(1, f.t / f.cai), e = q * q, alt = 460, w = 74, y = f.chao - 40 - (1 - e) * 900;
    if (f.fim) return; c.save(); c.translate(f.x, y);
    if (q < 1) {c.fillStyle = 'rgba(230,238,248,.25)'; c.fillRect(-w * .3, -alt - 300, w * .6, 300);}
    let g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, rgba(GELO_CLARO, .9)); g.addColorStop(.5, rgba(GELO_MEIO, .75)); g.addColorStop(1, rgba(GELO_ESC, .85));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 30); c.lineTo(-w / 2, -40); c.lineTo(-w / 2 + 6, -alt); c.lineTo(w / 2 - 6, -alt); c.lineTo(w / 2, -40); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 20); c.lineTo(0, -alt + 10); c.stroke();
    c.fillStyle = rgba(GELO_ESC, .9); c.fillRect(-w * 1.3, -alt - 22, w * 2.6, 24); c.fillStyle = rgba(GELO_MEIO, .95); c.fillRect(-12, -alt - 120, 24, 100);
    c.fillStyle = rgba(GELO_CLARO, .95); c.beginPath(); c.arc(0, -alt - 128, 18, 0, 6.283); c.fill(); c.restore();};
  function tumba(e, ms) {F.push({tipo: 'tumba', e, ms, t: 0});}
  DES.tumba = (c, f) => {const p = f.t / f.ms, a = Math.min(1, p * 6) * (p > .9 ? (1 - p) / .1 : 1), e = f.e; if (!e) return;
    const alt = ALT(e) * 1.35 * Math.min(1, p * 5), larg = Math.max(140, ALT(e)); blocoGelo(c, e.x, e.y + 8, larg, alt, a, p > .5);};
  function cratera(x, chao, forca) {anel0(x, chao, 360 * forca); poNeve(x, chao, 60 * forca, 1.6 * forca); lascas(x, chao - 20, chao, 14 * forca, null, 1.2); nuvem(x, chao - 30, 170 * forca, 1800, 0, -16);
    for (let k = 0; k < 3; k++) nuvem(x + R(-140, 140), chao - 10, 90, 1500, R(-60, 60), -8); geada(x, chao + 6, 260 * forca, 3200); shake = Math.max(shake, 26 * forca);}
  function anel0(x, chao, raio) {F.push({tipo: 'onda', x, y: chao, raio, ms: 800, t: 0});}
  DES.onda = (c, f) => {const p = f.t / f.ms, r = f.raio * ease(p), a = 1 - p; c.save(); c.strokeStyle = `rgba(236,240,247,${.75 * a})`; c.lineWidth = 18 * (1 - p) + 2;
    c.beginPath(); c.ellipse(f.x, f.y, r, r * .22, 0, 0, 6.283); c.stroke(); c.restore(); if (Math.random() < .5) po(f.x + Math.cos(R(0, 6.28)) * r, f.y + R(-8, 8), R(-60, 60), R(-160, -60), R(.4, .8), R(2, 4));};

  // --- RESSONANCIA II, ZERO ABSOLUTO: o chao vira espelho de gelo, o tempo para (cor some), um PILAR prende cada inimigo,
  //     um corte atravessa o campo inteiro e todos os pilares quebram juntos ---
  function chaoGelo(ms) {F.push({tipo: 'chaoGelo', ms, t: 0});}
  DES.chaoGelo = (c, f) => {const p = f.t / f.ms, a = Math.min(1, p * 4) * (p > .85 ? (1 - p) / .15 : 1); c.save();
    const g = c.createLinearGradient(0, 300, 0, 560); g.addColorStop(0, `rgba(200,220,240,${.0 * a})`); g.addColorStop(.3, `rgba(196,216,238,${.35 * a})`); g.addColorStop(1, `rgba(170,196,226,${.5 * a})`);
    c.fillStyle = g; c.fillRect(-5000, 300, 10000, 700);
    c.strokeStyle = `rgba(255,255,255,${.35 * a})`; c.lineWidth = 2; for (let k = 0; k < 7; k++) {const x = -100 + k * 190 + (f.t / 40) % 190; c.beginPath(); c.moveTo(x, 360); c.lineTo(x + 140, 560); c.stroke();}
    c.restore();};
  function pilar(e) {if (!e) return; F.push({tipo: 'pilar', e, ms: 99999, t: 0, rach: false});}
  DES.pilar = (c, f) => {const e = f.e, s = Math.min(1, f.t / 220); blocoGelo(c, e.x, e.y + 8, Math.max(150, ALT(e) * 1.05), (ALT(e) * 1.6 + 40) * s, 1, f.rach);};
  const pilares = () => F.filter(f => f.tipo === 'pilar');
  function corteCampo(y) {F.push({tipo: 'corteCampo', y, ms: 700, t: 0});}
  DES.corteCampo = (c, f) => {const p = f.t / f.ms, x1 = -300 + 2000 * ease(Math.min(1, p * 2.2)), a = p < .5 ? 1 : (1 - p) * 2;
    c.save(); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 4; c.beginPath(); c.moveTo(-300, f.y); c.lineTo(x1, f.y - 6); c.stroke();
    c.strokeStyle = `rgba(190,214,236,${.5 * a})`; c.lineWidth = 14; c.beginPath(); c.moveTo(-300, f.y); c.lineTo(x1, f.y - 6); c.stroke(); c.restore();};

  // --- RESSONANCIA III, COROA BOREAL: aurora forte, uma COROA de laminas de gelo se forma no ceu, gira, vira para baixo
  //     e uma lamina desce em cada inimigo; pilares de luz da aurora no fim ---
  function coroa(x, y, ms) {F.push({tipo: 'coroa', x, y, ms: ms + 2600, t: 0, vira: 0, solta: false});}
  DES.coroa = (c, f) => {if (f.solta) return; const n = 9, giro = f.t / 900, ab = Math.min(1, f.t / 500);
    for (let k = 0; k < n; k++) {const a = k / n * 6.283 + giro, rx = 150 * ab, x = f.x + Math.cos(a) * rx, y = f.y + Math.sin(a) * rx * .28, frente = Math.sin(a) > 0;
      c.save(); c.globalAlpha = frente ? 1 : .7; c.translate(x, y); c.rotate(Math.PI * f.vira); laminaGelo(c, 70, 13); c.restore();}};
  function laminaGelo(c, L, w) {const g = c.createLinearGradient(0, -L, 0, 0); g.addColorStop(0, rgba(GELO_CLARO, .95)); g.addColorStop(1, rgba(GELO_MEIO, .85));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -L); c.lineTo(w / 2, -L * .25); c.lineTo(w * .3, 6); c.lineTo(-w * .3, 6); c.lineTo(-w / 2, -L * .25); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -L + 6); c.lineTo(0, 0); c.stroke(); c.fillStyle = rgba(GELO_ESC, .9); c.fillRect(-w * .7, 4, w * 1.4, 5);}
  function laminaCai(x0, y0, x1, y1, ms) {F.push({tipo: 'laminaCai', x0, y0, x1, y1, ms, t: 0});}
  DES.laminaCai = (c, f) => {const q = Math.min(1, f.t / f.ms), e = q * q, x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e;
    c.save(); c.globalAlpha = .35; c.fillStyle = 'rgba(200,240,230,1)'; c.fillRect(x - 4, f.y0, 8, y - f.y0); c.restore();
    c.save(); c.translate(x, y); c.rotate(Math.PI); laminaGelo(c, 110, 20); c.restore();};
  function feixe(x, ms, cor) {F.push({tipo: 'feixe', x, ms, t: 0, cor: cor || '150,230,210'});}
  DES.feixe = (c, f) => {const p = f.t / f.ms, a = Math.sin(Math.min(1, p) * Math.PI) * .32; c.save(); const g = c.createLinearGradient(f.x - 50, 0, f.x + 50, 0);
    g.addColorStop(0, `rgba(${f.cor},0)`); g.addColorStop(.5, `rgba(${f.cor},${a})`); g.addColorStop(1, `rgba(${f.cor},0)`); c.fillStyle = g; c.fillRect(f.x - 50, -500, 100, 1050); c.restore();};

  // --- LAMINA ZERO KELVIN: o frio para o tempo (tudo cinza-azulado), tres cortes finos e limpos atravessam o alvo,
  //     uma crosta de geada cobre o inimigo e ele estilhaca ---
  function corteFino(x, y, ang, comp, atraso) {setTimeout(() => {F.push({tipo: 'corteFino', x, y, ang, comp, ms: 900, t: 0}); o.som('swing', .9);}, atraso || 0);}
  DES.corteFino = (c, f) => {const p = f.t / f.ms, risca = ease(Math.min(1, p * 6)), a = p < .5 ? 1 : (1 - p) * 2; c.save(); c.translate(f.x, f.y); c.rotate(f.ang);
    c.strokeStyle = `rgba(180,204,232,${.4 * a})`; c.lineWidth = 9; c.beginPath(); c.moveTo(-f.comp / 2, 0); c.lineTo(-f.comp / 2 + f.comp * risca, 0); c.stroke();
    c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-f.comp / 2, 0); c.lineTo(-f.comp / 2 + f.comp * risca, 0); c.stroke(); c.restore();};
  function crosta(e, ms) {if (e) F.push({tipo: 'crosta', e, ms, t: 0});}
  DES.crosta = (c, f) => {const e = f.e, p = f.t / f.ms, cres = Math.min(1, p * 3), a = p > .8 ? (1 - p) / .2 : 1, h = ALT(e);
    c.save(); c.globalAlpha = a; const g = c.createRadialGradient(e.x, e.y - h * .45, 4, e.x, e.y - h * .45, h * .75 * cres);
    g.addColorStop(0, 'rgba(228,238,248,.55)'); g.addColorStop(.7, 'rgba(200,218,238,.35)'); g.addColorStop(1, 'rgba(200,218,238,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(e.x, e.y - h * .45, h * .7 * cres, h * .6 * cres, 0, 0, 6.283); c.fill(); c.restore();
    if (Math.random() < .3) po(e.x + R(-h * .4, h * .4), e.y - R(0, h), R(-20, 20), R(-40, -10), R(.4, .8), R(1, 2.5), 0);};

  // --- ERA DO GELO: o ceu escurece, uma nevasca gira no Jux, um COMETA de gelo desce do ceu deixando rastro, a onda de neve
  //     varre o campo, uma GELEIRA rompe o chao debaixo de todos e o campo fica branco ---
  function cometa(x0, y0, x1, y1, ms) {F.push({tipo: 'cometa', x0, y0, x1, y1, ms, t: 0});}
  DES.cometa = (c, f) => {const q = Math.min(1, f.t / f.ms), e = q * q, x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e, ang = Math.atan2(f.y1 - f.y0, f.x1 - f.x0);
    for (let k = 0; k < 6; k++) nuvem(x - Math.cos(ang) * R(40, 320), y - Math.sin(ang) * R(40, 320), R(50, 110), 1100, 0, -4);
    for (let k = 0; k < 8; k++) po(x, y, -Math.cos(ang) * R(100, 400) + R(-80, 80), -Math.sin(ang) * R(100, 400) + R(-80, 80), R(.5, 1), R(2, 5), 0);
    c.save(); c.translate(x, y); c.rotate(ang);
    const cauda = c.createLinearGradient(-520, 0, 0, 0); cauda.addColorStop(0, 'rgba(220,232,246,0)'); cauda.addColorStop(1, 'rgba(232,242,252,.7)');
    c.fillStyle = cauda; c.beginPath(); c.moveTo(0, -70); c.lineTo(-520, -16); c.lineTo(-520, 16); c.lineTo(0, 70); c.closePath(); c.fill();
    const g = c.createRadialGradient(0, 0, 10, 0, 0, 190); g.addColorStop(0, 'rgba(250,252,255,.95)'); g.addColorStop(.4, rgba(GELO_CLARO, .6)); g.addColorStop(1, rgba(GELO_MEIO, 0));
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 190, 0, 6.283); c.fill();
    const g2 = c.createLinearGradient(-60, -60, 70, 60); g2.addColorStop(0, rgba(GELO_CLARO, 1)); g2.addColorStop(1, rgba(GELO_ESC, .95));
    c.fillStyle = g2; c.beginPath(); c.moveTo(90, 0); c.lineTo(30, -70); c.lineTo(-50, -60); c.lineTo(-80, 0); c.lineTo(-40, 66); c.lineTo(40, 60); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, -70); c.lineTo(10, 0); c.lineTo(40, 60); c.stroke(); c.restore();};
  function geleira(x, chao) {const tam = [[0, 300, 90, 0], [-90, 220, 70, -.15], [90, 240, 74, .14], [-170, 150, 54, -.3], [170, 160, 56, .3], [-240, 90, 38, -.4], [240, 100, 40, .4]];
    tam.forEach(([dx, alt, larg, incl], k) => cristal(x + dx, chao + 10, alt, larg, incl, k * 45, 1500));}

  // --- ESPELHO GLACIAL: um espelho de gelo polido, alto e fino, sobe do chao com geada em volta; reflexo de luz passando ---
  function espelho2(x, chao) {F.push({tipo: 'espelhoNasce', x, chao, ms: 600, t: 0}); geada(x, chao + 6, 150, 2400); for (let k = 0; k < 5; k++) cristal(x + R(-60, 60), chao + 6, R(20, 40), R(10, 16), R(-.3, .3), k * 50, 500);}
  DES.espelhoNasce = (c, f) => o.espelhoDes(c, f.x, f.chao, Math.min(1, f.t / f.ms));
  o.espelhoDes = (c, x, chao, cres) => {cres = cres == null ? 1 : cres; const h = 230 * ease(cres), w = 86, t = performance.now() / 1000;
    c.save(); c.translate(x, chao);
    c.fillStyle = 'rgba(40,46,70,.3)'; c.beginPath(); c.ellipse(0, 4, 70, 11, 0, 0, 6.283); c.fill();
    c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2 + 4, -h * .9); c.quadraticCurveTo(0, -h - 18, w / 2 - 4, -h * .9); c.lineTo(w / 2, 0); c.closePath();
    c.save(); c.clip();
    const g = c.createLinearGradient(-w / 2, -h, w / 2, 0); g.addColorStop(0, 'rgba(232,242,252,.78)'); g.addColorStop(.45, 'rgba(176,204,230,.55)'); g.addColorStop(1, 'rgba(120,150,190,.7)');
    c.fillStyle = g; c.fillRect(-w, -h - 30, w * 2, h + 40);
    const sx = ((t * 70) % (w * 3)) - w * 1.5; const g2 = c.createLinearGradient(sx - 20, 0, sx + 20, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.5, 'rgba(255,255,255,.55)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    c.save(); c.transform(1, 0, -.4, 1, 0, 0); c.fillStyle = g2; c.fillRect(sx - 20, -h - 30, 40, h + 40); c.restore();
    c.restore();
    c.strokeStyle = 'rgba(236,244,252,.9)'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(110,140,180,.6)'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = 'rgba(236,242,250,.95)'; for (let k = 0; k < 5; k++) {c.beginPath(); c.moveTo(-w / 2 + k * w / 4 - 10, 2); c.lineTo(-w / 2 + k * w / 4, -14 - (k % 2) * 10); c.lineTo(-w / 2 + k * w / 4 + 10, 2); c.closePath(); c.fill();}
    c.restore();};
  function raioGelo(x0, y0, x1, y1) {F.push({tipo: 'raio', x0, y0, x1, y1, ms: 450, t: 0}); o.som('gelo', .8);}
  DES.raio = (c, f) => {const p = f.t / f.ms, a = 1 - p; c.save(); c.lineCap = 'round';
    c.strokeStyle = `rgba(170,200,232,${.45 * a})`; c.lineWidth = 16; c.beginPath(); c.moveTo(f.x0, f.y0); c.lineTo(f.x1, f.y1); c.stroke();
    c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 4; c.beginPath(); c.moveTo(f.x0, f.y0); c.lineTo(f.x1, f.y1); c.stroke(); c.restore();};

  // --- FELIPE: RAJADA (ventania que varre os inimigos) e TEMPESTADE DO SUL (um tornado de neve de verdade cruzando o campo) ---
  // RAJADA v2 (2026-11-29, "tem que fazer um efeito melhor"): uma parede de vento sai do Felipe e varre TODO o lado dos inimigos.
  // Faixas longas e onduladas de ar com neve, riscos rapidos, neve do chao arrancada e cada inimigo engolido por um sopro de neve.
  function ventania(cx, cy, ms) {const t0 = performance.now(), fim = t0 + ms; o.ventoLongo(ms + 900, .95); tinta('200,210,226', .12, ms + 300);
    const alvos = (typeof inimigos === 'function' ? inimigos() : []).filter(e => !e.dead), xd = cx + 520;
    for (let k = 0; k < 20; k++) setTimeout(() => F.push({tipo: 'faixa', x0: xd + R(-40, 160), y: cy + R(-190, 150), vx: -R(1400, 1900), comp: R(520, 900), larg: R(30, 58), onda: R(18, 40), fase: R(0, 6.28), ms: R(900, 1200), t: 0}), k * 40 + R(0, 30));
    const gera = setInterval(() => {if (performance.now() > fim) {clearInterval(gera); return;}
      for (let k = 0; k < 12; k++) P.push({tipo: 'risco', x: xd + R(-300, 60), y: cy + R(-180, 140), vx: -R(1200, 1800), vy: R(-30, 30), vida: R(.35, .6), idade: 0, tam: R(90, 180), g: 0, grosso: 1});
      for (let k = 0; k < 10; k++) poC(cx + R(-260, 420), cy + R(80, 150), -R(500, 900), -R(40, 160), R(.5, 1), R(1.5, 4), 160);
      if (Math.random() < .7) nuvemChao(cx + R(-200, 380), cy + R(60, 140), R(40, 80), 800, -R(350, 550), -10);}, 40);
    alvos.forEach((e, n) => setTimeout(() => {const ex = e.x, ey = e.y, alt = typeof ALT === 'function' ? ALT(e) : 120;
      for (let k = 0; k < 4; k++) nuvem(ex + R(-30, 40), ey - alt * R(.2, .8), R(50, 80), 1000, -R(200, 380), -8);
      for (let k = 0; k < 26; k++) po(ex + R(-20, 40), ey - alt * R(0, .9), -R(400, 800), R(-120, 60), R(.6, 1.1), R(2, 4), 120);
      poNeve(ex, ey, 20, 1.1); shake = Math.max(shake, 7);}, 260 + n * 70));}
  DES.faixa = (c, f) => {const p = f.t / f.ms, a = (p < .2 ? p / .2 : p > .7 ? (1 - p) / .3 : 1), xh = f.x0 + f.vx * f.t / 1000;
    if (a <= 0) return; c.save(); c.lineCap = 'round';
    const pts = []; for (let k = 0; k <= 14; k++) {const u = k / 14, x = xh + u * f.comp; pts.push([x, f.y + Math.sin(u * 5 + f.fase + f.t / 140) * f.onda * (1 - u * .4)]);}
    const linha = () => {c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();};
    // em cima da neve branco some: corpo azul-acinzentado (a sombra do ar carregado de neve) + borda clara + fio branco
    const g = c.createLinearGradient(xh, 0, xh + f.comp, 0); const cv0 = f.verde ? '100,124,112' : '100,116,146', cv1 = f.verde ? '114,136,124' : '116,132,160';
    g.addColorStop(0, `rgba(${cv0},${.42 * a})`); g.addColorStop(.6, `rgba(${cv1},${.24 * a})`); g.addColorStop(1, `rgba(${cv1},0)`);
    c.strokeStyle = g; c.lineWidth = f.larg; c.save(); c.translate(0, f.larg * .25); linha(); c.restore();
    const g1 = c.createLinearGradient(xh, 0, xh + f.comp * .85, 0); const cv2 = f.verde ? '234,244,237' : '236,241,249'; g1.addColorStop(0, `rgba(${cv2},${.7 * a})`); g1.addColorStop(1, `rgba(${cv2},0)`);
    c.strokeStyle = g1; c.lineWidth = f.larg * .45; c.save(); c.translate(0, -f.larg * .2); linha(); c.restore();
    const g2 = c.createLinearGradient(xh, 0, xh + f.comp * .6, 0); g2.addColorStop(0, `rgba(255,255,255,${.85 * a})`); g2.addColorStop(1, 'rgba(255,255,255,0)');
    c.strokeStyle = g2; c.lineWidth = 5; c.save(); c.translate(0, -f.larg * .3); linha(); c.restore(); c.restore();};
  // TORNADO v2 (2026-11-29, "Tempestade do Sul tem que melhorar"): um funil ENORME de vento e neve, cinza-azulado (aparece na neve),
  // girando de verdade (aneis com lado de tras escuro e frente clara), galhos e neve voando em volta, base levantando neve;
  // atravessa o campo e arrasta cada inimigo que encontra.
  function tornado(x0, y0, x1, y1, ms, dura) {F.push({tipo: 'tornado', x0, y0, x1, y1, anda: ms, ms: dura, t: 0, pegou: new Set()}); o.ventoLongo(dura + 700, 1); shake = Math.max(shake, 6);}
  DES.tornado = (c, f) => {const q = Math.min(1, f.t / f.anda), x = f.x0 + (f.x1 - f.x0) * ease(q), chao = f.y0 + 150, p = f.t / f.ms, a = p > .85 ? (1 - p) / .15 : Math.min(1, f.t / 300), ALTO = 560, N = 26;
    const eixo = h => x + Math.sin(f.t / 260 + h * 3) * 34 * h;   // o funil ondula
    c.save(); c.globalAlpha = a;
    // sombra no chao
    c.fillStyle = 'rgba(40,46,64,.28)'; c.beginPath(); c.ellipse(x, chao + 4, 120, 22, 0, 0, 6.283); c.fill();
    // corpo: nevoa cinza-azulada em camadas (do mais largo/alto ao mais fino/baixo)
    for (let k = N - 1; k >= 0; k--) {const h = k / (N - 1), y = chao - h * ALTO, r = 34 + Math.pow(h, 1.4) * 210, cx = eixo(h), rv = r * .26;
      const g = c.createRadialGradient(cx, y, r * .3, cx, y, r * 1.05); const tc0 = f.verde ? '118,142,124' : '120,132,158', tc1 = f.verde ? '92,120,100' : '96,110,140';
      g.addColorStop(0, `rgba(${tc0},${.30 + .1 * h})`); g.addColorStop(.7, `rgba(${tc1},${.42 + .1 * h})`); g.addColorStop(1, `rgba(${tc1},0)`);
      c.fillStyle = g; c.beginPath(); c.ellipse(cx, y, r * 1.05, rv * 1.6, 0, 0, 6.283); c.fill();}
    // fios de vento girando (pedacos de arco em angulos diferentes, nada de listras certinhas): tras escuro, frente clara
    c.lineCap = 'round';
    for (let k = 0; k < N * 2; k++) {const h = (k % N) / (N - 1) + (k >= N ? .5 / N : 0), y = chao - h * ALTO, r = 30 + Math.pow(h, 1.4) * 200, cx = eixo(h), rv = r * .24;
      const ang = (f.t / (70 + 60 * (1 - h)) + k * 2.399) % 6.283, len = .5 + ((k * 7) % 5) * .15, frente = Math.sin(ang + len / 2) > 0;
      c.strokeStyle = frente ? (f.verde ? `rgba(232,246,234,${.6 + .3 * h})` : `rgba(236,241,250,${.6 + .3 * h})`) : (f.verde ? `rgba(52,78,60,${.45 + .2 * h})` : `rgba(58,68,94,${.45 + .2 * h})`); c.lineWidth = (frente ? 4 : 7) + h * 9;
      c.beginPath(); c.ellipse(cx, y, r, rv, 0, ang, ang + len); c.stroke();}
    // lado direito na sombra (volume)
    for (let k = 0; k < N; k += 2) {const h = k / (N - 1), y = chao - h * ALTO, r = 34 + Math.pow(h, 1.4) * 210, cx = eixo(h);
      const g = c.createLinearGradient(cx - r, 0, cx + r, 0); g.addColorStop(0, 'rgba(40,48,70,0)'); g.addColorStop(.55, 'rgba(40,48,70,0)'); g.addColorStop(1, 'rgba(40,48,70,.22)');
      c.fillStyle = g; c.beginPath(); c.ellipse(cx, y, r, r * .3, 0, 0, 6.283); c.fill();}
    c.restore();
    // neve, gelo e galhos girando em volta
    for (let k = 0; k < 10; k++) {const h = Math.random(); P.push({tipo: 'gira', cx: x, cy: chao, a: R(0, 6.28), r: 40 + Math.pow(h, 1.4) * 210, h: h * ALTO, vh: R(80, 200), va: R(6, 10), vida: R(.4, .9), idade: 0, tam: R(2, 5), cor: NEVE[(Math.random() * 3) | 0]});}
    if (Math.random() < .35) P.push({tipo: 'gira', cx: x, cy: chao, a: R(0, 6.28), r: R(60, 220), h: R(40, ALTO * .8), vh: R(40, 120), va: R(4, 7), vida: R(.6, 1), idade: 0, tam: R(5, 9), cor: ['#4a3b2e', '#5b4a3a', '#3e3328'][(Math.random() * 3) | 0]});
    // base levantando neve
    if (Math.random() < .5) nuvemChao(x + R(-60, 60), chao - R(0, 30), R(45, 75), 800, R(-90, 90), -R(20, 60));
    for (let k = 0; k < 4; k++) poC(x + R(-90, 90), chao, R(-300, 300), -R(150, 420), R(.5, .9), R(2, 4), 300);
    // arrasta quem estiver no caminho
    if (q < 1 && typeof inimigos === 'function') for (const e of inimigos()) if (!e.dead && !f.pegou.has(e) && Math.abs(e.x - x) < 110) {f.pegou.add(e);
      const al = ALT(e); for (let k = 0; k < 3; k++) nuvem(e.x + R(-40, 40), e.y - al * R(.2, .9), R(40, 65), 900, R(-80, 80), -R(30, 80), 'cinza');
      for (let k = 0; k < 30; k++) po(e.x, e.y - al * R(0, .9), R(-500, 500), -R(100, 500), R(.6, 1.1), R(2, 4), 200); shake = Math.max(shake, 10); o.som('vento', .6);}};

  // UIVO GELIDO v2 (2026-11-29, "tem que refazer"): o uivo vira ONDAS de ar gelado que saem da boca do lobo e cruzam o campo
  // (arcos grossos azul-acinzentados com borda clara), a geada corre pelo chao ate o time, neve cai sacudida das arvores e o alvo congela.
  function uivo(x0, y0, x1, y1, chao0, ms) {const alv = typeof aliados === 'function' ? aliados().filter(h => !h.dead).sort((u, v) => Math.abs(u.x - x1) - Math.abs(v.x - x1))[0] : null, chao = alv ? alv.y : chao0, ang = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0);
    o.ventoLongo(1400, .55); tinta('150,170,200', .12, 1400);
    for (let k = 0; k < 6; k++) setTimeout(() => F.push({tipo: 'onda', x: x0, y: y0, ang, abre: .55 + k * .05, r1: d + 140, ms: 640, t: 0, larg: 26 - k * 2}), k * 85);
    sopro(x0, y0, x1, y1, ms * .6, 1.2);
    for (let k = 0; k < 7; k++) setTimeout(() => {const q = (k + 1) / 7; geada(x0 + (x1 - x0) * q, chao + 4, 50 + q * 70, 2600);
      for (let j = 0; j < 4; j++) po(x0 + (x1 - x0) * q + R(-20, 20), chao, R(-60, 60), -R(40, 140), R(.4, .7), R(1.5, 3), 300);}, 60 + k * 55);
    if (chaoAtual() === 'neve') for (let k = 0; k < 40; k++) setTimeout(() => floco(R(-500, 1400), R(-200, -40), R(-20, 20), R(90, 170), R(1.6, 2.6)), R(0, 700));
    setTimeout(() => {nuvem(x1, y1, 90, 1300, 0, -8, 'vapor'); for (let k = 0; k < 18; k++) floco(x1 + R(-60, 60), y1 + R(-70, 50), R(-60, 60), R(-40, 30), R(.8, 1.4));
      const al = typeof aliados === 'function' ? aliados().filter(h => !h.dead).sort((u, v) => Math.abs(u.x - x1) - Math.abs(v.x - x1))[0] : null; if (al) crosta(al, 1800); shake = Math.max(shake, 8); o.som('gelo', .7);}, ms * .6);}
  DES.onda = (c, f) => {const p = f.t / f.ms, r = 20 + (f.r1 - 20) * ease(p), a = p < .1 ? p / .1 : 1 - p; if (a <= 0) return;
    c.save(); c.lineCap = 'round';
    if (f.cor === 'ar') {c.strokeStyle = `rgba(92,84,80,${.32 * a})`; c.lineWidth = f.larg; c.beginPath(); c.arc(f.x, f.y, r, f.ang - f.abre, f.ang + f.abre); c.stroke(); c.strokeStyle = `rgba(240,236,230,${.5 * a})`; c.lineWidth = f.larg * .35; c.beginPath(); c.arc(f.x, f.y, r - f.larg * .3, f.ang - f.abre * .95, f.ang + f.abre * .95); c.stroke(); c.restore(); return;}
    if (f.cor === 'treva') {c.strokeStyle = `rgba(16,9,24,${.6 * a})`; c.lineWidth = f.larg; c.beginPath(); c.ellipse(f.x, f.y, r, r * .55, 0, 0, 6.283); c.stroke(); c.strokeStyle = `rgba(110,66,126,${.5 * a})`; c.lineWidth = 4; c.beginPath(); c.ellipse(f.x, f.y, r - f.larg * .3, (r - f.larg * .3) * .55, 0, 0, 6.283); c.stroke(); c.restore(); return;}
    c.strokeStyle = f.verde ? `rgba(70,108,82,${.38 * a})` : `rgba(70,86,120,${.38 * a})`; c.lineWidth = f.larg; c.beginPath(); c.arc(f.x, f.y, r, f.ang - f.abre, f.ang + f.abre); c.stroke();
    c.strokeStyle = f.verde ? `rgba(214,240,220,${.55 * a})` : `rgba(214,228,246,${.55 * a})`; c.lineWidth = f.larg * .45; c.beginPath(); c.arc(f.x, f.y, r - f.larg * .25, f.ang - f.abre * .95, f.ang + f.abre * .95); c.stroke();
    c.strokeStyle = `rgba(255,255,255,${.7 * a})`; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, r - f.larg * .4, f.ang - f.abre * .8, f.ang + f.abre * .8); c.stroke();
    c.restore();};
  // ---------- cenas do time (Bino e Felipe) ----------
  // anel de poeira e neve correndo pelo chao a partir de um ponto
  function poeiraAnel(x, chao, n, forca) {for (let k = 0; k < n; k++) {const a = k / n * 6.283; nuvem(x + Math.cos(a) * 20, chao - 6 + Math.sin(a) * 6, R(34, 56) * forca, R(900, 1300), Math.cos(a) * R(160, 260) * forca, Math.sin(a) * 40 - 14, NUVEM_CHAO[chaoAtual()] || 'terra');}   // a poeira segue o chao da luta: neve na neve, cinza nas cinzas (2026-11-29)
    poNeve(x, chao, Math.round(14 * forca), forca); shake = Math.max(shake, 6 * forca);}
  // rugido: ondas de ar quente-cinzento saindo da boca (ang = direcao; abre = abertura em radianos)
  function rugido(x, y, ang, abre, n) {for (let k = 0; k < n; k++) setTimeout(() => F.push({tipo: 'onda', x, y, ang, abre: Math.min(Math.PI, abre * .5 + k * .08), r1: 260 + k * 40, ms: 620, t: 0, larg: 22 - k * 2, cor: 'ar'}), k * 110); shake = Math.max(shake, 8);}
  // onda de choque: o chao rompe numa fila de pedras e poeira ate o inimigo
  function ondaChao(x0, chao, x1, ms) {const n = 9; for (let k = 0; k <= n; k++) setTimeout(() => {const xx = x0 + (x1 - x0) * k / n;
      racha(xx, chao + 4, 3, 70); lascas(xx, chao - 10, chao, 5, null, .9); nuvem(xx, chao - 10, R(40, 60), 900, 0, -24, 'poeira'); poNeve(xx, chao, 8, 1); shake = Math.max(shake, 5);}, ms * k / n);}
  // armadura de pedra: pedras do chao voam e grudam no Bino, poeira em volta
  function armaduraPedra(x, chao) {for (let k = 0; k < 14; k++) {const a = R(0, 6.28), d = R(160, 260), sx = x + Math.cos(a) * d, sy = chao - 90 + Math.sin(a) * d * .5, t = .32;
      P.push({tipo: 'lasca', x: sx, y: sy, vx: (x - sx) / t, vy: (chao - 90 - sy) / t, g: 0, vida: t, idade: 0, tam: R(6, 12), rot: 0, vr: R(-6, 6), cor: ['#7a716a', '#8f857b', '#625a54'][(Math.random() * 3) | 0], chao: 9999, parado: false});}
    setTimeout(() => {nuvem(x, chao - 80, 90, 1000, 0, -10, 'poeira'); poeiraAnel(x, chao, 8, .8); o.som('terra', .8);}, 320);}
  // marreta giratoria: redemoinho de poeira e neve em volta do Bino
  function giro(x, chao, ms) {const fim = performance.now() + ms; o.som('vento', .6);
    const gera = setInterval(() => {if (performance.now() > fim) {clearInterval(gera); return;}
      for (let k = 0; k < 6; k++) P.push({tipo: 'gira', cx: x, cy: chao, a: R(0, 6.28), r: R(80, 170), h: R(10, 80), vh: R(20, 80), va: R(9, 13), vida: R(.4, .7), idade: 0, tam: R(2.5, 5), cor: (PO_CHAO[chaoAtual()] || NEVE)[(Math.random() * 3) | 0]});
      if (Math.random() < .5) nuvem(x + R(-120, 120), chao - R(0, 30), R(30, 50), 700, R(-120, 120), -10, 'poeira');}, 50);
    F.push({tipo: 'onda', x, y: chao - 60, ang: 0, abre: Math.PI, r1: 200, ms: Math.min(900, ms), t: 0, larg: 16, cor: 'ar'});}
  // sangue de pedra (cura): poeira dourada da terra subindo devagar em volta do Bino
  function curaTerra(x, chao, ms) {const fim = performance.now() + ms;
    const gera = setInterval(() => {if (performance.now() > fim) {clearInterval(gera); return;}
      for (let k = 0; k < 3; k++) P.push({tipo: 'po', x: x + R(-70, 70), y: chao - R(0, 30), vx: R(-10, 10), vy: -R(60, 140), vida: R(.8, 1.4), idade: 0, tam: R(2, 4), g: -10, cor: ['#d9b77a', '#c9a066', '#e8d3a4'][(Math.random() * 3) | 0], chao: 9999});}, 60);
    nuvem(x, chao - 10, 70, ms, 0, -6, 'poeira');}
  // corrente / brisa: fitas de vento suave girando em volta do aliado
  function correnteVento(x, chao, ms, cura) {const fim = performance.now() + ms;
    const gera = setInterval(() => {if (performance.now() > fim) {clearInterval(gera); return;}
      for (let k = 0; k < 4; k++) P.push({tipo: 'gira', cx: x, cy: chao, a: R(0, 6.28), r: R(50, 90), h: R(0, 30), vh: R(90, 170), va: R(6, 9), vida: R(.6, 1), idade: 0, tam: R(1.5, 3), cor: cura ? '#f2f6e8' : '#eef3fa'});}, 50);
    for (let k = 0; k < 3; k++) setTimeout(() => F.push({tipo: 'faixa', x0: x + 120, y: chao - R(50, 150), vx: -R(250, 380), comp: R(120, 200), larg: R(8, 14), onda: R(8, 16), fase: R(0, 6), ms: 800, t: 0}), k * 220);
    nuvem(x, chao - 10, 40, 900, 0, -10);}
  // chuva de flechas: flechas de verdade caem do ceu, cravam no chao e levantam neve
  function chuvaFlechas(cx, chao, ms, n, gigante) {const alvos = viva(); o.som('vento', .5);
    for (let k = 0; k < n; k++) {const alvo = alvos.length ? alvos[k % alvos.length] : null, xx = (alvo ? alvo.x : cx) + (gigante ? 0 : R(-120, 120)), yy = (alvo ? alvo.y : chao) + (gigante ? 0 : R(-10, 20));
      setTimeout(() => F.push({tipo: 'flechaCai', x: xx + 160, y: yy - 700, x1: xx, y1: yy, cai: gigante ? 420 : 340, ms: gigante ? 2600 : 1900, t: 0, esc: gigante ? 4 : 2.2, bateu: false}), gigante ? 300 : R(0, ms * .5));}}
  DES.flechaCai = (c, f) => {const q = Math.min(1, f.t / f.cai), x = f.x + (f.x1 - f.x) * q, y = f.y + (f.y1 - f.y) * q, ang = Math.atan2(f.y1 - f.y, f.x1 - f.x), a = f.t > f.ms - 300 ? (f.ms - f.t) / 300 : 1;
    if (q >= 1 && !f.bateu) {f.bateu = true; poNeve(f.x1, f.y1, f.esc > 2 ? 40 : 10, f.esc > 2 ? 1.6 : .9); nuvem(f.x1, f.y1 - 10, 30 * f.esc, 900, 0, -14); o.som('flecha', .5);
      if (f.esc > 2) {F.push({tipo: 'onda', x: f.x1, y: f.y1 - 20, ang: 0, abre: Math.PI, r1: 220, ms: 500, t: 0, larg: 20, cor: 'ar'}); shake = Math.max(shake, 16); racha(f.x1, f.y1 + 4, 6, 160);}}
    c.save(); c.globalAlpha = Math.max(0, a); c.translate(x, y); c.rotate(ang); c.scale(f.esc, f.esc);
    const fura = q >= 1 ? 10 : 0;   // cravada: a ponta some dentro do chao
    if (q < 1) {c.strokeStyle = 'rgba(236,241,248,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-120, 0); c.stroke();}
    c.fillStyle = '#5a4634'; c.fillRect(-46, -1.5, 46 - fura, 3);
    if (!fura) {c.fillStyle = '#8d949c'; c.beginPath(); c.moveTo(8, 0); c.lineTo(-2, -4); c.lineTo(-2, 4); c.closePath(); c.fill();}
    c.fillStyle = '#e6e1d6'; c.beginPath(); c.moveTo(-46, 0); c.lineTo(-38, -6); c.lineTo(-34, 0); c.lineTo(-38, 6); c.closePath(); c.fill();
    c.restore();};
  // ---------- choque eletrico (agua-viva) ----------
  const alvoPerto = x => typeof aliados === 'function' ? aliados().filter(h => !h.dead).sort((u, v) => Math.abs(u.x - x) - Math.abs(v.x - x))[0] : null;
  // raio: linha quebrada que se redesenha a cada ~50 ms (pisca), miolo quase branco e brilho azul-frio em volta, com galhos
  function eletro(x0, y0, x1, y1, ms, grosso, atraso) {F.push({tipo: 'eletro', x0, y0, x1, y1, ms, t: -(atraso || 0), grosso: grosso || 1, pts: null, galhos: null, troca: 0});}
  const zigue = (x0, y0, x1, y1, n, amp) => {const pts = [[x0, y0]], d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / (d || 1), ny = (x1 - x0) / (d || 1);
    for (let k = 1; k < n; k++) {const u = k / n, off = R(-1, 1) * amp * Math.sin(u * Math.PI); pts.push([x0 + (x1 - x0) * u + nx * off, y0 + (y1 - y0) * u + ny * off]);}
    pts.push([x1, y1]); return pts;};
  DES.eletro = (c, f) => {if (f.t < 0) return; const d = Math.hypot(f.x1 - f.x0, f.y1 - f.y0);
    if (!f.pts || f.t > f.troca) {f.troca = f.t + R(40, 70); f.pts = zigue(f.x0, f.y0, f.x1, f.y1, Math.max(6, Math.round(d / 28)), Math.min(60, d * .12));
      f.galhos = []; for (let k = 0; k < 3; k++) {const i = 1 + Math.floor(Math.random() * (f.pts.length - 2)), q = f.pts[i], a = R(0, 6.28), L = R(30, 80);
        f.galhos.push(zigue(q[0], q[1], q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L, 4, 12));}}
    const pisca = Math.random() < .2 ? .35 : 1, a = pisca * (f.t > f.ms - 120 ? Math.max(0, (f.ms - f.t) / 120) : 1); if (a <= 0) return;
    const traco = (pts, w, cor) => {c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); pts.forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();};
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = a;
    traco(f.pts, 34 * f.grosso, 'rgba(120,180,235,.16)'); traco(f.pts, 15 * f.grosso, 'rgba(160,210,250,.45)'); traco(f.pts, 5.5 * f.grosso, 'rgba(246,251,255,1)');
    for (const g of f.galhos) {traco(g, 10, 'rgba(150,200,245,.35)'); traco(g, 3, 'rgba(236,246,255,.95)');}
    c.restore();};
  DES.luzFria = (c, f) => {const p = f.t / f.ms, a = p < .15 ? p / .15 : 1 - p; c.save(); const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (.6 + p * .6));
    const lc = f.quente ? ['255,240,210', '255,150,70'] : ['250,252,255', '200,226,250'];
    g.addColorStop(0, `rgba(${lc[0]},${.8 * a})`); g.addColorStop(.4, `rgba(${lc[1]},${.35 * a})`); g.addColorStop(1, `rgba(${lc[1]},0)`); c.fillStyle = g; c.fillRect(f.x - f.r * 1.3, f.y - f.r * 1.3, f.r * 2.6, f.r * 2.6); c.restore();};
  // CHOQUE: a agua-viva estala (arcos em volta dela), 3 raios saltam ate o alvo, faiscas e arcos pequenos correm pelo corpo dele
  function choque(jx, jy, ax, ay, chao, ms) {o.som('agua', .5);
    for (let k = 0; k < 7; k++) {const a = k / 7 * 6.283; eletro(jx + Math.cos(a) * 30, jy + Math.sin(a) * 30, jx + Math.cos(a + .9) * 95, jy + Math.sin(a + .9) * 80, 360, .6, k * 35);}
    for (let k = 0; k < 5; k++) eletro(jx, jy, ax + R(-25, 25), ay + R(-50, 40), 620, k ? .7 : 1.3, 140 + k * 60);
    setTimeout(() => {tinta('200,228,255', .18, 260); shake = Math.max(shake, 9); o.som('quebra', .35);
      for (let k = 0; k < 18; k++) {const a = R(0, 6.28), v = R(200, 520); P.push({tipo: 'po', x: ax, y: ay, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, vida: R(.25, .5), idade: 0, tam: R(1.5, 3), g: 600, cor: ['#f4faff', '#cfe6fa', '#a9d2f4'][(Math.random() * 3) | 0], chao: chao + R(0, 8)});}
      for (let k = 0; k < 6; k++) eletro(ax + R(-40, 40), ay + R(-70, 60), ax + R(-45, 45), ay + R(-70, 70), 200, .45, k * 90);
      F.push({tipo: 'luzFria', x: ax, y: ay, r: 140, ms: 380, t: 0});}, 220);}
  // ---------- chicote de fogo (Enguia de Brasa) ----------
  // um chicote comprido de brasa (borda vermelho-escura, meio laranja, miolo amarelo quente) varre de cima para baixo no alvo
  // com a ponta atrasada (onda de chicote), deixa rastro, ESTALA na ponta (faiscas) e larga brasas, fumaca e queimadura.
  function chicote(x, y, ms) {const dura = Math.max(520, ms * .75); F.push({tipo: 'chicote', x: x - 190, y: y - 40, ms: dura, t: 0, estalou: false, alvoX: x, alvoY: y});
    o.som('swing', .9); tinta('120,30,10', .1, dura);}
  const corpoChicote = (f, tt) => {const q = Math.min(1, tt / (f.ms * .45)), N = 20, L = 330, pts = [[f.x, f.y]];
    let px = f.x, py = f.y;
    for (let i = 1; i <= N; i++) {const u = i / N, sv = ease(Math.max(0, Math.min(1, q * 1.5 - u * .6))), dir = -1.15 + 1.9 * sv + Math.sin(u * 6 + tt / 60) * .08 * (1 - sv);
      px += Math.cos(dir) * L / N; py += Math.sin(dir) * L / N; pts.push([px, py]);}
    return {pts, q};};
  DES.chicote = (c, f) => {const fim = f.t > f.ms * .7 ? Math.max(0, 1 - (f.t - f.ms * .7) / (f.ms * .3)) : 1; if (fim <= 0) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = 4; k >= 0; k--) {const tt = Math.max(0, f.t - k * 28), {pts} = corpoChicote(f, tt), a = fim * (k ? (1 - k / 5) * .35 : 1);
      for (let i = 1; i < pts.length; i++) {const u = i / (pts.length - 1), w = 1 - u * .75;
        const seg = (larg, cor) => {c.strokeStyle = cor; c.lineWidth = larg; c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke();};
        c.globalAlpha = a; seg(22 * w, 'rgba(140,26,12,.45)');
        if (!k) {seg(11 * w, 'rgba(214,72,24,.95)'); seg(4 * w + 1, 'rgba(255,206,120,1)');}}}
    c.restore();
    const {pts, q} = corpoChicote(f, f.t), ponta = pts[pts.length - 1];
    if (q < 1 && Math.random() < .8) {const i = 4 + Math.floor(Math.random() * (pts.length - 4)); brasas(pts[i][0], pts[i][1], 1, .5);}
    if (!f.estalou && q > .72) {f.estalou = true; o.som('fogo', .9); o.som('corte', .6, 20); shake = Math.max(shake, 10);
      for (let k = 0; k < 22; k++) {const a = R(0, 6.28), v = R(200, 560); P.push({tipo: 'brasa', x: ponta[0], y: ponta[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 300, vida: R(.4, .9), idade: 0, tam: R(1.8, 3.4), fase: R(0, 6)});}
      F.push({tipo: 'onda', x: ponta[0], y: ponta[1], ang: 0, abre: Math.PI, r1: 70, ms: 240, t: 0, larg: 10, cor: 'ar'});
      for (let k = 0; k < 5; k++) nuvem(f.alvoX + R(-40, 40), f.alvoY + R(-50, 40), R(30, 50), 1100, R(-30, 30), -R(30, 60), 'fumaca');
      brasas(f.alvoX, f.alvoY, 16, 1); fagulhas(f.alvoX, f.alvoY, 14);}};
  // ---------- agua fervendo (Sapo Fervente e Caramujo) ----------
  const QUENTE = 'rgba(214,196,170,1)';
  // BOLHA FERVENTE: uma bolha grande de agua quente, tremendo, com bolhinhas fervendo dentro e vapor saindo; voa em arco e estoura escaldando
  function bolhaFervente(x0, y0, x1, y1, voa) {o.som('agua', .6); F.push({tipo: 'bolha', x0, y0, x1, y1, voa, ms: voa + 40, t: 0, bolinhas: Array.from({length: 9}, () => [R(-.7, .7), R(0, 1), R(.15, .3)])});
    setTimeout(() => {o.som('agua', 1); o.som('fogo', .5, 30); shake = Math.max(shake, 8);
      F.push({tipo: 'onda', x: x1, y: y1, ang: 0, abre: Math.PI, r1: 120, ms: 300, t: 0, larg: 12, cor: 'ar'});
      gotas(x1, y1, y1 + 95, 26, QUENTE); for (let k = 0; k < 8; k++) nuvem(x1 + R(-50, 50), y1 + R(-50, 40), R(40, 70), R(1200, 1700), R(-50, 50), -R(40, 90), 'vapor');
      for (let k = 0; k < 10; k++) setTimeout(() => nuvem(x1 + R(-40, 40), y1 + R(-30, 60), R(18, 30), 900, R(-10, 10), -R(50, 90), 'vapor'), 200 + k * 90);}, voa);}
  DES.bolha = (c, f) => {const q = Math.min(1, f.t / f.voa), x = f.x0 + (f.x1 - f.x0) * q, y = f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * 70, r = 30 + Math.min(1, f.t / 150) * 8;
    if (Math.random() < .5) nuvem(x + R(-10, 10), y - r * .6, R(14, 24), 700, R(-20, 20), -R(40, 80), 'vapor');
    if (Math.random() < .3) gotas(x, y + r * .5, y + 140, 1, QUENTE);
    const tr = f.t / 1000, rx = r * (1 + Math.sin(tr * 26) * .07), ry = r * (1 - Math.sin(tr * 26) * .07);
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(40,30,24,.18)'; c.beginPath(); c.ellipse(4, r * .25 + 4, rx, ry * .9, 0, 0, 6.283); c.fill();
    const g = c.createRadialGradient(-rx * .3, -ry * .35, 2, 0, 0, rx); g.addColorStop(0, 'rgba(255,248,236,.55)'); g.addColorStop(.5, 'rgba(214,206,186,.32)'); g.addColorStop(.85, 'rgba(196,150,104,.38)'); g.addColorStop(1, 'rgba(160,110,70,.55)');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.283); c.fill();
    const g2 = c.createRadialGradient(0, ry * .35, 2, 0, ry * .3, rx * .8); g2.addColorStop(0, 'rgba(255,170,90,.35)'); g2.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = g2; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.283); c.fill();
    for (const b of f.bolinhas) {const h = (b[1] + tr * 1.6) % 1, bx = b[0] * rx * (1 - h * .3), by = ry * (.75 - h * 1.5), br = rx * b[2] * (.5 + h * .5);
      c.strokeStyle = 'rgba(255,250,240,.55)'; c.lineWidth = 1.6; c.beginPath(); c.arc(bx, by, br, 0, 6.283); c.stroke();}
    c.strokeStyle = 'rgba(250,244,232,.7)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.283); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-rx * .38, -ry * .42, rx * .22, ry * .12, -.6, 0, 6.283); c.fill();
    c.restore();};
  // JATO DE VAPOR: um jato de vapor sob pressao (corpo cinza-quente, miolo branco) sai do caramujo, chiando, e escalda o alvo em nevoa
  function jatoVapor(x0, y0, x1, y1, ms) {const dura = Math.max(700, ms * .75); o.som('agua', .8); o.ventoLongo(dura, .35); tinta('190,180,168', .12, dura);
    F.push({tipo: 'jato', x0, y0, x1, y1, larg: 85, ms: dura, t: 0, vapor: true}); F.push({tipo: 'jato', x0, y0, x1: x1 + 20, y1: y1 + 30, larg: 55, ms: dura * .9, t: -80, vapor: true});
    const t0 = performance.now(), ang = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0);
    const gera = setInterval(() => {const q = (performance.now() - t0) / dura; if (q >= 1) {clearInterval(gera); return;}
      for (let k = 0; k < 2; k++) {const u = R(.1, 1); nuvem(x0 + Math.cos(ang) * d * u, y0 + Math.sin(ang) * d * u + R(-15, 15), R(22, 40) * (.5 + u), 700, Math.cos(ang) * 320, Math.sin(ang) * 320 - 30, 'vapor');}
      nuvem(x1 + R(-50, 50), y1 + R(-60, 50), R(40, 70), 1300, R(-30, 30), -R(30, 70), 'vapor'); if (Math.random() < .5) gotas(x1, y1, y1 + 95, 2, QUENTE);}, 45);
    setTimeout(() => {shake = Math.max(shake, 7); o.som('fogo', .4);}, 180);}
  // ---------- morcego de vapor ----------
  // RASANTE: o morcego desce num arco rapido (rastro de ar e vapor) e as garras deixam tres riscos no alvo
  function rasante(x, y) {o.som('swing', .8); o.som('vento', .4);
    for (let k = 0; k < 10; k++) setTimeout(() => {const u = k / 9, px = x - 260 + u * 520, py = y - 170 + Math.sin(u * Math.PI) * 190; nuvem(px, py, R(18, 30), 700, R(-20, 20), -R(10, 30), 'vapor');
      P.push({tipo: 'risco', x: px, y: py, vx: 600, vy: (u < .5 ? 300 : -300), vida: .3, idade: 0, tam: 60, g: 0, grosso: 1});}, k * 22);
    setTimeout(() => {F.push({tipo: 'garras', x, y, ms: 900, t: 0}); o.som('corte', .8); shake = Math.max(shake, 7);
      for (let k = 0; k < 8; k++) po(x + R(-30, 30), y + R(-40, 30), R(-200, 200), R(-200, 40), R(.4, .7), R(2, 3.5), 400);}, 120);}
  DES.garras = (c, f) => {const p = f.t / f.ms, risca = Math.min(1, f.t / 110), a = p > .5 ? (1 - p) / .5 : 1; c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {const ox = f.x - 40 + k * 26, oy = f.y - 60 + k * 6, ex = ox + 70 * risca, ey = oy + 110 * risca;
      c.strokeStyle = 'rgba(60,12,12,.75)'; c.lineWidth = 9; c.beginPath(); c.moveTo(ox, oy); c.quadraticCurveTo(ox + 50, oy + 40, ex, ey); c.stroke();
      c.strokeStyle = 'rgba(200,60,50,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(ox, oy); c.quadraticCurveTo(ox + 50, oy + 40, ex, ey); c.stroke();
      c.strokeStyle = 'rgba(255,230,220,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ox - 2, oy - 2); c.quadraticCurveTo(ox + 48, oy + 37, ex - 2, ey - 2); c.stroke();}
    c.restore();};
  // SUGAR ENERGIA: cordoes de vapor avermelhado ligam o alvo ao morcego e puxam bolinhas de energia azul (o MP) ate ele
  function sugaMp(x0, y0, x1, y1, ms) {o.som('vento', .4); const dura = Math.max(700, ms * .8);
    for (let k = 0; k < 3; k++) F.push({tipo: 'fio', x0: x0 + R(-25, 25), y0: y0 + R(-50, 40), x1, y1: y1 + R(-15, 15), arco: R(40, 120), ms: dura, t: -k * 70, fase: R(0, 6), quente: true});
    const t0 = performance.now(), gera = setInterval(() => {const q = (performance.now() - t0) / dura; if (q >= 1) {clearInterval(gera); motes(x1, y1, 18, '#a9d2f4', 200); nuvem(x1, y1, 50, 800, 0, -20, 'vapor'); return;}
      nuvem(x0 + R(-30, 30), y0 + R(-50, 40), R(20, 34), 700, (x1 - x0) * .4, -R(10, 30), 'vapor'); motes(x0 + R(-30, 30), y0 + R(-50, 40), 1, '#bfe0ff', 80);}, 70);}
  // ---------- salamandras ----------
  // CUSPE DE BRASA: uma bola de magma (miolo amarelo, casca vermelha com crosta escura) voa em arco soltando chamas e fumaca e explode no alvo
  function cuspeBrasa(x0, y0, x1, y1, voa, grande) {o.som('fogo', .7); F.push({tipo: 'bolaFogo', x0, y0, x1, y1, voa, ms: voa + 20, t: 0, r: grande ? 34 : 24});
    setTimeout(() => {o.som('fogo', 1); o.som('terra', .4, 30); shake = Math.max(shake, grande ? 12 : 8); tinta('255,120,40', .12, 300); marca('queimado', x1, y1 + 95, {forca: grande ? 1.3 : 1});
      F.push({tipo: 'onda', x: x1, y: y1, ang: 0, abre: Math.PI, r1: grande ? 170 : 120, ms: 320, t: 0, larg: 14, cor: 'ar'});
      for (let k = 0; k < 30; k++) {const a = R(0, 6.28), v = R(150, 480); P.push({tipo: 'brasa', x: x1, y: y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 380, vida: R(.5, 1.1), idade: 0, tam: R(2, 4), fase: R(0, 6)});}
      for (let k = 0; k < 7; k++) nuvem(x1 + R(-45, 45), y1 + R(-45, 35), R(40, 70), R(1200, 1700), R(-40, 40), -R(30, 70), 'fumaca'); fagulhas(x1, y1, 18);}, voa);}
  DES.bolaFogo = (c, f) => {const q = Math.min(1, f.t / f.voa), x = f.x0 + (f.x1 - f.x0) * q, y = f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * 60, r = f.r, tr = f.t / 1000;
    brasas(x, y, 2, .3); if (Math.random() < .5) nuvem(x - (f.x1 - f.x0) * .02, y, R(14, 24), 600, R(-10, 10), -R(20, 40), 'fumaca');
    c.save(); c.translate(x, y);
    const h = c.createRadialGradient(0, 0, r * .5, 0, 0, r * 2.2); h.addColorStop(0, 'rgba(255,140,50,.45)'); h.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = h; c.beginPath(); c.arc(0, 0, r * 2.2, 0, 6.283); c.fill();
    const g = c.createRadialGradient(-r * .2, -r * .2, 2, 0, 0, r); g.addColorStop(0, '#fff1b8'); g.addColorStop(.35, '#ffb347'); g.addColorStop(.75, '#e2541c'); g.addColorStop(1, '#8a2410');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(50,20,12,.6)'; for (let k = 0; k < 5; k++) {const a = k * 1.3 + tr * 3; c.beginPath(); c.ellipse(Math.cos(a) * r * .6, Math.sin(a) * r * .6, r * .22, r * .13, a, 0, 6.283); c.fill();}
    c.restore();};
  // MORDIDA (salamandra e mae): duas fileiras de dentes em brasa fecham no alvo, com chamas, fagulhas e fumaca
  function mordidaFogo(x, y, grande, pal) {pal = pal || 'fogo'; F.push({tipo: 'mordida', x, y, ms: 650, t: 0, esc: grande ? 1.5 : 1, pal}); if (pal === 'fogo') o.som('fogo', .6);
    setTimeout(() => {o.som('corte', .7); shake = Math.max(shake, grande ? 12 : 7);
      if (pal === 'fogo') {brasas(x, y, grande ? 22 : 12, 1); fagulhas(x, y, grande ? 16 : 10); for (let k = 0; k < 4; k++) nuvem(x + R(-35, 35), y + R(-35, 30), R(30, 50), 1200, R(-30, 30), -R(30, 60), 'fumaca');}
      else if (pal === 'gelo') {for (let k = 0; k < 14; k++) po(x, y, R(-300, 300), R(-300, 40), R(.4, .8), R(2, 3.5), 300); geada(x, y + 100, 80, 1800);}}, 170);}
  DES.mordida = (c, f) => {const p = f.t / f.ms, fecha = ease(Math.min(1, f.t / 170)), a = p > .55 ? (1 - p) / .45 : 1, abre = (1 - fecha) * 70 + 8;
    c.save(); c.translate(f.x, f.y); c.scale(f.esc, f.esc); c.globalAlpha = a;
    for (const lado of [-1, 1]) {c.save(); c.translate(0, lado * abre);
      c.strokeStyle = f.pal === 'gelo' ? 'rgba(40,70,110,.5)' : f.pal === 'treva' ? 'rgba(30,12,40,.6)' : 'rgba(120,30,14,.55)'; c.lineWidth = 12; c.beginPath(); c.arc(0, lado * -40, 70, lado < 0 ? .35 : Math.PI + .35, lado < 0 ? Math.PI - .35 : 2 * Math.PI - .35); c.stroke();
      for (let k = 0; k < 7; k++) {const ang = (lado < 0 ? .45 : Math.PI + .45) + k * (Math.PI - .9) / 6, bx = Math.cos(ang) * 70, by = lado * -40 + Math.sin(ang) * 70;
        const dc = f.pal === 'gelo' ? ['#f6fbff', '#8fbfe6'] : f.pal === 'treva' ? ['#eadcf6', '#4a2466'] : ['#ffcf7a', '#e8521c'];
        const g = c.createLinearGradient(bx, by, bx, by + lado * -18); g.addColorStop(0, dc[0]); g.addColorStop(1, dc[1]);
        c.fillStyle = g; c.beginPath(); c.moveTo(bx - 6, by); c.lineTo(bx + 6, by); c.lineTo(bx, by - lado * 20); c.closePath(); c.fill();}
      c.restore();}
    c.restore();};
  // ---------- fuligem ----------
  // ESPIRRO DE FUMACA: um ATCHIM de fuligem: cone de fumaca preta saindo do nariz, nuvem escura que engole o alvo e cai fuligem
  function espirroFuligem(x0, y0, x1, y1, voa) {o.som('vento', .5); shake = Math.max(shake, 5);
    F.push({tipo: 'jato', x0, y0, x1, y1, larg: 80, ms: 520, t: 0, fuligem: true});
    for (let k = 0; k < 8; k++) setTimeout(() => {const u = (k + 1) / 8; nuvem(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + R(-15, 15), 24 + u * 34, 900, (x1 - x0) * .25, -10, 'fumaca');}, k * 40);
    setTimeout(() => {for (let k = 0; k < 9; k++) nuvem(x1 + R(-60, 60), y1 + R(-60, 50), R(50, 85), R(1500, 2100), R(-25, 25), -R(5, 25), 'fumaca');
      for (let k = 0; k < 24; k++) P.push({tipo: 'po', x: x1 + R(-60, 60), y: y1 + R(-80, 20), vx: R(-40, 40), vy: R(10, 60), vida: R(1, 1.8), idade: 0, tam: R(1.5, 3), g: 60, cor: ['#2a2624', '#3a3430', '#1c1918'][(Math.random() * 3) | 0], chao: y1 + 95});
      tinta('30,26,24', .18, 900); o.som('vento', .4);}, voa);}
  // CABECADA FOFA: um "PUF" de fuligem no alvo, ele fica tonto (estrelinhas girando em volta da cabeca)
  function cabecadaFofa(x, y) {o.som('pancada', .7); shake = Math.max(shake, 6);
    for (let k = 0; k < 7; k++) {const a = k / 7 * 6.283; nuvem(x + Math.cos(a) * 14, y + Math.sin(a) * 10, R(26, 40), 900, Math.cos(a) * 160, Math.sin(a) * 90 - 20, 'fumaca');}
    F.push({tipo: 'onda', x, y, ang: 0, abre: Math.PI, r1: 90, ms: 260, t: 0, larg: 10, cor: 'ar'});
    const al = alvoPerto(x); F.push({tipo: 'tonto', x: al ? al.x : x, y: al ? al.y - 205 : y - 110, ms: 1500, t: 0});}
  DES.tonto = (c, f) => {const p = f.t / f.ms, a = p < .1 ? p / .1 : p > .75 ? (1 - p) / .25 : 1; c.save(); c.globalAlpha = a;
    for (let k = 0; k < 4; k++) {const ang = f.t / 180 + k / 4 * 6.283, sx = f.x + Math.cos(ang) * 42, sy = f.y + Math.sin(ang) * 12, frente = Math.sin(ang) > 0, r = frente ? 9 : 6;
      c.save(); c.translate(sx, sy); c.rotate(f.t / 200 + k); c.fillStyle = frente ? '#f6dc8a' : 'rgba(220,190,110,.7)'; c.strokeStyle = 'rgba(90,70,30,.6)'; c.lineWidth = 1.5;
      c.beginPath(); for (let i = 0; i < 10; i++) {const rr = i % 2 ? r * .45 : r, aa = i / 10 * 6.283 - 1.57; i ? c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : c.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr);} c.closePath(); c.fill(); c.stroke(); c.restore();}
    c.restore();};
  // ---------- mae-salamandra ----------
  // ONDA DE BRASA: uma parede baixa de chamas de verdade rola pelo chao e passa por todo o time; brasas, fumaca e calor na tela
  function ondaBrasa(x, chao, ms) {const al = typeof aliados === 'function' ? aliados().filter(h => !h.dead) : [], xs = al.map(h => h.x), xa = (xs.length ? Math.min(...xs) : x) - 260, xb = (xs.length ? Math.max(...xs) : x) + 260;
    const ch = al.length ? Math.max(...al.map(h => h.y)) : chao, dura = Math.max(1100, ms * .8);
    F.push({tipo: 'ondaFogo', xa, xb, y: ch, ms: dura, t: 0, pegou: new Set()}); tinta('255,110,40', .16, dura); o.som('fogo', 1); o.ventoLongo(dura, .4); shake = Math.max(shake, 8);}
  DES.ondaFogo = (c, f) => {const p = f.t / f.ms, frente = f.xa + (f.xb - f.xa) * ease(Math.min(1, p / .75)), a = p > .8 ? (1 - p) / .2 : 1, larg = 230, tr = f.t / 1000;
    c.save(); c.globalAlpha = a;
    // brilho no chao e as linguas de fogo (cada uma uma gota alongada em degrade, tremendo)
    const gl = c.createLinearGradient(frente - larg, 0, frente, 0); gl.addColorStop(0, 'rgba(255,120,40,0)'); gl.addColorStop(1, 'rgba(255,140,50,.35)');
    c.fillStyle = gl; c.beginPath(); c.ellipse(frente - larg / 2, f.y, larg * .7, 26, 0, 0, 6.283); c.fill();
    for (let k = 0; k < 26; k++) {const u = k / 25, fx = frente - u * larg, alt = (150 - u * 90) * (.75 + .25 * Math.sin(tr * 18 + k * 1.7)), w = 26 - u * 8, inc = Math.sin(tr * 9 + k) * 10;
      const g = c.createLinearGradient(fx, f.y, fx, f.y - alt); g.addColorStop(0, 'rgba(140,30,12,.85)'); g.addColorStop(.25, 'rgba(232,84,28,.9)'); g.addColorStop(.6, 'rgba(255,170,70,.8)'); g.addColorStop(1, 'rgba(255,230,160,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(fx - w, f.y); c.quadraticCurveTo(fx - w * .8, f.y - alt * .55, fx + inc, f.y - alt); c.quadraticCurveTo(fx + w * .8, f.y - alt * .55, fx + w, f.y); c.closePath(); c.fill();}
    c.restore();
    if (p < .8) {brasas(frente - R(0, larg), f.y - R(20, 120), 2, 1.2); if (Math.random() < .5) nuvem(frente - R(40, larg), f.y - R(80, 160), R(40, 70), 1400, R(-30, 30), -R(40, 80), 'fumaca');}
    if (typeof aliados === 'function') for (const h of aliados()) if (!h.dead && !f.pegou.has(h) && h.x < frente) {f.pegou.add(h); fagulhas(h.x, h.y - 80, 14); brasas(h.x, h.y - 60, 10, 1); shake = Math.max(shake, 9); o.som('fogo', .7);}};
  // ================= TRADUTOR DOS EFEITOS ANTIGOS NO TURNO DOS INIMIGOS (2026-11-29) =================
  // "quero uns efeitos bem legais" (Serpente, Skoll, Ignarok, Fenrir, Goblin, Presa, Capitao...): muitos golpes ainda chamam
  // fxCorte/fxImpacto/fxAnel/fxFaiscas... (efeitos_fx.js). Antes ficavam mudos; agora viram a versao realista na cor do golpe/inimigo.
  const PALETA = {
    gelo: ['rgba(64,104,156,.55)', 'rgba(168,212,244,.92)', '#f4fbff'], treva: ['rgba(26,12,36,.72)', 'rgba(124,72,156,.88)', '#eadcf6'],
    fogo: ['rgba(140,30,12,.55)', 'rgba(232,96,30,.92)', '#ffe2a4'], aco: ['rgba(36,36,44,.55)', 'rgba(184,190,200,.92)', '#ffffff'],
    veneno: ['rgba(38,58,18,.55)', 'rgba(128,168,70,.88)', '#eaf6d2'], agua: ['rgba(40,90,140,.55)', 'rgba(140,196,236,.9)', '#eef8ff']};
  const tomDe = (cor) => {if (!cor || typeof cor !== 'string') return null; const m = cor.match(/(\d+)\D+(\d+)\D+(\d+)/); if (!m) return null;
    const r = +m[1], g = +m[2], b = +m[3];
    if (r > 180 && g < 170 && b < 120) return 'fogo'; if (b > 180 && r > 120 && g < r) return 'treva'; if (r < 190 && g > 190 && b < 150) return 'veneno';
    if (r > 230 && g > 200 && b < 160) return 'aco'; if (b >= 200) return 'gelo'; return null;};
  const tomInim = () => {const m = o.inim ? (ELEM[o.inim.tipo] || 'neve') : 'neve';
    return {neve: 'gelo', sombra: 'treva', fogo: 'fogo', fuligem: 'treva', metal: 'aco', terra: 'aco', agua: 'agua', vapor: 'agua'}[m] || 'gelo';};
  const matInim = () => o.inim ? (ELEM[o.inim.tipo] || 'neve') : 'neve';
  let antUlt = {};
  o.antigo = (nome, a) => {if (o.quem !== 'inim') return; const agora = performance.now();
    if (nome === 'fxFaiscas' || nome === 'fxBrilho') {if (agora - (antUlt[nome] || 0) < 40) return; antUlt[nome] = agora;}
    const op = (nome === 'fxCorte' ? a[4] : nome === 'fxFaiscas' ? a[3] : nome === 'fxGolpe' ? {cor: a[3]} : nome === 'fxFlash' ? {} : a[2]) || {};
    const tom = tomDe(op.cor) || tomInim(), P3 = PALETA[tom] || PALETA.gelo;
    switch (nome) {
      case 'fxCorte': {const [x1, y1, x2, y2] = a; F.push({tipo: 'talho', x1, y1, x2, y2, larg: Math.max(8, (op.esp || 16) * .9), ms: Math.max(380, (op.ms || 300) * 1.6), t: 0, P: P3}); break;}
      case 'fxImpacto': case 'fxGolpe': {const x = a[0], y = a[1], f = nome === 'fxGolpe' ? Math.min(2, (a[2] || 1)) * .7 : 1; impacto(matInim(), x, y, y + 95, f);
        if (tom === 'treva') motes(x, y, 14, null, 380); else if (tom === 'fogo') brasas(x, y, 10, 1); break;}
      case 'fxAnel': {const x = a[0], y = a[1], r = Math.min(260, (op.raio || 200) * .55), cor = tom === 'treva' ? 'treva' : (tom === 'fogo' || tom === 'aco') ? 'ar' : null;
        F.push({tipo: 'onda', x, y, ang: 0, abre: Math.PI, r1: r, ms: Math.max(300, op.ms || 500), t: 0, larg: Math.min(24, (op.esp || 14) * .8), cor}); break;}
      case 'fxFaiscas': {const x = a[0], y = a[1], n = Math.min(18, a[2] || 8);
        if (tom === 'fogo') brasas(x, y, n, 1); else if (tom === 'treva') motes(x, y, n, null, 320); else if (tom === 'veneno') motes(x, y, n, '#9cc070', 300);
        else if (tom === 'aco') fagulhas(x, y, n); else for (let k = 0; k < n; k++) po(x, y, R(-300, 300), R(-320, 60), R(.4, .8), R(1.5, 3.2), 300); break;}
      case 'fxBrilho': case 'fxRaios': case 'fxEstrela': {const x = a[0], y = a[1], r = Math.min(320, (op.raio || 150) * (nome === 'fxRaios' ? .45 : .7));
        if (tom === 'treva') nuvem(x, y, r * .5, Math.max(500, op.ms || 600), 0, -10, 'sombra');
        else F.push({tipo: 'luzFria', x, y, r, ms: Math.min(1600, Math.max(400, op.ms || 600)), t: 0, quente: tom === 'fogo'}); break;}
      case 'fxPilar': {const x = a[0], ch = a[1], ms = op.ms || 900;
        if (tom === 'gelo' || tom === 'agua') {cristal(x, ch, R(150, 200), (op.larg || 120) * .25, 0, 0, ms); geada(x, ch + 4, 90, ms + 1200);}
        else for (let k = 0; k < 6; k++) nuvem(x + R(-20, 20), ch - k * 40, 50 - k * 4, ms, 0, -30, tom === 'treva' ? 'sombra' : tom === 'fogo' ? 'fumaca' : 'neve'); break;}
      case 'fxLinhas': {const x = a[0], y = a[1]; for (let k = 0; k < 14; k++) {const an = R(0, 6.28); P.push({tipo: 'risco', x: x + Math.cos(an) * 260, y: y + Math.sin(an) * 160, vx: -Math.cos(an) * 900, vy: -Math.sin(an) * 560, vida: .25, idade: 0, tam: 70, g: 0, grosso: 1});} break;}
      case 'fxFlash': {const cor = a[0], al = a[1] || .3, ms = a[2] || 260; if (typeof cor === 'string' && /\d/.test(cor)) tinta(cor, Math.min(.3, al * .45), ms); break;}}};
  // talho: a marca de uma garra/lamina/presa riscando no ar (cor do golpe), com borda, meio e fio claro
  DES.talho = (c, f) => {const p = f.t / f.ms, risca = ease(Math.min(1, f.t / (f.ms * .3))), a = p > .45 ? Math.max(0, (1 - p) / .55) : 1; if (a <= 0) return;
    const ex = f.x1 + (f.x2 - f.x1) * risca, ey = f.y1 + (f.y2 - f.y1) * risca, mx = (f.x1 + ex) / 2 + (ey - f.y1) * .12, my = (f.y1 + ey) / 2 - (ex - f.x1) * .12;
    const traco = (w, cor, dx, dy) => {c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(f.x1 + dx, f.y1 + dy); c.quadraticCurveTo(mx + dx, my + dy, ex + dx, ey + dy); c.stroke();};
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    traco(f.larg * 1.6, f.P[0], 0, 2); traco(f.larg * .7, f.P[1], 0, 0); traco(Math.max(1.5, f.larg * .2), f.P[2], -1, -1);
    c.restore();};
  // ---------- cenas dos chefes ----------
  // qualquer golpe de inimigo sem cena propria: impacto do material + anel de ar (ou um projetil de material ate o alvo)
  function generico(nome, x, y, ms, op) {const mat = matInim(), tom = tomInim();
    const bate = (bx, by) => {impacto(mat, bx, by, by + 95, 1.1); F.push({tipo: 'onda', x: bx, y: by, ang: 0, abre: Math.PI, r1: 110, ms: 360, t: 0, larg: 14, cor: tom === 'treva' ? 'treva' : 'ar'}); shake = Math.max(shake, 7);};
    if (op.x1 != null) {const voa = ms * (op.fim || .5); for (let k = 0; k < 8; k++) setTimeout(() => {const u = k / 7; nuvem(x + (op.x1 - x) * u, y + ((op.y1 == null ? y : op.y1) - y) * u, 22, 600, 0, -10, mat === 'agua' ? 'agua' : mat === 'sombra' ? 'sombra' : mat === 'fogo' ? 'fumaca' : 'neve');}, voa * k / 8); setTimeout(() => bate(op.x1, op.y1 == null ? y : op.y1), voa);}
    else bate(x, y);}
  // CONSTRICAO: aneis de corpo de serpente (escamas azul-agua) apertam o alvo, pingando agua
  function aperta(x, chao, ms) {F.push({tipo: 'aneis', x, y: chao - 95, ms: Math.max(900, ms), t: 0}); o.som('agua', .7); setTimeout(() => {shake = Math.max(shake, 10); gotas(x, chao - 100, chao, 16);}, 400);}
  DES.aneis = (c, f) => {const p = f.t / f.ms, aperta = .55 + .45 * (1 - ease(Math.min(1, f.t / 500))), a = p > .8 ? (1 - p) / .2 : Math.min(1, f.t / 120);
    c.save(); c.globalAlpha = a;
    for (let k = 0; k < 3; k++) {const yy = f.y - 60 + k * 55, rx = 78 * aperta + k * 4, ry = 20;
      c.strokeStyle = 'rgba(20,50,70,.6)'; c.lineWidth = 26; c.beginPath(); c.ellipse(f.x, yy + 3, rx, ry, -.12, 0, Math.PI); c.stroke();
      const g = c.createLinearGradient(f.x, yy - 12, f.x, yy + 14); g.addColorStop(0, '#9fd6e6'); g.addColorStop(.5, '#3f8aa6'); g.addColorStop(1, '#1f4e66');
      c.strokeStyle = g; c.lineWidth = 20; c.beginPath(); c.ellipse(f.x, yy, rx, ry, -.12, 0, Math.PI); c.stroke();
      c.strokeStyle = 'rgba(230,246,252,.6)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) {const an = .2 + i * .3; c.beginPath(); c.arc(f.x + Math.cos(an) * rx, yy + Math.sin(an) * ry - 4, 4, 3.4, 6); c.stroke();}}
    c.restore();};
  // ONDA DA SERPENTE: uma onda de agua escura cresce, enrola e quebra em cima do alvo
  function ondaAgua(x, chao, ms) {F.push({tipo: 'ondaAgua', x, y: chao, ms: Math.max(1000, ms), t: 0}); o.som('agua', 1); tinta('40,90,130', .14, ms);
    setTimeout(() => {o.som('agua', 1); shake = Math.max(shake, 14); gotas(x, chao - 120, chao, 40, 'rgba(150,196,226,1)'); for (let k = 0; k < 8; k++) nuvem(x + R(-120, 120), chao - R(20, 120), R(50, 80), 1300, R(-60, 60), -R(20, 50), 'agua');}, Math.max(1000, ms) * .45);}
  DES.ondaAgua = (c, f) => {const p = f.t / f.ms, sobe = ease(Math.min(1, p / .4)), cai = p > .4 ? ease(Math.min(1, (p - .4) / .2)) : 0, a = p > .7 ? (1 - p) / .3 : 1; if (a <= 0) return;
    const h = 260 * sobe * (1 - cai * .7), x0 = f.x - 300 + cai * 180, crista = x0 + 220 + cai * 120;
    c.save(); c.globalAlpha = a;
    const g = c.createLinearGradient(0, f.y - h, 0, f.y); g.addColorStop(0, 'rgba(170,216,236,.95)'); g.addColorStop(.3, 'rgba(60,128,168,.9)'); g.addColorStop(1, 'rgba(20,60,92,.9)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 120, f.y); c.quadraticCurveTo(x0, f.y - h * .9, crista, f.y - h); c.quadraticCurveTo(crista + 70, f.y - h * 1.05, crista + 60, f.y - h * .7);
    c.quadraticCurveTo(crista + 20, f.y - h * .55, crista + 40, f.y); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(240,250,255,.9)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + 40, f.y - h * .75); c.quadraticCurveTo(crista - 20, f.y - h * 1.02, crista + 58, f.y - h * .72); c.stroke();
    c.restore(); if (sobe > .3 && Math.random() < .6) gotas(crista + 40, f.y - h, f.y, 2, 'rgba(200,230,246,1)');};
  // PUNHO DE MAGMA: impacto pesado, chao racha com brilho de lava, brasas e fumaca
  function punhoMagma(x, y, chao) {impacto('fogo', x, y, chao, 1.8); racha(x, chao + 4, 8, 220); F.push({tipo: 'luzFria', x, y: chao, r: 200, ms: 900, t: 0, quente: true});
    F.push({tipo: 'onda', x, y, ang: 0, abre: Math.PI, r1: 200, ms: 420, t: 0, larg: 24, cor: 'ar'}); brasas(x, y, 30, 1.4); fagulhas(x, y, 20);
    for (let k = 0; k < 8; k++) nuvem(x + R(-80, 80), y + R(-60, 40), R(50, 80), 1600, R(-60, 60), -R(30, 70), 'fumaca'); tinta('255,110,30', .2, 400); shake = Math.max(shake, 16); o.som('terra', 1);}
  // DERRETER: o chao vira uma poca de lava sob o alvo, borbulha e solta vapor e brasas
  function derrete(x, chao, ms) {marca('queimado', x, chao + 4, {forca: 1.4});F.push({tipo: 'poca', x, y: chao, ms: Math.max(1200, ms + 600), t: 0}); o.som('fogo', .9);
    const t0 = performance.now(), gera = setInterval(() => {if (performance.now() - t0 > ms) {clearInterval(gera); return;} brasas(x + R(-80, 80), chao - 5, 2, 1); nuvem(x + R(-60, 60), chao - R(10, 40), R(30, 50), 1200, 0, -R(40, 80), 'vapor');}, 80);}
  DES.poca = (c, f) => {const p = f.t / f.ms, ab = ease(Math.min(1, f.t / 300)), a = p > .7 ? (1 - p) / .3 : 1, r = 130 * ab, tr = f.t / 1000; if (r < 2) return;
    c.save(); c.globalAlpha = a; const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); g.addColorStop(0, '#ffe08a'); g.addColorStop(.35, '#ff8a2a'); g.addColorStop(.75, '#b83a14'); g.addColorStop(1, 'rgba(60,20,10,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(f.x, f.y, r, r * .26, 0, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(60,20,10,.55)'; for (let k = 0; k < 6; k++) {const an = k * 1.1 + tr; c.beginPath(); c.ellipse(f.x + Math.cos(an) * r * .55, f.y + Math.sin(an) * r * .12, r * .14, r * .04, 0, 0, 6.283); c.fill();}
    c.restore();};
  // ERUPCAO: o chao explode numa coluna de fogo e fumaca e bolas de magma caem em volta
  function erupcao(x, chao, ms) {marca('queimado', x, chao + 4, {forca: 1.6});racha(x, chao + 4, 9, 260); F.push({tipo: 'luzFria', x, y: chao - 120, r: 300, ms: 1200, t: 0, quente: true}); tinta('255,100,30', .22, 900); shake = Math.max(shake, 20); o.som('terra', 1); o.som('fogo', 1, 60);
    for (let k = 0; k < 14; k++) setTimeout(() => {nuvem(x + R(-40, 40), chao - k * 30, 60 + k * 3, 1500, R(-20, 20), -R(80, 160), k < 5 ? 'fumaca' : 'cinza'); brasas(x, chao - k * 25, 4, 2);}, k * 40);
    for (let k = 0; k < 6; k++) setTimeout(() => {const xx = x + R(-260, 260); F.push({tipo: 'bolaFogo', x0: x, y0: chao - 300, x1: xx, y1: chao - 10, voa: 520, ms: 540, t: 0, r: 16}); setTimeout(() => {brasas(xx, chao - 10, 10, 1); nuvem(xx, chao - 20, 40, 900, 0, -30, 'fumaca');}, 520);}, 200 + k * 90);}
  // INVESTIDA: o corpo passa como um borrao (riscos de ar) e bate com tudo; acorrentada solta elos de metal
  function investida(x, y, pal, forte) {for (let k = 0; k < 18; k++) P.push({tipo: 'risco', x: x - R(80, 300), y: y + R(-90, 60), vx: 1400, vy: R(-30, 30), vida: .22, idade: 0, tam: R(80, 160), g: 0, grosso: 1});
    setTimeout(() => {impacto(matInim(), x, y, y + 95, forte ? 1.7 : 1.2); F.push({tipo: 'onda', x, y: y + 80, ang: 0, abre: Math.PI, r1: forte ? 240 : 160, ms: 450, t: 0, larg: 22, cor: pal === 'treva' ? 'treva' : null});
      poeiraAnel(x, y + 95, 8, forte ? 1.3 : 1); if (pal === 'treva') {fagulhas(x, y, 20); motes(x, y, 20, null, 400);} shake = Math.max(shake, forte ? 14 : 10);}, 90);}
  // FLECHA DO CEU v2 (2026-11-29, "ta bem feinha, nao combina; deixa bonita e poe um efeito verdinho"):
  // o ceu abre um feixe de luz verde-clara sobre o inimigo, o vento gira la em cima, a flecha desce rasgando o ar dentro de
  // uma espiral de vento verde e crava: clarao, aneis de vento, neve explodindo, faixas de vento saindo para os lados e a flecha
  // fica cravada brilhando um pouco.
  function flechaCeu(x, chao, bate) {const topo = chao - 820;
    F.push({tipo: 'feixeCeu', x, chao, topo, bate, ms: bate + 1300, t: 0});
    for (let k = 0; k < 10; k++) setTimeout(() => nuvem(x + R(-160, 160), topo + R(-30, 40), R(70, 110), 1600, R(-60, 60), R(-4, 4), 'vento'), k * 50);
    F.push({tipo: 'flechaCeu', x, chao, topo, bate, ms: bate + 1700, t: 0});
    o.som('vento', .7);
    setTimeout(() => {tinta('225,255,215', .3, 450); shake = Math.max(shake, 26); o.som('terra', 1); o.som('vento', 1, 30);
      for (let k = 0; k < 3; k++) setTimeout(() => F.push({tipo: 'onda', x, y: chao - 20, ang: 0, abre: Math.PI, r1: 200 + k * 90, ms: 620, t: 0, larg: 26 - k * 6}), k * 110);
      racha(x, chao + 4, 8, 220); lascas(x, chao - 10, chao, 18, null, 1.3);
      for (let k = 0; k < 10; k++) {const lado = k % 2 ? 1 : -1; F.push({tipo: 'faixa', x0: x, y: chao - R(10, 140), vx: lado * R(900, 1400), comp: R(200, 380), larg: R(14, 30), onda: R(8, 20), fase: R(0, 6), ms: 700, t: 0});}
      for (let k = 0; k < 12; k++) {const a = k / 12 * 6.283; nuvem(x + Math.cos(a) * 30, chao - 30 + Math.sin(a) * 12, R(50, 80), 1400, Math.cos(a) * R(220, 340), Math.sin(a) * 60 - 30, k % 2 ? 'poeira' : 'vento');}
      for (let k = 0; k < 24; k++) P.push({tipo: 'gira', cx: x, cy: chao, a: R(0, 6.28), r: R(40, 160), h: R(0, 40), vh: R(160, 380), va: R(6, 10), vida: R(.6, 1.1), idade: 0, tam: R(2, 4.5), cor: '#eef6ee'});}, bate);}
  // feixe de luz do ceu ate o alvo (verde-claro bem suave), abre antes da flecha e some depois
  DES.feixeCeu = (c, f) => {const p = f.t / f.ms, ab = ease(Math.min(1, f.t / (f.bate * .7))), a = f.t < f.bate ? ab : Math.max(0, 1 - (f.t - f.bate) / (f.ms - f.bate)), w = 26 + 70 * ab + (f.t > f.bate ? 40 : 0);
    if (a <= 0) return; c.save();
    const g = c.createLinearGradient(f.x - w, 0, f.x + w, 0); g.addColorStop(0, 'rgba(210,240,214,0)'); g.addColorStop(.5, `rgba(228,250,230,${.34 * a})`); g.addColorStop(1, 'rgba(210,240,214,0)');
    c.fillStyle = g; c.fillRect(f.x - w, f.topo - 200, w * 2, f.chao - f.topo + 200);
    const g2 = c.createLinearGradient(f.x - w * .25, 0, f.x + w * .25, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.5, `rgba(250,255,250,${.5 * a})`); g2.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g2; c.fillRect(f.x - w * .25, f.topo - 200, w * .5, f.chao - f.topo + 200);
    const g3 = c.createRadialGradient(f.x, f.chao - 10, 0, f.x, f.chao - 10, w * 2.2); g3.addColorStop(0, `rgba(236,252,236,${.45 * a})`); g3.addColorStop(1, 'rgba(236,252,236,0)');
    c.fillStyle = g3; c.beginPath(); c.ellipse(f.x, f.chao - 4, w * 2.2, w * .55, 0, 0, 6.283); c.fill();
    c.restore();};
  // a flecha: desce rapido dentro de uma espiral de vento verde e fica cravada
  DES.flechaCeu = (c, f) => {const cai0 = f.bate * .45, q = f.t < cai0 ? 0 : Math.min(1, (f.t - cai0) / (f.bate - cai0)), cravada = f.t >= f.bate;
    const y = f.topo + (f.chao - 30 - f.topo) * q * q, a = f.t > f.ms - 400 ? Math.max(0, (f.ms - f.t) / 400) : 1; if (a <= 0 || f.t < cai0) return;
    c.save(); c.globalAlpha = a;
    if (!cravada) {   // espiral de vento verde em volta do rastro
      c.lineCap = 'round';
      for (let k = 0; k < 2; k++) {c.beginPath(); for (let i = 0; i <= 30; i++) {const u = i / 30, yy = y - 40 - u * 380, ang = u * 14 + f.t / 40 + k * Math.PI, rr = 16 + u * 30;
          const px = f.x + Math.cos(ang) * rr; if (i) c.lineTo(px, yy); else c.moveTo(px, yy);}
        c.strokeStyle = k ? 'rgba(96,140,110,.45)' : 'rgba(226,248,230,.8)'; c.lineWidth = k ? 7 : 4; c.stroke();}
      const tr = c.createLinearGradient(0, y - 420, 0, y); tr.addColorStop(0, 'rgba(230,250,232,0)'); tr.addColorStop(1, 'rgba(240,255,242,.7)');
      c.fillStyle = tr; c.fillRect(f.x - 5, y - 420, 10, 420);}
    else {const g = c.createRadialGradient(f.x, y - 40, 0, f.x, y - 40, 70); g.addColorStop(0, `rgba(226,250,228,${.45 * Math.max(0, 1 - (f.t - f.bate) / 900)})`); g.addColorStop(1, 'rgba(226,250,228,0)'); c.fillStyle = g; c.fillRect(f.x - 70, y - 110, 140, 140);}
    // a flecha em si (apontando para baixo), grande e detalhada: haste de madeira, ponta de aco, penas claras esverdeadas
    c.translate(f.x, y + (cravada ? 34 : 0)); c.scale(1.9, 1.9);
    c.fillStyle = 'rgba(20,24,20,.35)'; c.fillRect(1, -96, 3, 92);
    const h = c.createLinearGradient(-2, 0, 2, 0); h.addColorStop(0, '#9a7650'); h.addColorStop(1, '#5e4630'); c.fillStyle = h; c.fillRect(-1.5, -96, 3, 92);
    if (!cravada) {c.fillStyle = '#7f8890'; c.beginPath(); c.moveTo(0, 12); c.lineTo(-6, -6); c.lineTo(6, -6); c.closePath(); c.fill(); c.fillStyle = '#d8dde2'; c.beginPath(); c.moveTo(0, 12); c.lineTo(-2, -5); c.lineTo(0, -6); c.closePath(); c.fill();}
    for (const lado of [-1, 1]) {c.fillStyle = lado < 0 ? '#d9eed6' : '#a9c8a6'; c.beginPath(); c.moveTo(0, -96); c.lineTo(lado * 8, -104); c.lineTo(lado * 7, -80); c.lineTo(0, -76); c.closePath(); c.fill();}
    c.restore();};
  // ================= MORTE PELO MATERIAL (2026-11-29, "o lobo se desfaz em neve, a salamandra vira cinza...") =================
  // o corpo some de cima para baixo (e.desfaz 0..1, o batalha.html corta o desenho) e na linha que some sai o material dele.
  o.morte = (e, ms) => {ms = ms || 1000; const mat = ELEM[e.tipo] || 'terra', alt = ALT(e), t0 = performance.now(); e.desfaz = 0;
    const SOM_M = {neve: 'neve', fogo: 'fogo', sombra: 'sombra', fuligem: 'sombra', terra: 'terra', agua: 'agua', vapor: 'agua', metal: 'metal'};
    o.som(SOM_M[mat] || 'terra', .9);
    const gera = setInterval(() => {const q = Math.min(1, (performance.now() - t0) / ms); e.desfaz = ease(q);
      const yl = e.y - alt * (1 - e.desfaz), x = e.x + (e.kx || 0), larg = Math.max(50, alt * .45);
      for (let k = 0; k < 4; k++) {const px = x + R(-larg, larg), py = yl + R(-6, 6);
        if (mat === 'neve') {po(px, py, R(-60, 60), R(-40, 60), R(.6, 1.1), R(2, 4), 520); if (Math.random() < .3) P.push({tipo: 'lasca', x: px, y: py, vx: R(-80, 80), vy: R(-60, 0), g: 900, vida: 1.4, idade: 0, tam: R(3, 6), rot: 0, vr: R(-6, 6), cor: NEVE[(Math.random() * 3) | 0], chao: e.y + R(-4, 12), parado: false});}
        else if (mat === 'fogo') {if (Math.random() < .5) brasas(px, py, 1, 1.2); P.push({tipo: 'po', x: px, y: py, vx: R(-20, 20), vy: -R(30, 80), vida: R(1, 1.8), idade: 0, tam: R(1.5, 3), g: -10, cor: ['#4a4442', '#6a6260', '#2f2b2a'][(Math.random() * 3) | 0], chao: 9999});}
        else if (mat === 'sombra' || mat === 'fuligem') {motes(px, py, 1, null, 60); if (Math.random() < .25) nuvem(px, py, R(20, 34), 900, R(-15, 15), -R(30, 60), 'sombra');}
        else if (mat === 'agua' || mat === 'vapor') {gotas(px, py, e.y + 10, 1); if (Math.random() < .25) nuvem(px, py, R(20, 30), 800, 0, -R(20, 40), mat === 'vapor' ? 'vapor' : 'agua');}
        else if (mat === 'metal') {if (Math.random() < .4) fagulhas(px, py, 1); P.push({tipo: 'lasca', x: px, y: py, vx: R(-60, 60), vy: R(-40, 20), g: 950, vida: 1.6, idade: 0, tam: R(2, 5), rot: 0, vr: R(-8, 8), cor: ['#8a8f96', '#6c7178', '#a9aeb5'][(Math.random() * 3) | 0], chao: e.y + R(-4, 10), parado: false});}
        else {poC(px, py, R(-50, 50), R(-30, 40), R(.6, 1), R(2, 4), 500);}}
      if (q >= 1) {clearInterval(gera);
        if (mat === 'neve') {geada(x, e.y + 4, larg * 1.1, 4000); nuvem(x, e.y - 20, larg, 1200, 0, -10, 'neve');}
        else if (mat === 'fogo') {for (let k = 0; k < 4; k++) nuvem(x + R(-30, 30), e.y - R(10, 40), R(30, 50), 1600, R(-10, 10), -R(30, 60), 'fumaca');}
        else if (mat === 'sombra' || mat === 'fuligem') {for (let k = 0; k < 5; k++) nuvem(x + R(-30, 30), e.y - R(10, 60), R(30, 55), 1500, R(-15, 15), -R(30, 70), 'sombra');}
        else if (mat === 'terra') {poeiraAnel(x, e.y, 8, .9);}}}, 40);};
  // ================= MARCAS NO CHAO ATE O FIM DA LUTA (2026-11-29) =================
  // rachaduras dos golpes pesados, chao chamuscado pelo fogo e placas de gelo onde a magia do Jux acertou. Desenhadas embaixo
  // dos personagens (junto do sangue e das pegadas). Aparecem aos poucos e ficam; no maximo 30 (as mais velhas saem).
  const MARCAS = [];
  function marca(tipo, x, y, op) {const perto = MARCAS.find(m => m.tipo === tipo && Math.hypot(m.x - x, m.y - y) < 40); if (perto && tipo !== 'racha' && tipo !== 'risco') {perto.forca = Math.min(1.4, perto.forca + .2); return;}
    if (MARCAS.length >= 70) MARCAS.shift(); MARCAS.push({tipo, x, y, t0: performance.now(), forca: 1, sem: Math.random() * 1000, ...(op || {})});}
  o.marca = marca;
  o.desenhaChao = c => {const agora = performance.now();
    for (const m of MARCAS) {const a = Math.min(1, (agora - m.t0) / 900), sr = k => {const v = Math.sin((m.sem + k) * 12.9898) * 43758.5; return v - Math.floor(v);};
      c.save(); c.translate(m.x, m.y);
      if (m.tipo === 'racha' && m.gelo) {c.lineCap = 'round'; c.lineJoin = 'round';   // trinca no gelo: brilho azul por baixo e a linha branca por cima
        for (const pts of m.L) {const n = Math.max(2, Math.round(pts.length * a)); for (const [w, cor, oy] of [[8, 'rgba(110,200,255,.35)', 0], [3.2, 'rgba(6,22,60,.7)', 1.2], [2.2, 'rgba(250,253,255,.95)', 0]]) {c.strokeStyle = cor; c.lineWidth = w;
          c.beginPath(); for (let k = 0; k < n; k++) k ? c.lineTo(pts[k][0], pts[k][1] + oy) : c.moveTo(pts[k][0], pts[k][1] + oy); c.stroke();}}
        c.globalAlpha = .8 * a; const gg = c.createRadialGradient(0, 0, 0, 0, 0, 26); gg.addColorStop(0, 'rgba(235,248,255,.9)'); gg.addColorStop(1, 'rgba(160,215,255,0)'); c.fillStyle = gg; c.beginPath(); c.ellipse(0, 0, 26, 8, 0, 0, 6.283); c.fill();}
      else if (m.tipo === 'risco') {c.lineCap = 'round'; c.globalAlpha = .7 * Math.min(1, (agora - m.t0) / 200);   // risco de patins/garra: 2 linhas finas paralelas
        for (const [oy, w, cor] of [[1, 6, 'rgba(120,200,255,.3)'], [1.5, 2.4, 'rgba(6,22,60,.55)'], [0, 1.8, 'rgba(250,253,255,.95)'], [4, 1.4, 'rgba(240,250,255,.75)']]) {c.strokeStyle = cor; c.lineWidth = w;
          c.beginPath(); c.moveTo(0, oy); c.quadraticCurveTo(m.dx / 2, m.dy / 2 + oy + m.curva, m.dx, m.dy + oy); c.stroke();}}
      else if (m.tipo === 'racha') {c.globalAlpha = .55 * a; c.lineCap = 'round'; c.lineJoin = 'round';
        for (const pts of m.L) {c.strokeStyle = 'rgba(26,22,24,.9)'; c.lineWidth = 3; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x - 1, y - 1) : c.moveTo(x - 1, y - 1)); c.stroke();}}
      else if (m.tipo === 'queimado') {const r = 70 * m.forca; c.globalAlpha = .75 * a;
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(20,14,12,.85)'); g.addColorStop(.55, 'rgba(46,32,24,.55)'); g.addColorStop(1, 'rgba(46,32,24,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, r * .3, 0, 0, 6.283); c.fill();
        c.fillStyle = 'rgba(14,10,8,.6)'; for (let k = 0; k < 9; k++) {c.beginPath(); c.ellipse((sr(k) - .5) * r * 1.4, (sr(k + 20) - .5) * r * .35, 4 + sr(k + 40) * 8, 2 + sr(k + 60) * 3, 0, 0, 6.283); c.fill();}
        const brilha = Math.max(0, 1 - (agora - m.t0) / 6000); if (brilha > 0) {c.fillStyle = `rgba(255,120,40,${.35 * brilha * (.6 + .4 * Math.sin(agora / 180 + m.sem))})`; for (let k = 0; k < 5; k++) {c.beginPath(); c.arc((sr(k + 80) - .5) * r, (sr(k + 90) - .5) * r * .25, 2.5, 0, 6.283); c.fill();}}}
      else if (m.tipo === 'gelo') {const r = 62 * m.forca; c.globalAlpha = .8 * a;
        const g = c.createRadialGradient(-r * .2, -4, 0, 0, 0, r); g.addColorStop(0, 'rgba(226,240,252,.85)'); g.addColorStop(.6, 'rgba(170,206,236,.55)'); g.addColorStop(1, 'rgba(170,206,236,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, r * .28, 0, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(120,170,214,.55)'; c.lineWidth = 1.2; for (let k = 0; k < 7; k++) {const an = sr(k) * 6.283, d = r * (.4 + sr(k + 9) * .5); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * d, Math.sin(an) * d * .28); c.stroke();}
        c.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 4; k++) {const tw = .5 + .5 * Math.sin(agora / 300 + k * 2 + m.sem); c.globalAlpha = .8 * a * tw; c.fillRect((sr(k + 30) - .5) * r, (sr(k + 50) - .5) * r * .2, 2, 2);}}
      c.restore();}};
  // ================= LUZ DOS EFEITOS NOS PERSONAGENS (2026-11-29) =================
  // fogo, lava, raios e claroes iluminam quem esta perto: o batalha.html pede o filtro de luz para cada personagem.
  // quente = alaranjado; fria = azulada; verde = vento do Felipe. Forca cai com a distancia.
  o.luzEm = (x, y) => {let q = 0, fr = 0, vd = 0; const soma = (lx, ly, raio, forca, tipo) => {const d = Math.hypot(lx - x, (ly - y) * 1.4); if (d > raio) return; const k = forca * (1 - d / raio);
      if (tipo === 'q') q += k; else if (tipo === 'f') fr += k; else vd += k;};
    for (const f of F) {const p = f.t / (f.ms || 1); if (f.t < 0 || p > 1) continue; const fim = p > .7 ? (1 - p) / .3 : 1;
      if (f.tipo === 'luzFria') soma(f.x, f.y, f.r * 2.2, .9 * fim * (p < .15 ? p / .15 : 1), f.quente ? 'q' : 'f');
      else if (f.tipo === 'bolaFogo') {const qq = Math.min(1, f.t / f.voa); soma(f.x0 + (f.x1 - f.x0) * qq, f.y0 + (f.y1 - f.y0) * qq, 380, .8, 'q');}
      else if (f.tipo === 'poca' || f.tipo === 'chicote') soma(f.tipo === 'poca' ? f.x : f.alvoX, f.tipo === 'poca' ? f.y - 60 : f.alvoY, 360, .7 * fim, 'q');
      else if (f.tipo === 'ondaFogo') soma(f.xa + (f.xb - f.xa) * ease(Math.min(1, p / .75)), f.y - 60, 420, .9 * fim, 'q');
      else if (f.tipo === 'eletro') soma((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, 420, .55 * (Math.random() < .3 ? .4 : 1), 'f');
      else if (f.tipo === 'feixeCeu') soma(f.x, f.chao - 80, 380, .8 * fim, 'v');}
    q = Math.min(1, q); fr = Math.min(1, fr); vd = Math.min(1, vd); if (q < .04 && fr < .04 && vd < .04) return null;
    const L = [];
    if (q >= fr && q >= vd) L.push(`sepia(${(q * .55).toFixed(2)}) saturate(${(1 + q * .9).toFixed(2)}) hue-rotate(${(-12 * q).toFixed(1)}deg) brightness(${(1 + q * .32).toFixed(2)})`);
    else if (fr >= vd) L.push(`brightness(${(1 + fr * .3).toFixed(2)}) sepia(${(fr * .35).toFixed(2)}) hue-rotate(${(165 * fr).toFixed(0)}deg) saturate(${(1 + fr * .5).toFixed(2)})`);
    else L.push(`brightness(${(1 + vd * .25).toFixed(2)}) sepia(${(vd * .3).toFixed(2)}) hue-rotate(${(60 * vd).toFixed(0)}deg)`);
    return L.join(' ');};
  // ---------- golpes dos inimigos ----------
  // sopro gelido (lobo): um cone de nevoa fria e flocos sai da boca e envolve o alvo; geada nele
  function sopro(x0, y0, x1, y1, ms, forca) {const t0 = performance.now(), ang = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0);
    const gera = setInterval(() => {const q = Math.min(1, (performance.now() - t0) / ms);
      for (let k = 0; k < 4; k++) {const v = R(.7, 1.1) * d / (ms / 1000) , ab = R(-.22, .22) * (1 + q); po(x0, y0, Math.cos(ang + ab) * v, Math.sin(ang + ab) * v, R(.5, .9), R(1.5, 3.2), 0);}
      nuvem(x0 + Math.cos(ang) * d * q * .9, y0 + Math.sin(ang) * d * q * .9, 26 + 40 * q, 700, Math.cos(ang) * 140, Math.sin(ang) * 140 - 6);
      if (q >= 1) {clearInterval(gera); nuvem(x1, y1, 90 * forca, 1200, 0, -8); for (let k = 0; k < 14; k++) floco(x1 + R(-50, 50), y1 + R(-60, 40), R(-30, 30), R(-20, 30), R(.8, 1.3)); if (typeof hero === 'object') crosta(hero, 1400);}}, 30);}
  // espirro de neve (Bolota/Bolotao): um ATCHIM que solta um jato grosso de neve em leque, pelotas batendo e a neve cobrindo o alvo
  function espirro(x0, y0, x1, y1, forca) {o.som('neve', .7); nuvem(x0, y0, 34 * forca, 600, 60, -10);
    // ATCHIM: o nariz solta um cone grosso de neve (corpo com sombra azulada), um anel de ar no nariz, catarro de neve em pelotas e o chao todo salpicado
    F.push({tipo: 'jato', x0, y0, x1, y1, larg: 95 * forca, ms: 520, t: 0}); F.push({tipo: 'jato', x0, y0, x1: x1 + R(-30, 30), y1: y1 + 40, larg: 60 * forca, ms: 420, t: -60});
    F.push({tipo: 'onda', x: x0, y: y0, ang: Math.atan2(y1 - y0, x1 - x0), abre: 1.2, r1: 90 * forca, ms: 300, t: 0, larg: 14});
    shake = Math.max(shake, 5 * forca);
    for (let k = 0; k < 16 * forca; k++) setTimeout(() => {const q = R(.3, 1.1), xx = x0 + (x1 - x0) * q + R(-40, 40); P.push({tipo: 'lasca', x: xx, y: y0 + (y1 - y0) * q - R(0, 30), vx: (x1 - x0) * R(.3, .8), vy: -R(60, 220), g: 900, vida: R(1.4, 2.2), idade: 0, tam: R(4, 8) * Math.sqrt(forca), rot: 0, vr: R(-6, 6), cor: ['#f4f7fb', '#dde5ef', '#c9d4e3'][(Math.random() * 3) | 0], chao: y1 + 95 + R(-8, 14), parado: false});}, R(80, 300));
    for (let k = 0; k < 6; k++) setTimeout(() => geada(x0 + (x1 - x0) * R(.4, 1.1), y1 + 95 + R(-6, 10), R(26, 50) * forca, 2600), R(150, 380));
    const ang = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0);
    for (let k = 0; k < 70 * forca; k++) {const ab = R(-.28, .28), v = R(500, 900); po(x0, y0, Math.cos(ang + ab) * v, Math.sin(ang + ab) * v, R(.4, .8), R(2, 4.5) * Math.sqrt(forca), 140);}
    for (let k = 0; k < 10 * forca; k++) setTimeout(() => {const ab = R(-.2, .2); P.push({tipo: 'lasca', x: x0, y: y0, vx: Math.cos(ang + ab) * R(700, 950), vy: Math.sin(ang + ab) * R(700, 950) - 60, g: 500, vida: 1.2, idade: 0, tam: R(5, 9) * forca, rot: 0, vr: R(-8, 8), cor: '#eef3fa', chao: y1 + 95, parado: false});}, k * 20);
    for (let k = 0; k < 5; k++) setTimeout(() => nuvem(x0 + Math.cos(ang) * d * (k + 1) / 6, y0 + Math.sin(ang) * d * (k + 1) / 6, 30 + k * 12 * forca, 700, Math.cos(ang) * 200, -8), k * 45);
    setTimeout(() => {nuvem(x1, y1, 80 * forca, 1300, 0, -6); poNeve(x1, y1 + 95, 30 * forca, 1.2); geada(x1, y1 + 100, 120 * forca, 2400); o.som('neve', 1); shake = Math.max(shake, 8 * forca);}, 260);}
  DES.jato = (c, f) => {if (f.t < 0) return; const p = f.t / f.ms, sai = ease(Math.min(1, f.t / 160)), a = p > .45 ? Math.max(0, (1 - p) / .55) : 1;
    const ang = Math.atan2(f.y1 - f.y0, f.x1 - f.x0), d = Math.hypot(f.x1 - f.x0, f.y1 - f.y0) * sai, nx = -Math.sin(ang), ny = Math.cos(ang);
    const ponta = (u, w) => [f.x0 + Math.cos(ang) * d * u + nx * w, f.y0 + Math.sin(ang) * d * u + ny * w];
    c.save(); c.globalAlpha = a;
    const forma = (esc, desl) => {const w0 = 8 * esc, w1 = f.larg * esc; c.beginPath(); let q = ponta(0, -w0); c.moveTo(q[0], q[1] + desl);
      for (let k = 1; k <= 8; k++) {const u = k / 8, w = w0 + (w1 - w0) * u + Math.sin(u * 9 + f.t / 40) * 6; q = ponta(u, -w); c.lineTo(q[0], q[1] + desl);}
      for (let k = 8; k >= 0; k--) {const u = k / 8, w = w0 + (w1 - w0) * u + Math.cos(u * 7 + f.t / 50) * 6; q = ponta(u, w); c.lineTo(q[0], q[1] + desl);} c.closePath();};
    const g0 = c.createLinearGradient(f.x0, f.y0, f.x0 + Math.cos(ang) * d, f.y0 + Math.sin(ang) * d);
    if (f.fuligem) {g0.addColorStop(0, 'rgba(24,20,20,.6)'); g0.addColorStop(.8, 'rgba(40,36,34,.4)'); g0.addColorStop(1, 'rgba(40,36,34,0)');}
    else if (f.vapor) {g0.addColorStop(0, 'rgba(140,128,118,.45)'); g0.addColorStop(.8, 'rgba(156,146,138,.3)'); g0.addColorStop(1, 'rgba(156,146,138,0)');}
    else {g0.addColorStop(0, 'rgba(96,112,142,.5)'); g0.addColorStop(.8, 'rgba(110,126,156,.3)'); g0.addColorStop(1, 'rgba(110,126,156,0)');}
    c.fillStyle = g0; forma(1, 8); c.fill();
    const g1 = c.createLinearGradient(f.x0, f.y0, f.x0 + Math.cos(ang) * d, f.y0 + Math.sin(ang) * d);
    if (f.fuligem) {g1.addColorStop(0, 'rgba(90,84,80,.85)'); g1.addColorStop(.7, 'rgba(70,64,62,.6)'); g1.addColorStop(1, 'rgba(70,64,62,0)');}
    else if (f.vapor) {g1.addColorStop(0, 'rgba(250,248,244,.92)'); g1.addColorStop(.7, 'rgba(238,234,228,.65)'); g1.addColorStop(1, 'rgba(238,234,228,0)');}
    else {g1.addColorStop(0, 'rgba(246,249,253,.95)'); g1.addColorStop(.7, 'rgba(232,238,247,.7)'); g1.addColorStop(1, 'rgba(232,238,247,0)');}
    c.fillStyle = g1; forma(.8, 0); c.fill();
    c.restore();};
  // pancada de bola de neve: o golpe espatifa um torrao de neve no alvo
  function bolaNeve(x, y, chao, forca) {for (let k = 0; k < 12 * forca; k++) P.push({tipo: 'lasca', x: x + R(-10, 10), y: y + R(-10, 10), vx: R(-300, 300), vy: R(-380, -80), g: 950, vida: R(1.2, 1.8), idade: 0, tam: R(6, 11) * forca, rot: 0, vr: R(-8, 8), cor: ['#f2f6fb', '#dfe6ef', '#cfd8e6'][(Math.random() * 3) | 0], chao: chao + R(-3, 10), parado: false});
    nuvem(x, y, 60 * forca, 900, 0, -10); poNeve(x, chao, 20 * forca, forca); o.som('neve', 1); shake = Math.max(shake, 7 * forca);}
  // avalanche (Bolotao): uma parede de neve desaba de cima no alvo
  function avalanche(x, chao) {tinta('210,220,236', .2, 1400); o.som('terra', .8); o.ventoLongo(1400, .5);
    for (let k = 0; k < 10; k++) setTimeout(() => {const xx = x + R(-140, 140); P.push({tipo: 'lasca', x: xx, y: chao - 420, vx: R(-60, 60), vy: R(200, 400), g: 1400, vida: 1.5, idade: 0, tam: R(14, 26), rot: 0, vr: R(-4, 4), cor: '#e9eef6', chao: chao + R(-6, 10), parado: false});
      nuvem(xx, chao - R(120, 320), 70, 900, 0, 60);}, k * 50);
    setTimeout(() => {nuvem(x, chao - 30, 200, 1600, 0, -10); poNeve(x, chao, 60, 1.6); shake = Math.max(shake, 18);}, 450);}
  // ================= ACOLITO DO ECLIPSE v2 (2026-11-29, "os efeitos ta muito ruim") =================
  // trevas de verdade: fumaca quase preta com borda ameixa escura (combina com a mao roxa do sprite), nada de neon.
  const TREVA = ['#160d1e', '#24152e', '#3a2244', '#55305e'];
  const motes = (x, y, n, cor, vel) => {for (let k = 0; k < n; k++) {const a = R(0, 6.28), v = R(.3, 1) * (vel || 300); P.push({tipo: 'po', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, vida: R(.5, 1), idade: 0, tam: R(2, 4.5), g: -30, cor: cor || TREVA[(Math.random() * 4) | 0], chao: 9999});}};
  // ESFERA DE TREVAS: bola de fumaca escura girando (miolo preto, fios ameixa girando, borda com brilho frio fraco), deixando rastro de fumaca
  // 2026-11-30 (FICHA_ACOLITO_LUTA.md, parte 3): os golpes do Acolito agora sao do acolito_fx.js (ACFX), na cor da Ordem
  function esferaVoo(c, b, px, py) {if (window.ACFX) {ACFX.esferaVoo(c, b.t, px, py); return;} const t = b.t / 1000, R0 = 44;
    if (Math.random() < .6) nuvem(px + R(-10, 10), py + R(-10, 10), R(22, 36), 650, R(-20, 20), -R(10, 30), 'sombra');
    if (Math.random() < .5) motes(px, py, 1, null, 120);
    c.save(); c.translate(px, py);
    const h = c.createRadialGradient(0, 0, R0 * .4, 0, 0, R0 * 1.9); h.addColorStop(0, 'rgba(40,22,52,.55)'); h.addColorStop(1, 'rgba(40,22,52,0)');
    c.fillStyle = h; c.beginPath(); c.arc(0, 0, R0 * 1.9, 0, 6.283); c.fill();
    const g = c.createRadialGradient(-R0 * .2, -R0 * .25, 2, 0, 0, R0); g.addColorStop(0, '#05030a'); g.addColorStop(.65, '#160d1e'); g.addColorStop(.9, 'rgba(70,40,84,.9)'); g.addColorStop(1, 'rgba(70,40,84,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R0, 0, 6.283); c.fill();
    c.lineCap = 'round';
    for (let k = 0; k < 7; k++) {const a0 = t * (5 + k * .7) + k * .9, rr = R0 * (.55 + (k % 3) * .17);
      c.strokeStyle = k % 2 ? 'rgba(120,74,136,.75)' : 'rgba(36,20,46,.9)'; c.lineWidth = k % 2 ? 3 : 6;
      c.beginPath(); c.ellipse(0, 0, rr, rr * (.45 + (k % 2) * .3), k * .5, a0, a0 + 1.6); c.stroke();}
    c.strokeStyle = 'rgba(196,206,230,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R0 * .96, -2.4 + t * 2, -1.2 + t * 2); c.stroke();
    c.restore();}
  function esferaEstoura(x, y, chao) {if (window.ACFX) {ACFX.estoura(x, y, chao); return;} o.som('sombra', 1); o.som('terra', .5, 40); tinta('14,8,22', .3, 700); shake = Math.max(shake, 12);
    F.push({tipo: 'onda', x, y, ang: 0, abre: Math.PI, r1: 170, ms: 420, t: 0, larg: 22, cor: 'treva'});
    for (let k = 0; k < 9; k++) {const a = k / 9 * 6.283; nuvem(x + Math.cos(a) * 20, y + Math.sin(a) * 14, R(50, 80), R(1000, 1500), Math.cos(a) * R(120, 220), Math.sin(a) * 80 - 30, 'sombra');}
    motes(x, y, 40, null, 520); motes(x, y, 10, '#8a6a9c', 400);
    buraco(x, chao, 110, 1800);}
  // mancha/buraco de vazio no chao: disco escuro que abre e se fecha
  function buraco(x, chao, r, ms) {F.push({tipo: 'buraco', x, y: chao, r, ms, t: 0});}
  DES.buraco = (c, f) => {const p = f.t / f.ms, ab = p < .15 ? ease(p / .15) : p > .7 ? (1 - p) / .3 : 1, r = f.r * ab;
    if (r <= 1) return; c.save();
    const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); g.addColorStop(0, 'rgba(4,2,8,.92)'); g.addColorStop(.6, 'rgba(22,12,30,.8)'); g.addColorStop(.85, 'rgba(70,40,84,.45)'); g.addColorStop(1, 'rgba(70,40,84,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(f.x, f.y, r, r * .28, 0, 0, 6.283); c.fill(); c.restore();};
  // fios de sombra (tentaculos): saem do chao em volta do alvo, sobem ondulando e se fecham nele
  function tentaculo(x, chao, alvoX, alvoY, ms, lado) {F.push({tipo: 'tentaculo', x, y: chao, ax: alvoX, ay: alvoY, ms, t: 0, lado, fase: R(0, 6)});}
  DES.tentaculo = (c, f) => {const p = f.t / f.ms, cresce = ease(Math.min(1, p / .35)), a = p > .75 ? (1 - p) / .25 : 1; if (a <= 0) return;
    const N = 16, pts = [];
    for (let k = 0; k <= N; k++) {const u = k / N * cresce, bx = f.x + (f.ax - f.x) * u * u, by = f.y + (f.ay - f.y) * u;
      pts.push([bx + Math.sin(u * 7 + f.t / 120 + f.fase) * 22 * (1 - u) * f.lado + f.lado * Math.sin(u * 3.1) * 50, by]);}
    c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = 1; k < pts.length; k++) {const u = k / N, w = 20 * (1 - u * .85);
      c.strokeStyle = '#140b1c'; c.lineWidth = w; c.beginPath(); c.moveTo(pts[k - 1][0], pts[k - 1][1]); c.lineTo(pts[k][0], pts[k][1]); c.stroke();
      c.strokeStyle = 'rgba(110,66,126,.55)'; c.lineWidth = Math.max(1.5, w * .25); c.beginPath(); c.moveTo(pts[k - 1][0] - w * .2, pts[k - 1][1]); c.lineTo(pts[k][0] - w * .2, pts[k][1]); c.stroke();}
    c.restore();};
  // fio de dreno: um cordao de sombra ondulado do alvo ate o acolito, com pontinhos de luz fria correndo por ele
  DES.fio = (c, f) => {if (f.t < 0) return; const p = f.t / f.ms, a = p < .15 ? p / .15 : p > .8 ? (1 - p) / .2 : 1; if (a <= 0) return;
    const ponto = u => {const x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * Math.PI) * f.arco; return [x + Math.sin(u * 10 + f.t / 90 + f.fase) * 10 * Math.sin(u * Math.PI), y + Math.cos(u * 8 + f.t / 110 + f.fase) * 12 * Math.sin(u * Math.PI)];};
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    const linha = () => {c.beginPath(); for (let k = 0; k <= 24; k++) {const q = ponto(k / 24); if (k) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]);} c.stroke();};
    c.strokeStyle = f.quente ? 'rgba(70,34,30,.6)' : 'rgba(20,11,28,.75)'; c.lineWidth = 12; linha();
    c.strokeStyle = f.quente ? 'rgba(206,104,80,.6)' : 'rgba(104,62,120,.6)'; c.lineWidth = 4; linha();
    for (let k = 0; k < 5; k++) {const u = ((f.t / 600) + k / 5) % 1, q = ponto(u); c.fillStyle = 'rgba(206,224,244,.9)'; c.beginPath(); c.arc(q[0], q[1], 5 - u * 2, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(206,224,244,.25)'; c.beginPath(); c.arc(q[0], q[1], 12, 0, 6.283); c.fill();}
    c.restore();};
  // DRENAR CRISTAL: tres cordoes de sombra ligam o alvo ao acolito e puxam a luz fria do gelo dele; o alvo escurece, o acolito absorve
  function drena(x0, y0, x1, y1, ms) {o.som('sombra', .6); tinta('20,12,30', .2, ms + 300);
    for (let k = 0; k < 3; k++) F.push({tipo: 'fio', x0: x0 + R(-25, 25), y0: y0 + R(-50, 40), x1, y1: y1 + R(-20, 20), arco: R(30, 110), ms: ms + 200, t: -k * 80, fase: R(0, 6)});
    const t0 = performance.now(), gera = setInterval(() => {const q = (performance.now() - t0) / ms; if (q >= 1) {clearInterval(gera); motes(x1, y1, 16, '#cfe0f2', 220); nuvem(x1, y1, 60, 900, 0, -20, 'sombra'); o.som('sombra', .5); return;}
      nuvem(x0 + R(-30, 30), y0 + R(-60, 40), R(26, 44), 800, R(-20, 20), -R(10, 30), 'sombra'); motes(x0 + R(-30, 30), y0 + R(-50, 40), 1, '#cfe0f2', 60);
      motes(x1 + R(-60, 60), y1 + R(-60, 60), 1, '#a88ab8', 30);}, 70);}
  // TOQUE DO VAZIO: um buraco preto abre embaixo do alvo, tentaculos de sombra sobem e o agarram, implodem e explodem em fumaca preta
  function vazio(x, chao, ms) {o.som('sombra', .8); tinta('16,10,26', .32, ms + 500); const alt = 170;
    buraco(x, chao, 140, ms + 900);
    for (let k = 0; k < 6; k++) {const lado = k % 2 ? 1 : -1, dx = lado * R(60, 130); setTimeout(() => tentaculo(x + dx, chao, x + dx * .15, chao - alt * R(.6, 1), ms * .8, lado), k * 60);}
    for (let k = 0; k < 10; k++) setTimeout(() => nuvem(x + R(-120, 120), chao - R(0, 20), R(30, 50), 900, R(-20, 20), -R(20, 60), 'sombra'), k * 50);
    setTimeout(() => {for (let k = 0; k < 8; k++) {const a = k / 8 * 6.283; nuvem(x + Math.cos(a) * 110, chao - alt * .5 + Math.sin(a) * 60, 50, 380, -Math.cos(a) * 260, -Math.sin(a) * 140, 'sombra');}}, ms * .35);
    setTimeout(() => {for (let k = 0; k < 10; k++) nuvem(x + R(-50, 50), chao - R(20, alt), R(50, 90), 1400, R(-140, 140), -R(30, 90), 'sombra');
      motes(x, chao - alt * .5, 40, null, 560); motes(x, chao - alt * .5, 10, '#8a6a9c', 380); shake = Math.max(shake, 14); o.som('sombra', 1); o.som('soco', .6);}, ms * .6);}
  // vento forte de verdade (o mesmo do Pico do Uivo, CC-BY), some aos poucos
  // 2026-11-29: o cenario sabe quando venta (bandeira do acampamento bate forte): todo vento forte avisa aqui
  o.vento = {ate: 0, forca: 0};
  o.sopra = (ms, forca) => {const fim = performance.now() + ms; if (fim > o.vento.ate) o.vento.ate = fim; o.vento.forca = Math.max(performance.now() < o.vento.ate - ms ? o.vento.forca : 0, forca);};
  o.ventoLongo = (ms, vol) => {o.sopra(ms, (vol || .6) * 1.6);try {const a = new Audio('assets/vila/vento_pico' + ext); a.volume = 0; a.play().catch(() => {}); const t0 = performance.now();
    const f = setInterval(() => {const p = (performance.now() - t0) / ms; a.volume = Math.max(0, Math.min(1, vol * (p < .15 ? p / .15 : p > .7 ? (1 - p) / .3 : 1))); if (p >= 1) {clearInterval(f); a.pause();}}, 50);} catch (e) {}};

  // ---------- o MOMENTO: nome do efeito antigo -> cena nova ----------
  o.momento = (nome, x, y, ms, op) => {op = op || {}; const hx = hero.x - (hero.lunge || 0), hy = hero.y, e = perto(x);
    switch (nome) {
      case 'lanca_voo': {const de = op.de || [hx - 60, hy - 110]; lanca(de[0], de[1], x, y, Math.max(120, (op.mover || ms) * .9)); o.som('swing', .9); break;}
      case 'lanca_impacto': if (e) {estacas(e.x, e.y, 1.2); estouro(e.x, e.y - ALT(e) * .5, e.y, 1.3); o.som('quebra', .9); o.som('gelo', .7, 30);} break;
      case 'rei_espada': case 'espada_gigante': if (e && !F.some(f => f.tipo === 'espada' && !f.fim)) {espadaGigante(e.x, e.y, Math.max(300, ms * .6)); tinta('20,30,50', .25, 2600); o.ventoLongo(1600, .4);} break;
      case 'rei_impacto': case 'impacto': if (e) {cratera(e.x, e.y, 1.1); o.som('terra', 1); o.som('quebra', .9, 40);} break;
      case 'rei_tumba': case 'tumba': for (const v of viva()) tumba(v, 1500); break;
      case 'rei_estilhaco': case 'estilhaco': for (const f of F) if (f.tipo === 'espada') {f.fim = true; f.ms = f.t;} for (const v of viva()) {estouro(v.x, v.y - ALT(v) * .6, v.y, 1.6); estacas(v.x, v.y, .8);} o.som('quebra', 1); shake = Math.max(shake, 18); break;
      case 'rei_coroa': case 'coroa': sobe(hx, hy, 40, 600); nuvem(hx, hy - 10, 90, 1200, 0, -14); break;
      case 'zero_redemoinho': redemoinho(hx, hy, 1200); if (!F.some(f => f.tipo === 'chaoGelo')) {chaoGelo(5200); tinta('150,170,196', .24, 4800); o.som('gelo', .7);} break;   // o chao vira espelho de gelo e o tempo 'para'
      case 'zero_placa': if (!F.some(f => f.tipo === 'chaoGelo')) {chaoGelo(5200); tinta('150,170,196', .22, 4600); o.som('gelo', .7);} break;
      case 'zero_pilar': if (e && !F.some(f => f.tipo === 'pilar' && f.e === e)) {pilar(e); o.som('gelo', .7); nuvem(e.x, e.y - 10, 80, 900, 0, -10);} break;
      case 'zero_pilar_rachado': for (const f of pilares()) f.rach = true; o.som('quebra', .5); break;
      case 'zero_corte': corteCampo((e ? e.y : y) - 110); o.som('swing', 1); o.som('corte', .9, 120); break;
      case 'zero_pilar_quebra': for (const f of pilares()) {estouro(f.e.x, f.e.y - ALT(f.e) * .6, f.e.y, 2); f.ms = f.t;} o.som('quebra', 1); shake = Math.max(shake, 22); break;
      case 'zero_cristais': for (const v of viva()) estacas(v.x, v.y, 1); break;
      case 'coroa_espiral': aurora(4200); sobe(hx, hy, 50, 900); o.ventoLongo(2400, .35); break;
      case 'coroa_forma': coroa(x, y + 40, ms + 2000); for (const v of viva()) feixe(v.x, 3200); o.som('gelo', .6); break;
      case 'coroa_vira': for (const f of F) if (f.tipo === 'coroa') {const t0 = performance.now(); const vv = setInterval(() => {f.vira = Math.min(1, (performance.now() - t0) / 400); if (f.vira >= 1) clearInterval(vv);}, 30);} o.som('swing', .7); break;
      case 'coroa_lamina': {for (const f of F) if (f.tipo === 'coroa') f.solta = true; const de = op.de || [x, y - 300]; laminaCai(de[0], de[1], x, y, op.mover || ms); o.som('swing', .7); break;}
      case 'coroa_impacto': if (e) {estacas(e.x, e.y, 1.3); estouro(e.x, e.y - ALT(e) * .5, e.y, 1.4); geada(e.x, e.y + 6, 200, 2600); o.som('quebra', .9);} break;
      case 'coroa_pilares': for (const v of viva()) feixe(v.x, 1600, '190,240,225'); break;
      case 'kel_aura': tinta('130,148,176', .32, 1800); nevoaCampo(1800, .3); o.ventoLongo(1400, .3); break;
      case 'kel_rastro': for (let k = 0; k < 20; k++) po(hx + R(-30, 30), hy - R(0, 20), R(100, 300), R(-120, -20), R(.4, .8), R(1.5, 3));
        setTimeout(() => o.momento('kel_corte', enemy ? enemy.x : x, y, 300, {}), 170); break;   // o jogo nao chama kel_corte: os cortes vem logo depois da investida
      case 'kel_corte': if (e) {const my = e.y - ALT(e) * .5; corteFino(e.x, my, -.5, 520, 0); corteFino(e.x, my + 10, .35, 520, 110); corteFino(e.x, my - 6, -.05, 600, 220);} break;
      case 'kel_racha': if (e) {crosta(e, 1600); o.som('gelo', .8);} break;
      case 'kel_explode': if (e) {estouro(e.x, e.y - ALT(e) * .5, e.y, 1.8); estacas(e.x, e.y, 1); o.som('quebra', 1); shake = Math.max(shake, 20);} break;
      case 'fin_espiral': tinta('16,22,38', .45, 6200); nevasca(5600, 1.8); nevoaCampo(6000, .4); redemoinho(hx, hy, 1500); o.ventoLongo(6000, .9); break;
      case 'fin_lua': {const cx = viva().reduce((s2, v) => s2 + v.x, 0) / Math.max(1, viva().length); aurora(4000); feixe(cx, 2400, '200,220,240'); o.som('gelo', .5); break;}
      case 'fin_cometa': {const cx = viva().reduce((s2, v) => s2 + v.x, 0) / Math.max(1, viva().length), cy = viva().reduce((s2, v) => s2 + v.y, 0) / Math.max(1, viva().length);
        cometa(cx + 500, -420, cx, cy - 80, Math.max(350, ms * .6)); o.som('vento', .9); break;}
      case 'fin_onda': {const cy = viva().reduce((s2, v) => s2 + v.y, 0) / Math.max(1, viva().length); anel0(x, cy, 900); for (let k = 0; k < 6; k++) nuvem(x + R(-300, 300), cy - 10, 140, 1600, R(-80, 80), -10); break;}
      case 'fin_explode': for (const v of viva()) {cratera(v.x, v.y, 1.3); estouro(v.x, v.y - ALT(v) * .5, v.y, 2);} tinta('240,246,252', .55, 700); o.som('terra', 1); o.som('quebra', 1, 60); o.som('gelo', 1, 120); shake = Math.max(shake, 34); break;
      case 'fin_geleira': for (const v of viva()) geleira(v.x, v.y); o.som('quebra', 1); o.som('terra', .8, 80); break;
      case 'fin_campo': chaoGelo(3500); break;
      case 'espelho_runas': geada(x, hy + 6, 150, 2400); o.som('gelo', .5); break;
      case 'espelho_forma': espelho2(x, hy + 8); o.som('gelo', .8); o.som('quebra', .4, 120); break;
      case 'espelho_raio': if (enemy) raioGelo(x, y, enemy.x, enemy.y - ALT(enemy) * .5); break;
      case 'espelho_quebra': estouro(x, hy - 110, hy, 1.4); o.som('quebra', 1); break;
      case 'felipe_rajada': ventania(x - 100, y, 1000); o.som('vento', 1); break;
      case 'felipe_furacao': redemoinho(x, y + 95, 900); o.som('vento', .7); break;
      case 'felipe_tempestade': {const vivos = (typeof inimigos === 'function' ? inimigos() : []).filter(e => !e.dead), xs = vivos.map(e => e.x), ys = vivos.map(e => e.y - 150);
        const xa = xs.length ? Math.max(...xs) + 220 : x, xb = xs.length ? Math.min(...xs) - 120 : x - 200, ym = ys.length ? ys.reduce((u, v) => u + v, 0) / ys.length : y;
        tornado(xa, ym, xb, ym, ms * .8, ms + 400); tinta('50,56,74', .34, ms + 400); if (chaoAtual() === 'neve') nevasca(ms, 1.2); break;}
      // ----- BINO (2026-11-29): cada habilidade com cena propria de terra, pedra, poeira e neve (nada de folha antiga) -----
      case 'bino_golpe_marreta': if (e) {poeiraAnel(e.x, e.y, 8, 1); lascas(e.x, e.y - 30, e.y, 6, null, .8);} break;
      case 'bino_provocar': rugido(hx - 30, hy - 120, Math.PI, 1, 4); poeiraAnel(hx, hy, 6, .8); break;
      case 'bino_quebra_cranio': if (e) {poeiraAnel(e.x, e.y, 12, 1.4); lascas(e.x, e.y - 40, e.y, 14, null, 1.2); racha(e.x, e.y + 4, 8, 220); tinta('40,30,24', .14, 500);} break;
      case 'bino_muralha': poeiraAnel(hx - 70, hy, 10, 1.1); lascas(hx - 70, hy - 20, hy, 12, null, 1); break;
      case 'bino_grito_guerra': rugido(hx, hy - 130, 0, 2, 5); poeiraAnel(hx, hy, 10, 1); for (const a of aliados()) if (!a.dead) {poNeve(a.x, a.y, 14, 1); brasas(a.x, a.y - 60, 4, .5);} break;
      case 'bino_onda_choque': ondaChao(hx - 60, hy, op.x1 == null ? hx - 600 : op.x1, ms * (op.fim || .7)); break;
      case 'bino_armadura_pedra': armaduraPedra(hx, hy); break;
      case 'bino_marreta_giratoria': giro(hx - 30, hy, ms); break;
      case 'bino_investida_ariete': if (e) {for (let k = 0; k < 8; k++) nuvem(hx + (e.x - hx) * k / 8, hy - R(0, 20), R(40, 70), 900, R(60, 140), -10, 'poeira'); poeiraAnel(e.x, e.y, 12, 1.5); lascas(e.x, e.y - 40, e.y, 14, null, 1.3);} break;
      case 'bino_sangue_pedra': curaTerra(hx, hy, ms); break;
      case 'bino_furia_barbara': rugido(hx, hy - 120, 0, 2.2, 6); tinta('70,16,10', .22, 900); brasas(hx, hy - 80, 30, 1.2); racha(hx, hy + 4, 7, 180); poeiraAnel(hx, hy, 12, 1.3); break;
      case 'bino_esmaga_montanhas': if (e) {poeiraAnel(e.x, e.y, 16, 2); lascas(e.x, e.y - 40, e.y, 24, null, 1.6); racha(e.x, e.y + 4, 10, 320); tinta('40,30,24', .25, 700);} break;
      case 'bino_queda_montanha': for (const v of viva()) setTimeout(() => {for (let k = 0; k < 5; k++) P.push({tipo: 'lasca', x: v.x + R(-80, 80), y: v.y - R(500, 700), vx: R(-40, 40), vy: R(300, 500), g: 1600, vida: 1.6, idade: 0, tam: R(14, 30), rot: 0, vr: R(-4, 4), cor: ['#6e6660', '#857b72', '#5a524c'][(Math.random() * 3) | 0], chao: v.y + R(-4, 10), parado: false});
        setTimeout(() => {poeiraAnel(v.x, v.y, 14, 1.8); racha(v.x, v.y + 4, 8, 240);}, 380);}, R(0, 200)); tinta('40,30,24', .3, 1300); break;
      // ----- FELIPE (2026-11-29): vento, sono e flechas de verdade -----
      case 'felipe_soneca': for (let k = 0; k < 4; k++) setTimeout(() => nuvem(x + R(-10, 20), y + R(-10, 10), R(16, 26), 1500, R(10, 30), -R(30, 50), 'vapor'), k * 300); break;
      case 'felipe_ninar': {const x1 = op.x1 == null ? x - 300 : op.x1, y1 = op.y1 == null ? y : op.y1; F.push({tipo: 'faixa', x0: x, y: y, vx: (x1 - x) / Math.max(.2, ms * (op.fim || .3) / 1000), comp: 220, larg: 14, onda: 14, fase: 0, ms: ms * (op.fim || .3) + 200, t: 0});
        setTimeout(() => {for (let k = 0; k < 6; k++) nuvem(x1 + R(-40, 40), y1 + R(-40, 50), R(40, 60), 1800, R(-15, 15), -R(4, 12), 'vapor'); for (let k = 0; k < 12; k++) floco(x1 + R(-50, 50), y1 + R(-60, 40), R(-20, 20), R(-10, 20), R(1.2, 2));}, ms * (op.fim || .3)); break;}
      case 'felipe_corrente': correnteVento(x, y + 95, ms); break;
      case 'felipe_brisa': correnteVento(x, y + 100, ms, true); break;
      case 'felipe_chuva': chuvaFlechas(x, y + 150, ms, 14); break;
      case 'felipe_ceu': flechaCeu(x - 10, y + 200, Math.round(ms * 3 / 8)); break;
      case 'felipe_perfurante': {const x1 = op.x1 == null ? x - 400 : op.x1, y1 = op.y1 == null ? y : op.y1, voa = ms * (op.fim || .35);
        o.objeto('felipe_flecha', x, y, ms, op); for (let k = 0; k < 6; k++) setTimeout(() => F.push({tipo: 'onda', x: x + (x1 - x) * k / 6, y: y + (y1 - y) * k / 6, ang: Math.atan2(y1 - y, x1 - x) + Math.PI, abre: 1.4, r1: 40, ms: 300, t: 0, larg: 8}), voa * k / 6);
        setTimeout(() => {F.push({tipo: 'onda', x: x1, y: y1, ang: Math.atan2(y1 - y, x1 - x), abre: 1.1, r1: 120, ms: 380, t: 0, larg: 14}); nuvem(x1 - 40, y1, 50, 800, -160, -10); shake = Math.max(shake, 8);}, voa); break;}
      // ----- AGUA-VIVA DO DEGELO (2026-11-29, "o ataque de choque pode botar uns raios") -----
      case 'aguaviva_choque': {const j = o.inim || e, jx = j ? j.x + 30 : x + 300, jy = j ? j.y - 90 : y - 60, al = alvoPerto(x);
        choque(jx, jy, al ? al.x : x, al ? al.y - 95 : y, al ? al.y : y + 90, ms); break;}
      case 'aguaviva_clarao': {const al = alvoPerto(x); tinta('235,244,255', .45, 500); F.push({tipo: 'luzFria', x: al ? al.x : x, y: al ? al.y - 100 : y, r: 260, ms: 700, t: 0}); break;}
      // ----- ENGUIA DE BRASA (2026-11-29, "um chicote avermelhado, cor de fogo") -----
      case 'enguia_chicote': chicote(x, y, ms); break;
      // ----- CARAMUJO (2026-11-29, "um jato de vapor") -----
      case 'caramujo_vapor': {const j = o.inim, jx = j ? j.x + 50 : x - 400, jy = j ? j.y - ALT(j) * .5 : y; jatoVapor(jx, jy, x, y, ms); break;}
      // ----- MORCEGO DE VAPOR e SALAMANDRAS (2026-11-29) -----
      case 'morcego_rasante': rasante(x, y); break;
      case 'morcego_suga': {const j = o.inim, jx = j ? j.x + 20 : x - 200, jy = j ? j.y - ALT(j) * .5 : y, al = alvoPerto(2 * x - jx);
        sugaMp(al ? al.x : 2 * x - jx, al ? al.y - 95 : y, jx, jy, ms); break;}
      case 'salamandra_brasa': if (op.x1 != null) cuspeBrasa(x, y, op.x1, op.y1 == null ? y : op.y1, ms * (op.fim || .5), (op.escala || 1) > 1.4);
        else mordidaFogo(x, y - 10, (op.escala || 1) >= 1.4); break;
      // ----- FULIGEM e MAE-SALAMANDRA (2026-11-29) -----
      case 'fuligem_fumaca': if (op.x1 != null) espirroFuligem(x, y, op.x1, op.y1 == null ? y : op.y1, ms * (op.fim || .5));
        else cabecadaFofa(x, y); break;
      case 'mae_onda_brasa': ondaBrasa(x, y + 200, ms); break;
      // ----- CHEFES E MINI-CHEFES (2026-11-29, "efeitos bem legais") -----
      case 'serpente_aperta': aperta(x, y + 40, ms); break;
      case 'serpente_onda': ondaAgua(x, y + 60 + 95, ms); break;
      case 'serpente_degelo': for (let k = 0; k < 26; k++) caco(x + R(-60, 60), y + R(-60, 60), R(-420, 420), R(-480, -60), R(1.2, 2), R(4, 10), y + 170 + R(-5, 15)); nuvem(x, y, 120, 1600, 0, -20, 'vapor'); tinta('220,240,255', .25, 500); o.som('quebra', 1); shake = Math.max(shake, 14); break;
      case 'ignarok_punho': punhoMagma(x, y, y + 95); break;
      case 'ignarok_derreter': derrete(x, y + 95, ms); break;
      case 'ignarok_erupcao': erupcao(x, y + 245, ms); break;
      case 'presa_sopro': sopro(x, y, x + 650, y + 20, ms * .6, 1.8); if (chaoAtual() === 'neve') nevasca(ms, 1.2); tinta('200,220,240', .16, ms); o.ventoLongo(ms, .8); break;
      case 'presa_uivo': rugido(x + 20, y, 0, 2.6, 6); if (chaoAtual() === 'neve') for (let k = 0; k < 50; k++) setTimeout(() => floco(R(-500, 1500), R(-200, -40), R(-20, 20), R(90, 170), R(1.6, 2.6)), R(0, 900)); tinta('150,170,200', .14, 1200); break;
      case 'presa_mordida': mordidaFogo(x, y, true, 'gelo'); break;
      case 'mordida': mordidaFogo(x, y, false, 'gelo'); break;
      case 'piranha_mordida': mordidaFogo(x, y, false, 'gelo'); gotas(x, y, y + 95, 10); break;
      case 'mordida_sombria': mordidaFogo(x, y, true, 'treva'); motes(x, y, 24, null, 420); nuvem(x, y, 70, 1100, 0, -14, 'sombra'); break;
      case 'investida': case 'presa_investida': case 'investida_acorrentada': investida(x, y, nome === 'investida_acorrentada' ? 'treva' : 'gelo', nome !== 'investida'); break;
      case 'uivo_eclipse': {const x1 = op.x1 == null ? x + 500 : op.x1, y1 = op.y1 == null ? y : op.y1;
        for (let k = 0; k < 6; k++) setTimeout(() => F.push({tipo: 'onda', x, y, ang: Math.atan2(y1 - y, x1 - x), abre: .7, r1: Math.hypot(x1 - x, y1 - y) + 120, ms: 700, t: 0, larg: 26 - k * 2, cor: 'treva'}), k * 110);
        tinta('30,14,44', .3, ms); setTimeout(() => {for (let k = 0; k < 8; k++) nuvem(x1 + R(-80, 80), y1 + R(-60, 60), R(50, 80), 1400, R(-40, 40), -R(10, 40), 'sombra'); motes(x1, y1, 30, null, 480); shake = Math.max(shake, 12);}, ms * .5); break;}
      case 'capitao_machadada': F.push({tipo: 'talho', x1: x + 110, y1: y - 170, x2: x - 50, y2: y + 60, larg: 30, ms: 650, t: 0, P: PALETA.aco}); setTimeout(() => {impacto('terra', x, y, y + 95, 1.6); racha(x, y + 100, 7, 180); fagulhas(x, y, 18); poeiraAnel(x, y + 95, 8, 1.1);}, 120); break;
      case 'capitao_saque': F.push({tipo: 'talho', x1: x + 70, y1: y - 60, x2: x - 50, y2: y + 30, larg: 14, ms: 420, t: 0, P: PALETA.aco}); motes(x, y, 16, '#e8c45a', 260); break;
      case 'capitao_apito': rugido(x - 40, y + 20, 0, 1.6, 4); break;
      case 'capitao_couraca': lascas(x, y, y + 160, 22, ['#8a8f96'][0], 1.4); fagulhas(x, y, 26); F.push({tipo: 'onda', x, y, ang: 0, abre: Math.PI, r1: 160, ms: 400, t: 0, larg: 18, cor: 'ar'}); shake = Math.max(shake, 12); o.som('metal', 1); break;
      case 'facada_suja': for (let k = 0; k < 3; k++) setTimeout(() => {F.push({tipo: 'talho', x1: x + 60, y1: y - 40 + k * 18, x2: x - 30, y2: y + 10 + k * 18, larg: 10, ms: 380, t: 0, P: PALETA.veneno}); motes(x, y, 5, '#9cc070', 220);}, k * 90); break;
      case 'mao_leve': {const x1 = op.x1 == null ? x - 100 : op.x1, y1 = op.y1 == null ? y : op.y1; for (let k = 0; k < 14; k++) setTimeout(() => P.push({tipo: 'po', x: x + R(-20, 20), y: y + R(-30, 20), vx: (x1 - x) * 2.2, vy: (y1 - y) * 2.2 - 60, vida: .5, idade: 0, tam: R(2, 3.5), g: 0, cor: '#e8c45a', chao: 9999}), k * 30); break;}
      // ----- INIMIGOS (2026-11-29: "Uivo Gelido ruim", "espirro da Bolota e do Bolotao simples e sem som", "Acolito ruim") -----
      case 'uivo_gelido': uivo(x, y, op.x1 == null ? hx : op.x1, op.y1 == null ? hy - 90 : op.y1, hy, ms); break;
      case 'espirro_neve': espirro(x, y, op.x1 == null ? hx : op.x1, op.y1 == null ? hy - 90 : op.y1, (o.inim && o.inim.tipo === 'bolotao') ? 1.8 : 1.1); break;
      case 'pancada_fofa': {const forte = o.inim && o.inim.tipo === 'bolotao' ? 1.6 : 1; bolaNeve(x, y, hy, forte); break;}
      case 'bolotao_rolo': for (let k = 0; k < 8; k++) setTimeout(() => {poNeve(x + 140 - k * 22, hy, 14, 1.1); nuvem(x + 140 - k * 22, hy - 20, 60, 800, -40, -6);}, k * 50); setTimeout(() => bolaNeve(x, y, hy, 1.6), 400); break;
      case 'bolotao_avalanche': avalanche(x, hy); break;
      case 'bolotao_abraco': for (let k = 0; k < 4; k++) setTimeout(() => {nuvem(x + R(-60, 60), y + R(-60, 40), 80, 900, R(-30, 30), -6); poNeve(x, hy, 20, 1);}, k * 120); o.som('neve', 1); break;
      case 'esfera_trevas': break;
      case 'drenar_cristal': if (window.ACFX) {ACFX.drena(hx, hy, o.inim, ms); break;} drena(hx, hy - 90, o.inim ? o.inim.x : x, o.inim ? o.inim.y - ALT(o.inim) * .5 : y, ms); break;
      case 'toque_vazio': if (window.ACFX) {ACFX.vazio(hx, hy, ms); break;} vazio(hx, hy, ms); break;
      default: if (o.quem === 'inim') generico(nome, x, y, ms, op); break;}};
  o.desenha = desenha; o.lamina = lamina;
  o.liga = v => {o.on = !!v; try {localStorage.setItem('jux_fx_codigo', v ? '1' : '0');} catch (e) {}};
  return o;
})();
window.FXC = FXC;
