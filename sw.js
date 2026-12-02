const CACHE = 'mdy-v6';
const FILES = ['./','./index.html','./about.html','./shop.html','./packaging.html','./findus.html','./business.html','./checkout.html','./event.html','./style.css','./app.js','./manifest.json','./logo.png','./cushion.jpg','./ceo.jpg','./box_closed.jpg','./box_open.jpg','./qr.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && r.type === 'basic') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});
