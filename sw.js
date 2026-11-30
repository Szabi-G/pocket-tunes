// Network first so updates show up; falls back to the cached copy offline. Songs live in IndexedDB, not here.
const C = 'pocket-tunes';
self.oninstall = e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'tags.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'])).then(() => self.skipWaiting()));
self.onactivate = e => e.waitUntil(self.clients.claim());
self.onfetch = e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
};
