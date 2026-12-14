// Service worker: guarda la app en el PC para que abra sin internet.
// Responde primero desde la caché. Al publicar, herramientas/publicar.sh cambia
// VERSION por una huella de los archivos: así el navegador baja la versión nueva.
const VERSION = 'textos-05739d1b3798';

// Todo lo que necesita la app (la Biblia no: la importa cada PC y vive en IndexedDB).
const ARCHIVOS = [
  './',
  './css/app.css',
  './css/fuentes.css',
  './css/pantalla.css',
  './fonts/AtkinsonHyperlegible-400.woff2',
  './fonts/AtkinsonHyperlegible-700.woff2',
  './fonts/CourierPrime-400.woff2',
  './fonts/CourierPrime-700.woff2',
  './fonts/Literata-Italic.woff2',
  './fonts/Literata.woff2',
  './fonts/OFL.txt',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './index.html',
  './js/almacen.js',
  './js/app.js',
  './js/canal.js',
  './js/citas.js',
  './js/diapositiva.js',
  './js/envivo.js',
  './js/epub.js',
  './js/lista.js',
  './js/pantalla.js',
  './js/zip.js',
  './manifest.webmanifest',
  './pantalla.html',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((nombres) => Promise.all(nombres.filter((n) => n !== VERSION).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((guardado) => guardado ?? fetch(e.request)));
});
