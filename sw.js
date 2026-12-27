/* Keeps the whole game on the phone so it opens without internet.
   Change VERSION whenever any file changes, or phones keep the old one. */
const VERSION = 'mahjong-2';
const FILES = [
  './', './index.html', './style.css', './text.js', './levels.js', './tiles.js', './scenes.js',
  './effects.js', './game.js', './manifest.webmanifest',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-mask.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('mahjong-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) ||
    fetch(e.request).catch(async err => {
      if (e.request.mode === 'navigate') return c.match('./index.html');
      throw err;
    })));
});
