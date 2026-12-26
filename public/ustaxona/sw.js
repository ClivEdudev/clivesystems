/* Ustaxona service worker: the whole workshop works offline */
var CACHE = 'ustaxona-v7';
var SHELL = ['./', 'ux.css?v=1', 'glass.css?v=1', 'words.js?v=3', 'orders.js?v=2', 'editor.js?v=2', 'mirror.js?v=4', 'app.js?v=2', '../assets/css/touch.css?v=1', '../assets/js/touch.js?v=1', '../assets/js/cidsync.js?v=20', '../assets/js/clivolink.js?v=3', 'icon.svg', 'icon-192.png', 'manifest.webmanifest'].concat(['choynak', 'non', 'lola', 'atirgul', 'guldasta', 'romashka', 'registon', 'guramir', 'shohizinda', 'bibixonim', 'rasadxona', 'siyob', 'qahva'].map(function (n) { return 'img/' + n + '.svg'; }));
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('ustaxona-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return; var url = new URL(req.url);
  if (url.pathname.indexOf('/api') === 0 || /supabase/.test(url.hostname)) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', cp); }); return r; }).catch(function () { return caches.match('index.html').then(function (h) { return h || caches.match('./'); }); })); return; }
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(caches.match(req).then(function (m) { var net = fetch(req).then(function (r) { if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return r; }).catch(function () { return m; }); return m || net; }));
});
