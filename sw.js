/* ============ SEM TELA DE CARREGAMENTO (2026-12-05, pedido: "o load é muito chato, cada vez que troca a área tem que carregar") ============
   Service worker: guarda no navegador tudo o que o jogo ja baixou, e a troca de area abre do que esta guardado (sem baixar e sem
   perguntar de novo ao site: o GitHub Pages so deixa o navegador confiar no arquivo por 10 min, depois cada troca de area
   conferia centenas de arquivos).
   - m/<hash>.*      : o nome muda quando o conteudo muda -> guardado para sempre (cache primeiro)
   - *.js?v=...      : a versao esta no endereco -> guardado para sempre
   - assets/ e .js sem versao : entrega o guardado na hora e atualiza por tras (na proxima vez ja vem o novo)
   - paginas .html   : rede primeiro (pega versao nova), guardado so se cair a internet
   PRE-CARGA: a pagina manda {precarga:['praca.html',...]} (as areas vizinhas) e o worker baixa por tras, um arquivo por vez,
   o que essas paginas usam (lista em precarga.json, gerada pelo tools/monta_site.py). Assim a proxima area ja esta aqui. */
'use strict';
const CACHE = 'jux-jogo-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

const FIXO = u => /\/m\/[0-9a-f]{20}\.[a-z0-9]+$/.test(u.pathname) || (/\.js$/.test(u.pathname) && /[?&]v=/.test(u.search));
const GUARDA = u => /\/assets\//.test(u.pathname) || /\.js$/.test(u.pathname) || /\/precarga\.json$/.test(u.pathname);

async function cachePrimeiro(req) {
  const c = await caches.open(CACHE), h = await c.match(req);
  if (h) return h;
  const r = await fetch(req);
  if (r.ok && r.status === 200) c.put(req, r.clone()).catch(() => {});
  return r;
}
async function guardadoEAtualiza(req, ev) {
  const c = await caches.open(CACHE), h = await c.match(req);
  const novo = fetch(req).then(r => { if (r.ok && r.status === 200) c.put(req, r.clone()).catch(() => {}); return r; });
  if (h) { ev.waitUntil(novo.catch(() => {})); return h; }
  return novo;
}
async function redePrimeiro(req) {
  try {
    const r = await fetch(req);
    if (r.ok && r.status === 200) { const c = await caches.open(CACHE); c.put(req, r.clone()).catch(() => {}); }
    return r;
  } catch (e) { const h = await caches.match(req, {ignoreSearch: true}); if (h) return h; throw e; }
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;   // sons e musicas pedem pedacos (range): o navegador cuida
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  if (FIXO(u)) { e.respondWith(cachePrimeiro(r)); return; }
  if (GUARDA(u)) { e.respondWith(guardadoEAtualiza(r, e)); return; }
  if (r.mode === 'navigate' || /\.html$/.test(u.pathname)) { e.respondWith(redePrimeiro(r)); return; }
});

// PRE-CARGA das areas vizinhas (um arquivo por vez, sem atrapalhar o jogo)
let LISTA = null, fila = [], rodando = false;
const feitos = new Set();
async function lista() {
  if (LISTA) return LISTA;
  try { const r = await cachePrimeiro(new Request(new URL('precarga.json', self.registration.scope).href)); LISTA = await r.json(); } catch (e) { LISTA = {p: {}, s: {}}; }
  return LISTA;
}
async function anda() {
  if (rodando) return; rodando = true;
  const c = await caches.open(CACHE);
  while (fila.length) {
    const url = fila.shift(); if (feitos.has(url)) continue; feitos.add(url);
    try { const req = new Request(new URL(url, self.registration.scope).href); if (!(await c.match(req))) { const r = await fetch(req); if (r.ok && r.status === 200) await c.put(req, r); } } catch (e) {}
  }
  rodando = false;
}
self.addEventListener('message', e => {
  const d = e.data || {};
  if (!Array.isArray(d.precarga)) return;
  e.waitUntil((async () => {
    const L = await lista();
    for (const pag of d.precarga) { for (const x of (L.s[pag] || [])) fila.push(x);
      for (const js of (L.p[pag] || [])) { fila.push(js); if (!(L.soJs || []).includes(pag)) for (const x of (L.s[js.split('?')[0]] || [])) fila.push(x); } }
    await anda();
  })());
});
