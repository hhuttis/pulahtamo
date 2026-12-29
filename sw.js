// Verkko ensin, jotta uudet tiedot näkyvät heti. Tallennettu versio toimii, kun verkkoa ei ole.
const TALLE = 'pulahtamo-1';
const TIEDOSTOT = ['./', 'index.html', 'Pulahtamo.html', 'manifest.webmanifest', 'kuvake-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(TALLE).then((c) => c.addAll(TIEDOSTOT)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('pulahtamo-') && n !== TALLE).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((v) => {
      if (v.ok) { const kopio = v.clone(); e.waitUntil(caches.open(TALLE).then((c) => c.put(e.request, kopio))); }
      return v;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((v) => v || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
