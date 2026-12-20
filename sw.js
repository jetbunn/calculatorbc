var CACHE = 'struk-auto-v1';

var FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(FILES);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (key) {
          return key.startsWith('struk-') && key !== CACHE;
        }).map(function (key) {
          return caches.delete(key);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;

  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    (async function () {
      var cache = await caches.open(CACHE);
      var isPage = e.request.mode === 'navigate';
      var key = isPage ? 'index.html' : e.request;

      try {
        var response = await fetch(e.request, {
          cache: 'no-store'
        });

        if (response.ok) {
          await cache.put(key, response.clone())
            .catch(function () {});
          return response;
        }

        return (await cache.match(key)) || response;
      } catch (error) {
        return (await cache.match(key)) || Response.error();
      }
    })()
  );
});
