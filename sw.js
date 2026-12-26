const prefix = 'light-maze-assets-';
const version = prefix + '1';
const files = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './levels.js',
  './art.js',
  './engine.js',
  './manifest.webmanifest',
  './icons/apple.png',
  './icons/192.png',
  './icons/512.png',
  './icons/hills.svg',
  './icons/mark.svg',
  './icons/prism.svg',
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(files))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(prefix) && k !== version).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    caches
      .open(version)
      .then(async (cache) => (await cache.match(req, { ignoreSearch: true })) || fetch(req)),
  );
});
