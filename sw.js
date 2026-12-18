'use strict';

// Bump the version whenever a cached file changes.
const prefix = 'sumrush-' + self.registration.scope + '-';
const cacheName = prefix + 'v2';
const files = [
  './', './styles.css', './icons.js', './guide.js', './engine.js', './stats.js', './app.js',
  './manifest.webmanifest', './assets/dm-sans.woff2', './assets/night-lake.webp',
  './assets/star.svg', './assets/favicon.png', './assets/apple-touch-icon.png',
  './assets/icon-192.png', './assets/icon-512.png', './assets/maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(file => new Request(file, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  // Both entry URLs and shared links with query strings use the same app shell.
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  const key = url.href === self.registration.scope + 'index.html' ? './' : url.href;
  event.respondWith(caches.match(key, { cacheName }).then(hit => hit || fetch(request)));
});
