/* MUSICA E NEVOA NA MOLDURA (2026-12-07, pedido: 'a musica trava na troca de cenario, fica um segundinho e entra no novo').
   Cada area do jogo e uma pagina (dentro do iframe da moldura: index.html no site, moldura.html no instalador). Antes a musica
   era da pagina e parava junto com ela. Agora a MUSICA DO MAPA e criada aqui na moldura (vila_motor.js pegaMus -> JUX_SOM.pega):
   - troca de area (vaiPara): a pagina velha SOLTA a musica sem parar; a nova pede a mesma -> continua tocando sem corte;
     pede outra (ou nenhuma) -> a velha some devagar enquanto a nova entra.
   - luta, cinematica, Menu etc. continuam pausando como antes (so a troca de area solta).
   - a nevoa azulada da saida do mapa fica por cima do iframe ate a area nova abrir, sem o piscar escuro entre as paginas. */
'use strict';
window.JUX_MOLDURA = true;
window.JUX_SOM = (function () {
  const S = {};   // canal -> {a: Audio, src, livre, tempo, fade}
  const para = o => { clearTimeout(o.tempo); clearInterval(o.fade); o.fade = null; };
  function apaga(o, ms) {   // abaixa o volume ate zero e pausa
    para(o); const a = o.a, v0 = a.volume, t0 = performance.now();
    o.fade = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      try { a.volume = v0 * (1 - k); } catch (e) {}
      if (k >= 1) { clearInterval(o.fade); o.fade = null; try { a.pause(); a.volume = v0; } catch (e) {} }
    }, 40);
  }
  const J = {
    // a pagina pede a musica do canal; mesma musica que estava tocando = o MESMO Audio (a.__seguiu = true: nao volta ao comeco)
    pega(canal, src, dono) {
      const o = S[canal];
      if (o && o.src === src) { para(o); o.livre = false; o.a.__dono = dono; o.a.__seguiu = !o.a.paused; return o.a; }
      if (o) { if (o.livre && !o.a.paused) apaga(o, 900); else { para(o); try { o.a.pause(); } catch (e) {} } }
      const a = new Audio(); a.preload = 'auto'; a.src = src; a.__dono = dono; a.__seguiu = false;
      S[canal] = {a, src, livre: false}; return a;
    },
    // troca de area: a musica fica tocando para a proxima pagina; se ninguem pegar de volta, some sozinha
    solta(canal, ms) { const o = S[canal]; if (!o) return; o.livre = true; clearTimeout(o.tempo); o.tempo = setTimeout(() => { if (o.livre && !o.a.paused) apaga(o, 800); }, ms || 5000); },
    // a pagina nova nao tem musica (ou desligou): a que ficou solta some devagar
    cala(canal) { const o = S[canal]; if (o && o.livre && !o.a.paused) apaga(o, 900); },
    // nevoa por cima do iframe durante a troca
    cobre() {
      if (!J.nev) {
        const d = J.nev = document.createElement('div');
        d.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .25s;background:#16233a url(assets/vila/neve_tras.png?v=1) repeat;background-size:300px 300px;animation:jxNeveM 1.4s linear infinite';
        const st = document.createElement('style'); st.textContent = '@keyframes jxNeveM{from{background-position:0 0}to{background-position:-165px 300px}}';
        document.head.appendChild(st); document.body.appendChild(d);
      }
      clearTimeout(J.nevT); J.nev.style.transition = 'opacity .25s'; J.nev.style.opacity = '1';
      J.nevT = setTimeout(J.descobre, 6000);   // seguranca: nunca fica presa
    },
    descobre() { if (!J.nev) return; clearTimeout(J.nevT); J.nev.style.transition = 'opacity .5s'; J.nev.style.opacity = '0'; },
    // a pagina nova carregou: o que continuou solto nao foi pedido por ela -> some
    ligaFrame(f) {
      f.addEventListener('load', () => {
        for (const c in S) J.cala(c);
        setTimeout(J.descobre, 60);   // a pagina nova ja mostra a mesma nevoa (carrega.js, classe 'troca')
        try { f.contentWindow.focus(); } catch (e) {}
      });
    }
  };
  return J;
})();
