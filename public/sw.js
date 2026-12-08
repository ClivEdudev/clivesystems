/* Clive: the whole-site app. Pages load fresh when you're online and fall back to the last copy when you're not.
   Reja, Vaqt, Gap and Clivo keep their own workers (reja/sw.js, vaqt/sw.js, gap/sw.js, clivo/sw.js), so this one leaves their folders alone. */
var CACHE = 'clive-site-v4';
var SHELL = ['./', 'index.html', 'ecosystem.html', 'me.html', 'install.html', '404.html', 'site.webmanifest', 'favicon.svg', 'assets/img/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('clive-site-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

var BASE = new URL(self.registration.scope).pathname;
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var p = url.pathname;
  if (p.indexOf(BASE + 'reja/') === 0 || p.indexOf(BASE + 'vaqt/') === 0 || p.indexOf(BASE + 'gap/') === 0 || p.indexOf(BASE + 'clivo/') === 0 || p.indexOf('/api') === 0 || /\/sw\.js$/.test(p)) return;

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match(BASE + 'index.html'); }).then(function (hit) { return hit || caches.match(BASE); });
    }));
    return;
  }
  /* styles, scripts, images and fonts: versioned URLs, so the cached copy is right until the URL changes */
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (res.ok && (p.indexOf(BASE + 'assets/') === 0 || /\.(png|svg|webp|webmanifest)$/.test(p))) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
