/* Keeps a copy of the page. With one, the page opens from it at once, with a network, a slow one or none, and the newest version is fetched behind it for the next time.
   A page that asks is told which version has come (src/controls/version.js). The page works without this file. */
const FILES = [
  './',
  'app/en.webmanifest',
  'app/uk.webmanifest',
  'app/icon-192.png',
  'app/icon-512.png',
  'app/mask-512.png',
  'app/touch.png',
  'app/old.js',
];
const at = path => new URL(path, registration.scope).href,
  open = () => caches.open('kolorytm');
/** Always asks the site, which answers in a word if nothing has changed. What came whole takes the place of the copy; without room for a copy the page opens all the same. */
async function renew(key) {
  const r = await fetch(key, { cache: 'no-cache' });
  if (r.ok)
    try {
      await (await open()).put(key, r.clone());
    } catch {}
  return r;
}
let coming; // the page that is being fetched

addEventListener('install', e => {
  skipWaiting();
  e.waitUntil(open().then(c => c.addAll(FILES.map(f => new Request(at(f), { cache: 'no-cache' })))));
});
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  url.search = url.hash = '';
  const key = url.href === at('index.html') ? at('./') : url.href;
  if (!FILES.some(f => at(f) === key)) return; // anything else goes its usual way
  const fresh = renew(key);
  if (key === at('./')) coming = fresh;
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(
    open()
      .then(c => c.match(key))
      .catch(() => {})
      .then(kept => kept || fresh)
  );
});
addEventListener('message', e =>
  e.waitUntil(
    (async () => {
      await (coming || renew(at('./'))).catch(() => {});
      const kept = await (await open()).match(at('./')),
        version = (await kept?.text())?.match(/ id="version">.*? ([\d.]+)</)?.[1];
      if (version) e.source.postMessage(version);
    })()
  )
);
