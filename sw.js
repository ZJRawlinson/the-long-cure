/* The Long Cure — service worker: caches the whole game so it runs with no network once installed. */
var CACHE = 'longcure-v29';
var FILES = ['./', 'index.html', 'style.css', 'data.js', 'tech.js', 'therapies.js', 'text_a.js', 'text_b.js', 'text_c.js', 'text_d.js',
  'text_e.js', 'collab.js', 'notebook.js', 'wiki.html', 'wiki.js', 'wiki.css', 'balance.js', 'engine.js', 'ui.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Cache first, then network; a successful network response refreshes the cache for next time.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
