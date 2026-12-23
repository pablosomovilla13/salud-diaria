// Voz de Lola: frases fijas grabadas (ElevenLabs, voz Marisol). Lo que no está grabado
// (números, nombres de pastillas, horas) lo dice la voz del móvil.
(function(){
  const FRASES = {"¡Hola! Soy Lola. Te voy a hacer unas preguntas para organizarte el día. Me puedes contestar hablando o tocando los botones. ¿Empezamos?":"01","Para empezar, ¿cómo te llamas?":"02","Cuéntame, ¿tienes alguna enfermedad? Por ejemplo, tensión alta, diabetes o algo del corazón. Si no tienes ninguna, dime «ninguna».":"03","¿Te mides algo en casa? Por ejemplo, la tensión, el azúcar o el oxígeno. Si no, dime «nada».":"04","¿Tienes alguna alergia? A algún medicamento o a alguna comida.":"05","¿A qué hora sueles desayunar?":"06","¿Y a qué hora sueles comer?":"07","¿Y la cena, a qué hora?":"08","Última pregunta: ¿cómo se llama tu médico o tu centro de salud? Si no quieres decírmelo, dime «paso».":"09","¡Muy bien! Ya tengo todo lo que necesito.":"10","Vamos con tus pastillas. Dime el nombre de una pastilla que te tomes. Si no tomas ninguna, dime «ninguna».":"11","Muy bien. ¿Cómo se llama esa otra pastilla?":"12","¿Cuánto te tomas? Por ejemplo: una pastilla, media pastilla o una cápsula.":"13","¿Qué dosis pone en la caja? Por ejemplo: de 20, de 100.":"14","¿Cuándo te la tomas? ¿Por la mañana, al mediodía o por la noche?":"15","¿Te la tomas en algún momento más del día?":"16","¿Te tomas alguna pastilla más?":"17","Vale. ¿Qué pastilla quieres cambiar?":"18","Dime otra vez el nombre de la pastilla.":"19","Perfecto, ya la tengo apuntada.":"20","¡Hola! Vamos a apuntar. Si algo no te lo has medido, di «no».":"21","¿Cuánto te marca la tensión alta?":"22","¿Y la baja?":"23","¿Cuántas pulsaciones tienes?":"24","¿Cuánto te marca el oxígeno?":"25","¿Cuánto te ha dado el azúcar?":"26","¿Cuántas unidades de insulina te has pinchado?":"27","No lo he entendido bien. Dime solo el número.":"28","Lo dejamos sin apuntar.":"29","Vale, no apunto nada.":"30","Para apuntarlo bien necesito el número exacto que pone el aparato. ¿Me lo dices?":"31","¡Apuntado!":"33","¡Listo!":"34","Queda guardado para que se lo enseñes a tu médico.":"35","Vale, no lo apunto. Dímelo otra vez.":"36","Para guardar, di «sí» o pulsa el botón Sí. Si hay un error, di «no».":"37","Te faltan las pastillas de la mañana. ¿Vamos al pastillero?":"38","Te faltan las pastillas del mediodía. ¿Vamos al pastillero?":"39","Te faltan las pastillas de la noche. ¿Vamos al pastillero?":"40","Vale. Cuando te las tomes, me lo dices o las marcas en el pastillero.":"41","¡Muy bien! Ya te lo has tomado todo por hoy.":"42","Por hoy ya no te queda ningún pastillero por abrir.":"43","El cajetín de la mañana se abre a las siete.":"44","El cajetín del mediodía se abre a las doce.":"45","El cajetín de la noche se abre a las siete de la tarde.":"46","Todavía no tienes medicamentos. Añádelos en el menú, en Medicamentos.":"47","¡Hasta luego! ¡A por el día!":"48","¡Hasta luego! ¡A disfrutar de la tarde!":"49","¡Hasta luego! ¡Que descanses y pases buena noche!":"50","Aquí estoy cuando me necesites. Tócame para hablar.":"51","¡De nada! ¿Quieres apuntar algo más?":"52","Perdona, no te he entendido bien. Puedo apuntarte la tensión, el azúcar, el oxígeno o las pastillas.":"53","Para entenderte, el móvil necesita internet.":"54","Si tienes cualquier duda sobre tu salud, coméntalo con tu médico.":"55","¿Es correcto?":"56","¡Buenos días! Soy Lola.":"57","¡Buenas tardes! Soy Lola.":"58","¡Buenas noches! Soy Lola.":"59","¿Qué quieres apuntar?":"60","¡Gracias!":"61","¡Que tengas buen día!":"62","¡Que pases buena noche!":"63","¿Alguno más?":"64","He apuntado la tensión.":"65","El cajetín de la tarde se abre a las doce.":"66","¿A qué hora te la tomas?":"67","Perdona, no te he entendido bien.":"68","Vale, sin nombre.":"69","Encantada.":"70","Muy bien, ninguna.":"71","Muy bien, ninguna alergia.":"72","Vale, no te mides nada en casa.":"73","Perfecto, lo apunto.":"74","Lo tendré en cuenta.":"75","¡Ya me sé tu horario!":"76","¿Está bien así?":"77","Entonces, ¿te mides en casa la tensión?":"78","Entonces, ¿te mides en casa el azúcar?":"79","Entonces, ¿te mides en casa la tensión y el azúcar?":"80","Cuando quieras apuntar algo, tócame y háblame.":"81","¡Perfecto!":"82","Vale.":"83","Dime qué te has medido.":"84","Dime con quién es la cita, qué día y a qué hora.":"85","¿Qué día es la cita?":"86","¿A qué hora es la cita?":"87","¿Con quién es la cita?":"88","¿De qué mes?":"91","¡Hola! ¿Quién va a hablar conmigo? Toca tu nombre.":"89"};
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[«»"“”.,:;!¡?¿]/g,' ').replace(/\s+/g,' ').trim();
  const MAPA = {}; for (const t in FRASES) MAPA[norm(t)] = FRASES[t];
  MAPA['muy bien'] = 'n111';
  // Los amigos: cada uno con su voz. «tono» la hace más aguda (voz de niño)
  const AMIGOS = {"corazon":{"¡Pum-pum! ¡Apuntado!":"c01","¿Y la baja?":"c02","¿Cuánto te marca la tensión alta?":"c03","¿Cuántas pulsaciones tienes?":"c04","No lo he entendido bien. Dime solo el número.":"c05","¡Hola! Soy Corazón.":"c06"},"gota":{"¡Plic, plic! ¡Apuntado!":"g01","No lo he entendido bien. Dime solo el número.":"g02","¡Hola! Soy Gotita.":"g03"},"azucar":{"¡Apuntadito! ¡Eres un sol!":"a01","No lo he entendido bien. Dime solo el número.":"a02","¡Hola! Soy Terroncito.":"a03"},"pastilla":{"¡Hola! Soy Pastillín.":"p01","¡Bien hecho! Las tengo apuntadas.":"p02","¡Bravo! Hoy ya está todo.":"p03","¡Aquí te espero, en el pastillero!":"p04","¡Yo te las guardo hasta entonces!":"p05"}};
  const TONO = { corazon: 1, gota: 1.1, azucar: 1.22, pastilla: 1.2 };
  for (const k in AMIGOS) { const m = {}; for (const t in AMIGOS[k]) m[norm(t)] = AMIGOS[k][t]; AMIGOS[k] = m; }
  // Números y palabras sueltas: se juntan sin huecos para decir «ciento treinta con ochenta»
  const SUELTAS = { tension: 'n106', pulsaciones: 'n107', oxigeno: 'n108', azucar: 'n109', con: 'n110', uinsulina: '90' };
  // Trozos de los avisos de citas («a las diez» + «y media» + «de la mañana»): el más largo que encaje
  const TROZOS = {"Acuérdate de que hoy tienes una cita":"h01","Acuérdate de que mañana tienes una cita":"h02","Y otra cita":"h03","A la una":"h04","A las dos":"h05","A las tres":"h06","A las cuatro":"h07","A las cinco":"h08","A las seis":"h09","A las siete":"h10","A las ocho":"h11","A las nueve":"h12","A las diez":"h13","A las once":"h14","A las doce":"h15","Y cinco":"h16","Y diez":"h17","Y cuarto":"h18","Y veinte":"h19","Y veinticinco":"h20","Y media":"h21","Menos veinticinco":"h22","Menos veinte":"h23","Menos cuarto":"h24","Menos diez":"h25","Menos cinco":"h26","De la mañana":"h27","Del mediodía":"h28","De la tarde":"h29","De la noche":"h30","Con el médico":"h31","Con el médico de cabecera":"h32","Con el cardiólogo":"h33","Con el dentista":"h34","Con el oculista":"h35","Con el traumatólogo":"h36","Con el podólogo":"h37","Con el urólogo":"h38","Con el neurólogo":"h39","Con el dermatólogo":"h40","Con el endocrino":"h41","Con el fisioterapeuta":"h42","Con la enfermera":"h43","Con la ginecóloga":"h44","Para análisis de sangre":"h45","Para revisión":"h46","Para radiografía":"h47","En el hospital":"h48","En el centro de salud":"h49","En el ambulatorio":"h50","En la clínica":"h51","En ayunas":"h52"}; let TROZ = null;
  function trozosCita(s) {
    TROZ = TROZ || Object.entries(TROZOS).map(([t, n]) => [norm(t), n]).sort((a, b) => b[0].length - a[0].length);
    let q = norm(s); const r = [];
    while (q) { const x = TROZ.find(([t]) => q === t || q.startsWith(t + ' ')); if (!x) return null; r.push([x[1], .04]); q = q.slice(x[0].length).trim(); }
    return r.length ? r : null;
  }
  function piezas(s) {
    const tc = trozosCita(s); if (tc) return tc;
    if (/\d[.,]\d/.test(s)) return null;
    const r = [];
    for (const w of norm(s).replace(/\bunidades de insulina\b/, 'uinsulina').split(' ')) {
      if (w === 'y') { if (r.length) r[r.length - 1][1] = .12; continue; }
      if (/^\d+$/.test(w)) {
        const n = +w; if (n < 1 || n > 599) return null;
        if (n === 100) r.push(['n100', .07]);
        else { if (n > 100) r.push(['n' + (100 + (n / 100 | 0)), n % 100 ? -.02 : .07]); if (n % 100) r.push(['n' + String(n % 100).padStart(2, '0'), .07]); }
      } else if (SUELTAS[w]) r.push([SUELTAS[w], w === 'pulsaciones' ? .16 : .05]); else return null;
    }
    return r.length ? r : null;
  }
  let ctx = null, fuentes = []; const guardados = {};
  function abreCtx() { try { const C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) {} }
  addEventListener('pointerdown', abreCtx, { capture: true, passive: true }); addEventListener('click', abreCtx, { capture: true, passive: true });
  // Carga un trozo y le quita el silencio de los lados
  function trozo(n) {
    return guardados[n] || (guardados[n] = fetch('voz-lola/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, ko) => ctx.decodeAudioData(b, ok, ko))).then(a => {
      const d = a.getChannelData(0), m = a.sampleRate / 200 | 0; let i = 0, f = d.length;
      const suena = x => { let e = 0; for (let j = x; j < x + m && j < d.length; j++) e = Math.max(e, Math.abs(d[j])); return e > .012; };
      while (i < f && !suena(i)) i += m; while (f > i && !suena(f - m)) f -= m;
      return { a, i: Math.max(0, i / a.sampleRate - .012), f: Math.min(a.duration, f / a.sampleRate + .035) };
    }).catch(e => { delete guardados[n]; throw e; }));
  }
  const conTope = (p, ms) => Promise.race([p, new Promise((_, ko) => setTimeout(ko, ms))]);
  async function seguidas(lista, despacio, t, tono) {
    try {
      abreCtx(); if (!ctx) return false;
      if (ctx.state !== 'running') { await conTope(ctx.resume(), 500); if (ctx.state !== 'running') return false; }
      const bs = await conTope(Promise.all(lista.map(x => trozo(x[0]))), 3500); if (t !== turno) return true;
      const v = (tono || 1) * (despacio ? .92 : 1); let x = ctx.currentTime + .03;
      bs.forEach((b, i) => {
        const s = ctx.createBufferSource(), g = ctx.createGain(), d = (b.f - b.i) / v; s.buffer = b.a; s.playbackRate.value = v; s.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0, x); g.gain.linearRampToValueAtTime(1, x + .008); g.gain.setValueAtTime(1, x + d - .02); g.gain.linearRampToValueAtTime(0, x + d);
        s.start(x, b.i, b.f - b.i); fuentes.push(s); x += d + lista[i][1] * (despacio ? 1.4 : 1);
      });
      await new Promise(ok => { const r = setTimeout(fin, (x - ctx.currentTime) * 1000 + 40); function fin() { clearTimeout(r); if (cortaCtx === fin) { cortaCtx = null; fuentes = []; } ok(); } cortaCtx = fin; });
      return true;
    } catch (e) { return false; }
  }
  let cortaCtx = null;
  const PREFIJOS = [['has dicho', '32']];
  const audio = new Audio(); audio.preload = 'auto';
  let turno = 0, desbloqueado = false, corta = null;
  // Los móviles solo dejan sonar audio después de un toque: se «desbloquea» en el primero
  addEventListener('pointerdown', () => {
    if (desbloqueado) return; desbloqueado = true;
    // se para en el acto, para no cortar después la primera frase de verdad
    try { audio.src = 'voz-lola/34.mp3'; audio.muted = true; const p = audio.play(); if (p) p.catch(() => {}); audio.pause(); audio.muted = false; } catch (e) {}
  }, { capture: true });
  function suena(n, despacio, t) {
    return new Promise(res => {
      if (t !== turno) return res(false);
      let hecho = false; const fin = ok => { if (hecho) return; hecho = true; if (corta === fin) { corta = null; audio.onended = audio.onerror = null; } clearTimeout(tope); res(ok); };
      if (corta) corta(true); corta = fin;
      const tope = setTimeout(() => fin(true), 20000);
      audio.onended = () => fin(true); audio.onerror = () => fin(false);
      try { audio.muted = false; audio.src = 'voz-lola/' + n + '.mp3'; audio.playbackRate = despacio ? 0.9 : 1; const p = audio.play(); if (p) p.catch(() => fin(false)); } catch (e) { fin(false); }
    });
  }
  function quitaNombre(s, nombre) {
    if (!nombre) return s;
    const n = nombre.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return s.replace(new RegExp(',?\\s*' + n + '(?=\\s*[!?.,:]|$)', 'gi'), '');
  }
  // Lo grabado suena siempre con la voz de Lola: si falla una forma de reproducirlo se prueba la otra, y nunca se cambia a la voz del móvil
  async function grabada(n, despacio, t, s) {
    if (await suena(n, despacio, t) || t !== turno) return;
    if (await seguidas([[n, .05]], despacio, t) || t !== turno) return;
    await new Promise(r => setTimeout(r, Math.min(2600, 500 + s.length * 40)));
  }
  // trozos: frases ya separadas; movil(texto) habla con la voz del móvil
  async function hablar(trozos, movil, despacio, nombre, quien) {
    parar(); const t = turno;
    const fr = trozos.map(x => x.trim()).filter(Boolean);
    if (quien && quien !== 'lola') return amigo(fr, movil, despacio, t, quien);
    if (ctx) for (const s of fr) (piezas(s) || []).forEach(p => trozo(p[0]).catch(() => {})); // se van cargando los números
    for (let i = 0; i < fr.length && t === turno;) {
      let usado = 0;
      for (let j = Math.min(fr.length, i + 8); j > i; j--) {
        const n = MAPA[norm(quitaNombre(fr.slice(i, j).join(' '), nombre))];
        if (n) { await grabada(n, despacio, t, fr.slice(i, j).join(' ')); usado = j - i; break; }
      }
      if (usado) { i += usado; continue; }
      const s = fr[i], ns = norm(s), pre = PREFIJOS.find(p => ns.startsWith(p[0] + ' '));
      if (pre) {
        const resto = s.replace(/^[^:]*:\s*/, '');
        await grabada(pre[1], despacio, t, s);
        if (t === turno && resto) await movil(resto);
      } else { const p = piezas(s); if (!p || !(await seguidas(p, despacio, t))) { if (t === turno) await movil(s); } }
      i++;
    }
  }
  async function amigo(fr, movil, despacio, t, k) {
    for (let i = 0; i < fr.length && t === turno;) {
      let u = 0;
      for (let j = Math.min(fr.length, i + 3); j > i; j--) { const n = AMIGOS[k] && AMIGOS[k][norm(fr.slice(i, j).join(' '))]; if (n) { u = j - i; if (!(await seguidas([[n, .05]], despacio, t, TONO[k])) && t === turno) await new Promise(r => setTimeout(r, 900)); break; } }
      if (!u) { await movil(fr[i]); u = 1; }
      i += u;
    }
  }
  function parar() { fuentes.forEach(s => { try { s.stop(); } catch (e) {} }); fuentes = []; if (cortaCtx) cortaCtx();
    turno++; try { audio.pause(); } catch (e) {} if (corta) corta(true); }
  // ¿deja el móvil que suene sin haber tocado la pantalla? (la app instalada suele poder)
  function permitido() { try { const a = new Audio('voz-lola/34.mp3'); a.volume = .01; return Promise.race([Promise.resolve(a.play()).then(() => { a.pause(); return true; }, () => false), new Promise(r => setTimeout(() => r(false), 1200))]); } catch (e) { return Promise.resolve(false); } }
  window.vozLola = Object.freeze({ permitido, hablar, parar, tiene: s => !!MAPA[norm(s)], todo, piezas, de: (k, s) => !!(AMIGOS[k] && AMIGOS[k][norm(s)]) });
  // ¿está grabado entero? (sin contar el nombre de la persona)
  function todo(fr, nombre) {
    for (let i = 0; i < fr.length;) { let u = 0; for (let j = Math.min(fr.length, i + 8); j > i; j--) if (MAPA[norm(quitaNombre(fr.slice(i, j).join(' '), nombre))]) { u = j - i; break; } if (!u && piezas(fr[i])) u = 1; if (!u) return false; i += u; }
    return true;
  }
})();
