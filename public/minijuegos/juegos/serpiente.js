registrar({
  id: 'serpiente', name: 'Serpiente', emoji: '🐍', cat: 'Agilidad', desc: 'Come manzanas y no choques. Desliza o usa flechas.',
  fmt: (v) => plural(v, 'manzana'),
  css: `
    .pad { display:grid; grid-template-columns:repeat(3, 60px); grid-template-rows:repeat(2, 52px); gap:8px; }
    .pad button { border:0; border-radius:12px; background:var(--card2); font-size:1.4rem; cursor:pointer; touch-action:manipulation; }`,
  start(ctx, el) {
    const N = 16, size = Math.min(window.innerWidth - 28, 380), cell = size / N
    const wrap = ctx.diff === 0 // En fácil se atraviesan las paredes.
    let speed = ctx.pick([190, 150, 115]); const minSpeed = ctx.pick([100, 70, 55])
    const [cv, g] = makeCanvas(size, size)
    const pad = h(`<div class="pad"><span></span><button data-d="0,-1">⬆️</button><span></span>
      <button data-d="-1,0">⬅️</button><button data-d="0,1">⬇️</button><button data-d="1,0">➡️</button></div>`)
    el.append(cv, pad)
    if (wrap) el.append(h('<p class="msg">En fácil puedes atravesar las paredes.</p>'))
    let snake = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }], dir = { x: 1, y: 0 }, queue = [], food, eaten = 0, iv
    ctx.score(plural(0, 'manzana'))
    const place = () => { do food = { x: rnd(N), y: rnd(N) }; while (snake.some((s) => s.x === food.x && s.y === food.y)) }
    place()
    const turn = (x, y) => {
      const last = queue.length ? queue[queue.length - 1] : dir
      if ((x === -last.x && y === -last.y) || (x === last.x && y === last.y)) return
      if (queue.length < 3) queue.push({ x, y })
    }
    pad.querySelectorAll('button').forEach((b) => ctx.on(b, 'pointerdown', (e) => { e.preventDefault(); turn(...b.dataset.d.split(',').map(Number)) }))
    direcciones(ctx, cv, turn, true)
    function draw() {
      g.fillStyle = '#140d33'; g.fillRect(0, 0, size, size)
      g.fillStyle = '#1b1240'
      for (let y = 0; y < N; y++) for (let x = (y % 2); x < N; x += 2) g.fillRect(x * cell, y * cell, cell, cell)
      g.font = `${cell * 0.85}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'
      g.fillText('🍎', food.x * cell + cell / 2, food.y * cell + cell / 2 + 1)
      snake.forEach((s, i) => {
        g.fillStyle = i === 0 ? '#ffcf3f' : `hsl(${140 - i * 3}, 70%, ${55 - Math.min(i, 20)}%)`
        g.beginPath(); g.roundRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2, cell * 0.3); g.fill()
      })
    }
    function tick() {
      if (queue.length) dir = queue.shift()
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y }
      if (wrap) { head.x = (head.x + N) % N; head.y = (head.y + N) % N }
      const grow = head.x === food.x && head.y === food.y
      const body = grow ? snake : snake.slice(0, -1)
      if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some((s) => s.x === head.x && s.y === head.y)) {
        bad(); vibrate(200); return ctx.end(eaten, '¡Chocaste!')
      }
      snake = [head, ...body]
      if (grow) {
        eaten++; good(); ctx.score(plural(eaten, 'manzana')); place()
        if (speed > minSpeed) { speed -= 5; ctx.clearInterval(iv); iv = ctx.interval(tick, speed) }
      }
      draw()
    }
    draw()
    iv = ctx.interval(tick, speed)
  },
})
