/* The Long Cure — service worker: caches the whole game so it runs with no network once installed. */
var CACHE = 'longcure-v103';
var FILES = ['./', 'index.html', 'style.css', 'data.js', 'tech.js', 'therapies.js', 'text_a.js', 'text_b.js', 'text_c.js', 'text_d.js',
  'text_e.js', 'collab.js', 'refs.js', 'notebook.js', 'wiki.html', 'wiki.js', 'wiki.css', 'balance.js', 'engine.js', 'ui.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Network first, so an installed app always runs the latest version when online; the cache is the fallback offline, or when
// the network is slower than NET_WAIT. Requests skip the browser's HTTP cache, which would otherwise serve stale files.
var NET_WAIT = 4000;
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var same = new URL(e.request.url).origin === self.location.origin;
  if (!same) return;   // external links (NHS, donate) go straight to the network
  e.respondWith(new Promise(function (resolve) {
    var done = false;
    function give(r) { if (!done && r) { done = true; resolve(r); } }
    var timer = setTimeout(function () { caches.match(e.request, { ignoreSearch: true }).then(give); }, NET_WAIT);
    fetch(e.request, { cache: 'no-cache' }).then(function (res) {
      clearTimeout(timer);
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      give(res);
    }).catch(function () {
      clearTimeout(timer);
      caches.match(e.request, { ignoreSearch: true }).then(function (hit) { give(hit || Response.error()); });
    });
  }));
});
self.addEventListener('message', function (e) { if (e.data === 'skip-waiting') self.skipWaiting(); });
