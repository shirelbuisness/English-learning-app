/* Service worker template. The build (scripts/precache-plugin.mjs) replaces the manifest
 * placeholder with the exact list of files the app needs, so every build gets a new worker. */
const MANIFEST = __PRECACHE_MANIFEST__;
const CACHE = 'ela-precache-' + MANIFEST.version;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Skips files already cached, so an interrupted installation resumes instead of restarting.
      for (const url of MANIFEST.urls) {
        if (await cache.match(url)) continue;
        const res = await fetch(url, { cache: 'reload' });
        if (!res.ok) throw new Error('Precache failed: ' + url + ' (' + res.status + ')');
        await cache.put(url, res);
      }
      // Written last: its presence means every file above was stored.
      await cache.put(
        '/precache-manifest.json',
        new Response(JSON.stringify(MANIFEST), { headers: { 'Content-Type': 'application/json' } }),
      );
      // First installation activates at once. Updates wait until the app asks (between sessions).
      if (!self.registration.active) await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('ela-precache-') && name !== CACHE) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (request.mode === 'navigate') {
        const shell = await cache.match('/index.html');
        if (shell) return shell;
        return fetch(request);
      }
      const hit = await cache.match(url.pathname);
      return hit || fetch(request);
    })(),
  );
});
