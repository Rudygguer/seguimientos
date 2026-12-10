registrar({
  id: 'diferente', name: 'Encuentra el diferente', emoji: '🔍', cat: 'Memoria y atención', nuevo: true,
  desc: 'Hay un dibujo distinto entre todos. ¡Encuéntralo rápido!', fmt: pts,
  css: `
    .df { display:grid; gap:4px; width:min(92vw, 400px); }
    .df button { aspect-ratio:1; border:0; border-radius:10px; background:var(--card); cursor:pointer; padding:0; line-height:1; }
    .df button.show { background:var(--ok); }`,
  start(ctx, el) {
    const easy = [['🍎','🍌'],['🐶','🐸'],['⚽','🏀'],['🌞','🌙'],['🚗','🚀'],['🍕','🍔'],['🐱','🐟'],['🌲','🌵']]
    const mid = [['🍎','🍅'],['🐶','🐺'],['🐯','🦁'],['🍊','🍑'],['🐮','🐷'],['🌸','🌺'],['🚗','🚕'],['🍋','🍌'],['🐻','🐨']]
    const hard = [['😀','😃'],['😄','😆'],['😐','😑'],['🙂','😊'],['😺','😸'],['🌍','🌏'],['🕐','🕑'],['📗','📘'],['😗','😙']]
    const sets = ctx.pick([easy, easy.concat(mid), mid.concat(hard)])
    const total = ctx.pick([40, 30, 30]), maxN = ctx.pick([6, 7, 8])
    let score = 0, left = total, busy = false
    const bar = h('<div class="bar"><i style="width:100%"></i></div>')
    const grid = h('<div class="df"></div>')
    el.append(bar, grid, h('<p class="msg">Si tocas uno igual pierdes 3 segundos.</p>'))
    ctx.score(pts(0))
    const tick = () => { bar.firstChild.style.width = Math.max(0, (left / total) * 100) + '%'; if (left <= 0) ctx.end(score, '¡Tiempo!') }
    function next() {
      busy = false
      const n = Math.min(maxN, 3 + Math.floor(score / 2))
      const [a, b] = shuffle(sets[rnd(sets.length)].slice()), odd = rnd(n * n)
      grid.style.gridTemplateColumns = `repeat(${n}, 1fr)`
      grid.innerHTML = ''
      for (let i = 0; i < n * n; i++) {
        const c = h(`<button style="font-size:${Math.min(2.6, 9 / n)}rem">${i === odd ? b : a}</button>`)
        c.onclick = () => {
          if (busy) return
          if (i === odd) { busy = true; score++; good(); ctx.score(pts(score)); c.classList.add('show'); ctx.timeout(next, 250) }
          else { left -= 3; bad(); vibrate(80); tick() }
        }
        grid.append(c)
      }
    }
    next()
    ctx.interval(() => { left--; tick() }, 1000)
  },
})
