const CACHE = 'printincalc-v2';

// Pre-cache core files on install
const PRECACHE = [
  '/printincalcPWA/',
  '/printincalcPWA/index.html',
  '/printincalcPWA/manifest.json',
  '/printincalcPWA/icon-192.png',
  '/printincalcPWA/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(PRECACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network first, cache fallback - caches everything dynamically
self.addEventListener('fetch', e => {
  // Skip non-GET and chrome-extension requests
  if (e.request.method !== 'GET') return;
  if (e.request.url.startsWith('chrome-extension')) return;

  e.respondWith(
    fetch(e.request)
      .then(response => {
        // Cache successful responses
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return response;
      })
      .catch(() => {
        // Network failed - serve from cache
        return caches.match(e.request).then(cached => {
          if (cached) return cached;
          // For navigation requests return index.html
          if (e.request.mode === 'navigate') {
            return caches.match('/printincalcPWA/index.html');
          }
        });
      })
  );
});
