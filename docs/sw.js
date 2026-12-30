/* 先用網路、斷線改用快取：載入過一次之後，沒有網路也能玩。 */
const V = 'nd-v1', CORE = ['./', 'index.html', 'play.html', 'card.html', 'sources.html', 'css/base.css', 'css/home.css', 'css/game.css', 'css/doc.css', 'js/art.js', 'js/audio.js', 'js/share.js', 'js/mini.js', 'js/story.js', 'js/home.js', 'js/card.js', 'font/nd-round.woff2', 'img/icon.svg', 'manifest.webmanifest',
  ...['tide', 'still', 'neighbors', 'splice', 'sfx-tap', 'sfx-pop', 'sfx-good', 'sfx-bad', 'sfx-msg', 'sfx-paper', 'sfx-splash', 'sfx-horn', 'sfx-clamp'].map(n => `audio/${n}.mp3`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nd-v') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && r.status === 200) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
