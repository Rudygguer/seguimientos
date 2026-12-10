registrar({
  id: 'diana', name: 'Tiro al blanco', emoji: '🎯', cat: 'Agilidad', nuevo: true,
  desc: 'Toca las dianas antes de que se encojan.', fmt: pts,
  start(ctx, el) {
    const [W, H] = canvasSize(420, 560, 200)
    const [cv, g] = makeCanvas(W, H)
    el.append(cv, h('<p class="msg">Centro +3 · medio +2 · borde +1. Si una diana desaparece pierdes una vida.</p>'))
    const R = ctx.pick([46, 40, 33]), lifeBase = ctx.pick([2.4, 1.8, 1.35])
    let targets = [], pops = [], score = 0, lives = 3, t = 0, last = 0, spawn = 0.3, hits = 0
    const hud = () => ctx.score(pts(score) + ' ' + '❤️'.repeat(lives))
    hud()
    ctx.on(cv, 'pointerdown', (e) => {
      const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top
      for (let i = targets.length - 1; i >= 0; i--) {
        const tg = targets[i], r = R * (1 - tg.age / tg.life), d = Math.hypot(x - tg.x, y - tg.y)
        if (d > r + 4) continue
        const p = d < r / 3 ? 3 : d < (r * 2) / 3 ? 2 : 1
        score += p; hits++; targets.splice(i, 1); hud()
        beep(600 + p * 200, 70, 'triangle'); pops.push({ x: tg.x, y: tg.y, p, a: 0 })
        return
      }
    })
    function loop(now) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt
      spawn -= dt
      const maxAt = 1 + Math.floor(hits / 8)
      if (spawn <= 0 && targets.length < maxAt) {
        targets.push({ x: R + Math.random() * (W - 2 * R), y: R + Math.random() * (H - 2 * R), age: 0, life: Math.max(0.8, lifeBase - hits * 0.015) })
        spawn = Math.max(0.35, 1 - hits * 0.01)
      }
      for (const tg of targets) tg.age += dt
      const gone = targets.filter((tg) => tg.age >= tg.life)
      if (gone.length) { lives -= gone.length; bad(); vibrate(100); hud(); targets = targets.filter((tg) => tg.age < tg.life) }
      if (lives <= 0) return ctx.end(score, '¡Se acabaron las vidas!')
      g.clearRect(0, 0, W, H)
      for (const tg of targets) {
        const r = R * (1 - tg.age / tg.life)
        ;['#ff5c7a', '#fff', '#ff5c7a'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(tg.x, tg.y, (r * (3 - k)) / 3, 0, 7); g.fill() })
      }
      g.textAlign = 'center'; g.font = '800 22px system-ui'
      for (const p of pops) { p.a += dt; g.fillStyle = `rgba(255,207,63,${1 - p.a})`; g.fillText('+' + p.p, p.x, p.y - p.a * 40) }
      pops = pops.filter((p) => p.a < 1)
      ctx.frame(loop)
    }
    ctx.frame(loop)
  },
})
