// Saves the app on the phone so it opens with no connection.
const NAME = 'interval-timer-v1';
const FILES = ['./', 'index.html', 'icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('interval-timer-') && k !== NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Open from the saved copy, and refresh that copy in the background when online.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(NAME).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) return c.put(e.request, r.clone()).then(() => r); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
