/* Mahjong Dojo Service Worker — Offline-First App Shell */
const CACHE_NAME = 'mahjong-dojo-v4';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './css/tokens.css',
  './css/base.css',
  './css/tiles.css',
  './css/views.css',
  './js/app.js',
  './js/state.js',
  './js/audio.js',
  './js/tiles/catalog.js',
  './js/tiles/renderer.js',
  './js/rulesets/index.js',
  './js/rulesets/classic-hk.js',
  './js/rulesets/riichi.js',
  './js/rulesets/singapore.js',
  './js/rulesets/american.js',
  './js/engine/evaluator.js',
  './js/engine/game.js',
  './js/views/learn.js',
  './js/views/drills.js',
  './js/views/play.js',
  './js/views/reference.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        // Revalidate in background for fresh updates when online
        fetch(event.request)
          .then((res) => {
            if (res && res.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, res));
            }
          })
          .catch(() => {});
        return cached;
      }

      return fetch(event.request).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      }).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
