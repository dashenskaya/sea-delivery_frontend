const scope = self.registration.scope;
const cachePrefix = `sea-routes:${new URL(scope).pathname}:`;
const cacheName = cachePrefix + VERSION;
const shell = new URL('index.html', scope).href;
const assets = new Set(FILES.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const key = request.mode === 'navigate' ? shell : request.url;
  if (!assets.has(key)) return;

  event.respondWith((async () => {
    const cached = await (await caches.open(cacheName)).match(key);
    if (!cached) return fetch(request);
    const range = request.headers.get('range');
    if (!range) return cached;
    const match = /^bytes=(\d+)-(\d*)$/.exec(range);
    if (!match) return fetch(request);
    const bytes = await cached.arrayBuffer();
    const start = Number(match[1]);
    const end = Math.min(match[2] ? Number(match[2]) : bytes.byteLength - 1, bytes.byteLength - 1);
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${bytes.byteLength}` } });
    return new Response(bytes.slice(start, end + 1), {
      status: 206,
      headers: {
        'Content-Type': cached.headers.get('Content-Type') ?? 'video/mp4',
        'Content-Range': `bytes ${start}-${end}/${bytes.byteLength}`,
        'Content-Length': String(end - start + 1),
      },
    });
  })());
});
