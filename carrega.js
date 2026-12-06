/* ============ TELA DE CARREGAMENTO DE VERDADE (2026-11-19) ============
   No site as imagens viraram arquivos separados (tools/monta_site.py), que chegam DEPOIS do codigo. Este arquivo vem
   PRIMEIRO em cada pagina: conta toda imagem que comeca a carregar e segura a tela "CARREGANDO" (com a barra de progresso)
   ate todas chegarem, ou 20 s no maximo. Enquanto isso o jogo fica parado (window.__carregando), para a luta nao
   comecar escondida atras da tela. As paginas chamam fimCarregar() no lugar de tirar a tela na hora. */
'use strict';
// MOLDURA DA TELA CHEIA (pedido 2026-11-20): no site, o jogo roda dentro da pagina inicial (index.html = moldura com um iframe),
// assim a tela cheia fica na moldura e nao sai quando o mapa ou a luta trocam de pagina. Se alguem abrir uma pagina do jogo
// direto no site (favorito, link), ela volta para dentro da moldura. No PC (localhost/arquivo) e no laboratorio nada muda.
(function () {
  try {
    const site = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    const lab = window.LAB_FIXO || /[?&]teste|#teste/.test(location.search + location.hash) || /lab\.html$/.test(location.pathname);
    if (site && !lab && window.top === window) {
      const pag = location.pathname.split('/').pop() || 'index.html';
      if (pag !== 'index.html') location.replace('./?ir=' + encodeURIComponent(pag + location.search + location.hash));
    }
  } catch (e) {}
})();
// GUARDA-ARQUIVOS (2026-12-05): o sw.js guarda no navegador o que o jogo ja baixou (troca de area sem esperar)
(function () {
  try {
    const site = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    let dev = false; try { dev = localStorage.getItem('jux_sw') === '1'; } catch (e) {}
    if ('serviceWorker' in navigator && (site || dev)) navigator.serviceWorker.register('sw.js').catch(() => {});
  } catch (e) {}
})();
// NEVOA DE NEVE NA TROCA DE AREA (2026-12-06): a tela da troca (classe 'troca') e a mesma nevoa azulada com neve caindo da saida do mapa
(function () {
  try {const st = document.createElement('style');
    st.textContent = '#carregando.troca{background:#16233a url(assets/vila/neve_tras.png?v=1) repeat !important;background-size:300px 300px !important;animation:jxNeve 1.4s linear infinite}' +
      '@keyframes jxNeve{from{background-position:0 0}to{background-position:-165px 300px}}';
    document.head.appendChild(st);} catch (e) {}
})();
(function () {
  let tot = 0, ok = 0, pronto = false;
  // depois(fn): coisas que NAO precisam segurar a entrada (imagens das cutscenes) so comecam a baixar quando a tela de carregamento sai
  const fila = [];
  window.depois = function (fn) { if (pronto) setTimeout(fn, 0); else fila.push(fn); };
  window.__carregando = true;
  const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  // CARGA SOB DEMANDA (2026-11-29, 'a luta demora a comecar, os bichos parecem carregando'): a luta baixava ~65 MB (os 15
  // fundos e as folhas de TODOS os bichos, efeitos e cutscenes). Com window.CARGA_SOB_DEMANDA (batalha.html) cada imagem
  // guarda o endereco e so baixa quando o jogo vai desenha-la (drawImage) ou pergunta se ja chegou (complete/naturalWidth).
  // A tela de carregamento espera so as que a primeira cena da luta pediu.
  const LAZY = !!window.CARGA_SOB_DEMANDA;
  const conta = img => { if (pronto || img.__contada) return; img.__contada = true; tot++;
    const f = () => { ok++; img.removeEventListener('load', f); img.removeEventListener('error', f); barra(); };
    img.addEventListener('load', f); img.addEventListener('error', f); };
  const acorda = img => { const v = img.__lz; if (!v) return; img.__lz = null; conta(img); d.set.call(img, v); };
  window.__acordaImg = acorda;
  if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', {configurable: true, get() { return this.__lz || d.get.call(this); },
    set(v) {
      if (LAZY && v && !String(v).startsWith('data:')) { this.__lz = String(v); return; }
      if (v && !String(v).startsWith('data:')) conta(this);
      d.set.call(this, v);
    }});
  if (LAZY) {
    for (const k of ['complete', 'naturalWidth', 'naturalHeight']) {const g = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, k);
      if (g && g.get) Object.defineProperty(HTMLImageElement.prototype, k, {configurable: true, get() { if (this.__lz) { acorda(this); return k === 'complete' ? false : 0; } return g.get.call(this); }});}
    const P = CanvasRenderingContext2D.prototype, di = P.drawImage;
    P.drawImage = function (img) { if (img && img.__lz) { acorda(img); return; } return di.apply(this, arguments); };
  }
  function barra() {
    const el = document.getElementById('carregando'); if (!el) return;
    let b = el.querySelector('.barra');
    if (!b) { b = document.createElement('div'); b.className = 'barra'; b.style.cssText = 'width:220px;height:4px;border-radius:2px;background:#16304d;overflow:hidden'; b.innerHTML = '<i></i>'; el.appendChild(b); }
    const i = b.querySelector('i');
    if (tot) { i.style.cssText = 'display:block;height:100%;background:#8fe6ff;animation:none;transition:width .2s;width:' + Math.round(100 * ok / tot) + '%'; }
    // a porcentagem em numero, embaixo da barra (2026-12-06)
    let pc = el.querySelector('.pc'); if (!pc) { pc = document.createElement('div'); pc.className = 'pc'; pc.style.cssText = 'font:bold 14px "Trebuchet MS",sans-serif;color:#9fd8ff;letter-spacing:1px;margin-top:-8px'; el.appendChild(pc); }
    if (tot) pc.textContent = Math.round(100 * ok / tot) + '%';
  }
  // SEM TELA DE CARREGAMENTO (2026-12-05): na troca de area a tela fica preta (classe 'troca'); so se demorar mais de 1,5 s
  // aparece o floco, para nao parecer travado
  setTimeout(() => { if (pronto) return; const el = document.getElementById('carregando'); if (el && el.className === 'troca') el.className = ''; }, 1500);
  function precargaVizinhos() {   // pede ao sw.js para baixar por tras as areas vizinhas (as saidas deste mapa) e a pagina da luta
    try {
      const sw = navigator.serviceWorker && navigator.serviceWorker.controller; if (!sw) return;
      const V = window.JUX_VILA, aqui = location.pathname.split('/').pop();
      const L = [...new Set(((V && V.saidas) || []).map(s => String(s.pagina || '').split('?')[0]).filter(x => /^[a-z0-9_]+[.]html$/.test(x) && x !== aqui))];
      if (V) L.push('batalha.html');
      if (L.length) sw.postMessage({precarga: L});
    } catch (e) {}
  }
  function tira() {
    if (pronto) return; pronto = true; window.__carregando = false;
    setTimeout(precargaVizinhos, 2500);
    setTimeout(() => { while (fila.length) { try { fila.shift()(); } catch (e) {} } }, 50);
    const el = document.getElementById('carregando');
    if (el) { const tr = el.className === 'troca'; el.style.transition = 'opacity ' + (tr ? '.8s' : '.4s'); el.style.opacity = '0'; setTimeout(() => el.remove(), tr ? 850 : 450); }   // da nevoa, o mapa aparece devagar
  }
  window.fimCarregar = function () {
    const t0 = Date.now();   // sob demanda: espera uns quadros para a primeira cena pedir as imagens dela
    (function espera() { barra(); if ((ok >= tot && (!LAZY || Date.now() - t0 > 350)) || Date.now() - t0 > 20000) tira(); else setTimeout(espera, 100); })();
  };
})();
