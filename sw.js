// Sube la versión cada vez que cambies recibo.html para forzar la actualización
const CACHE = "recibo-v1";
const ARCHIVOS = ["./recibo.html", "./sw.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // ignoreSearch: recibo.html?id=5&total=10 sirve el mismo archivo en caché
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      if (hit) {
        // Actualiza en segundo plano si hay conexión
        fetch(e.request).then(r => {
          if (r && r.ok) caches.open(CACHE).then(c => c.put(e.request.url.split("?")[0], r));
        }).catch(() => {});
        return hit;
      }
      return fetch(e.request);
    })
  );
});
