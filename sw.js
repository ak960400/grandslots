const CACHE = 'grandslots-16';
const FILES = ['./', 'index.html', 'style.css?v=15', 'assets.js?v=15', 'art.js?v=15', 'engine.js?v=15', 'tiles.js?v=15', 'app.js?v=15', 'manifest.json', 'icon-192.png', 'icon-512.png', 'music/bison.m4a?v=14', 'music/bisonFree.m4a?v=14', 'music/dragon.m4a?v=14', 'music/dragonFree.m4a?v=14', 'music/tycoon.m4a?v=14', 'music/tycoonFree.m4a?v=14'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('grandslots-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 화면(index.html)은 인터넷이 되면 항상 새 판, 안 되면 저장본. 버전이 붙은 큰 파일은 저장본 먼저
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url), own = u.origin === location.origin;
  const put = res => { if ((res.ok && own) || (u.hostname.startsWith('fonts.g') && (res.ok || res.type === 'opaque'))) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; };
  if (r.mode === 'navigate' || (own && !u.search && !/\.png$/.test(u.pathname))) { e.respondWith(fetch(r, { cache: 'no-cache' }).then(put).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('index.html')))); return; }
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(put)));
});
