/* LABORATORIO DE EFEITOS dentro da luta (2026-11-29, pedido: "um laboratorio de cada um separado para eu testar todas as
   habilidades de cada um, de cada inimigo, e falar o que ta feio"). So liga quando a luta veio do efeitos_lab.html
   (G.encontro.labfx = 'jux' | 'bino' | 'felipe' | 'inim:<tipo>'). Painel com um botao por habilidade/golpe e um campo de
   anotacao para cada um (localStorage 'jux_fx_notas'); inimigos de treino (nao morrem), time com vida e MP cheios. */
'use strict';
(function () {
  const NOTAS = 'jux_fx_notas';
  const JUX_HABS = [['attack', 'Ataque'], ['blade', 'Lâmina Glacial'], ['storm', 'Tempestade de Gelo'], ['danca', 'Dança Glacial'], ['escudo', 'Escudo de Cristal'],
    ['lanca', 'Lança Boreal'], ['nevasca', 'Nevasca Eterna'], ['prisao', 'Prisão de Gelo'], ['espelho', 'Espelho Glacial'], ['estalactites', 'Chuva de Estalactites'],
    ['coracao', 'Coração do Inverno'], ['aurora_b', 'Aurora Boreal'], ['kelvin', 'Lâmina Zero Kelvin'], ['final', 'Era do Gelo'],
    ['res', 'Ressonância I: Rei do Inverno'], ['zero', 'Ressonância II: Zero Absoluto'], ['res3', 'Ressonância III: Coroa Boreal']];
  const ESPECIAIS = ['skollEspecial', 'capitaoEspecial', 'presaEspecial', 'bolotaoEspecial', 'rioEspecial', 'ignarokEspecial', 'cinzasEspecial', 'serpenteEspecial', 'sombraEspecial'];
  const lerNotas = () => {try {return JSON.parse(localStorage.getItem(NOTAS) || '{}');} catch (e) {return {};}};
  const salvaNota = (k, v) => {const n = lerNotas(); if (v.trim()) n[k] = v; else delete n[k]; try {localStorage.setItem(NOTAS, JSON.stringify(n));} catch (e) {}};

  function lista(quem) {
    if (quem === 'jux') return JUX_HABS.map(([k, n]) => ({k, n, roda: () => doTime(JUX, k)}));
    if (quem === 'bino') return [{k: 'b_atq', n: 'Ataque'}, ...(typeof HAB_BINO !== 'undefined' ? HAB_BINO : []).map(h => ({k: h.id, n: h.nome}))].map(h => ({...h, roda: () => doTime(BINO, h.k)}));
    if (quem === 'felipe') return [{k: 'f_atq', n: 'Ataque'}, ...(typeof HAB_FELIPE !== 'undefined' ? HAB_FELIPE : []).filter(h => h.feito).map(h => ({k: h.id, n: h.nome}))].map(h => ({...h, roda: () => doTime(FELIPE, h.k)}));
    const tipo = quem.slice(5), T = TIPOS_INIMIGO[tipo] || {}, gs = T.golpes || [];
    const out = gs.map(g => ({k: tipo + ':' + g.nome, n: g.nome, roda: () => doInimigo(tipo, g)}));
    out.push({k: tipo + ':_especial', n: gs.length ? 'Turno normal (pode sair golpe especial)' : 'Ataque', roda: () => doInimigo(tipo, null)});
    return out;
  }
  function enche() {for (const a of aliados()) {a.hp = a.max; a.mp = a.mmax = 9999; a.dead = false; a.res = 100;} for (const e of ENEMIES) {e.hp = e.max = 999999;}}
  let ocupado = false;
  async function doTime(h, kind) {if (ocupado) return; ocupado = true; enche(); hero = h; enemy = inimigos()[0]; G.busy = false; menu.open = false;
    try {await heroTurn(kind);} catch (e) {console.error(e);} enche(); hero = JUX; G.busy = false; menu.open = false; ocupado = false;}
  async function doInimigo(tipo, g) {if (ocupado) return; ocupado = true; enche(); const e = inimigos()[0], T = TIPOS_INIMIGO[tipo], antes = T.golpes;
    if (g) {T.golpes = [g]; window.__forcaGolpe = 1;}
    G.busy = false; menu.open = false;
    try {await enemyTurn(e);} catch (x) {console.error(x);}
    T.golpes = antes; window.__forcaGolpe = 0; enche(); hero = JUX; G.busy = false; menu.open = false; ocupado = false;}

  function painel(quem) {
    window.tutMostra = () => {};
    for (const n of ESPECIAIS) {const f = window[n]; if (typeof f === 'function') window[n] = async function () {return window.__forcaGolpe ? false : f.apply(this, arguments);};}
    const nome = quem === 'jux' ? 'Jux' : quem === 'bino' ? 'Bino' : quem === 'felipe' ? 'Felipe' : ((TIPOS_INIMIGO[quem.slice(5)] || {}).nome || quem);
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:8px;top:8px;bottom:8px;z-index:30;width:270px;transition:transform .25s;overflow:auto;background:rgba(6,14,30,.92);border:2px solid #3f86b8;border-radius:10px;padding:10px;font:13px "Trebuchet MS",sans-serif;color:#dff2ff';
    box.innerHTML = '<div style="font:bold 17px Trebuchet MS;color:#ffe27a;margin-bottom:4px">Lab de efeitos: ' + nome + '</div>' +
      '<div style="color:#9fc6e6;margin-bottom:8px">Clique para ver. Escreva embaixo o que está feio ou o que melhorar (fica salvo).</div>';
    const N = lerNotas();
    for (const h of lista(quem)) {
      const b = document.createElement('button'); b.textContent = '▶ ' + h.n;
      b.style.cssText = 'display:block;width:100%;text-align:left;margin:6px 0 2px;padding:7px 9px;border:1px solid #3f86b8;border-radius:6px;background:#0f2748;color:#fff;font:bold 13px Trebuchet MS;cursor:pointer';
      b.onclick = async () => {window.__labEsconde(true); await h.roda(); setTimeout(() => window.__labEsconde(false), 600);};   // some enquanto a habilidade toca
      const t = document.createElement('textarea'); t.placeholder = 'anotação sobre ' + h.n + '...'; t.value = N[nome + ' · ' + h.n] || '';
      t.style.cssText = 'width:100%;box-sizing:border-box;height:38px;resize:vertical;background:#061226;color:#dff2ff;border:1px solid #24507a;border-radius:5px;font:12px Trebuchet MS';
      t.oninput = () => salvaNota(nome + ' · ' + h.n, t.value);
      t.onkeydown = ev => ev.stopPropagation();
      box.appendChild(b); box.appendChild(t);}
    const v = document.createElement('button'); v.textContent = '◀ Voltar e escolher outro';
    v.style.cssText = 'display:block;width:100%;margin-top:12px;padding:9px;border:0;border-radius:6px;background:#7fd6f5;color:#06203a;font:bold 14px Trebuchet MS;cursor:pointer';
    v.onclick = () => {location.href = 'efeitos_lab.html?t=' + Date.now();};
    box.appendChild(v); document.body.appendChild(box);
    const aba = document.createElement('button'); aba.textContent = '☰ Habilidades';
    aba.style.cssText = 'position:fixed;left:8px;top:8px;z-index:31;padding:8px 12px;border:2px solid #ffe27a;border-radius:8px;background:#3a2d06;color:#ffe27a;font:bold 13px Trebuchet MS;cursor:pointer;display:none';
    document.body.appendChild(aba);
    const fecha = document.createElement('button'); fecha.textContent = '◀ esconder';
    fecha.style.cssText = 'position:absolute;right:8px;top:8px;padding:3px 8px;border:1px solid #3f86b8;border-radius:5px;background:#0f2748;color:#cfeeff;font:11px Trebuchet MS;cursor:pointer';
    box.appendChild(fecha);
    function esconde(sim) {box.style.transform = sim ? 'translateX(-110%)' : 'none'; aba.style.display = sim ? 'block' : 'none';}
    window.__labEsconde = esconde;
    fecha.onclick = () => esconde(true); aba.onclick = () => esconde(false);
    setInterval(enche, 1500);
  }
  const espera = setInterval(() => {
    if (typeof G === 'undefined' || G.scene !== 'battle' || !G.encontro || !G.encontro.labfx) {if (typeof G !== 'undefined' && G.scene === 'battle' && !(G.encontro && G.encontro.labfx)) clearInterval(espera); return;}
    clearInterval(espera); painel(G.encontro.labfx);
  }, 300);
})();
