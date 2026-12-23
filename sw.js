/* Keeps a copy of the page, so that it opens without a network. With one, the newest version is always asked for first;
   the copy is shown only if there is no answer in three seconds, or a wrong one. index.html works without this file. */
const FILES = ['./', 'app/en.webmanifest', 'app/uk.webmanifest', 'app/icon-192.png', 'app/icon-512.png', 'app/mask-512.png', 'app/touch.png', 'app/old.js'], PATIENCE = 3000;
const at = path => new URL(path, registration.scope).href, open = () => caches.open('kolorytm');

addEventListener('install', e => { skipWaiting(); e.waitUntil(open().then(c => c.addAll(FILES.map(f => new Request(at(f), { cache: 'reload' }))))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url); url.search = url.hash = '';
  const key = url.href === at('index.html') ? at('./') : url.href; if (!FILES.some(f => at(f) === key)) return;      // anything else goes its usual way
  const fresh = fetch(e.request).then(async r => { if (r.ok) await (await open()).put(key, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const kept = await (await open()).match(key); if (!kept) return fresh;
    return Promise.race([fresh.then(r => r.ok ? r : kept, () => kept), new Promise(done => setTimeout(done, PATIENCE, kept))]);
  })());
});
