// Pliki aplikacji działają offline, a nowe wersje pobierają się w tle.
const C = 'rytm-6',
  F = [
    './',
    'index.html',
    'app.css',
    'js/data.js',
    'js/00-core.js',
    'js/01-store.js',
    'js/02-sheet.js',
    'js/03-sky.js',
    'js/04-views.js',
    'js/05-progress.js',
    'js/06-food.js',
    'js/07-plan.js',
    'js/08-training.js',
    'js/09-files.js',
    'js/10-actions.js',
    'js/11-setup.js',
    'js/12-main.js',
    'manifest.webmanifest',
    'vendor/zxing.min.js',
    'fonts/sans.woff2',
    'fonts/sans-ext.woff2',
    'icons/icon-180.png',
    'icons/icon-192.png',
    'icons/icon-512.png',
  ];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(C)
      .then((c) => c.addAll(F))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) =>
        Promise.all(k.filter((x) => x.startsWith('rytm-') && x !== C).map((x) => caches.delete(x))),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    caches.open(C).then(async (c) => {
      const hit = await c.match(e.request, { ignoreSearch: true }),
        net = fetch(e.request, { cache: 'no-cache' }).then((r) => {
          if (r.ok) c.put(e.request, r.clone());
          return r;
        });
      if (hit) {
        e.waitUntil(net.catch(() => {}));
        return hit;
      }
      return net.catch(() => (e.request.mode === 'navigate' ? c.match('./') : Response.error()));
    }),
  );
});
