// Cambia el número de versión cuando modifiques recibo.html o logo.png
const CACHE = "recibo-v3";
const ARCHIVOS = ["./recibo.html", "./reciboW.html", "./logo.png"];

self.addEventListener("install", e => {
  // Cada archivo se guarda por separado: si falta logo.png, no se cancela la instalación
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(ARCHIVOS.map(a => c.add(a).catch(() => {})))
    )
  );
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

// Primero la red (versión más nueva); sin internet, usa lo guardado
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // lo externo no se intercepta

  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r && r.ok) {
          const copia = r.clone();
          caches.open(CACHE).then(c => c.put(url.origin + url.pathname, copia));
        }
        return r;
      })
      .catch(() => caches.match(url.origin + url.pathname, { ignoreSearch: true }))
  );
});
