/* FUNDO DE LUTA VIVO DO SANTUÁRIO (2026-11-30, FICHA_ACOLITO_LUTA.md, parte 1: "o cenário de batalha está muito
   estático, mais vivo"). Fundo: assets/batalha/fundo_santuario.jpg (o santuário do mapa novo).
   Camadas tiradas do próprio desenho (santuario_vivo_dados.js, tools/santuario_vivo.py): o cristal, as runas e a aurora.
   - CRISTAL: pulsa devagar (brilho e um halo), solta faíscas de gelo que sobem;
   - RUNAS dos pilares e do círculo: acendem numa onda que sai do cristal para os lados;
   - AURORA: o verde do céu cintila em faixas que ondulam;
   - NÉVOA baixa passando no chão e NEVE caindo com rajadas de vento (duas camadas, longe e perto);
   - DRENO (0..1): o quanto o Acólito está bebendo a luz. Com ele vivo na luta, o cristal, as faíscas e as runas puxam para o
     roxo e o brilho treme; quando ele cai, a luz volta azul num clarão. A animação de entrada (parte 2) pode mandar com
     SANT_VIVO.dreno(valor); os golpes (parte 3) com SANT_VIVO.pulso().
   Tudo em px do canvas da luta (960x540), desenhado logo depois do fundo, atrás dos personagens. */
'use strict';
window.SANT_VIVO = (function () {
  const D = window.SANT_VIVO_DADOS;
  if (!D) return null;
  const R = (a, b) => a + Math.random() * (b - a);
  const CX = 482, CY = 108;   // meio do cristal grande
  // camadas: a original e uma copia pintada de roxo (para o dreno)
  function prepara(L, roxo) {
    const im = new Image(), o = {L, ok: false, img: null, roxo: null};
    im.onload = () => {o.img = im; const cv = document.createElement('canvas'); cv.width = L.w; cv.height = L.h;
      const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
      // roxo com o sombreado do desenho: troca so o matiz (modo 'color') e depois recorta pelo proprio desenho
      x.globalCompositeOperation = 'color'; x.fillStyle = roxo; x.fillRect(0, 0, L.w, L.h);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = '#b27aff'; x.fillRect(0, 0, L.w, L.h);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);   // o multiply acima deixa um pouco mais escuro: roxo de verdade, nao lilas
      o.roxo = cv; o.ok = true;};
    im.src = L.url; void im.complete;   // no site as imagens carregam sob demanda (carrega.js): ler 'complete' acorda o carregamento
    return o;}
  const CRI = prepara(D.cristal, '#a040ff'), RUN = prepara(D.runas, '#9a3cff'), AUR = prepara(D.aurora, '#9cffd8');
  let dreno = 0, alvoManual = null, pulso = 0, clarao = 0, tinhaAcolito = false, vento = 0, rajada = 0;
  const faiscas = [], neveLonge = [], nevePerto = [], nevoa = [];
  for (let i = 0; i < 70; i++) neveLonge.push({x: R(0, 960), y: R(0, 540), v: R(14, 26), r: R(.6, 1.3), w: R(0, 6.3)});
  for (let i = 0; i < 28; i++) nevePerto.push({x: R(0, 960), y: R(0, 540), v: R(40, 70), r: R(1.4, 2.6), w: R(0, 6.3)});
  for (let i = 0; i < 6; i++) nevoa.push({x: R(-200, 960), y: R(268, 330), rx: R(140, 260), ry: R(14, 26), v: R(5, 12), a: R(.05, .1)});
  // o Acólito na luta: vivo puxa o roxo; caído devolve o azul
  function alvoDaLuta() {
    if (alvoManual !== null) return alvoManual;
    const E = typeof ENEMIES !== 'undefined' && Array.isArray(ENEMIES) ? ENEMIES : [];
    const ac = E.filter(e => e && e.tipo === 'acolito');
    if (!ac.length) return 0;
    const vivos = ac.filter(e => !e.dead && e.hp > 0);
    if (vivos.length) {tinhaAcolito = true; return .7;}
    if (tinhaAcolito) {tinhaAcolito = false; clarao = 1;}   // acabou de cair: a luz volta num clarão
    return 0;}
  // RACHADURAS no cristal (a entrada do Acólito racha o cristal; acolito_intro.js): linhas quebradas que brilham
  let rachas = null, rachaPop = 0;
  function racha() {
    if (!rachas) {rachas = [];
      const galho = (x, y, ang, len, n) => {const pts = [[x, y]]; for (let i = 0; i < n; i++) {ang += R(-.6, .6); x += Math.cos(ang) * len / n; y += Math.sin(ang) * len / n; pts.push([x, y]);}
        rachas.push(pts); if (len > 14 && Math.random() < .6) galho(x, y, ang + R(-1.1, 1.1), len * .5, Math.max(2, n - 2));};
      for (let i = 0; i < 4; i++) galho(CX + R(-3, 3), CY - 4 + R(-5, 5), -Math.PI / 2 + (i - 1.5) * .9 + R(-.2, .2), R(16, 28), 5);}   // curtas: ficam dentro do cristal
    rachaPop = 1;}
  const mistura = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  function desenha(c, t, dt) {
    dt = Math.min(dt || .016, .05);
    const alvo = alvoDaLuta();
    dreno += (alvo - dreno) * Math.min(1, dt * 1.6);
    pulso = Math.max(0, pulso - dt * 1.4); clarao = Math.max(0, clarao - dt * .9);
    const d = Math.min(1, dreno + pulso * .5);
    const treme = d > .05 ? (Math.sin(t * 23) * Math.sin(t * 7.3)) * .5 + .5 : 1;   // o brilho falha quando é drenado
    const bat = .5 + .5 * Math.sin(t * 1.3);   // pulsação do cristal
    const corC = mistura([120, 220, 255], [190, 110, 255], d), corS = c2 => `rgba(${corC[0]},${corC[1]},${corC[2]},${c2})`;
    // ---- AURORA: faixas que ondulam + o verde do desenho cintilando
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) for (let x = 180; x < 900; x += 6) {
      const y = 6 + k * 22 + Math.sin(x * .011 + t * .45 + k * 2) * 14, a = Math.max(0, .035 + .03 * Math.sin(x * .023 - t * .9 + k));
      c.fillStyle = `rgba(${k ? '150,120,255' : '90,255,190'},${a})`; c.fillRect(x, y, 6, 40 + Math.sin(t * .7 + x * .02) * 10);}
    if (AUR.ok) {const L = AUR.L;
      for (let sx = 0; sx < L.w; sx += 4) {const a = .18 + .22 * Math.sin(sx * .045 - t * 1.1) * Math.sin(t * .37 + sx * .01);
        if (a <= 0) continue; c.globalAlpha = a; c.drawImage(AUR.img, sx, 0, 4, L.h, L.x + sx, L.y + Math.sin(sx * .02 + t * .8) * 2.5, 4, L.h);}
      c.globalAlpha = 1;}
    c.restore();
    // ---- CRISTAL: halo, brilho do desenho e o roxo do dreno
    c.save(); c.globalCompositeOperation = 'lighter';
    const rh = 95 + bat * 18, gh = c.createRadialGradient(CX, CY + 10, 4, CX, CY + 10, rh);
    const kh = 1 - d * .55; gh.addColorStop(0, corS((.22 + .16 * bat) * treme * kh)); gh.addColorStop(.5, corS(.08 * treme * kh)); gh.addColorStop(1, corS(0));
    c.fillStyle = gh; c.fillRect(CX - rh, CY + 10 - rh, rh * 2, rh * 2);
    if (CRI.ok) {c.globalAlpha = (.22 + .3 * bat) * treme * Math.max(0, 1 - d * 1.6); c.drawImage(CRI.img, CRI.L.x, CRI.L.y);}
    c.restore();
    if (CRI.ok && d > .01) {c.save(); c.globalAlpha = Math.min(1, d * 1.5); c.drawImage(CRI.roxo, CRI.L.x, CRI.L.y);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = d * (.1 + .15 * bat) * (.6 + .4 * treme); c.drawImage(CRI.roxo, CRI.L.x, CRI.L.y); c.restore();}
    // ---- RACHADURAS (depois da entrada do Acólito): escuras por dentro, com brilho roxo (azul quando ele cai)
    if (rachas) {rachaPop = Math.max(0, rachaPop - dt * 1.5); c.save(); c.lineJoin = 'round';
      for (const pts of rachas) {const tr = () => {c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.stroke();};
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = corS(.22 + .18 * bat + rachaPop * .5); c.lineWidth = 2 + rachaPop * 3; tr();
        c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(30,8,60,${.75})`; c.lineWidth = 1.1; tr();}
      c.restore();}
    // ---- RUNAS: onda de luz que sai do cristal para os lados (e fica roxa com o dreno)
    if (RUN.ok) {const L = RUN.L; c.save(); c.globalCompositeOperation = 'lighter';
      for (let sx = 0; sx < L.w; sx += 8) {const dist = Math.abs(L.x + sx - CX), a = Math.max(0, Math.sin(dist * .018 - t * 1.9)) ** 3 * .75 * (.65 + .35 * treme);
        if (a < .02) continue;
        c.globalAlpha = a * (1 - d); c.drawImage(RUN.img, sx, 0, 8, L.h, L.x + sx, L.y, 8, L.h);
        if (d > .01) {c.globalAlpha = a * d; c.drawImage(RUN.roxo, sx, 0, 8, L.h, L.x + sx, L.y, 8, L.h);}}
      c.restore();}
    // ---- FAÍSCAS de gelo subindo do cristal (roxas quando drenado)
    if (faiscas.length < 34 && Math.random() < dt * 14) faiscas.push({x: CX + R(-46, 46), y: CY + R(10, 70), vy: R(-26, -12), vx: R(-6, 6), vida: 0, max: R(1.6, 3.2), r: R(.8, 1.8)});
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = faiscas.length - 1; i >= 0; i--) {const f = faiscas[i]; f.vida += dt; if (f.vida > f.max) {faiscas.splice(i, 1); continue;}
      f.x += (f.vx + Math.sin(f.vida * 3 + i) * 8 + vento * .3) * dt; f.y += f.vy * dt;
      const a = Math.sin(Math.PI * f.vida / f.max) * .9, rr = f.r * 3, g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, rr);
      g.addColorStop(0, corS(a)); g.addColorStop(1, corS(0)); c.fillStyle = g; c.fillRect(f.x - rr, f.y - rr, rr * 2, rr * 2);}
    c.restore();
    // ---- CLARÃO quando o Acólito cai: a luz azul volta
    if (clarao > 0) {c.save(); c.globalCompositeOperation = 'lighter'; const r = 120 + (1 - clarao) * 380, g = c.createRadialGradient(CX, CY + 10, 0, CX, CY + 10, r);
      g.addColorStop(0, `rgba(170,235,255,${.55 * clarao})`); g.addColorStop(1, 'rgba(170,235,255,0)'); c.fillStyle = g; c.fillRect(CX - r, CY + 10 - r, r * 2, r * 2); c.restore();}
    // ---- NÉVOA baixa no chão
    c.save();
    for (const n of nevoa) {n.x += (n.v + vento * .4) * dt; if (n.x - n.rx > 960) {n.x = -n.rx; n.y = R(268, 330);}
      const g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.rx); g.addColorStop(0, `rgba(190,215,255,${n.a})`); g.addColorStop(1, 'rgba(190,215,255,0)');
      c.save(); c.translate(n.x, n.y); c.scale(1, n.ry / n.rx); c.translate(-n.x, -n.y); c.fillStyle = g; c.fillRect(n.x - n.rx, n.y - n.rx, n.rx * 2, n.rx * 2); c.restore();}
    c.restore();
    // ---- NEVE com rajadas de vento (longe: pequena e lenta; perto: maior e rápida)
    rajada -= dt; if (rajada <= 0) rajada = R(4, 9);
    const forte = rajada < 1.6 ? Math.sin(Math.PI * rajada / 1.6) : 0;
    vento = 10 + Math.sin(t * .4) * 8 + forte * 55;
    c.fillStyle = 'rgba(235,245,255,.55)';
    for (const f of neveLonge) {f.y += f.v * dt; f.x += (vento * .5 + Math.sin(t * .8 + f.w) * 6) * dt; if (f.y > 540) {f.y = -3; f.x = R(-40, 960);} if (f.x > 965) f.x = -5;
      c.fillRect(f.x, f.y, f.r, f.r);}
    c.fillStyle = 'rgba(245,250,255,.85)';
    for (const f of nevePerto) {f.y += f.v * dt; f.x += (vento + Math.sin(t * 1.1 + f.w) * 10) * dt; if (f.y > 540) {f.y = -4; f.x = R(-80, 960);} if (f.x > 965) f.x = -5;
      c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.283); c.fill();}
  }
  return {desenha, dreno: v => {alvoManual = v === null || v === undefined ? null : Math.max(0, Math.min(1, v));}, pulso: (v = 1) => {pulso = Math.min(1.2, pulso + v);},
    clarao: () => {clarao = 1;}, racha, estado: () => ({dreno, pulso, cri: CRI.ok, run: RUN.ok, aur: AUR.ok}), CX, CY};
})();
