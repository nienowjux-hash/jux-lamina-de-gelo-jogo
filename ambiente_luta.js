/* SOM AMBIENTE DE CADA FUNDO DE LUTA (2026-11-29, "som ambiente proprio de cada fundo: vento e corvos no acampamento,
   fogo e lava nas cinzas, agua no rio"). Laços baixinhos por baixo da musica, so durante a luta; desligam junto com a
   musica (tecla M) e quando a luta acaba. Gravacoes que o jogo ja tinha (creditos em assets/vila e assets/sfx). */
'use strict';
(function () {
  const ext = (() => {try {return new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3';} catch (e) {return '.mp3';}})();
  const ARQ = {vento: 'assets/vila/vento_pico' + ext,   // vento gravado de verdade (o 'vento' da vila e o 'Winter Wind', que soa como musica)
     fogo: 'assets/vila/fogueira' + ext, rio: 'assets/sfx/rio_ambiente.mp3'};
  // fundo -> [[laco, volume], ...]
  const NEVE = [['vento', .12]], FECHADO = [['vento', .05]];
  const AMB = {trilha_acamp: NEVE, garganta_acamp: [['vento', .1], ['fogo', .14]], garganta_circulo: NEVE, vale_toca: NEVE, vale_moinho: NEVE, trilha: NEVE, trilha2: NEVE, lago_gelo: [['vento', .15]], garganta: NEVE, vale: NEVE, pico: [['vento', .18]],
    cinzas: [['fogo', .22], ['vento', .08]], ninho: [['fogo', .3]], ignarok: [['fogo', .12], ['vento', .05]],
    rio: [['rio', .3]], rio_quente: [['rio', .28], ['fogo', .08]], caverna: FECHADO, skoll: FECHADO, santuario: FECHADO, ataque: [['vento', .12], ['fogo', .08]]};
  const tocando = {};
  function laco(nome) {if (!tocando[nome]) {const a = new Audio(ARQ[nome]); a.loop = true; a.volume = 0; a.preload = 'auto'; tocando[nome] = {a, alvo: 0};} return tocando[nome];}
  setInterval(() => {
    const G0 = typeof G === 'object' ? G : null, ligado = typeof musicaLigada === 'undefined' || musicaLigada;
    const quer = {}; if (G0 && G0.scene === 'battle' && ligado && !window.__morta) for (const [n, v] of (AMB[G0.fundo] || [])) quer[n] = v;
    for (const n of new Set([...Object.keys(tocando), ...Object.keys(quer)])) {const L = laco(n); L.alvo = quer[n] || 0;
      const d = L.alvo - L.a.volume; L.a.volume = Math.max(0, Math.min(1, L.a.volume + Math.sign(d) * Math.min(Math.abs(d), .02)));
      if (L.alvo > 0 && L.a.paused) L.a.play().catch(() => {}); else if (L.alvo === 0 && L.a.volume <= 0 && !L.a.paused) L.a.pause();}
  }, 100);
})();
