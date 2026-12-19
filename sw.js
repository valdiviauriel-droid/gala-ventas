/* Guarda la app en el equipo para que abra sin internet.
   Con internet siempre carga la versión más reciente; sin internet usa la guardada.
   Al cambiar archivos, sube el número de VERSION. */
const VERSION = 'gala-v12';
const ARCHIVOS = ['./', 'index.html', 'config.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'jspdf.min.js', 'jspdf-autotable.min.js', 'logo-pdf.jpg'];

self.addEventListener('install', e => {
  // cache:'reload' evita guardar una copia vieja que el navegador tuviera en memoria
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Google Apps Script va directo a internet
  e.respondWith(
    // Primero internet (versión más nueva); si no hay conexión, la copia guardada
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })
      .then(g => g || c.match('index.html'))))
  );
});
