/* Mesa One Piece: guarda o site no aparelho para abrir na hora.
   · A página inicial abre do que está guardado e confere por trás se saiu versão nova. Se saiu, baixa tudo ANTES de trocar e avisa a página.
   · Arquivo com ?v=... nunca muda: vem sempre do guardado. Firebase, planilhas e fotos de fora passam direto.
   · Os sons ficam de fora (o navegador pede em pedaços e já guarda sozinho). */
const LOJA = 'mesa-1';
const raizURL = new URL('./', self.location).href;
const fora = u => /\/sons\//.test(u.pathname) || /\/sw\.js$/.test(u.pathname);
self.addEventListener('install', e => { e.waitUntil(atualizar().catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(L => Promise.all(L.filter(n => n !== LOJA).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
async function guardar(c, url) { if (await c.match(url)) return; const r = await fetch(url); if (r.ok && r.status === 200) await c.put(url, r); }
/* baixa a página; se mudou, traz primeiro os arquivos dela e só depois troca */
let correndo = null;
function atualizar() { return correndo = correndo || (async () => {
  const c = await caches.open(LOJA), r = await fetch(raizURL, { cache: 'no-store' }); if (!r.ok) return false;
  const novo = await r.clone().text(), velho = await c.match(raizURL).then(x => x ? x.text() : ''); if (novo === velho) return false;
  const L = [...novo.matchAll(/(?:src|href)="([^"]+\?v=[0-9a-f]+)"/g)].map(m => new URL(m[1], raizURL).href).filter(u => u.startsWith(self.location.origin));
  await Promise.all(L.map(u => guardar(c, u))); await c.put(raizURL, r);
  const caminhos = new Map(L.map(u => [new URL(u).pathname, u]));   // tira a versão velha dos mesmos arquivos
  for (const q of await c.keys()) { const n = caminhos.get(new URL(q.url).pathname); if (n && n !== q.url) await c.delete(q); }
  if (velho) for (const p of await self.clients.matchAll({ type: 'window' })) p.postMessage({ tipo: 'versao-nova' });
  return true;
})().finally(() => { correndo = null; }); }
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== self.location.origin || fora(u)) return;
  if (q.mode === 'navigate') {
    const base = new URL(raizURL).pathname; if (u.pathname !== base && u.pathname !== base + 'index.html') return;
    const nova = atualizar().catch(() => false); e.waitUntil(nova);
    e.respondWith(caches.open(LOJA).then(c => c.match(raizURL)).then(r => r || fetch(q))); return;
  }
  if (!/[?&]v=/.test(u.search)) return;
  e.respondWith(caches.open(LOJA).then(async c => { const r = await c.match(q.url); if (r) return r; const n = await fetch(q); if (n.ok && n.status === 200) c.put(q.url, n.clone()); return n; }));
});
/* a página pede para adiantar as artes das outras abas, com calma */
self.addEventListener('message', e => {
  const m = e.data || {};
  if (m.tipo === 'qual') return e.waitUntil((async () => { if (correndo) await correndo.catch(() => {}); const r = await (await caches.open(LOJA)).match(raizURL); if (r && !(await r.text()).includes('"' + m.v + '"')) e.source.postMessage({ tipo: 'versao-nova' }); })());   // a página diz qual versão ela é
  if (m.tipo !== 'adiantar') return;
  e.waitUntil((async () => { const c = await caches.open(LOJA), L = m.urls.map(u => new URL(u, raizURL).href), q = L.slice(); const puxa = async () => { while (q.length) { const u = q.shift(); try { await guardar(c, u); } catch (x) { return; } } }; await Promise.all([puxa(), puxa(), puxa()]);
    const vale = new Map((m.manter || m.urls).map(u => new URL(u, raizURL).href).map(u => [new URL(u).pathname, u])); for (const k of await c.keys()) { const p = new URL(k.url).pathname; if (/\/assets\//.test(p) && vale.get(p) !== k.url) await c.delete(k); } })());   // arte que saiu do site não ocupa espaço
});
