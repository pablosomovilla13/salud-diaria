// Permite abrir la app sin conexión. El cerebro (modelo) lo guarda WebLLM por su cuenta.
const CACHE = "lola-v7";
const BASE = ["./", "index.html", "proteccion.js", "cerebro.js", "diccionario.js", "voz-piper.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("lola-") && k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  // La app: primero internet (para recibir mejoras), si no hay, la copia guardada
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then((res) => { const c = res.clone(); caches.open(CACHE).then((k) => k.put(r, c)); return res; })
      .catch(() => caches.match(r).then((m) => m || caches.match("index.html"))));
    return;
  }
  // Librería de voz (esm.sh) y su motor: copia guardada para que Lola hable sin conexión
  if (/^(esm\.sh|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)$/.test(u.hostname)) {
    e.respondWith(caches.open(CACHE).then((k) => k.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) k.put(r, res.clone()); return res; }))));
    return;
  }
  // Letras de Google: copia guardada y se renueva por detrás
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(CACHE).then((k) => k.match(r).then((m) => {
      const red = fetch(r).then((res) => { k.put(r, res.clone()); return res; }).catch(() => m);
      return m || red;
    })));
  }
});
