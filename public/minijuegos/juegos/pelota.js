registrar({
  id: 'pelota', name: 'Pelota rebotona', emoji: '🏓', cat: 'Agilidad', nuevo: true,
  desc: 'Mueve la paleta y rompe todos los bloques.', fmt: (v) => plural(v, 'bloque'),
  start(ctx, el) {
    const [W, H] = canvasSize(400, 600, 190)
    const [cv, g] = makeCanvas(W, H)
    el.append(cv, h('<p class="msg">Arrastra el dedo para mover la paleta. Toca para lanzar la pelota.</p>'))
    const pw = ctx.pick([110, 85, 65]), ph = 12, py = H - 34, r = 7
    const cols = 7, rows = ctx.pick([4, 5, 6]), gap = 5, top = 46
    const bwid = (W - 16 - gap * (cols - 1)) / cols, bh = 18
    let speed = ctx.pick([270, 330, 400]), lives = ctx.pick([5, 3, 2]), score = 0, level = 1
    let px = W / 2, ball, bricks, last = 0, keyDir = 0
    const hud = () => ctx.score(plural(score, 'bloque') + ' ' + '❤️'.repeat(lives))
    function build() {
      bricks = []
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++)
        bricks.push({ x: 8 + c * (bwid + gap), y: top + rr * (bh + gap), alive: true, color: `hsl(${(rr * 47 + level * 30) % 360}, 80%, 62%)` })
    }
    const stick = () => { ball = { x: px, y: py - r - 1, vx: 0, vy: 0, stuck: true } }
    function launch() {
      if (!ball.stuck) return
      const a = (Math.random() - 0.5) * 0.8
      ball.vx = speed * Math.sin(a); ball.vy = -speed * Math.cos(a); ball.stuck = false
    }
    build(); stick(); hud()
    const moveTo = (cx) => { const b = cv.getBoundingClientRect(); px = clamp(cx - b.left, pw / 2, W - pw / 2) }
    ctx.on(cv, 'pointerdown', (e) => { moveTo(e.clientX); launch() })
    ctx.on(cv, 'pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') moveTo(e.clientX) })
    ctx.on(window, 'keydown', (e) => {
      if (e.key === 'ArrowLeft') keyDir = -1
      if (e.key === 'ArrowRight') keyDir = 1
      if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); launch() }
    })
    ctx.on(window, 'keyup', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') keyDir = 0 })
    function step(dt) {
      px = clamp(px + keyDir * 420 * dt, pw / 2, W - pw / 2)
      if (ball.stuck) { ball.x = px; return }
      const ox = ball.x, oy = ball.y
      ball.x += ball.vx * dt; ball.y += ball.vy * dt
      if (ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx); beep(500, 30) }
      if (ball.x > W - r) { ball.x = W - r; ball.vx = -Math.abs(ball.vx); beep(500, 30) }
      if (ball.y < r) { ball.y = r; ball.vy = Math.abs(ball.vy); beep(500, 30) }
      // Paleta: el ángulo depende de dónde pega la pelota.
      if (ball.vy > 0 && ball.y + r >= py && oy + r <= py + 4 && Math.abs(ball.x - px) <= pw / 2 + r) {
        const a = clamp((ball.x - px) / (pw / 2), -1, 1) * 1.05
        const s = Math.hypot(ball.vx, ball.vy)
        ball.vx = s * Math.sin(a); ball.vy = -s * Math.cos(a); ball.y = py - r; beep(660, 40)
      }
      for (const b of bricks) {
        if (!b.alive) continue
        const cx = clamp(ball.x, b.x, b.x + bwid), cy = clamp(ball.y, b.y, b.y + bh)
        if ((ball.x - cx) ** 2 + (ball.y - cy) ** 2 > r * r) continue
        b.alive = false; score++; good(); hud()
        // Rebota en el eje por el que entró.
        const fromSide = ox + r <= b.x || ox - r >= b.x + bwid
        if (fromSide) ball.vx = -ball.vx; else ball.vy = -ball.vy
        break
      }
      if (ball.y > H + r) {
        lives--; bad(); vibrate(150); hud()
        if (lives <= 0) return ctx.end(score, '¡Se te cayó la pelota!')
        stick()
      }
      if (bricks.every((b) => !b.alive)) {
        level++; speed *= 1.1; build(); stick(); beep(1047, 200, 'triangle')
      }
    }
    function draw() {
      g.clearRect(0, 0, W, H)
      g.fillStyle = '#ffffff99'; g.font = '600 13px system-ui'; g.textAlign = 'left'; g.textBaseline = 'top'
      g.fillText('Nivel ' + level, 10, 14)
      for (const b of bricks) if (b.alive) { g.fillStyle = b.color; g.beginPath(); g.roundRect(b.x, b.y, bwid, bh, 5); g.fill() }
      g.fillStyle = '#ffcf3f'; g.beginPath(); g.roundRect(px - pw / 2, py, pw, ph, 6); g.fill()
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ball.x, ball.y, r, 0, Math.PI * 2); g.fill()
      if (ball.stuck) { g.fillStyle = '#ffffffcc'; g.textAlign = 'center'; g.font = '700 16px system-ui'; g.fillText('Toca para lanzar', W / 2, H / 2) }
    }
    function loop(now) {
      let dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
      // Pasos pequeños para que la pelota no atraviese los bloques.
      while (dt > 0 && ctx.alive) { const s = Math.min(dt, 1 / 240); step(s); dt -= s }
      if (!ctx.alive) return
      draw(); ctx.frame(loop)
    }
    ctx.frame(loop)
  },
})
