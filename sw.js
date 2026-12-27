// Service Worker limpiador de cachés legadas - JC PATH LAB
const CLEAN_TAG = 'jcpathlab-clean-20261227-f16';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.pathname.startsWith('/ARCHIVO-DE-REPORTES')) return;
  event.respondWith(fetch(event.request));
});
