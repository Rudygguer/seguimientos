registrar({
  id: 'memoria', name: 'Memoria', emoji: '🧠', cat: 'Memoria y atención', desc: 'Encuentra las parejas en pocos intentos.', lower: true,
  fmt: (v) => plural(v, 'intento'),
  css: `
    .mem { display:grid; grid-template-columns:repeat(4, 1fr); gap:10px; width:min(92vw, 400px); }
    .mc { aspect-ratio:1; border:0; border-radius:14px; background:var(--card2); font-size:clamp(1.8rem, 9vw, 2.6rem); cursor:pointer; transition:transform .2s, background .2s; }
    .mc.up { background:#fff; transform:rotateY(180deg); }
    .mc.ok { background:var(--ok); }
    .mc span { display:inline-block; transform:rotateY(180deg); }`,
  start(ctx, el) {
    const pairs = ctx.pick([6, 8, 10])
    const pool = ['🐶','🐱','🦊','🐼','🐸','🦁','🐵','🐙','🦄','🐝','🍕','🍩','⚽','🎸','🚀','🌈','🍉','🎈']
    const deck = shuffle(shuffle(pool.slice()).slice(0, pairs).flatMap((e) => [e, e]))
    let first = null, lock = false, moves = 0, found = 0
    const grid = h('<div class="mem"></div>')
    el.append(h(`<p class="msg">Toca dos cartas. Si son iguales se quedan. Hay ${pairs} parejas.</p>`), grid)
    ctx.score(plural(0, 'intento'))
    deck.forEach((e) => {
      const c = h('<button class="mc"><span></span></button>'); c.e = e
      c.onclick = () => {
        if (lock || c === first || c.classList.contains('up')) return
        c.classList.add('up'); c.firstChild.textContent = e; beep(520, 50)
        if (!first) { first = c; return }
        moves++; ctx.score(plural(moves, 'intento'))
        if (first.e === c.e) {
          first.classList.add('ok'); c.classList.add('ok'); first = null; found++; good()
          if (found === pairs) ctx.timeout(() => ctx.end(moves, '¡Encontraste todas!'), 500)
        } else {
          lock = true; const a = first; first = null
          ctx.timeout(() => {
            for (const x of [a, c]) { x.classList.remove('up'); x.firstChild.textContent = '' }
            lock = false
          }, 750)
        }
      }
      grid.append(c)
    })
  },
})
