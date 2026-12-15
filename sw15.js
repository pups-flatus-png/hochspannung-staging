/* Round 15 offline app (home-screen / dock icon, like the night version's sw.js): every file of the game is stored on
   install; when online the network wins and refreshes the store, offline the store answers. Bump version15.js to ship. */
importScripts('version15.js', 'sw-manifest15.js'); /* the build name lives there; bump it to ship */
/* the staging copy (tools/stage.mjs) sets GM2_CHANNEL='stg' and shares this origin: its own cache names, never touched by production */
const PFX = self.GM2_CHANNEL === 'stg' ? 'gm2s15-' : 'gm2-r15-';
const CACHE = PFX + self.GM2_BUILD;
const FILES = self.GM2_FILES; /* generated: node tools/swmanifest.mjs (tools/gm-test.mjs checks it is current) */
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(PFX) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
    .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('bauhaus15.html', { ignoreSearch: true }) : Response.error())))); });
