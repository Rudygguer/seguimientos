registrar({
  id: 'numeros', name: 'Junta los números', emoji: '🔢', cat: 'Pensar', nuevo: true,
  desc: 'Desliza y junta fichas iguales: 2+2=4, 4+4=8… ¡llega a 2048!', fmt: pts,
  css: `
    .n-board { display:grid; gap:8px; padding:8px; background:#140d33; border-radius:16px; width:min(92vw, 400px); touch-action:none; }
    .n-cell { aspect-ratio:1; border-radius:10px; background:#2a1f5c; display:flex; align-items:center; justify-content:center;
      font-weight:800; color:#fff; }
    .n-cell.pop { animation:npop .16s ease-out; }
    @keyframes npop { from { transform:scale(.6) } 60% { transform:scale(1.1) } to { transform:scale(1) } }`,
  start(ctx, el) {
    const n = ctx.pick([5, 4, 3])
    const hud = h('<div class="hud"><span>Ficha mayor: <b>2</b></span></div>')
    const board = h(`<div class="n-board" style="grid-template-columns:repeat(${n}, 1fr)"></div>`)
    const cells = Array.from({ length: n * n }, () => { const c = h('<div class="n-cell"></div>'); board.append(c); return c })
    const quit = h('<button class="btn sec small">Terminar partida</button>')
    el.append(hud, board, h('<p class="msg">Desliza el dedo sobre el tablero (o usa las flechas).</p>'), quit)
    let grid = Array(n * n).fill(0), score = 0, reached = false
    const fontFor = (v) => `${(n === 3 ? 2.6 : n === 4 ? 2 : 1.6) * (v < 100 ? 1 : v < 1000 ? 0.8 : 0.62)}rem`
    const colorFor = (v) => {
      const k = Math.log2(v)
      return k <= 11 ? `hsl(${(250 - k * 22 + 360) % 360}, 75%, ${50 + (k % 2) * 6}%)` : '#ffcf3f'
    }
    function render(fresh = []) {
      grid.forEach((v, i) => {
        const c = cells[i]
        c.textContent = v || ''
        c.style.background = v ? colorFor(v) : ''
        c.style.fontSize = fontFor(v)
        c.style.color = v >= 4096 ? '#2a1d00' : '#fff'
        c.classList.remove('pop')
        if (fresh.includes(i)) { void c.offsetWidth; c.classList.add('pop') }
      })
      hud.querySelector('b').textContent = Math.max(...grid)
      ctx.score(pts(score))
    }
    function addTile() {
      const free = grid.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0)
      if (!free.length) return -1
      const i = free[rnd(free.length)]; grid[i] = Math.random() < 0.9 ? 2 : 4; return i
    }
    const canMove = () => grid.some((v, i) => !v || (i % n < n - 1 && v === grid[i + 1]) || (i + n < n * n && v === grid[i + n]))
    function move(dx, dy) {
      let moved = false; const fresh = []
      for (let a = 0; a < n; a++) {
        // Índices de la línea, empezando por el lado hacia donde se desliza.
        const idx = Array.from({ length: n }, (_, b) => {
          const k = (dx === 1 || dy === 1) ? n - 1 - b : b
          return dx ? a * n + k : k * n + a
        })
        const vals = idx.map((i) => grid[i]).filter(Boolean), out = []
        for (let i = 0; i < vals.length; i++) {
          if (vals[i] === vals[i + 1]) {
            const v = vals[i] * 2; out.push(v); score += v; fresh.push(idx[out.length - 1]); i++
            if (v === 2048 && !reached) { reached = true; beep(1319, 300, 'triangle') }
          } else out.push(vals[i])
        }
        idx.forEach((i, b) => { const v = out[b] || 0; if (grid[i] !== v) moved = true; grid[i] = v })
      }
      if (!moved) return
      fresh.length ? good() : beep(400, 30)
      fresh.push(addTile()); render(fresh)
      if (!canMove()) ctx.timeout(() => ctx.end(score, `Sin movimientos. Ficha mayor: ${Math.max(...grid)}`), 700)
    }
    quit.onclick = () => ctx.end(score, `Ficha mayor: ${Math.max(...grid)}`)
    direcciones(ctx, board, move, false)
    render([addTile(), addTile()])
  },
})
