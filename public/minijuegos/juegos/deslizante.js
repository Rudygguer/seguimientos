registrar({
  id: 'deslizante', name: 'Rompecabezas', emoji: '🧩', cat: 'Pensar', nuevo: true, lower: true,
  desc: 'Ordena los números moviendo las fichas al hueco.', fmt: (v) => plural(v, 'movimiento'),
  css: `
    .sl { display:grid; gap:6px; padding:6px; background:#140d33; border-radius:16px; width:min(92vw, 400px); }
    .sl button { aspect-ratio:1; border:0; border-radius:12px; background:var(--card2); font-weight:800; cursor:pointer; transition:background .2s; }
    .sl button.ok { background:#2f9e68; }
    .sl button.hole { visibility:hidden; }`,
  start(ctx, el) {
    const n = ctx.pick([3, 4, 5]), N = n * n
    const grid = h(`<div class="sl" style="grid-template-columns:repeat(${n}, 1fr)"></div>`)
    const btns = Array.from({ length: N }, (_, i) => { const b = h('<button></button>'); b.style.fontSize = `${n === 3 ? 2.2 : n === 4 ? 1.7 : 1.35}rem`; b.onclick = () => tap(i); grid.append(b); return b })
    el.append(h('<p class="msg">Ordena del 1 al ' + (N - 1) + '. Las fichas en su lugar se ponen verdes.</p>'), grid)
    let tiles = Array.from({ length: N }, (_, i) => (i + 1) % N), moves = 0, done = false
    // Se revuelve con movimientos válidos, así siempre tiene solución.
    let blank = N - 1, prev = -1
    for (let k = 0; k < 40 * N; k++) {
      const x = blank % n, y = Math.floor(blank / n)
      const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy])
        .filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => b * n + a).filter((i) => i !== prev)
      const j = opts[rnd(opts.length)]; tiles[blank] = tiles[j]; tiles[j] = 0; prev = blank; blank = j
    }
    const render = () => tiles.forEach((v, i) => {
      btns[i].textContent = v || ''
      btns[i].className = v === 0 ? 'hole' : v === i + 1 ? 'ok' : ''
    })
    ctx.score(plural(0, 'movimiento'))
    render()
    // Se puede tocar cualquier ficha de la misma fila o columna que el hueco: se corren todas.
    function tap(i) {
      if (done) return
      const b = tiles.indexOf(0), bx = b % n, by = Math.floor(b / n), x = i % n, y = Math.floor(i / n)
      if (i === b || (x !== bx && y !== by)) return
      const step = x === bx ? (y > by ? n : -n) : (x > bx ? 1 : -1)
      for (let k = b; k !== i; k += step) tiles[k] = tiles[k + step]
      tiles[i] = 0; moves++; beep(500, 30); render()
      ctx.score(plural(moves, 'movimiento'))
      if (tiles.every((v, k) => v === (k + 1) % N)) { done = true; good(); ctx.timeout(() => ctx.end(moves, '¡Lo resolviste!'), 700) }
    }
  },
})
