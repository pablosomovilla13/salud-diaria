// «Cerebro» opcional de Lola: un modelo de lenguaje pequeño y abierto (Qwen2.5 0.5B)
// que funciona DENTRO del móvil con WebLLM. Solo traduce una frase rara a una frase
// que la app ya entiende. Nunca habla con la persona ni da consejos: lo que dice Lola
// son siempre las frases fijas de la app, y antes de guardar pregunta «¿es correcto?».
const MODELO = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
// Versión fija: si la librería cambia en internet, la app no lo nota (y nadie puede colar otra)
const WEBLLM = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm";
const $ = (i) => document.getElementById(i);

// Instrucciones cortas + respuesta CERRADA (JSON con opciones fijas): más rápido y no puede salirse del formato
const INSTRUCCIONES = "Clasifica lo que dice una persona mayor. tipo: tension (2 números), pulso, oxigeno, azucar, insulina (unidades), tomado (pastillas ya tomadas; franja), toca (pregunta qué pastillas le tocan) o nada (cualquier otra cosa, o si falta el número exacto). Copia solo números que haya dicho.";
const EJEMPLOS = [
  ["me tomé lo de después de cenar", {tipo:"tomado",franja:"noche"}],
  ["el cacharro del dedo pone 95", {tipo:"oxigeno",a:95}],
  ["el azúcar me ha dado ciento y pico", {tipo:"nada"}],
  ["me encuentro regular", {tipo:"nada"}],
];
const ESQUEMA = JSON.stringify({type:"object",properties:{tipo:{type:"string",enum:["tension","pulso","oxigeno","azucar","insulina","tomado","toca","nada"]},a:{type:"integer"},b:{type:"integer"},franja:{type:"string",enum:["manana","tarde","noche","todas"]}},required:["tipo"]});
function aFrase(j){
  if(!j||typeof j!=="object")return null;
  const {tipo,a,b,franja}=j;
  if(tipo==="tension"&&a&&b)return "tensión "+Math.max(a,b)+" con "+Math.min(a,b);
  if(tipo==="pulso"&&a)return "pulso "+a;
  if(tipo==="oxigeno"&&a)return "oxígeno "+a;
  if(tipo==="azucar"&&a)return "azúcar "+a;
  if(tipo==="insulina"&&a)return "me he pinchado "+a+" unidades";
  if(tipo==="tomado")return franja==="todas"?"me he tomado todas":franja?"me he tomado las de la "+{manana:"mañana",tarde:"tarde",noche:"noche"}[franja]:null;
  if(tipo==="toca")return "qué me toca";
  return null;
}

const FORMATOS = [
  /^tensión \d{2,3} con \d{2,3}$/, /^pulso \d{2,3}$/, /^oxígeno \d{2,3}$/, /^azúcar \d{2,3}$/,
  /^me he pinchado \d{1,3} unidades$/, /^me he tomado las de la (mañana|tarde|noche)$/,
  /^me he tomado todas$/, /^qué me toca$/,
];

let motor = null, webllm = null;
const C = (window.cerebro = { listo: false, cargando: false });

async function compatible() {
  try { return !!(navigator.gpu && (await navigator.gpu.requestAdapter())); } catch { return false; }
}

// Comprueba la respuesta: formato permitido y ningún número que la persona no haya dicho
function valida(salida, original) {
  let f = String(salida || "").trim().split("\n")[0].replace(/[«»".]/g, "").trim().toLowerCase();
  f = f.replace(/^tension/, "tensión").replace(/^oxigeno/, "oxígeno").replace(/^azucar/, "azúcar").replace(/manana$/, "mañana");
  if (!f || f === "nada" || !FORMATOS.some((r) => r.test(f))) return null;
  // La frase original tiene que hablar de lo mismo: si no, se descarta (evita «me encuentro mareada» → pastillas)
  const o = original.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const TEMA = [
    [/^tensión/, /tension|presion|aparato|maquina|brazo/], [/^pulso/, /puls|latid|corazon/],
    [/^oxígeno/, /oxig|dedo|satur|pinza/], [/^azúcar/, /azucar|gluc|diabet|tira/],
    [/^me he pinchado/, /insulin|pinch|unidad|puesto/], [/^me he tomado/, /tom|pastill|medic|comprimid|capsul/],
    [/^qué me toca/, /toca|tomar|queda|falta|pastill/],
  ];
  const t = TEMA.find(([a]) => a.test(f));
  if (!t || !t[1].test(o)) return null;
  if (/\b(no|nunca|ayer|anoche|quizas)\b/.test(o)||/[¿?]/.test(o)) return null;
  if ((original.match(/\d+/g)||[]).join(",") !== (f.match(/\d+/g)||[]).join(",")) return null;
  if (f.startsWith("me he tomado") && !/\b(tome|tomado|tragado|tomeis)\b/.test(o))return null;
  const dichos = new Set(original.match(/\d+/g) || []);
  if ((f.match(/\d+/g) || []).some((n) => !dichos.has(n))) return null;
  return f;
}

C.traducir = async function (texto) {
  const rapido = window.diccionarioLola?.(texto);   // primero el diccionario: instantáneo
  if (rapido) return rapido;
  if (!C.listo || !motor) return null;
  const mensajes = [{ role: "system", content: INSTRUCCIONES }];
  for (const [a, b] of EJEMPLOS) mensajes.push({ role: "user", content: a }, { role: "assistant", content: JSON.stringify(b) });
  mensajes.push({ role: "user", content: texto.slice(0, 200) });
  let reloj, r;
  try { r = await Promise.race([
    motor.chat.completions.create({ messages: mensajes, temperature: 0, max_tokens: 30, response_format: { type: "json_object", schema: ESQUEMA } }),
    new Promise((_, ko) => reloj=setTimeout(() => { try { motor.interruptGenerate(); } catch {} ko(new Error("tarda")); }, 15000)),
  ]); } finally {clearTimeout(reloj)}
  let j = null; try { j = JSON.parse(r?.choices?.[0]?.message?.content || ""); } catch {}
  return valida(aFrase(j), texto);
};

function estado(t) { const e = $("cerebroEstado"); if (e) e.textContent = t; }
function barra(p) { const b = $("cerebroBarra"); if (b) b.style.width = Math.round((p || 0) * 100) + "%"; }

async function activar() {
  if (C.cargando || C.listo) return;
  C.cargando = true; $("cerebroBtn").disabled = true; $("cerebroProg").hidden = false;
  estado("Preparando… la primera vez tarda unos minutos.");
  try {
    webllm = webllm || (await import(WEBLLM));
    motor = await webllm.CreateMLCEngine(MODELO, {
      initProgressCallback: (p) => { barra(p.progress); estado("Descargando y preparando: " + Math.round((p.progress || 0) * 100) + " %"); },
    });
    C.listo = true; localStorage.setItem("sd_cerebro", "si");
    estado("✓ Activado. Lola ya entiende frases más raras.");
    $("cerebroBtn").textContent = "✓ Activado"; $("cerebroQuitar").hidden = false; $("cerebroProg").hidden = true;
  } catch (e) {
    localStorage.removeItem("sd_cerebro");
    estado("No se ha podido activar en este móvil (puede que no tenga memoria o conexión suficientes). Lola sigue funcionando igual.");
    $("cerebroBtn").disabled = false; $("cerebroProg").hidden = true;
  } finally { C.cargando = false; }
}

async function quitar() {
  try {
    webllm = webllm || (await import(WEBLLM));
    await motor?.unload?.(); motor = null; C.listo = false;
    await webllm.deleteModelAllInfoInCache(MODELO);
  } catch {}
  localStorage.removeItem("sd_cerebro");
  $("cerebroBtn").textContent = "Descargar y activar"; $("cerebroBtn").disabled = false; $("cerebroQuitar").hidden = true;
  estado("Quitado. Se ha liberado el espacio.");
}

(async () => {
  const btn = $("cerebroBtn"); if (!btn) return;
  if (!(await compatible())) {
    btn.disabled = true; btn.textContent = "No disponible en este móvil";
    estado("Este móvil no puede usarla. No pasa nada: Lola funciona igual que siempre.");
    return;
  }
  btn.addEventListener("click", activar);
  $("cerebroQuitar").addEventListener("click", quitar);
  // Si ya se activó antes, se vuelve a cargar sola (sin descargar de nuevo)
  if (localStorage.getItem("sd_cerebro") === "si") activar();
})();
