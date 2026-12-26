/* Clivo service worker: the app shell opens instantly and offline; messages always come from the network */
var CACHE = 'clivo-v26';
var SHELL = ['./', '../assets/css/touch.css?v=1', '../assets/js/touch.js?v=1', 'clivo.css?v=13', 'glass.css?v=2', 'settings.js?v=5', 'i18n.js?v=3', 'i18n2.js?v=8', 'ui.js?v=4', 'voice.js?v=2', 'games.js?v=2', 'clivo-db.js?v=9', 'power.js?v=6', 'call.js?v=1', 'clivo.js?v=19', '../hisob/tasks.js?v=1', '../assets/js/vendor/supabase.js?v=2120', '../assets/js/cidsync.js?v=20', 'icon.svg', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('clivo-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  if (url.pathname.indexOf('/api') === 0) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', cp); }); return r; }).catch(function () { return caches.match('index.html').then(function (h) { return h || caches.match('./'); }); })); return; }
  e.respondWith(caches.match(req).then(function (m) { var net = fetch(req).then(function (r) { if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return r; }).catch(function () { return m; }); return m || net; }));
});
self.addEventListener('notificationclick', function (e) { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (cs) { for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf('/clivo/') >= 0) return cs[i].focus(); return self.clients.openWindow('./'); })); });
