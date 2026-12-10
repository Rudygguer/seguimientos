registrar({
  id: 'carretera', name: 'Carretera', emoji: '🚗', cat: 'Agilidad', nuevo: true,
  desc: 'Cambia de carril y esquiva los coches.', fmt: (v) => plural(v, 'coche'),
  start(ctx, el) {
    const [W, H] = canvasSize(360, 600, 190)
    const [cv, g] = makeCanvas(W, H)
    el.append(cv, h('<p class="msg">Toca a la izquierda o a la derecha (o desliza, o usa las flechas) para cambiar de carril.</p>'))
    const lanes = ctx.pick([3, 3, 4]), laneW = W / lanes, carW = Math.min(46, laneW * 0.6), carH = carW * 1.75
    const base = ctx.pick([220, 280, 340]), gapBase = ctx.pick([1.25, 1.0, 0.85])
    const colors = ['#ff5c7a', '#4aa3ff', '#b77cff', '#3ddc84', '#ff9a3c', '#f2f2f2']
    let lane = Math.floor(lanes / 2), px = (lane + 0.5) * laneW, cars = [], score = 0, t = 0, last = 0, spawn = 0.6, offset = 0, dead = false
    const py = H - carH - 18
    ctx.score(plural(0, 'coche'))
    const move = (d) => { if (!dead) { lane = clamp(lane + d, 0, lanes - 1); beep(520, 30) } }
    ctx.on(cv, 'pointerdown', (e) => { const r = cv.getBoundingClientRect(); move(e.clientX - r.left < r.width / 2 ? -1 : 1) })
    ctx.on(window, 'keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); move(-1) }
      if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); move(1) }
    })
    function drawCar(x, y, color, me) {
      g.fillStyle = color; g.beginPath(); g.roundRect(x - carW / 2, y, carW, carH, 10); g.fill()
      g.fillStyle = '#1b2340'
      g.beginPath(); g.roundRect(x - carW / 2 + 6, y + (me ? 12 : carH * 0.55), carW - 12, carH * 0.25, 5); g.fill()
      g.beginPath(); g.roundRect(x - carW / 2 + 6, y + (me ? carH * 0.62 : 10), carW - 12, carH * 0.18, 5); g.fill()
      g.fillStyle = me ? '#fff8' : '#ff3b3b'
      g.fillRect(x - carW / 2 + 4, y + (me ? 2 : carH - 5), 8, 3); g.fillRect(x + carW / 2 - 12, y + (me ? 2 : carH - 5), 8, 3)
    }
    function loop(now) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
      const v = base + t * 7
      if (!dead) {
        t += dt; offset = (offset + v * dt) % 60
        px += ((lane + 0.5) * laneW - px) * Math.min(1, dt * 14)
        spawn -= dt
        if (spawn <= 0) {
          // Nunca se tapan todos los carriles.
          const n = Math.min(lanes - 1, 1 + (Math.random() < Math.min(0.5, t / 60) ? 1 : 0))
          shuffle([...Array(lanes).keys()]).slice(0, n).forEach((l) =>
            cars.push({ x: (l + 0.5) * laneW, y: -carH - 10, c: colors[rnd(colors.length)], v: 0.55 + Math.random() * 0.2 }))
          spawn = Math.max(0.45, gapBase - t / 80) + Math.random() * 0.3
        }
        for (const c of cars) {
          c.y += v * c.v * dt
          if (!c.passed && c.y > py + carH) { c.passed = true; score++; ctx.score(plural(score, 'coche')) }
          if (Math.abs(c.x - px) < carW * 0.85 && Math.abs(c.y - py) < carH * 0.9) {
            dead = true; bad(); vibrate(250); ctx.timeout(() => ctx.end(score, '¡Choque!'), 900)
          }
        }
        cars = cars.filter((c) => c.y < H + 20)
      }
      g.fillStyle = '#3a3d4a'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#ffffffaa'
      for (let l = 1; l < lanes; l++) for (let y = -60 + offset; y < H; y += 60) g.fillRect(l * laneW - 2, y, 4, 30)
      g.fillStyle = '#ffcf3f'; g.fillRect(0, 0, 4, H); g.fillRect(W - 4, 0, 4, H)
      for (const c of cars) drawCar(c.x, c.y, c.c, false)
      drawCar(px, py, '#ffcf3f', true)
      if (dead) { g.font = '56px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('💥', px, py + carH / 2) }
      ctx.frame(loop)
    }
    ctx.frame(loop)
  },
})
