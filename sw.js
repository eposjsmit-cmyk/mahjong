/* Keeps the whole game on the phone so it opens without internet.
   The next lines are written by dev/stamp.mjs. Run it after changing any file:
   phones only fetch a new version once these lines change. Every file must match
   its fingerprint, so a phone never ends up with half an old version. */
const VERSION = 'mahjong-2026-12-27-f709583d';
const FILES = {
  './': 'sha256-bb8JZmhBfL3dT856EHBo2312/50CxkZDOX0B99DyLg8=',
  './index.html': 'sha256-bb8JZmhBfL3dT856EHBo2312/50CxkZDOX0B99DyLg8=',
  './style.css': 'sha256-KxaBqy9VLg69dCn3aFN6cclwyB3ST8yAMUDT2zjO04A=',
  './text.js': 'sha256-ydZ/4Eupf1+vrG3N7EJ66YM9Dx8bkt86uFqAH8C4LQc=',
  './levels.js': 'sha256-QnVMTNGyqakavSXD/Z1+sU2AqHf43KB8DPl70fZt/wA=',
  './tiles.js': 'sha256-iE1R/Y2bfxT77rARitZ5NrwySOISv+tR79ypvm5u7co=',
  './scenes.js': 'sha256-bz7xtMUfJbNxaBFYwP9P0W+YIRBZniUNjAL21h7wAew=',
  './effects.js': 'sha256-0FPw2KaKdy4IwwBICu3wrhfWVhrmLBHr9fZ2y09I/ok=',
  './game.js': 'sha256-/OKzi1Xue6CTE1Zpq8xCGp4+21ZnA+DrG6uX8+I5soU=',
  './manifest.webmanifest': 'sha256-YnTfbC3SR4PDccRM3FO1ZBPsjIajrOMy5SRVuRzflZI=',
  './icons/icon-180.png': 'sha256-uWkmXPyZmvW6v+4YNYE0lpGzpIMIycmsks3OVYkeF9w=',
  './icons/icon-192.png': 'sha256-dmzY4M/0CYTdhFj/9YKPknu5Q6FqjdkOmqBZK3lYz5o=',
  './icons/icon-512.png': 'sha256-gN5zwat6a7umqg+ScL96T9N2RZyPGK2ZQYzJOegRUnk=',
  './icons/icon-mask.png': 'sha256-lR64ddRZ4xBfMbAn7Z/aJk16KuN5ruYRhEQpDMwBI3w=',
};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => Promise.all(Object.entries(FILES).map(async ([f, integrity]) => {
      const res = await fetch(f, { cache: 'reload', integrity });
      if (!res.ok) throw new Error(`${f}: ${res.status}`);
      await c.put(f, res);
    })))
    .then(() => self.skipWaiting())
    .catch(async err => { await caches.delete(VERSION); throw err; })); // no half versions; it is tried again later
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
