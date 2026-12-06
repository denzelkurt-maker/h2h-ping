/* Service worker H2H ping, version 2 du 06/12/2026.
   Page et fichiers de l'appli en « réseau d'abord » SANS cache du navigateur : chaque ouverture demande à GitHub
   la dernière version (revalidation, peu de données si rien n'a changé). Copie gardée pour l'usage hors ligne.
   Les appels au script Google ne passent pas par ici (autre origine). */
var NOM = 'h2h-ping-v2';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NOM).then(function (c) { return c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icone-192.png']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== NOM; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var page = e.request.mode === 'navigate' || /\/$|\.html$|\.webmanifest$|\.js$/.test(u.pathname);
  // Page, manifeste et scripts : on ignore le cache du navigateur (revalidation auprès de GitHub à chaque fois)
  var req = page ? fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request);
  e.respondWith(req.then(function (r) {
    if (r && r.ok) { var c = r.clone(); caches.open(NOM).then(function (ca) { ca.put(e.request, c); }); }
    return r;
  }).catch(function () {
    return caches.match(e.request).then(function (m) { return m || caches.match('index.html'); });
  }));
});
