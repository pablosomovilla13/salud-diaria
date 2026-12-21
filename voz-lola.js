// Voz de Lola: frases fijas grabadas (ElevenLabs, voz Marisol). Lo que no está grabado
// (números, nombres de pastillas, horas) lo dice la voz del móvil.
(function(){
  const FRASES = {"¡Hola! Soy Lola. Te voy a hacer unas preguntas para organizarte el día. Me puedes contestar hablando o tocando los botones. ¿Empezamos?":"01","Para empezar, ¿cómo te llamas?":"02","Cuéntame, ¿tienes alguna enfermedad? Por ejemplo, tensión alta, diabetes o algo del corazón. Si no tienes ninguna, dime «ninguna».":"03","¿Te mides algo en casa? Por ejemplo, la tensión, el azúcar o el oxígeno. Si no, dime «nada».":"04","¿Tienes alguna alergia? A algún medicamento o a alguna comida.":"05","¿A qué hora sueles desayunar?":"06","¿Y a qué hora sueles comer?":"07","¿Y la cena, a qué hora?":"08","Última pregunta: ¿cómo se llama tu médico o tu centro de salud? Si no quieres decírmelo, dime «paso».":"09","¡Muy bien! Ya tengo todo lo que necesito.":"10","Vamos con tus pastillas. Dime el nombre de una pastilla que te tomes. Si no tomas ninguna, dime «ninguna».":"11","Muy bien. ¿Cómo se llama esa otra pastilla?":"12","¿Cuánto te tomas? Por ejemplo: una pastilla, media pastilla o una cápsula.":"13","¿Qué dosis pone en la caja? Por ejemplo: de 20, de 100.":"14","¿Cuándo te la tomas? ¿Por la mañana, al mediodía o por la noche?":"15","¿Te la tomas en algún momento más del día?":"16","¿Te tomas alguna pastilla más?":"17","Vale. ¿Qué pastilla quieres cambiar?":"18","Dime otra vez el nombre de la pastilla.":"19","Perfecto, ya la tengo apuntada.":"20","¡Hola! Vamos a apuntar. Si algo no te lo has medido, di «no».":"21","¿Cuánto te marca la tensión alta?":"22","¿Y la baja?":"23","¿Cuántas pulsaciones tienes?":"24","¿Cuánto te marca el oxígeno?":"25","¿Cuánto te ha dado el azúcar?":"26","¿Cuántas unidades de insulina te has pinchado?":"27","No lo he entendido bien. Dime solo el número.":"28","Lo dejamos sin apuntar.":"29","Vale, no apunto nada.":"30","Para apuntarlo bien necesito el número exacto que pone el aparato. ¿Me lo dices?":"31","¡Apuntado!":"33","¡Listo!":"34","Queda guardado para que se lo enseñes a tu médico.":"35","Vale, no lo apunto. Dímelo otra vez.":"36","Para guardar, di «sí» o pulsa el botón Sí. Si hay un error, di «no».":"37","Te faltan las pastillas de la mañana. ¿Vamos al pastillero?":"38","Te faltan las pastillas del mediodía. ¿Vamos al pastillero?":"39","Te faltan las pastillas de la noche. ¿Vamos al pastillero?":"40","Vale. Cuando te las tomes, me lo dices o las marcas en el pastillero.":"41","¡Muy bien! Ya te lo has tomado todo por hoy.":"42","Por hoy ya no te queda ningún pastillero por abrir.":"43","El cajetín de la mañana se abre a las siete.":"44","El cajetín del mediodía se abre a las doce.":"45","El cajetín de la noche se abre a las siete de la tarde.":"46","Todavía no tienes medicamentos. Añádelos en el menú, en Medicamentos.":"47","¡Hasta luego! ¡A por el día!":"48","¡Hasta luego! ¡A disfrutar de la tarde!":"49","¡Hasta luego! ¡Que descanses y pases buena noche!":"50","Aquí estoy cuando me necesites. Tócame para hablar.":"51","¡De nada! ¿Quieres apuntar algo más?":"52","Perdona, no te he entendido bien. Puedo apuntarte la tensión, el azúcar, el oxígeno o las pastillas.":"53","Para entenderte, el móvil necesita internet.":"54","Si tienes cualquier duda sobre tu salud, coméntalo con tu médico.":"55","¿Es correcto?":"56"};
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[«»"“”.,:;!¡?¿]/g,' ').replace(/\s+/g,' ').trim();
  const MAPA = {}; for (const t in FRASES) MAPA[norm(t)] = FRASES[t];
  const PREFIJOS = [['has dicho', '32']];
  const audio = new Audio(); audio.preload = 'auto';
  let turno = 0, desbloqueado = false;
  // Los móviles solo dejan sonar audio después de un toque: se «desbloquea» en el primero
  addEventListener('pointerdown', () => {
    if (desbloqueado) return; desbloqueado = true;
    try { audio.src = 'voz-lola/34.mp3'; audio.muted = true; const p = audio.play(); if (p) p.then(() => { audio.pause(); audio.muted = false; }).catch(() => { audio.muted = false; }); } catch (e) {}
  }, { capture: true });
  function suena(n, despacio, t) {
    return new Promise(res => {
      if (t !== turno) return res(false);
      let hecho = false; const fin = ok => { if (hecho) return; hecho = true; audio.onended = audio.onerror = null; clearTimeout(tope); res(ok); };
      const tope = setTimeout(() => fin(true), 20000);
      audio.onended = () => fin(true); audio.onerror = () => fin(false);
      try { audio.muted = false; audio.src = 'voz-lola/' + n + '.mp3'; audio.playbackRate = despacio ? 0.9 : 1; const p = audio.play(); if (p) p.catch(() => fin(false)); } catch (e) { fin(false); }
    });
  }
  function quitaNombre(s, nombre) {
    if (!nombre) return s;
    const n = nombre.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return s.replace(new RegExp(',?\\s*' + n + '(?=\\s*[!?.,]|$)', 'gi'), '');
  }
  // trozos: frases ya separadas; movil(texto) habla con la voz del móvil
  async function hablar(trozos, movil, despacio, nombre) {
    const t = ++turno;
    const fr = trozos.map(x => x.trim()).filter(Boolean);
    for (let i = 0; i < fr.length && t === turno;) {
      let usado = 0;
      for (let j = Math.min(fr.length, i + 4); j > i; j--) {
        const n = MAPA[norm(quitaNombre(fr.slice(i, j).join(' '), nombre))];
        if (n) { if (!(await suena(n, despacio, t))) await movil(fr.slice(i, j).join(' ')); usado = j - i; break; }
      }
      if (usado) { i += usado; continue; }
      const s = fr[i], ns = norm(s), pre = PREFIJOS.find(p => ns.startsWith(p[0] + ' '));
      if (pre) {
        const resto = s.replace(/^[^:]*:\s*/, '');
        if (!(await suena(pre[1], despacio, t))) { await movil(s); i++; continue; }
        if (t === turno && resto) await movil(resto);
      } else await movil(s);
      i++;
    }
  }
  function parar() { turno++; try { audio.pause(); } catch (e) {} }
  window.vozLola = Object.freeze({ hablar, parar, tiene: s => !!MAPA[norm(s)] });
})();
