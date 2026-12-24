// Service worker: keeps the app working with weak or no signal.
const VERSION = 'roadtrip-v10';
const SHELL = [
  './',
  'index.html',
  'app.js',
  'games.js',
  'routes.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isTile = url.hostname.endsWith('tile.openstreetmap.org');
  const isOwn = url.origin === self.location.origin;
  const isLeaflet = url.hostname === 'unpkg.com' || url.hostname.endsWith('wikimedia.org') || url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com');
  if (!isTile && !isOwn && !isLeaflet) return;

  if (isOwn) {
    // Network first, so updates show up; fall back to the saved copy offline.
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }

  // Map tiles and Leaflet: saved copy first, then network (and save it).
  e.respondWith(
    caches.match(e.request).then((hit) => {
      if (hit) return hit;
      return fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copy));
        return res;
      });
    })
  );
});
