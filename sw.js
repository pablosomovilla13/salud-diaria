// Permite abrir la app sin conexión (la app entera ocupa muy poco).
const CACHE = "lola-v30";
const VOZ = Array.from({length:91},(_,i)=>"voz-lola/"+String(i+1).padStart(2,"0")+".mp3").concat(Array.from({length:111},(_,i)=>"voz-lola/n"+String(i+1).padStart(2,"0")+".mp3"),Array.from({length:52},(_,i)=>"voz-lola/h"+String(i+1).padStart(2,"0")+".mp3"),["c01","c02","c03","c04","c05","c06","g01","g02","g03","a01","a02","a03","p01","p02","p03","p04","p05"].map(n=>"voz-lola/"+n+".mp3"));
const PELO = ["lola","corazon","gota","azucar","pastilla","hoja","b-nar","b-roj","b-azu","b-ama","b-ver"].map(n=>"munecos/"+n+".webp");
const BASE = ["./", "index.html", "proteccion.js", "voz-lola.js", "letras/baloo2.woff2", "letras/nunito.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-mask-192.png", "icon-mask-512.png", "apple-touch-icon.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE.concat(PELO,VOZ))).then(()=>self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  // Borra las copias antiguas (también las voces y el dictado que ya no se usan, para liberar espacio)
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^lola-v[0-9]+/.test(k) && k !== CACHE).map((k) => caches.delete(k)))));
  e.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  // Solo se atiende a los archivos de la app: nada de otras webs
  if (r.method !== "GET" || u.origin !== location.origin) return;
  // Primero internet (para recibir mejoras); si no hay, la copia guardada
  e.respondWith(fetch(r, { cache: "no-cache" }).then((res) => { if (res.status !== 200 || u.search) return res; const c = res.clone(); e.waitUntil(caches.open(CACHE).then((k) => k.put(r, c))); return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || (r.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
