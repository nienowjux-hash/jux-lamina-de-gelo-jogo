/* COZINHAR COM A INGRID (PLANO_ATIVIDADES.md parte 3, 2026-12-05). Falando com a Ingrid: Comprar / Cozinhar / Conversar / Sair.
   1) LISTA: as 4 comidas dela. Cozinhar custa 60% do preço (os ingredientes da despensa dela).
   2) JOGO: 3 ingredientes. Um ponteiro corre na barra; ENTER na faixa dourada = PERFEITO (2 pontos), perto = BOM (1), fora = errou (0).
      A barra fica um pouco mais rápida a cada ingrediente. A Ingrid joga o ingrediente na hora (saco, frutinhas, colher) e mexe.
   3) FIM: ela prova. 5 ou 6 pontos = a comida sai CAPRICHADA (id_cap em jogo.js: +5% e 5 lutas); menos = a comida normal.
   Cena: cozinha_ingrid.js (tools/cut_cozinha.py), carregada so quando a tela abre. Estado do minijogo: UI.coz. */
'use strict';
const COZ_PRATOS = ['cha', 'pao_mel', 'ensopado', 'torta', 'sopa_peixe', 'peixe_brasa'];   // os de peixe pedem peixe da pesca (ITENS[id].precisa)
const faltaPeixe = id => {const P = ITENS[id].precisa || {}; for (const m in P) if (qtd(m) < P[m]) return m; return '';};
const textoPrecisa = id => Object.entries(ITENS[id].precisa || {}).map(([m, n]) => n + ' ' + ITENS[m].nome + ' (tem ' + qtd(m) + ')').join(', ');
const COZ_INGR = [['Farinha e mel', 1], ['Frutinhas', 2], ['O toque final', 3]];   // [nome, quadro da Ingrid jogando]
let COZ_IMG = null, COZ_PEDIU = false, COZ_SONS = null;
function cozFolha() {
  if (window.JUX_COZINHA) {if (!COZ_IMG) {COZ_IMG = new Image(); COZ_IMG.src = window.JUX_COZINHA.atlas;} return COZ_IMG.complete && COZ_IMG.naturalWidth ? COZ_IMG : null;}
  if (!COZ_PEDIU) {COZ_PEDIU = true; const s = document.createElement('script'); s.src = 'cozinha_ingrid.js?v=cz1'; document.head.appendChild(s);}
  return null;
}
function cozSom(n, v) {
  if (!COZ_SONS && typeof arq === 'function') {const a = x => arq('assets/sfx/novos/' + x); COZ_SONS = {saquinho: a('saquinho'), borbulha: a('sapo_borbulha'), sopa: a('som_ingrid_sopa'), gole: a('gole')};}
  if (COZ_SONS && COZ_SONS[n]) som(COZ_SONS[n], v || .6);
}
const custoCoz = id => Math.max(10, Math.round(ITENS[id].preco * .6 / 5) * 5);
function abreCozinha(id) {UI.coz = {id, sel: 0, fase: 'lista'}; som(SOM.ui_vez, .5);}
function comecaCoz(prato) {
  const c = custoCoz(prato);
  if (JOGO.gil < c) {som(SOM.ui_mover, .5); aviso('Gil insuficiente', '#ff9a9a'); return;}
  {const f = faltaPeixe(prato); if (f) {som(SOM.ui_mover, .5); aviso('Falta peixe: ' + ITENS[f].nome + ' (pesque no lago da Trilha)', '#ff9a9a'); return;}}
  for (const [m, n] of Object.entries(ITENS[prato].precisa || {})) tiraItem(m, n);
  JOGO.gil -= c; const z = UI.coz;
  Object.assign(z, {fase: 'jogo', prato, i: 0, pts: 0, res: [], p: 0, dir: 1, vel: .9, faixa: novaFaixa(.16), t: 0, anim: null});
  cozSom('borbulha', .5);
}
const novaFaixa = lar => {const c = .2 + Math.random() * .6; return [c - lar / 2, c + lar / 2];};
function teclaCozinha(k) {
  const z = UI.coz; if (!z) return false;
  if (z.fase === 'lista') return false;   // a lista usa as teclas de sempre (setas, ENTER, ESC)
  if (z.fase === 'jogo' && !z.anim && (k === 'enter' || k === ' ' || k === 'e')) {
    const [a, b] = z.faixa, l = b - a, d = z.p < a ? a - z.p : z.p > b ? z.p - b : 0;
    const r = d === 0 ? 2 : d < l * .9 ? 1 : 0; z.res.push(r); z.pts += r;
    z.anim = {t: 0, q: COZ_INGR[z.i][1], r}; cozSom(z.i === 1 ? 'borbulha' : 'saquinho', .6);
    som(r === 2 ? SOM.ui_vez : SOM.ui_mover, r === 2 ? .6 : .4);
    return true;
  }
  if (z.fase === 'fim' && z.t > 1.6 && (k === 'enter' || k === ' ' || k === 'e' || k === 'escape')) {z.fase = 'lista'; return true;}
  return true;   // durante o jogo nenhuma outra tecla mexe no menu (ESC tambem nao: o gil ja foi)
}
function passoCoz(dt) {
  const z = UI.coz; if (!z) return; z.t = (z.t || 0) + dt;
  if (z.fase === 'jogo') {
    if (z.anim) {z.anim.t += dt; if (z.anim.t > .9) {z.anim = null; z.i++;
      if (z.i >= COZ_INGR.length) {z.fase = 'fim'; z.t = 0; z.cap = z.pts >= 5; cozSom('gole', .6);
        const id = z.cap ? z.prato + '_cap' : z.prato; daItem(id, 1); salvaJogo();
        setTimeout(() => {aviso((z.cap ? '★ ' : '') + ITENS[id].nome + ' na bolsa!', z.cap ? '#ffd36a' : '#7dffa8'); som(SOM.ui_vez, .7); if (z.cap) cozSom('sopa', .6);}, 900);}
      else {z.vel += .35; z.faixa = novaFaixa(Math.max(.1, .16 - z.i * .025));}}}
    else {z.p += z.dir * z.vel * dt; if (z.p > 1) {z.p = 1; z.dir = -1;} if (z.p < 0) {z.p = 0; z.dir = 1;}}
  }
}
function desenhaCenaCoz(x, y, w, h, q) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fillStyle = 'rgba(40,22,14,.95)'; ctx.fill(); ctx.clip();
  const g = ctx.createRadialGradient(x + w * .6, y + h * .8, 10, x + w * .6, y + h * .8, w * .6); g.addColorStop(0, 'rgba(255,150,60,.35)'); g.addColorStop(1, 'rgba(255,100,30,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const D = window.JUX_COZINHA, im = cozFolha();
  if (D && im) {const s = Math.min((w - 10) / D.w, (h - 8) / D.h), c = D.cols || 1e9; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, (q % c) * D.w, Math.floor(q / c) * D.h, D.w, D.h, x + (w - D.w * s) / 2, y + h - 4 - D.h * s, D.w * s, D.h * s);}
  else texto('…', x + w / 2, y + h / 2, 18, '#8a6a4a', 'center');
  ctx.restore(); ctx.save(); ctx.strokeStyle = 'rgba(255,190,120,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.stroke(); ctx.restore();
}
const COZ_NOTA = ['errou', 'bom', 'PERFEITO'], COZ_COR = ['#ff9a9a', '#ffe27a', '#7dffa8'];
function desenhaTelaCozinha() {
  const z = UI.coz; if (!z) return;
  {const ag = performance.now(); passoCoz(z.ult ? Math.min(.1, (ag - z.ult) / 1000) : 0); z.ult = ag;}
  const x = 120, y = 50, w = W - 240, h = H - 96; painel(x, y, w, h);
  texto('Ingrid · Cozinhar', x + 24, y + 34, 22, '#ffe27a'); texto(JOGO.gil + ' gil', x + w - 24, y + 34, 18, '#ffe27a', 'right');
  const cx = x + 18, cy = y + 52, cw = 230, chh = h - 70;
  if (z.fase === 'lista') {
    desenhaCenaCoz(cx, cy, cw, chh, Math.floor((z.t || 0) * 2) % 2 ? 4 : 5);
    const lx = cx + cw + 16, lw = x + w - 18 - lx;
    textoCabe('Escolha o prato. Acerte o ponto de cada ingrediente: tudo perfeito = sai caprichado!', lx, y + 62, 13, '#c8d8f0', lw);
    COZ_PRATOS.forEach((id, i) => {const it = ITENS[id], cap = ITENS[id + '_cap'], yy = y + 76 + i * 40, c = custoCoz(id), pode = JOGO.gil >= c && !faltaPeixe(id);   // 6 pratos: linhas de 40 px
      linhaSel(lx, yy, lw, 36, i === z.sel); iconeItem(ctx, id, lx + 10, yy + 4, 26);
      textoCabe(it.nome, lx + 46, yy + 18, 15, pode ? '#fff' : '#7a8aa8', lw - 150); texto(c + ' gil', lx + lw - 12, yy + 18, 15, pode ? '#ffe27a' : '#8a7a4a', 'right');
      textoCabe((it.precisa ? 'precisa ' + textoPrecisa(id) + ' · ' : '') + 'tem ' + qtd(id) + (qtd(id + '_cap') ? ' · ★ ' + qtd(id + '_cap') + (id === 'torta' || id === 'sopa_peixe' ? ' caprichada' : ' caprichado') : ''), lx + 46, yy + 32, 11, it.precisa && faltaPeixe(id) ? '#ff9a9a' : '#9fe8ff', lw - 120);
      ZONAS.push([lx, yy, lx + lw, yy + 36, () => {if (z.sel === i) comecaCoz(id); else z.sel = i;}]);});
    const sel = COZ_PRATOS[z.sel]; if (sel) {const py = y + 76 + COZ_PRATOS.length * 40 + 4; painel(lx, py, lw, h - (py - y) - 36);
      // as descricoes quebram em linhas (a do Caprichado e longa: em uma linha so a letra caia para 9 px)
      let ly = py + 24; const quebra = (s, cor) => {ctx.font = 'bold 13px "Trebuchet MS"'; let lin = '';
        for (const p of s.split(' ')) {if (lin && ctx.measureText(lin + ' ' + p).width > lw - 24) {texto(lin, lx + 12, ly, 13, cor); ly += 18; lin = p;} else lin = lin ? lin + ' ' + p : p;}
        if (lin) {texto(lin, lx + 12, ly, 13, cor); ly += 18;}};
      quebra('Normal: ' + ITENS[sel].desc, '#e8f6ff'); ly += 8; quebra('★ Caprichado: ' + ITENS[sel + '_cap'].desc, '#ffd36a');}
    texto('ENTER: cozinhar · ▲▼: escolher · ESC: sair', x + w - 24, y + h - 11, 13, 'rgba(255,255,255,.6)', 'right');
  } else {
    // (2026-12-06, 'ta errado essa ultima imagem da Ingrid') o quadro 6 (prova) tem DUAS colheres (uma na boca, outra na mao): saiu da sequencia
    const fimQ = z.fase === 'fim' ? (z.t < .9 ? 3 : z.t < 1.7 ? (z.cap ? 7 : 5) : 9) : z.anim ? z.anim.q : (Math.floor(z.t * 2.5) % 2 ? 4 : 5);
    desenhaCenaCoz(cx, cy, cw, chh, fimQ);
    const lx = cx + cw + 16, lw = x + w - 18 - lx, it = ITENS[z.prato];
    textoCabe('Cozinhando: ' + it.nome, lx, y + 74, 18, '#fff', lw - 10);   // nomes longos (Ensopado, Torta) nao passam da borda
    COZ_INGR.forEach(([n], i) => {const yy = y + 106 + i * 30, r = z.res[i];
      texto((r == null ? (i === z.i && z.fase === 'jogo' ? '▶ ' : '· ') : r === 2 ? '★ ' : r === 1 ? '✔ ' : '✗ ') + n, lx, yy, 15, r == null ? (i === z.i ? '#ffe27a' : '#8fa6cc') : COZ_COR[r]);
      if (r != null) texto(COZ_NOTA[r], lx + lw - 10, yy, 14, COZ_COR[r], 'right');});
    if (z.fase === 'jogo') {
      const bx = lx, by = y + 220, bw = lw - 10, bh = 30, [a, b] = z.faixa;
      ctx.save(); ctx.fillStyle = 'rgba(20,34,70,.9)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,226,122,.28)'; ctx.fillRect(bx + (a - (b - a) * .9) * bw, by + 3, (b - a) * 2.8 * bw, bh - 6);
      ctx.fillStyle = '#ffd36a'; ctx.fillRect(bx + a * bw, by + 3, (b - a) * bw, bh - 6);
      const px = bx + z.p * bw; ctx.fillStyle = '#fff'; ctx.fillRect(px - 2, by - 6, 4, bh + 12); ctx.beginPath(); ctx.moveTo(px - 8, by - 10); ctx.lineTo(px + 8, by - 10); ctx.lineTo(px, by - 1); ctx.fill(); ctx.restore();
      texto(z.anim ? COZ_NOTA[z.anim.r].toUpperCase() + '!' : 'ENTER quando o ponteiro estiver no dourado', lx + bw / 2, by + bh + 30, z.anim ? 20 : 14, z.anim ? COZ_COR[z.anim.r] : '#c8d8f0', 'center');
    } else {
      const msg = z.t < 1 ? 'A Ingrid prova…' : z.cap ? '★ Ficou perfeito! Saiu caprichado!' : z.pts >= 2 ? 'Ficou bom! Dá pra comer com gosto.' : 'Passou um pouco do ponto… mas dá pra comer!';
      textoCabe(msg, lx, y + 240, 18, z.t < 1 ? '#c8d8f0' : z.cap ? '#ffd36a' : '#7dffa8', lw);
      if (z.t > 1.6) texto('ENTER: voltar', lx + lw - 10, y + h - 11, 13, 'rgba(255,255,255,.6)', 'right');
    }
  }
}
