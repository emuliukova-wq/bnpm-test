// Cache assets as the participant opens each screen. Versioned assets have distinct keys.
const CACHE_NAME = 'bnpm-research-mobile-2';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await caches.delete('bnpm-test');
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range') || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isPage = request.mode === 'navigate';
    const url = new URL(request.url);
    const isCode = /\.(html|css|js|webmanifest)$/.test(url.pathname);
    const key = isPage ? url.origin + url.pathname : request;
    const cached = await cache.match(key);
    if (cached && !isPage && !isCode) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.status === 200) {
        const copy = response.clone();
        event.waitUntil(cache.put(key, copy).catch(() => {}));
      }
      return response;
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});
