/* Lisan AI — service worker for the hosted (https) copy, so the app itself opens offline. */
const CACHE = 'lisan-app-v2';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./lisan-ai.html']).then(() => Promise.all(['./manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'].map(f => c.add(f).catch(() => {}))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lisan-app-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// network first for the page so updates arrive; cached copy when offline. Models are cached by their own libraries.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
