registrar({
  id: 'topo', name: 'Atrapa al topo', emoji: '🐹', cat: 'Agilidad', desc: 'Toca los topos, evita las bombas. 30 s.', fmt: pts,
  css: `
    .holes { display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; width:min(92vw, 380px); }
    .hole { aspect-ratio:1; border:0; border-radius:50%; background:radial-gradient(circle at 50% 65%, #120a2c 55%, #4a3797 57%);
      font-size:clamp(2.2rem, 12vw, 3.4rem); cursor:pointer; touch-action:manipulation; }`,
  start(ctx, el) {
    const stayBase = ctx.pick([1400, 1100, 850]), gapBase = ctx.pick([900, 750, 600]), bombP = ctx.pick([0.12, 0.18, 0.26])
    let score = 0, left = 30, elapsed = 0
    const hud = h('<div class="hud"><span>⏱ <b>30</b> s</span></div>')
    const grid = h('<div class="holes"></div>')
    const holes = Array.from({ length: 9 }, () => {
      const b = h('<button class="hole"></button>'); b.kind = ''; b.tok = 0; grid.append(b); return b
    })
    el.append(hud, grid, h('<p class="msg">🐹 +1 · ⭐ +3 · 💣 −3</p>'))
    ctx.score(pts(0))
    const clear = (b) => { b.kind = ''; b.textContent = ''; b.tok++ }
    for (const b of holes) ctx.on(b, 'pointerdown', () => {
      if (!b.kind) return
      if (b.kind === 'b') { score = Math.max(0, score - 3); bad(); vibrate(120) }
      else { score += b.kind === 's' ? 3 : 1; good() }
      ctx.score(pts(score))
      const tok = ++b.tok; b.kind = ''; b.textContent = '💥'
      ctx.timeout(() => { if (b.tok === tok) b.textContent = '' }, 200)
    })
    function pop() {
      const free = holes.filter((b) => !b.kind)
      if (free.length) {
        const b = free[rnd(free.length)], r = Math.random()
        b.kind = r < bombP ? 'b' : r < bombP + 0.08 ? 's' : 'm'
        b.textContent = { b: '💣', s: '⭐', m: '🐹' }[b.kind]
        const tok = ++b.tok
        ctx.timeout(() => { if (b.tok === tok) clear(b) }, Math.max(450, stayBase - elapsed * 20))
      }
      ctx.timeout(pop, Math.max(260, gapBase - elapsed * 15))
    }
    pop()
    ctx.interval(() => {
      left--; elapsed++; hud.querySelector('b').textContent = left
      if (left <= 0) ctx.end(score, '¡Se acabó el tiempo!')
    }, 1000)
  },
})
