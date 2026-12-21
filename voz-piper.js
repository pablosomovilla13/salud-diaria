// Voces libres (Piper · Sharvard) que funcionan dentro del móvil, sin enviar nada a internet.
// Lola = Sharvard mujer · Corazón = Sharvard hombre · Gotita, Pastillín y Terroncito = voz de niño
// (Sharvard mujer con el tono subido: se reproduce más agudo y se genera más lenta, así la velocidad no cambia).
// Se descarga una vez (~60 MB) en segundo plano; mientras tanto, y si algo falla, habla la voz del móvil.
const VOZ_ID = "es_ES-sharvard-medium";
const PERFIL = {
  lola:    { sp: 1, tono: 1 },
  corazon: { sp: 0, tono: 1 },
  gota:     { sp: 1, tono: 1.36 },  // niña pequeña, la más aguda
  pastilla: { sp: 1, tono: 1.27 },  // niño travieso
  azucar:   { sp: 1, tono: 1.18 },  // niño, el más grave de los tres
};
const B = "https://esm.sh/@diffusionstudio/vits-web@1.0.3/es2022/";

let lib = null, audio = null, turno = 0;
const V = (window.vozPiper = { listo: false, puede: (k) => V.listo && k in PERFIL });

// La librería fija siempre el hablante 0 y la velocidad: se carga una copia que deja elegirlos.
async function cargar() {
  let src = await fetch(B + "vits-web.mjs").then((r) => r.text());
  const a = "s=0,l=m.audio", b = "p=m.inference.length_scale";
  if (!src.includes(a) || !src.includes(b)) throw new Error("librería cambiada");
  src = src.replace(a, "s=e.speakerId??0,l=m.audio").replace(b, "p=e.lengthScale??m.inference.length_scale")
    .replace(/(import\(|from\s*)"\.\//g, '$1"' + B).replace(/(import\(|from\s*)"\//g, '$1"https://esm.sh/');
  return import(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
}

async function preparar() {
  try {
    lib = await cargar();
    // Descarga (o lee la copia guardada) y comprueba que genera audio de verdad
    await lib.predict({ text: "Hola.", voiceId: VOZ_ID, speakerId: 1 });
    V.listo = true;
  } catch (e) { console.warn("Voz Piper no disponible:", e?.message || e); }
}

const genera = (text, k, despacio) => {
  const p = PERFIL[k];
  return lib.predict({ text, voiceId: VOZ_ID, speakerId: p.sp, lengthScale: (despacio ? 1.07 : 0.97) * p.tono });
};

function suena(wav, mio, tono) {
  return new Promise((ok) => {
    if (mio !== turno) return ok();
    const url = URL.createObjectURL(wav);
    audio = new Audio(url);
    audio.preservesPitch = false; audio.mozPreservesPitch = false; audio.webkitPreservesPitch = false;
    audio.playbackRate = tono || 1;
    const fin = () => { URL.revokeObjectURL(url); ok(); };
    audio.onended = fin; audio.onerror = fin;
    audio.play().catch(fin);
  });
}

// Fluidez: la primera frase sale enseguida; el resto se genera de una vez mientras suena,
// para que la entonación y las pausas entre frases sean naturales y sin cortes.
V.hablar = async function (frases, k, despacio) {
  const mio = ++turno; V.parar(true);
  const tono = PERFIL[k].tono;
  // Primera frase sola (sale antes); después, de dos en dos (entonación más natural)
  const trozos = [frases[0]];
  for (let i = 1; i < frases.length; i += 2) trozos.push(frases.slice(i, i + 2).join(" "));
  // Se preparan todos seguidos, sin esperar a que termine de sonar el anterior
  const listos = [];
  let cadena = Promise.resolve();
  for (const t of trozos) {
    cadena = cadena.then(() => (mio === turno ? genera(t, k, despacio) : null));
    listos.push(cadena);
  }
  for (const p of listos) {
    const wav = await p;
    if (mio !== turno || !wav) return;
    await suena(wav, mio, tono);
  }
};
V.parar = function (interno) { if (!interno) turno++; try { audio?.pause(); } catch {} };

// Empieza a preparar la voz cuando la app ya está abierta
if (document.readyState === "complete") setTimeout(preparar, 1500);
else addEventListener("load", () => setTimeout(preparar, 1500));
