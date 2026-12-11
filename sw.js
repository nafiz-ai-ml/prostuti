const CACHE_NAME = 'prostuti-shell-v1';
const SHELL_ASSETS = [
  './',
  './index.html',
  './login.html',
  './demo.html',
  './pricing.html',
  './404.html',
  './css/style.css',
  './css/login.css',
  './css/demo.css',
  './css/pricing.css',
  './js/main.js',
  './js/demo.js',
  './js/pricing.js',
  './favicon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).catch(() => caches.match('./404.html')))
  );
});
