registrar({
  id: 'reflejos', name: 'Reflejos', emoji: '⚡', cat: 'Agilidad', desc: 'Toca apenas se ponga verde.', lower: true,
  fmt: (v) => v + ' ms',
  css: `
    .zone { width:min(92vw, 420px); height:min(60vh, 420px); border-radius:24px; display:flex; flex-direction:column; align-items:center; justify-content:center;
      font-size:1.6rem; font-weight:800; text-align:center; padding:20px; cursor:pointer; touch-action:manipulation; background:var(--card); }
    .zone.wait { background:#c43b55; }
    .zone.go { background:var(--ok); color:#073; }
    .zone.decoy { background:#4aa3ff; }`,
  start(ctx, el) {
    const rounds = ctx.pick([3, 5, 5]), decoys = ctx.diff === 2
    const zone = h('<div class="zone">Toca para empezar</div>')
    el.append(zone, h(`<p class="msg">${rounds} rondas. Si tocas antes de tiempo, esa ronda no cuenta.${decoys ? ' Ojo: en difícil a veces sale azul para engañarte. ¡No lo toques!' : ''}</p>`))
    let state = 'idle', t0 = 0, times = [], round = 0
    const say = (txt, cls = '') => { zone.className = 'zone ' + cls; zone.innerHTML = txt }
    ctx.score(`0 / ${rounds}`)
    function schedule(my) {
      ctx.timeout(() => {
        if (round !== my || (state !== 'wait' && state !== 'decoy')) return
        if (decoys && state === 'wait' && Math.random() < 0.35) {
          state = 'decoy'; say('¡No!', 'decoy'); beep(300, 60)
          return ctx.timeout(() => { if (round === my && state === 'decoy') { state = 'wait'; say('Espera…', 'wait'); schedule(my) } }, 700)
        }
        state = 'go'; t0 = performance.now(); say('¡TOCA!', 'go'); beep(990, 60)
      }, 1000 + Math.random() * 2500)
    }
    function arm() { state = 'wait'; round++; say('Espera…', 'wait'); schedule(round) }
    ctx.on(zone, 'pointerdown', () => {
      if (state === 'idle' || state === 'show') return arm()
      if (state === 'wait' || state === 'decoy') { state = 'show'; round++; bad(); say('¡Muy pronto! 😅<br><small>Toca para repetir</small>'); return }
      if (state === 'go') {
        const ms = Math.round(performance.now() - t0)
        times.push(ms); ctx.score(`${times.length} / ${rounds}`); good()
        if (times.length === rounds) {
          const avg = Math.round(times.reduce((a, b) => a + b) / rounds)
          return ctx.end(avg, `Promedio de tus ${rounds} rondas`)
        }
        state = 'show'; say(`${ms} ms<br><small>Toca para seguir</small>`)
      }
    })
  },
})
