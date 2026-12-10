const CACHE_PREFIX = 'sahu-traders-';
const STATIC_CACHE = `${CACHE_PREFIX}static-v11`;
const IMG_CACHE = `${CACHE_PREFIX}img-v2`;
const MAX_IMG_ENTRIES = 120;
const ICON_ASSETS = [
  '/favicon.svg',
  '/favicon.ico',
  '/favicon-16x16.png',
  '/favicon-32x32.png',
  '/favicon-192x192.png',
  '/apple-touch-icon.png',
  '/assets/images/branding/logo-inverse.svg'
];

const CORE_ASSETS = [
  '/',
  '/css/style.css',
  '/css/responsive.css',
  '/css/premium.css?v=3',
  '/css/smart-features.css',
  '/css/footer.css',
  '/js/utils/asset-loader.js',
  '/js/main.js',
  '/js/ui/polish.js',
  '/favicon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== STATIC_CACHE && k !== IMG_CACHE)
        .map(k => caches.delete(k))
    )).then(async () => {
      const imageCache = await caches.open(IMG_CACHE);
      await Promise.all(ICON_ASSETS.map(path => imageCache.delete(new URL(path, self.location.origin).href)));
      await self.clients.claim();
    })
  );
});

async function trimImageCache() {
  const cache = await caches.open(IMG_CACHE);
  const keys = await cache.keys();
  if (keys.length > MAX_IMG_ENTRIES) {
    const excess = keys.length - MAX_IMG_ENTRIES;
    for (let i = 0; i < excess; i++) {
      await cache.delete(keys[i]);
    }
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/^\/(cart|checkout)/.test(url.pathname)) return;

  // HTML & Catalogue JSON: Network-First (never serve stale prices or HTML)
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(req).then(res => {
        if (res && res.status === 200 && url.pathname.endsWith('.json')) {
          const copy = res.clone();
          caches.open(STATIC_CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  // Bounded Image Cache: Cache-First + FIFO cap
  if (/\.(webp|avif|png|jpg|jpeg|svg|ico)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(IMG_CACHE).then(async cache => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const res = await fetch(req);
        if (res && res.status === 200) {
          cache.put(req, res.clone()).then(trimImageCache);
        }
        return res;
      })
    );
    return;
  }

  // CSS & JS: Stale-While-Revalidate
  if (/\.(css|js)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async cache => {
        const cached = await cache.match(req);
        const net = fetch(req).then(res => {
          if (res && res.status === 200) cache.put(req, res.clone());
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
  }
});
