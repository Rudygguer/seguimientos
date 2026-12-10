registrar({
  id: 'color', name: 'Color engañoso', emoji: '🎨', cat: 'Memoria y atención', nuevo: true,
  desc: 'Toca el color de la letra, no lo que dice la palabra.', fmt: pts,
  css: `
    .cw { font-size:clamp(2.6rem, 13vw, 3.6rem); font-weight:900; letter-spacing:.04em; margin:18px 0 6px; min-height:4.4rem; }
    .cw-opts { display:grid; grid-template-columns:1fr 1fr; gap:10px; width:min(92vw, 380px); }
    .cw-opts button { border:0; border-radius:14px; padding:16px 0; font-weight:800; font-size:1.05rem; cursor:pointer; color:#fff; text-shadow:0 1px 2px #0008; }
    .cw-opts.plain button { background:var(--card2) !important; text-shadow:none; }`,
  start(ctx, el) {
    const all = [
      { n: 'ROJO', c: '#ff4d5e' }, { n: 'AZUL', c: '#4aa3ff' }, { n: 'VERDE', c: '#3ddc84' },
      { n: 'AMARILLO', c: '#ffd23f' }, { n: 'MORADO', c: '#b77cff' }, { n: 'NARANJA', c: '#ff9a3c' },
    ]
    const colors = all.slice(0, ctx.pick([3, 4, 6])), total = ctx.pick([40, 30, 25])
    let score = 0, left = total, ink
    const bar = h('<div class="bar"><i style="width:100%"></i></div>')
    const word = h('<div class="cw"></div>')
    const opts = h(`<div class="cw-opts ${ctx.diff === 2 ? 'plain' : ''}"></div>`)
    el.append(bar, h('<p class="msg">¿De qué <b>color</b> está escrita la palabra? Si fallas pierdes 2 segundos.</p>'), word, opts)
    ctx.score(pts(0))
    const tick = () => { bar.firstChild.style.width = Math.max(0, (left / total) * 100) + '%'; if (left <= 0) ctx.end(score, '¡Tiempo!') }
    function next() {
      ink = colors[rnd(colors.length)]
      const text = Math.random() < 0.8 ? colors.filter((c) => c !== ink)[rnd(colors.length - 1)] : ink
      word.textContent = text.n; word.style.color = ink.c
      opts.innerHTML = ''
      // En difícil los botones cambian de lugar y no tienen color.
      const list = ctx.diff === 2 ? shuffle(colors.slice()) : colors
      for (const c of list) {
        const b = h(`<button style="background:${c.c}">${c.n}</button>`)
        b.onclick = () => {
          if (c === ink) { score++; good(); ctx.score(pts(score)) }
          else { left -= 2; bad(); vibrate(80); tick() }
          if (ctx.alive) next()
        }
        opts.append(b)
      }
    }
    next()
    ctx.interval(() => { left--; tick() }, 1000)
  },
})
