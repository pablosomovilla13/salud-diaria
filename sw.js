// Permite abrir la app sin conexión. El cerebro (modelo) lo guarda WebLLM por su cuenta.
const CACHE = "lola-v9";
const BASE = ["vosk-local.js","dictado-creditos.txt","modeloES-0.bin","modeloES-1.bin","modeloES-2.bin","modeloES-3.bin","modeloES-4.bin","./", "index.html", "proteccion.js", "cerebro.js", "diccionario.js", "voz-piper.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^lola-v[0-9]+$/.test(k) && k !== CACHE).map((k) => caches.delete(k)))));
  e.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  // La app: primero internet (para recibir mejoras), si no hay, la copia guardada
  if (u.origin === location.origin && /\/(vosk-local\.js|modeloES-[0-4]\.bin)$/.test(u.pathname)) {
    e.respondWith(caches.open(CACHE).then(async c=>{
      const hit=await c.match(r);if(hit)return hit;
      const res=await fetch(r);if(res.ok)await c.put(r,res.clone());return res;
    }));return;
  }
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then((res) => { if(!res.ok)return res; const c = res.clone(); caches.open(CACHE).then((k) => k.put(r, c)); return res; })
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
