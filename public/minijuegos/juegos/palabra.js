registrar({
  id: 'palabra', name: 'Adivina la palabra', emoji: '🔤', cat: 'Pensar', nuevo: true,
  desc: 'Adivina letra por letra antes de que se revienten los globos.', fmt: (v) => plural(v, 'palabra'),
  css: `
    .pw-balloons { font-size:1.6rem; letter-spacing:2px; min-height:2.2rem; }
    .pw-hint { color:var(--mut); }
    .pw-word { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; }
    .pw-word span { width:34px; height:44px; border-bottom:3px solid var(--mut); display:flex; align-items:center; justify-content:center; font-size:1.6rem; font-weight:800; }
    .pw-word span.miss { color:var(--bad); }
    .pw-kb { display:flex; flex-direction:column; gap:6px; width:min(96vw, 460px); }
    .pw-kb div { display:flex; gap:5px; justify-content:center; }
    .pw-kb button { flex:1; max-width:40px; height:46px; border:0; border-radius:8px; background:var(--card2); font-weight:800; font-size:1rem; cursor:pointer; padding:0; }
    .pw-kb button.ok { background:var(--ok); color:#053; }
    .pw-kb button.no { background:#1b1240; color:#6b62a0; }`,
  start(ctx, el) {
    const words = ctx.pick([
      ['GATO:animal','PERRO:animal','LUNA:en el cielo','MESA:mueble','FRESA:fruta','LIMON:fruta','TREN:transporte','BARCO:transporte','PIANO:instrumento','SILLA:mueble','NUBE:en el cielo','PATO:animal','QUESO:comida','ARROZ:comida','LIBRO:para leer','LAPIZ:escuela','PLAYA:lugar','CAMA:mueble','MANGO:fruta','RATON:animal','TIGRE:animal','FLOR:planta','VERDE:color','ZORRO:animal','NIÑO:persona','PAN:comida','OSO:animal','SAPO:animal'],
      ['CABALLO:animal','PLATANO:fruta','VENTANA:casa','CAMISA:ropa','ZAPATO:ropa','ESCUELA:lugar','CANGURO:animal','COHETE:espacio','PALOMA:ave','MONTAÑA:paisaje','JIRAFA:animal','TORTUGA:animal','NARANJA:fruta','PIZARRA:escuela','CUCHARA:cocina','HELADO:postre','GALLETA:comida','PLANETA:espacio','TECLADO:computadora','MOCHILA:escuela','DRAGON:fantasía','PAYASO:circo','ARAÑA:animal','PULPO:animal de mar','CEREZA:fruta','ABUELA:familia','CORONA:rey'],
      ['MARIPOSA:insecto','ELEFANTE:animal','COCODRILO:animal','BICICLETA:transporte','CHOCOLATE:dulce','GUITARRA:instrumento','ESTRELLA:en el cielo','CASTILLO:edificio','HAMBURGUESA:comida','DINOSAURIO:animal antiguo','ASTRONAUTA:profesión','TELESCOPIO:ciencia','MURCIELAGO:animal','CALENDARIO:objeto','PARAGUAS:objeto','RINOCERONTE:animal','HELICOPTERO:transporte','SUBMARINO:transporte','ARCOIRIS:en el cielo','ZANAHORIA:verdura','PINGUINO:ave','COMPUTADORA:objeto','REFRIGERADOR:cocina','MURALLA:construcción','TERREMOTO:naturaleza','BIBLIOTECA:lugar'],
    ]).map((s) => s.split(':'))
    const maxMiss = ctx.pick([8, 6, 5])
    const queue = shuffle(words.slice())
    let word, hint, guessed, misses, streak = 0, busy = false
    const balloons = h('<div class="pw-balloons"></div>')
    const hintEl = h('<div class="pw-hint"></div>')
    const wordEl = h('<div class="pw-word"></div>')
    const kb = h('<div class="pw-kb"></div>')
    const keys = {}
    for (const row of ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM']) {
      const r = document.createElement('div')
      for (const L of row) { const b = h(`<button>${L}</button>`); b.onclick = () => guess(L); keys[L] = b; r.append(b) }
      kb.append(r)
    }
    el.append(balloons, hintEl, wordEl, kb)
    ctx.on(window, 'keydown', (e) => { const L = e.key.toUpperCase(); if (keys[L]) guess(L) })
    ctx.score(plural(0, 'palabra'))
    function paint() {
      balloons.textContent = '🎈'.repeat(maxMiss - misses) + '💨'.repeat(misses)
      wordEl.innerHTML = [...word].map((L) => `<span>${guessed.has(L) ? L : ''}</span>`).join('')
    }
    function next() {
      if (!queue.length) queue.push(...shuffle(words.slice()))
      ;[word, hint] = queue.pop()
      guessed = new Set(); misses = 0; busy = false
      hintEl.textContent = 'Pista: ' + hint
      Object.values(keys).forEach((b) => (b.className = ''))
      paint()
    }
    function guess(L) {
      if (busy || guessed.has(L)) return
      guessed.add(L)
      if (word.includes(L)) { keys[L].className = 'ok'; good() }
      else { keys[L].className = 'no'; misses++; beep(200, 120, 'square', 0.08) }
      paint()
      if ([...word].every((x) => guessed.has(x))) {
        busy = true; streak++; ctx.score(plural(streak, 'palabra')); beep(1047, 160, 'triangle')
        ctx.timeout(next, 1000)
      } else if (misses >= maxMiss) {
        busy = true; bad(); vibrate(200)
        wordEl.innerHTML = [...word].map((x) => `<span class="${guessed.has(x) ? '' : 'miss'}">${x}</span>`).join('')
        ctx.timeout(() => ctx.end(streak, `La palabra era ${word}`), 1600)
      }
    }
    next()
  },
})
