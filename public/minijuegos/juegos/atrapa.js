registrar({
  id: 'atrapa', name: 'Lluvia de frutas', emoji: '🧺', cat: 'Agilidad', desc: 'Atrapa frutas con la canasta. Cuidado con las bombas.', fmt: pts,
  start(ctx, el) {
    const [W, H] = canvasSize(400, 560, 190)
    const [cv, g] = makeCanvas(W, H)
    el.append(cv, h('<p class="msg">Arrastra el dedo para mover la canasta. Si se te cae una fruta, pierdes una vida.</p>'))
    const fruits = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍒', '🍍']
    const speedMul = ctx.pick([0.75, 1, 1.3]), bombBase = ctx.pick([0.06, 0.1, 0.15])
    let x = W / 2, items = [], score = 0, lives = ctx.pick([5, 3, 3]), spawn = 0, last = 0, t = 0, keyDir = 0
    const bw = 64, by = H - 40
    const hud = () => ctx.score(pts(score) + ' ' + '❤️'.repeat(lives))
    hud()
    const moveTo = (cx) => { const r = cv.getBoundingClientRect(); x = clamp(cx - r.left, bw / 2, W - bw / 2) }
    ctx.on(cv, 'pointerdown', (e) => moveTo(e.clientX))
    ctx.on(cv, 'pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') moveTo(e.clientX) })
    ctx.on(window, 'keydown', (e) => { if (e.key === 'ArrowLeft') keyDir = -1; if (e.key === 'ArrowRight') keyDir = 1 })
    ctx.on(window, 'keyup', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') keyDir = 0 })
    function loop(now) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt
      x = clamp(x + keyDir * 380 * dt, bw / 2, W - bw / 2)
      spawn -= dt
      if (spawn <= 0) {
        const bomb = Math.random() < Math.min(0.3, bombBase + t / 200)
        items.push({ x: 20 + Math.random() * (W - 40), y: -20, v: (120 + t * 4 + Math.random() * 60) * speedMul, e: bomb ? '💣' : fruits[rnd(fruits.length)], bomb })
        spawn = Math.max(0.35, 1.1 - t / 60) / speedMul
      }
      for (const it of items) {
        it.y += it.v * dt
        if (!it.done && it.y > by - 18 && it.y < by + 14 && Math.abs(it.x - x) < bw / 2 + 6) {
          it.done = true
          if (it.bomb) { lives--; bad(); vibrate(150) } else { score++; good() }
          hud()
        } else if (!it.done && it.y > H + 20) {
          it.done = true
          if (!it.bomb) { lives--; beep(220, 120, 'square', 0.08); hud() }
        }
      }
      items = items.filter((it) => !it.done)
      if (lives <= 0) return ctx.end(score, '¡Sin vidas!')
      g.clearRect(0, 0, W, H)
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '30px serif'
      for (const it of items) g.fillText(it.e, it.x, it.y)
      g.font = '48px serif'; g.fillText('🧺', x, by)
      ctx.frame(loop)
    }
    ctx.frame(loop)
  },
})
