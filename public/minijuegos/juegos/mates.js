registrar({
  id: 'mates', name: 'Cálculo rápido', emoji: '➗', cat: 'Pensar', desc: 'Resuelve todas las cuentas que puedas a tiempo.', fmt: pts,
  css: `
    .q { font-size:2.8rem; font-weight:800; margin:10px 0; }
    .opts { display:grid; grid-template-columns:1fr 1fr; gap:12px; width:min(92vw, 380px); }
    .opts button { border:0; border-radius:16px; padding:20px 0; font-size:1.6rem; font-weight:800; background:var(--card2); cursor:pointer; }
    .opts button.ok { background:var(--ok); }
    .opts button.bad { background:var(--bad); }`,
  start(ctx, el) {
    const total = ctx.pick([45, 30, 25]), boost = ctx.pick([0, 0, 2])
    let score = 0, left = total, busy = false
    const bar = h('<div class="bar"><i style="width:100%"></i></div>')
    const q = h('<div class="q"></div>')
    const opts = h('<div class="opts"></div>')
    el.append(h(`<p class="msg">Tienes ${total} segundos.</p>`), bar, q, opts)
    ctx.score(pts(0))
    function next() {
      busy = false
      const lvl = Math.min(4, Math.floor(score / 5) + boost)
      const ops = ctx.diff === 0 || score < 3 ? ['+', '−'] : ['+', '−', '×']
      const op = ops[rnd(ops.length)]
      let a, b, ans
      if (op === '+') { a = rnd(10 + lvl * 20) + 1; b = rnd(10 + lvl * 20) + 1; ans = a + b }
      else if (op === '−') { a = rnd(10 + lvl * 20) + 5; b = rnd(a) + 1; ans = a - b }
      else { a = rnd(5 + lvl * 2) + 2; b = rnd(9) + 2; ans = a * b }
      q.textContent = `${a} ${op} ${b}`
      const set = new Set([ans])
      while (set.size < 4) { const w = ans + (rnd(11) - 5) || ans + 6; if (w >= 0) set.add(w) }
      opts.innerHTML = ''
      shuffle([...set]).forEach((v) => {
        const b = h(`<button>${v}</button>`)
        b.onclick = () => {
          if (busy) return
          busy = true
          if (v === ans) { score++; good(); b.classList.add('ok') }
          else { bad(); b.classList.add('bad'); [...opts.children].find((x) => +x.textContent === ans).classList.add('ok') }
          ctx.score(pts(score))
          ctx.timeout(next, v === ans ? 180 : 600)
        }
        opts.append(b)
      })
    }
    next()
    ctx.interval(() => {
      left--; bar.firstChild.style.width = (left / total) * 100 + '%'
      if (left <= 0) ctx.end(score, '¡Tiempo!')
    }, 1000)
  },
})
