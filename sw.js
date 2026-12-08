// Service worker: la app abre sin conexión. Cambiá VERSION cuando subas una versión nueva.
const VERSION = 'planilla-v28';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // lo de otros sitios (Google, etc.) no se toca
  if (r.mode === 'navigate'){                                         // la página: con señal, siempre la más nueva; sin señal, la guardada
    e.respondWith(fetch(r).then(x => { const cp = x.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); return x; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => { const cp = x.clone(); caches.open(VERSION).then(c => c.put(r, cp)); return x; })));
});
