registrar({
  id: 'minas', name: 'Buscaminas', emoji: '💣', cat: 'Pensar', nuevo: true, lower: true,
  desc: 'Descubre todas las casillas sin pisar una mina.', fmt: (v) => plural(v, 'segundo'),
  css: `
    .ms { display:grid; gap:3px; width:min(94vw, 420px); }
    .ms button { aspect-ratio:1; border:0; border-radius:6px; background:#4a3797; font-weight:800; padding:0;
      font-size:clamp(.8rem, 4vw, 1.15rem); cursor:pointer; touch-action:manipulation; }
    .ms button.open { background:#1b1240; cursor:default; }
    .ms button.boom { background:var(--bad); }
    .ms-mode { display:flex; gap:8px; }
    .ms-mode button.on { background:var(--acc); color:#2a1d00; }`,
  start(ctx, el) {
    const { c: C, r: R, m: M } = ctx.pick([{ c: 8, r: 8, m: 9 }, { c: 9, r: 11, m: 17 }, { c: 10, r: 13, m: 28 }])
    const colors = ['', '#4aa3ff', '#3ddc84', '#ff5c7a', '#b77cff', '#ff9a3c', '#3fe0d0', '#fff', '#aaa']
    let mines = null, open = 0, flags = 0, secs = 0, started = false, done = false, flagMode = false
    const st = Array.from({ length: C * R }, () => ({ mine: false, n: 0, open: false, flag: false }))
    const modes = h('<div class="ms-mode"><button class="btn sec small on">⛏️ Descubrir</button><button class="btn sec small">🚩 Bandera</button></div>')
    const [mDig, mFlag] = modes.children
    mDig.onclick = () => { flagMode = false; mDig.classList.add('on'); mFlag.classList.remove('on') }
    mFlag.onclick = () => { flagMode = true; mFlag.classList.add('on'); mDig.classList.remove('on') }
    const grid = h(`<div class="ms" style="grid-template-columns:repeat(${C}, 1fr)"></div>`)
    const btns = st.map((_, i) => { const b = h('<button></button>'); grid.append(b); return b })
    el.append(modes, grid, h(`<p class="msg">${M} minas. Mantén presionada una casilla para poner bandera.</p>`))
    const hud = () => ctx.score(`⏱ ${secs} s · 🚩 ${flags}/${M}`)
    hud()
    const neigh = (i) => {
      const x = i % C, y = Math.floor(i / C), out = []
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy
        if ((dx || dy) && nx >= 0 && ny >= 0 && nx < C && ny < R) out.push(ny * C + nx)
      }
      return out
    }
    // Las minas se ponen después del primer toque, lejos de esa casilla.
    function plant(safe) {
      const avoid = new Set([safe, ...neigh(safe)])
      const spots = shuffle(st.map((_, i) => i).filter((i) => !avoid.has(i))).slice(0, M)
      spots.forEach((i) => (st[i].mine = true))
      st.forEach((s, i) => (s.n = neigh(i).filter((j) => st[j].mine).length))
      mines = spots
    }
    function paint(i) {
      const s = st[i], b = btns[i]
      b.classList.toggle('open', s.open)
      b.textContent = s.open ? (s.mine ? '💣' : s.n || '') : s.flag ? '🚩' : ''
      b.style.color = colors[s.n] || ''
    }
    function reveal(i) {
      const stack = [i]
      while (stack.length) {
        const k = stack.pop(), s = st[k]
        if (s.open || s.flag) continue
        s.open = true; open++; paint(k)
        if (!s.n) stack.push(...neigh(k))
      }
    }
    function toggleFlag(i) {
      const s = st[i]; if (s.open || done) return
      s.flag = !s.flag; flags += s.flag ? 1 : -1; paint(i); hud(); beep(s.flag ? 700 : 450, 40)
    }
    function dig(i) {
      const s = st[i]; if (s.open || s.flag || done) return
      if (!mines) plant(i)
      if (!started) { started = true; ctx.interval(() => { secs++; hud() }, 1000) }
      if (s.mine) {
        done = true; bad(); vibrate(300)
        mines.forEach((k) => { st[k].open = true; paint(k) }); btns[i].classList.add('boom')
        return ctx.timeout(() => ctx.end(null, '💥 Pisaste una mina'), 1500)
      }
      reveal(i); beep(560, 30)
      if (open === C * R - M) {
        done = true; good(); mines.forEach((k) => { st[k].flag = true; paint(k) })
        ctx.timeout(() => ctx.end(Math.max(1, secs), '¡Despejaste el campo!'), 900)
      }
    }
    btns.forEach((b, i) => {
      let timer = 0, long = false
      ctx.on(b, 'pointerdown', () => { long = false; clearTimeout(timer); timer = setTimeout(() => { long = true; toggleFlag(i); vibrate(30) }, 450) })
      const cancel = () => clearTimeout(timer)
      ctx.on(b, 'pointerup', cancel); ctx.on(b, 'pointerleave', cancel); ctx.on(b, 'pointercancel', cancel)
      ctx.on(b, 'contextmenu', (e) => { e.preventDefault(); if (!long) toggleFlag(i); long = true })
      ctx.on(b, 'click', () => { if (long) return; flagMode ? toggleFlag(i) : dig(i) })
    })
  },
})
