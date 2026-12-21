// Diccionario de frases de Lola: entiende al instante maneras de hablar habituales
// («el cacharro del dedo», «la de la comida», «me he chutado 8 de la pluma»…) y las convierte
// en una frase que la app ya sabe apuntar. Regla de oro: ante la duda, null (Lola dirá que no
// ha entendido). Nunca inventa, calcula ni redondea un número: solo usa las cifras dichas.
(function (raiz) {
  const sin = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  const PERIODOS = { manana: /desayun|manana|levant|ayunas|madrugada/, tarde: /comida|comer|almuerz|mediodia|medio dia|tarde|merienda/, noche: /cena|noche|dormir|acostar/ };
  const RANGO = { pulso: [25, 220], "oxígeno": [50, 100], "azúcar": [20, 600], insulina: [1, 100] };

  function diccionario(texto) {
    let t = sin(texto);
    if (/\d[.,]\d/.test(t)) return null;                                          // decimales («1,20»): ambiguo
    t = t.replace(/(\d+) sobre (\d+)/g, "$1 con $2");                             // «140 sobre 90» = tensión
    // 1. Cosas que NO se apuntan aunque se parezcan
    if (/y pico|mas o menos|aproximad|alrededor|rondando|rondara|andara|tendre|sobre (los )?\d|\b(unos|unas|como|casi|entre) \d|(mas|menos) de \d|por (debajo|encima)|creo|me parece/.test(t)) return null; // valor aproximado o dudoso
    if (/\b(ayer|anoche|tenia|la semana pasada|el otro dia)\b/.test(t)) return null;                    // no es de ahora
    if (/\bmi (marido|mujer|esposo|esposa|hij[oa]|niet[oa]|vecin[oa]|herman[oa]|madre|padre|amig[oa]|cunad[oa]|suegr[oa]|nuera|yerno)\b/.test(t)) return null; // es de otra persona
    if (/es (normal|buen[ao]|mucho|poco|alt[ao]|baj[ao])|esta bien|deberia|tengo que tener|tiene que (estar|tener)|cuant|\bverdad\b|\bmedic[oa]\b|enfermer|analisis|tiras|\banos\b|loteria|premio|bingo|vacuna/.test(t)) return null; // preguntas, citas, edad…
    if (/olvid|\bno me (he|la|las|lo)\b|no se si|no me acuerdo|\bvoy a\b|comprar|he comprado|quedado sin/.test(t)) return null; // no tomado / no hecho

    // 2. Preguntas por las pastillas pendientes
    if (/que me toca\b|(cual(es)?|que) me tocan?\b|que (pastillas?|medicacion|medicinas?) me (tocan?|quedan?|faltan?)|(que|cual(es)?) (me )?(tengo|debo) que tomar|que me (queda|falta)n?|me (queda|falta)n? (alguna|algo)|me toca (alguna|algo)|hay algo que tomar|tengo que tomar algo/.test(t)) return "qué me toca";
    if (/tengo que|tendria que|hay que/.test(t)) return null;                          // algo por hacer, no hecho

    // 3. Mediciones. Las horas («a las 9») no cuentan como cifra.
    const n = (t.replace(/\b(a|de) las \d+( y (media|cuarto))?/g, " ").match(/\d+/g) || []).map(Number);
    const tipos = [];                                                                 // lo que la persona nombra
    if (/tension|presion|de arriba|de abajo|maxima|minima|de alta|de baja|alta \d|baja \d|brazo/.test(t)) tipos.push("tensión");
    if (/pulsacion|\bpulso\b|latid|corazon (me )?(va |late |esta )?(a|en) \d/.test(t)) tipos.push("pulso");
    if (/oxig|satur/.test(t)) tipos.push("oxígeno");
    if (/azu[cq]|gluc|diabet/.test(t)) tipos.push("azúcar");
    if (/insulin|unidades|pluma/.test(t)) tipos.push("insulina");
    let tipo = null;
    if (n.length === 2 && tipos.length === 1 && tipos[0] === "tensión") tipo = "tensión";
    else if (n.length === 1) {
      const uno = tipos.filter((x) => x !== "tensión");                              // con una cifra no es tensión
      if (uno.length === 1) tipo = uno[0];
      else if (!tipos.length && /oxim|dedo|pinza/.test(t)) tipo = "oxígeno";         // aparato del dedo sin más
      else if (!tipos.length && /me (he )?(pinch|inyect|chut|puesto|metido)|me puse/.test(t)) tipo = "insulina";
    }
    if (tipo === "tensión") {
      const a = Math.max(...n), b = Math.min(...n);
      if (a < 70 || a > 260 || b < 30 || b > 160 || a === b) return null;            // cifras imposibles: mejor preguntar
      return "tensión " + a + " con " + b;
    }
    if (tipo) {
      const v = n[0], [lo, hi] = RANGO[tipo];
      if (v < lo || v > hi) return null;
      return tipo === "insulina" ? "me he pinchado " + v + " unidades" : tipo + " " + v;
    }
    if (n.length && tipos.length && !/tomad|tome/.test(t)) return null;                                       // cifras sin cuadrar: no adivinar

    // 4. Pastillas ya tomadas (en pasado)
    if (/(tomado|tomao|tome) (la |el )?(tension|presion|temperatura|fiebre|azucar|glucosa|pulso|oxigeno|saturacion)/.test(t)) return null; // eso es medirse, no tomar pastillas
    const tp = t.replace(/con (el|un|una) (cafe|cafelito|vaso|zumo|leche|agua|poco)\w*/g, " ");
    const tomado = /\bhe tomad?o\b|he tomao|\bme (la |las |lo )?tome\b|\bya tome\b|(me )?(la|las|lo) he tomado|acabo de tomar|\bya (esta|estan)$|^(la|las) de .* ya (esta|estan)$|\bya (esta|estan) (la|las) de/.test(tp);
    const medicina = /pastill|medic|comprimid|capsul|sintrom|\b(la|las|lo|los) del?\b|\btodas\b|\btoda la\b|\btodo lo\b|\b(el|la) \w+ (de|del|de la|de por la) (manana|tarde|noche|cena|comida|desayuno)/.test(tp);
    const bebida = /cafe|leche|agua|zumo|caldo|infusion|manzanilla|tila|vaso|cerveza|vino|sopa|yogur/.test(tp);
    if (tomado && medicina && !bebida) {
      const p = Object.keys(PERIODOS).filter((k) => PERIODOS[k].test(tp));
      if (p.length === 1) return "me he tomado las de la " + (p[0] === "manana" ? "mañana" : p[0]);
      if (!p.length && /\btodas\b|\btodo\b|\btoda la\b/.test(tp)) return "me he tomado todas";
    }
    return null;
  }
  raiz.diccionarioLola = diccionario;
  if (typeof module !== "undefined") module.exports = diccionario;
})(typeof window !== "undefined" ? window : globalThis);
