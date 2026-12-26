/* Gap service worker: the app and its course work offline; c-ID sync goes straight to the network */
var CACHE = 'gap-v13';
var SHELL = ['./', '../assets/css/touch.css?v=1', '../assets/js/touch.js?v=1', 'gap.css?v=4', 'glass.css?v=1', 'content.js?v=3', 'gap.js?v=4', 'icon.svg', 'icon-192.png', 'manifest.webmanifest', '../assets/js/cidsync.js?v=20'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('gap-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.pathname.indexOf('/api') === 0) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', cp); }); return r; }).catch(function () { return caches.match('index.html').then(function (h) { return h || caches.match('./'); }); })); return; }
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(function (m) { var net = fetch(req).then(function (r) { if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return r; }).catch(function () { return m; }); return m || net; }));
  }
});
