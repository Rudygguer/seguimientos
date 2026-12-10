registrar({
  id: 'pajaro', name: 'Pájaro saltarín', emoji: '🐦', cat: 'Agilidad', nuevo: true,
  desc: 'Toca para aletear y pasa entre las columnas.', fmt: (v) => plural(v, 'columna'),
  start(ctx, el) {
    const [W, H] = canvasSize(400, 600, 170)
    const [cv, g] = makeCanvas(W, H)
    el.append(cv, h('<p class="msg">Toca la pantalla (o la barra espaciadora) para aletear.</p>'))
    const gapH = ctx.pick([200, 160, 135]), vx = ctx.pick([140, 170, 205]), spacing = ctx.pick([240, 220, 200])
    const colW = 58, ground = H - 24, bx = W * 0.3, br = 14
    const grav = 1400, flapV = -420
    let y = H / 2, vy = 0, cols = [], score = 0, state = 'ready', last = 0, t = 0, dead = 0
    const clouds = Array.from({ length: 4 }, () => ({ x: Math.random() * W, y: 30 + Math.random() * (H * 0.4), s: 0.6 + Math.random() * 0.6 }))
    ctx.score(plural(0, 'columna'))
    function flap() {
      if (state === 'dead') return
      if (state === 'ready') state = 'play'
      vy = flapV; beep(720, 40, 'triangle', 0.08)
    }
    ctx.on(cv, 'pointerdown', (e) => { e.preventDefault(); flap() })
    ctx.on(window, 'keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); flap() } })
    const addCol = (x) => cols.push({ x, top: 60 + Math.random() * (ground - gapH - 120), passed: false })
    function die() {
      if (state === 'dead') return
      state = 'dead'; dead = 0; bad(); vibrate(200)
      ctx.timeout(() => ctx.end(score, '¡Chocaste!'), 900)
    }
    function update(dt) {
      t += dt
      for (const c of clouds) { c.x -= vx * 0.2 * c.s * dt; if (c.x < -60) c.x = W + 60 }
      if (state === 'ready') { y = H / 2 + Math.sin(t * 4) * 8; return }
      vy += grav * dt; y += vy * dt
      if (y < br) { y = br; vy = 0 }
      if (state === 'dead') { if (y > ground - br) { y = ground - br; vy = 0 } return }
      if (!cols.length || cols[cols.length - 1].x < W - spacing) addCol(W + 10)
      for (const c of cols) {
        c.x -= vx * dt
        if (!c.passed && c.x + colW < bx - br) { c.passed = true; score++; good(); ctx.score(plural(score, 'columna')) }
        const inX = bx + br > c.x + 4 && bx - br < c.x + colW - 4
        if (inX && (y - br < c.top || y + br > c.top + gapH)) die()
      }
      cols = cols.filter((c) => c.x > -colW - 10)
      if (y + br >= ground) { y = ground - br; die() }
    }
    function drawCol(x, y0, hgt, capAtBottom) {
      g.fillStyle = '#2fb36b'; g.fillRect(x, y0, colW, hgt)
      g.fillStyle = '#ffffff22'; g.fillRect(x + 8, y0, 8, hgt)
      g.fillStyle = '#239457'
      const cy = capAtBottom ? y0 + hgt - 22 : y0
      g.beginPath(); g.roundRect(x - 5, cy, colW + 10, 22, 6); g.fill()
    }
    function draw() {
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#4b7bea'); sky.addColorStop(1, '#a9d4ff')
      g.fillStyle = sky; g.fillRect(0, 0, W, H)
      g.fillStyle = '#ffffffcc'
      for (const c of clouds) { g.beginPath(); g.arc(c.x, c.y, 18 * c.s, 0, 7); g.arc(c.x + 20 * c.s, c.y - 6, 22 * c.s, 0, 7); g.arc(c.x + 42 * c.s, c.y, 16 * c.s, 0, 7); g.fill() }
      for (const c of cols) { drawCol(c.x, 0, c.top, true); drawCol(c.x, c.top + gapH, ground - c.top - gapH, false) }
      g.fillStyle = '#7a5531'; g.fillRect(0, ground, W, H - ground)
      g.fillStyle = '#5fbf3a'; g.fillRect(0, ground, W, 6)
      g.save(); g.translate(bx, y); g.rotate(clamp(vy / 900, -0.5, 1.2)); g.scale(-1, 1)
      g.font = '30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐦', 0, 2); g.restore()
      g.fillStyle = '#fff'; g.strokeStyle = '#0006'; g.lineWidth = 4; g.font = '800 40px system-ui'; g.textAlign = 'center'; g.textBaseline = 'top'
      g.strokeText(score, W / 2, 16); g.fillText(score, W / 2, 16)
      if (state === 'ready') { g.font = '700 18px system-ui'; g.strokeText('Toca para empezar', W / 2, H * 0.68); g.fillText('Toca para empezar', W / 2, H * 0.68) }
    }
    function loop(now) {
      const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now
      update(dt); draw(); ctx.frame(loop)
    }
    ctx.frame(loop)
  },
})
