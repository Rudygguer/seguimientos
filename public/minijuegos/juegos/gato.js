registrar({
  id: 'gato', name: 'Tres en raya', emoji: '❌', cat: 'Pensar', desc: 'Gana seguidas a la máquina. Si pierdes, se acaba.',
  fmt: (v) => plural(v, 'victoria'),
  css: `
    .ttt { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; width:min(86vw, 330px); }
    .ttt button { aspect-ratio:1; border:0; border-radius:16px; background:var(--card2); font-size:clamp(2.4rem, 13vw, 3.4rem); font-weight:800; cursor:pointer; }
    .ttt button.win { background:var(--acc); }`,
  start(ctx, el) {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
    const winner = (b) => { for (const l of lines) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return l; return null }
    function minimax(b, me) {
      const w = winner(b); if (w) return { s: b[w[0]] === 'O' ? 1 : -1 }
      if (b.every(Boolean)) return { s: 0 }
      let best = { s: me ? -2 : 2 }
      b.forEach((v, i) => {
        if (v) return
        b[i] = me ? 'O' : 'X'; const r = minimax(b, !me); b[i] = ''
        if (me ? r.s > best.s : r.s < best.s) best = { s: r.s, i }
      })
      return best
    }
    const baseMistakes = ctx.pick([0.55, 0.35, 0.12])
    let wins = 0, board, over, mistakes, turn
    const info = h('<p class="msg"></p>')
    const grid = h('<div class="ttt"></div>')
    const cells = Array.from({ length: 9 }, (_, i) => { const c = h('<button></button>'); c.onclick = () => move(i); grid.append(c); return c })
    el.append(info, grid)
    ctx.score(plural(0, 'victoria'))
    const render = () => cells.forEach((c, i) => { c.textContent = board[i] === 'X' ? '❌' : board[i] === 'O' ? '⭕' : ''; c.classList.remove('win') })
    function newRound() {
      board = Array(9).fill(''); over = false; render()
      turn = (wins + 1) % 2 === 0 ? 'O' : 'X'
      // La máquina a veces se equivoca, para que se pueda ganar.
      mistakes = Math.max(0, baseMistakes - Math.min(0.25, wins * 0.04))
      if (turn === 'O') { info.textContent = 'Empieza la máquina…'; ctx.timeout(cpu, 450) }
      else info.textContent = 'Tú eres ❌. Empiezas tú.'
    }
    function finish() {
      const w = winner(board)
      if (!w && !board.every(Boolean)) return false
      over = true
      if (w) w.forEach((i) => cells[i].classList.add('win'))
      if (w && board[w[0]] === 'X') { wins++; good(); info.textContent = '¡Ganaste! 🎉'; ctx.score(plural(wins, 'victoria')); ctx.timeout(newRound, 1100) }
      else if (w) { bad(); info.textContent = 'Ganó la máquina 🤖'; ctx.timeout(() => ctx.end(wins, 'Victorias seguidas'), 1100) }
      else { info.textContent = 'Empate 🤝'; ctx.timeout(newRound, 1000) }
      return true
    }
    function cpu() {
      const free = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0)
      const i = Math.random() < mistakes ? free[rnd(free.length)] : minimax(board, true).i
      board[i] = 'O'; render(); beep(440, 60)
      if (!finish()) { info.textContent = 'Tu turno'; turn = 'X' }
    }
    function move(i) {
      if (over || board[i] || turn !== 'X') return
      turn = 'O'; board[i] = 'X'; render(); beep(660, 60)
      if (!finish()) { info.textContent = 'Pensando…'; ctx.timeout(cpu, 400) }
    }
    newRound()
  },
})
