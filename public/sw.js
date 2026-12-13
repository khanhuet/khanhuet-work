// Minimal service worker so the site can be installed as an app.
// Pages always come from the network; if offline, the last visited home page is shown.
const CACHE = 'kh-v1'
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/']))); self.skipWaiting() })
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return
  e.respondWith(fetch(e.request).then((r) => { if (new URL(e.request.url).pathname === '/') caches.open(CACHE).then((c) => c.put('/', r.clone())); return r }).catch(() => caches.match('/')))
})
