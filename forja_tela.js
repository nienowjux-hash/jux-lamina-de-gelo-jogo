/* FORJA: CENA DO FERREIRO e TELA "CRIAR" (PLANO_FORJA.md partes 1 e 2, 2026-12-05).
   - Cena: o Borin em close na bigorna (ref/forja/borin_forja.png -> tools/cut_forja.py -> forja_borin.js, carregado so quando precisa).
     Toca durante a melhoria e a criacao: olha a lamina, ergue, BATE (faiscas), ergue, BATE, agua (vapor), ergue a peca pronta.
     Outro ferreiro (Ursula) sem folha propria: so as faiscas e o som (a cena por codigo de antes).
   - Criar: lista as receitas do continente do ferreiro (receitasDe em jogo.js), mostra o que a peca da e o que custa; ENTER cria.
   Usa globais do mapa (ctx, W, H, UI, texto, textoCabe, painel, linhaSel, iconeItem, som, SOM, aviso, salvaJogo, BIGORNA, ZONAS). */
'use strict';
let FORJA_IMG = null, FORJA_PEDIU = false;
function forjaFolha() {
  if (window.JUX_FORJA) {if (!FORJA_IMG) {FORJA_IMG = new Image(); FORJA_IMG.src = window.JUX_FORJA.atlas;} return FORJA_IMG.complete && FORJA_IMG.naturalWidth ? FORJA_IMG : null;}
  if (!FORJA_PEDIU) {FORJA_PEDIU = true; const s = document.createElement('script'); s.src = 'forja_borin.js?v=fb1'; document.head.appendChild(s);}
  return null;
}
// a cena dura 2.4 s: quadro de cada momento e as 2 batidas (com som e faiscas)
const CENA_FORJA = {dur: 2.4, quadros: [[0, 0], [.35, 1], [.6, 2], [.85, 3], [1.1, 2], [1.4, 4], [1.95, 5]], batidas: [.6, 1.1]};
function passoCenaForja(a, dt) {
  a.t += dt;
  for (let i = 0; i < CENA_FORJA.batidas.length; i++) if (!a['b' + i] && a.t >= CENA_FORJA.batidas[i]) {
    a['b' + i] = 1; if (typeof BIGORNA !== 'undefined') som(BIGORNA[i % BIGORNA.length], .95); else som(SOM.ui_vez, .6);
    a.faiscas = (a.faiscas || []).concat(Array.from({length: 22}, () => ({x: 0, y: 0, vx: (Math.random() - .3) * 260, vy: -Math.random() * 240 - 40, v: .5 + Math.random() * .4})));
  }
  if (!a.agua && a.t >= 1.4) {a.agua = 1; if (SOM && SOM.ui_mover) som(SOM.ui_mover, .4);}
  for (const p of a.faiscas || []) {p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.v -= dt;}
  if (a.faiscas) a.faiscas = a.faiscas.filter(p => p.v > 0);
  return a.t >= CENA_FORJA.dur;
}
// desenha a cena num quadro (x, y, w, h) do painel
function desenhaCenaForja(a, ferreiro, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fillStyle = 'rgb(30,14,8)'; ctx.fill(); ctx.clip();   // opaco: a lista atras nao aparece em fantasma
  // luz da fornalha atras
  const g = ctx.createRadialGradient(x + w * .55, y + h * .75, 10, x + w * .55, y + h * .75, w * .7); g.addColorStop(0, 'rgba(255,140,50,.45)'); g.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const D = window.JUX_FORJA, im = ferreiro === 'borin' ? forjaFolha() : null;
  let q = 0; for (const [t0, qq] of CENA_FORJA.quadros) if (a.t >= t0) q = qq;
  let bx = x + w / 2, by = y + h - 6, fx = x + w / 2 + 14, fy = y + h / 2 + 4, lx = x + w * .7, ly = y + h * .3;   // faiscas (martelo) e brilho (peca pronta)
  if (im && D) {
    const s = (h - 10) / D.h, cols = D.cols || 1e9; bx = x + w / 2 - (D.w / 2 - D.ancora[0]) * s;
    const px = (u, v) => [bx + (u - D.ancora[0]) * s, by - (D.h - v) * s];   // ponto da folha (364x536) -> tela
    [fx, fy] = px(240, 410); [lx, ly] = px(300, 150);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, (q % cols) * D.w, Math.floor(q / cols) * D.h, D.w, D.h, bx - D.ancora[0] * s, by - D.h * s, D.w * s, D.h * s);
  } else {
    texto('⚒', x + w / 2, y + h / 2 + 18, 54, '#ffcf8a', 'center');
  }
  // faiscas das batidas (por cima), saindo do ponto do martelo na bigorna
  ctx.globalCompositeOperation = 'lighter';
  for (const p of a.faiscas || []) {ctx.fillStyle = `rgba(255,${170 + Math.random() * 60 | 0},80,${Math.min(1, p.v * 1.6)})`; ctx.fillRect(fx + p.x * .5, fy + p.y * .5, 3, 3);}
  if (a.t > 1.95) {const k = Math.min(1, (a.t - 1.95) / .3); const gg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 90);
    gg.addColorStop(0, `rgba(190,240,255,${.55 * k})`); gg.addColorStop(1, 'rgba(190,240,255,0)'); ctx.fillStyle = gg; ctx.fillRect(x, y, w, h);}
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,190,120,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.stroke(); ctx.restore();
}

// ---------- CRIAR
function criaItem(id) {
  const f = UI.cria, falta = faltaCria(id);
  if (falta) {som(SOM.ui_mover, .5); aviso(falta === 'gil' ? 'Gil insuficiente' : falta.startsWith('Nv') ? 'Ainda não: o Jux precisa de ' + falta : 'Falta material: ' + falta.slice(6), '#ff9a9a'); return;}
  f.anim = {id, t: 0};
}
function desenhaTelaCria() {
  const f = UI.cria; if (!f) return;
  {const ag = performance.now(), dt = f.ult ? Math.min(.1, (ag - f.ult) / 1000) : 0; f.ult = ag;
    if (f.anim && passoCenaForja(f.anim, dt)) {const id = f.anim.id; f.anim = null; if (fazCria(id)) {som(SOM.ui_vez, .7); aviso(ITENS[id].nome + ' criado! (na bolsa)', '#7dffa8'); salvaJogo();}}}
  const L = LOJAS[f.id] || {}, C = MATERIAIS_CONT[contDoFerreiro(f.id)], x = 120, y = 50, w = W - 240, h = H - 96, l = receitasDe(f.id); painel(x, y, w, h);
  texto((L.quem || 'Forja') + ' · Criar', x + 24, y + 34, 22, '#ffe27a'); texto(JOGO.gil + ' gil', x + w - 24, y + 34, 18, '#ffe27a', 'right');
  textoCabe('Peças que não se compram: só se fazem com materiais de ' + C.nome + '.', x + 24, y + 60, 14, '#c8d8f0', l.length > 5 ? w - 170 : w - 48);
  if (!l.length) {texto('Nada para criar aqui ainda.', x + 40, y + 110, 16, '#c8d8f0'); return;}
  if (f.sel >= l.length) f.sel = l.length - 1;
  const top = Math.max(0, Math.min(f.sel - 3, l.length - 5));
  l.slice(top, top + 5).forEach((id, j) => {const i = top + j, it = ITENS[id], yy = y + 76 + j * 40, falta = faltaCria(id), feitos = (JOGO.criados || {})[id] || 0;
    linhaSel(x + 12, yy, w - 24, 36, i === f.sel); iconeItem(ctx, id, x + 34, yy + 5, 26);
    textoCabe(it.nome, x + 70, yy + 24, 17, falta ? '#c8d8f0' : '#fff', w - 380);
    texto((qtd(id) ? 'tem ' + qtd(id) : '') + (feitos ? (qtd(id) ? ' · ' : '') + 'feito ' + feitos + 'x' : ''), x + w - 190, yy + 24, 13, '#9fe8ff', 'right');
    texto(falta ? (falta.startsWith('Nv') ? '🔒 ' + falta : 'falta') : 'pode fazer', x + w - 30, yy + 24, 15, falta ? '#8a7a4a' : '#7dffa8', 'right');
    ZONAS.push([x + 12, yy, x + w - 12, yy + 36, () => {if (f.sel === i) criaItem(id); else f.sel = i;}]);});
  if (l.length > 5) texto((top + 1) + '–' + Math.min(top + 5, l.length) + ' de ' + l.length + '  ▲▼', x + w - 30, y + 60, 12, '#9fb3d9', 'right');
  const id = l[f.sel], py = y + h - 144;
  if (f.anim) {desenhaCenaForja(f.anim, f.id, x + 12, y + h - 244, w - 24, 212); return;}
  if (id) {const it = ITENS[id], R = it.receita; painel(x + 12, py, w - 24, 112);
    textoCabe(it.desc, x + 30, py + 26, 15, '#e8f6ff', w - 60);
    let mx = x + 30; texto('Precisa:', mx, py + 56, 14, '#c8d8f0'); mx += 66;
    for (const m in R.mats) {const tem = qtd(m), ok = tem >= R.mats[m], nm = ITENS[m] ? ITENS[m].nome : m; iconeItem(ctx, m, mx, py + 42, 18);
      const s = nm + ' ' + tem + '/' + R.mats[m]; texto(s, mx + 24, py + 56, 13, ok ? '#e8f6ff' : '#ff9a9a'); ctx.font = 'bold 13px "Trebuchet MS"'; mx += 24 + ctx.measureText(s).width + 18;}
    texto(R.gil + ' gil', x + 30, py + 84, 14, JOGO.gil >= R.gil ? '#ffe27a' : '#ff9a9a');
    if (R.nivel > 1) texto('Jux Nv ' + R.nivel, x + 150, py + 84, 14, JOGO.nivel >= R.nivel ? '#9fe8ff' : '#ff9a9a');
    const falta = faltaCria(id); texto(falta ? (falta === 'gil' ? 'Falta gil' : falta.startsWith('Nv') ? 'O Jux precisa de ' + falta : 'Falta material') : 'Pronto para criar!', x + w - 40, py + 84, 14, falta ? '#ff9a9a' : '#7dffa8', 'right');}
  texto('ENTER: criar · ▲▼: escolher · ESC: sair', x + w - 24, y + h - 11, 13, 'rgba(255,255,255,.6)', 'right');
  ZONAS.push([x + w - 40, y + 8, x + w - 4, y + 40, fecha]);
}
