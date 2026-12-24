const CACHE = 'grandslots-15';
const FILES = ['./', 'index.html', 'style.css?v=14', 'assets.js?v=14', 'art.js?v=14', 'engine.js?v=14', 'tiles.js?v=14', 'app.js?v=14', 'manifest.json', 'icon-512.png', 'music/bison.m4a?v=14', 'music/bisonFree.m4a?v=14', 'music/dragon.m4a?v=14', 'music/dragonFree.m4a?v=14', 'music/tycoon.m4a?v=14', 'music/tycoonFree.m4a?v=14'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('grandslots-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const u = e.request.url;
    if (res.ok || res.type === 'opaque') { if (u.startsWith(self.location.origin) || u.includes('fonts.g')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } }
    return res;
  }).catch(() => caches.match('index.html'))));
});
