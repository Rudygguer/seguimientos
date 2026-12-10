registrar({
  id: 'secuencia', name: 'Secuencia de colores', emoji: '🌈', cat: 'Memoria y atención', desc: 'Repite la secuencia, cada vez más larga.',
  fmt: (v) => plural(v, 'paso'),
  css: `
    .simon { display:grid; grid-template-columns:1fr 1fr; gap:14px; width:min(84vw, 340px); }
    .sp { aspect-ratio:1; border:0; border-radius:24px; opacity:.45; cursor:pointer; transition:opacity .1s, transform .1s; touch-action:manipulation; }
    .sp.on { opacity:1; transform:scale(1.04); }`,
  start(ctx, el) {
    const colors = ['#ff5c7a', '#3ddc84', '#4aa3ff', '#ffcf3f'], tones = [262, 330, 392, 523]
    const gapBase = ctx.pick([750, 600, 450]), gapMin = ctx.pick([350, 260, 200])
    const info = h('<p class="msg">Mira bien…</p>')
    const box = h('<div class="simon"></div>')
    const pads = colors.map((c, i) => {
      const b = h(`<button class="sp" style="background:${c}"></button>`); box.append(b)
      ctx.on(b, 'pointerdown', () => press(i)); return b
    })
    el.append(info, box)
    let seq = [], pos = 0, input = false
    ctx.score(plural(0, 'paso'))
    const flash = (i, ms = 320) => { pads[i].classList.add('on'); beep(tones[i], ms, 'triangle', 0.2); ctx.timeout(() => pads[i].classList.remove('on'), ms) }
    function round() {
      input = false; pos = 0; seq.push(rnd(4)); info.textContent = 'Mira bien…'
      const gap = Math.max(gapMin, gapBase - seq.length * 25)
      seq.forEach((i, k) => ctx.timeout(() => flash(i, gap * 0.7), 600 + k * gap))
      ctx.timeout(() => { input = true; info.textContent = '¡Tu turno!' }, 600 + seq.length * gap)
    }
    function press(i) {
      if (!input) return
      if (i !== seq[pos]) { input = false; bad(); vibrate(200); return ctx.timeout(() => ctx.end(seq.length - 1, '¡Ups, te equivocaste!'), 400) }
      flash(i, 200); pos++
      if (pos === seq.length) { input = false; ctx.score(plural(seq.length, 'paso')); info.textContent = '¡Bien! 👏'; ctx.timeout(round, 700) }
    }
    ctx.timeout(round, 300)
  },
})
