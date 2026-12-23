// Permite abrir la app sin conexión (la app entera ocupa muy poco).
const CACHE = "lola-v28";
const VOZ = Array.from({length:91},(_,i)=>"voz-lola/"+String(i+1).padStart(2,"0")+".mp3").concat(Array.from({length:111},(_,i)=>"voz-lola/n"+String(i+1).padStart(2,"0")+".mp3"),Array.from({length:52},(_,i)=>"voz-lola/h"+String(i+1).padStart(2,"0")+".mp3"),["c01","c02","c03","c04","c05","c06","g01","g02","g03","a01","a02","a03","p01","p02","p03","p04","p05"].map(n=>"voz-lola/"+n+".mp3"));
const PELO = ["lola","corazon","gota","azucar","pastilla","hoja","b-nar","b-roj","b-azu","b-ama","b-ver"].map(n=>"munecos/"+n+".webp");
const BASE = ["./", "index.html", "proteccion.js", "diccionario.js", "voz-lola.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE.concat(PELO,VOZ))).then(()=>self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  // Borra las copias antiguas (también las voces y el dictado que ya no se usan, para liberar espacio)
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^lola-v[0-9]+/.test(k) && k !== CACHE).map((k) => caches.delete(k)))));
  e.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  // La app: primero internet (para recibir mejoras); si no hay, la copia guardada
  if (u.origin === location.origin) {
    e.respondWith(fetch(r, { cache: "no-cache" }).then((res) => { if(!res.ok)return res; const c = res.clone(); caches.open(CACHE).then((k) => k.put(r, c)); return res; })
      .catch(() => caches.match(r).then((m) => m || caches.match("index.html"))));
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
