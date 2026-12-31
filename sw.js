// Cambia VERSION cada vez que subas cambios, así el celular baja la nueva versión
const VERSION = "libreta-v5";
const FILES = ["./", "./index.html", "./verano.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png","./fonts/manrope-latin-400-normal.woff2","./fonts/manrope-latin-600-normal.woff2","./fonts/manrope-latin-800-normal.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.filter(f => !f.includes("fonts/"))).then(() => Promise.allSettled(FILES.filter(f => f.includes("fonts/")).map(f => c.add(f))))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero lo guardado (abre al instante y sin internet), y por detrás actualiza
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const net = fetch(e.request).then(res => {
        if (res && res.ok) cache.put(e.request, res.clone());
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
