// build-pwa.mjs fills in both constants. Keep other GitHub Pages projects intact.
const version = '6be56bc4860a5881';
const assets = ["index.html","manifest.webmanifest","apple-touch-icon.png","icon-192.png","icon-512.png","maskable-512.png"];
const base = self.registration.scope;
const prefix = 'carrot21:' + encodeURIComponent(base) + ':';
const cacheName = prefix + version;
const urls = new Set(assets.map(name => new URL(name, base).href));
const entry = new URL('index.html', base).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = url.hash = '';
  const key = url.href === base ? entry : url.href;
  if (!urls.has(key)) return;
  event.respondWith((async () => {
    const cached = await caches.match(key, {cacheName});
    return cached || fetch(event.request);
  })());
});
