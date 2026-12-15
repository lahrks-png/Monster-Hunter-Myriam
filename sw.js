const CACHE_NAME = 'astera-gilda-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './testi_gilda_monster_hunter.xml',
  './mostri/00_auriel.png',
  './mostri/00_Poogie.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Se è già in cache, lo restituisce subito senza toccare internet
      if (cachedResponse) {
        return cachedResponse;
      }

      // Altrimenti lo scarica la prima volta e lo salva in cache per le volte successive
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      });
    })
  );
});
