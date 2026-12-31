// Saves the tabs app on the phone so it opens with no connection.
const NAME = 'guitar-tabs-v1';
const FILES = ['tabs.html', 'tabs-icon.png'];
const URLS = FILES.map(f => new URL(f, self.location).href);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME)
    .then(c => c.addAll(URLS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('guitar-tabs-') && k !== NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Open from the saved copy, and refresh that copy in the background when online.
self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !URLS.includes(url)) return;
  e.respondWith(caches.open(NAME).then(async c => {
    const hit = await c.match(url);
    const net = fetch(e.request).then(async r => { if (r.ok) await c.put(url, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
