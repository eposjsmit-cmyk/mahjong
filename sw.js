/* Keeps the whole game on the phone so it opens without internet.
   The next lines are written by dev/stamp.mjs. Run it after changing any file:
   phones only fetch a new version once these lines change. Every file must match
   its fingerprint, so a phone never ends up with half an old version. */
const VERSION = 'mahjong-2026-12-27-de7b931b';
const FILES = {
  './': 'sha256-jj2zKDNVbAGYdFU+vZP8k1OvkZUmZxW4Yi4xHf6ZGbM=',
  './index.html': 'sha256-jj2zKDNVbAGYdFU+vZP8k1OvkZUmZxW4Yi4xHf6ZGbM=',
  './style.css': 'sha256-BbpE0XVG6CkrYFyuLaAB0pIOnyXkG1uNQjn+qY3bjW0=',
  './text.js': 'sha256-AgP2FOxC+XAozzdh45TBdw/s+eQILxU+eF91rlsOso0=',
  './levels.js': 'sha256-UqJR3n8k1pZ2XfqdAXPB3VAp67wZYNdm1MtXNyjhd9c=',
  './tiles.js': 'sha256-iE1R/Y2bfxT77rARitZ5NrwySOISv+tR79ypvm5u7co=',
  './scenes.js': 'sha256-C1aDGs3FY5D+toDOi7eivEYk6lakw9tOVndmOKJmSB0=',
  './effects.js': 'sha256-jk+88udU+xjD0RazCSfLuvUky2Eq7+sv95+3FT1XNq4=',
  './game.js': 'sha256-xIIkobV/bFx/crGg76oi41XTaf6XvH2HFccuXANLoTk=',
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
