/* Aras Grill App – Offline-Speicher.
   Bei jeder Änderung an der App: VERSION um 1 erhöhen, dann holen sich alle Handys die neue Fassung. */
var VERSION = 'aras-app-v15';
var GRUND = [
  '/app/', '/app/index.html', '/app/manifest.webmanifest', '/app/logo.svg',
  '/app/icons/icon-180.png', '/app/icons/icon-192.png', '/app/icons/icon-512.png',
  '/speisekarte/',
  '/kunden/fonts/outfit-latin-400-normal.woff2', '/kunden/fonts/outfit-latin-500-normal.woff2',
  '/kunden/fonts/outfit-latin-700-normal.woff2', '/kunden/fonts/outfit-latin-800-normal.woff2',
  '/img/doener-tasche-klein.webp', '/img/pizza-doener-klein.webp', '/img/duerum-klein.webp',
  '/img/lahmacun-klein.webp', '/img/doener-box-klein.webp', '/favicon-32.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(GRUND); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Treuekarte immer live (Stempel müssen aktuell sein)
  if (url.pathname.indexOf('/kunden/') === 0 && url.pathname.indexOf('/kunden/fonts/') !== 0) return;

  // Seiten & Speisekarte: erst Internet (aktuelle Preise), ohne Netz aus dem Speicher
  if (req.mode === 'navigate' || url.pathname === '/speisekarte/' || url.pathname === '/app/') {
    e.respondWith(fetch(req).then(function (res) {
      var kopie = res.clone();
      caches.open(VERSION).then(function (c) { c.put(req, kopie); });
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('/app/'); });
    }));
    return;
  }

  // Bilder, Schrift, Icons: aus dem Speicher, im Hintergrund auffrischen
  e.respondWith(caches.match(req).then(function (treffer) {
    var netz = fetch(req).then(function (res) {
      if (res.ok) { var kopie = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, kopie); }); }
      return res;
    }).catch(function () { return treffer; });
    return treffer || netz;
  }));
});
