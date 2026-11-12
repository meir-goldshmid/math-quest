// Offline support: app files network-first (so updates arrive), cached copy when offline.
const APP = 'mq-app-v1';
const FILES = ['./', 'index.html', 'print.html', 'css/style.css', 'css/math.css', 'css/print.css', 'js/main.js', 'js/curriculum.js', 'js/units_kids.js', 'js/units_middle.js', 'js/units_teen.js',
  'js/mathlib.js', 'js/store.js', 'js/audio.js', 'js/levels.js', 'js/game.js', 'js/challenges.js', 'js/screens.js', 'js/rush.js', 'js/runner3d.js', 'js/badges.js', 'js/ui.js', 'js/print.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(APP).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cl = r.clone(); caches.open(APP).then(c => c.put(e.request, cl)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
