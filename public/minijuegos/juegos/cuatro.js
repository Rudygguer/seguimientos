registrar({
  id: 'cuatro', name: 'Cuatro en línea', emoji: '🟡', cat: 'Pensar', nuevo: true,
  desc: 'Suelta fichas y alinea 4 antes que la máquina.', fmt: (v) => plural(v, 'victoria'),
  css: `
    .c4 { display:grid; grid-template-columns:repeat(7, 1fr); gap:5px; padding:8px; background:#2f5bd3; border-radius:16px; width:min(94vw, 420px); }
    .c4 div { aspect-ratio:1; border-radius:50%; background:#140d33; cursor:pointer; }
    .c4 .p1 { background:#ff4d5e; }
    .c4 .p2 { background:#ffd23f; }
    .c4 .drop { animation:c4drop .3s ease-in; }
    .c4 .win { box-shadow:0 0 0 4px #fff inset; }
    @keyframes c4drop { from { transform:translateY(-260%) } }`,
  start(ctx, el) {
    const C = 7, R = 6
    const depth = ctx.pick([1, 3, 6]), slip = ctx.pick([0.35, 0.12, 0])
    const info = h('<p class="msg"></p>')
    const boardEl = h('<div class="c4"></div>')
    const cells = Array.from({ length: C * R }, (_, i) => { const d = h('<div></div>'); d.onclick = () => human(i % C); boardEl.append(d); return d })
    el.append(info, boardEl, h('<p class="msg">Tú: 🔴 · Máquina: 🟡</p>'))
    let b, wins = 0, turn, over
    ctx.score(plural(0, 'victoria'))
    const rowFor = (bd, c) => { for (let r = R - 1; r >= 0; r--) if (!bd[r * C + c]) return r; return -1 }
    function lineAt(bd, r, c, p) {
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const line = [[r, c]]
        for (const s of [1, -1]) {
          let rr = r + dr * s, cc = c + dc * s
          while (rr >= 0 && rr < R && cc >= 0 && cc < C && bd[rr * C + cc] === p) { line.push([rr, cc]); rr += dr * s; cc += dc * s }
        }
        if (line.length >= 4) return line
      }
      return null
    }
    // Puntaje del tablero para p: ventanas de 4 con fichas propias y vacías.
    function evaluate(bd, p) {
      const o = 3 - p; let s = 0
      for (let r = 0; r < R; r++) if (bd[r * C + 3] === p) s += 3; else if (bd[r * C + 3] === o) s -= 3
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const er = r + dr * 3, ec = c + dc * 3
        if (er < 0 || er >= R || ec < 0 || ec >= C) continue
        let mine = 0, theirs = 0
        for (let k = 0; k < 4; k++) { const v = bd[(r + dr * k) * C + c + dc * k]; if (v === p) mine++; else if (v === o) theirs++ }
        if (theirs === 0) s += mine === 3 ? 50 : mine === 2 ? 5 : 0
        else if (mine === 0) s -= theirs === 3 ? 80 : theirs === 2 ? 5 : 0
      }
      return s
    }
    const order = [3, 2, 4, 1, 5, 0, 6]
    function nega(bd, d, alpha, beta, p) {
      const moves = order.filter((c) => rowFor(bd, c) >= 0)
      if (!moves.length) return 0
      if (d === 0) return evaluate(bd, p)
      for (const c of moves) {
        const r = rowFor(bd, c); bd[r * C + c] = p
        const s = lineAt(bd, r, c, p) ? 100000 + d : -nega(bd, d - 1, -beta, -alpha, 3 - p)
        bd[r * C + c] = 0
        if (s > alpha) alpha = s
        if (alpha >= beta) break
      }
      return alpha
    }
    function bestMove() {
      const moves = order.filter((c) => rowFor(b, c) >= 0)
      if (Math.random() < slip) return moves[rnd(moves.length)]
      let best = moves[0], bestS = -Infinity
      for (const c of moves) {
        const r = rowFor(b, c); b[r * C + c] = 2
        const s = lineAt(b, r, c, 2) ? 1e6 : -nega(b, depth - 1, -Infinity, Infinity, 1)
        b[r * C + c] = 0
        if (s > bestS) { bestS = s; best = c }
      }
      return best
    }
    function render(last) {
      b.forEach((v, i) => { cells[i].className = v ? 'p' + v : ''; if (i === last) cells[i].classList.add('drop') })
    }
    function place(c, p) {
      const r = rowFor(b, c); if (r < 0) return false
      b[r * C + c] = p; render(r * C + c); beep(p === 1 ? 520 : 380, 50)
      const line = lineAt(b, r, c, p)
      if (line) {
        over = true; line.forEach(([rr, cc]) => cells[rr * C + cc].classList.add('win'))
        if (p === 1) { wins++; good(); info.textContent = '¡Ganaste! 🎉'; ctx.score(plural(wins, 'victoria')); ctx.timeout(newRound, 1400) }
        else { bad(); info.textContent = 'Ganó la máquina 🤖'; ctx.timeout(() => ctx.end(wins, 'Victorias seguidas'), 1500) }
      } else if (b.every(Boolean)) { over = true; info.textContent = 'Empate 🤝'; ctx.timeout(newRound, 1200) }
      return true
    }
    function cpu() {
      if (over) return
      place(bestMove(), 2)
      if (!over) { turn = 1; info.textContent = 'Tu turno: toca una columna' }
    }
    function human(c) {
      if (over || turn !== 1 || rowFor(b, c) < 0) return
      turn = 2; place(c, 1)
      if (!over) { info.textContent = 'Pensando…'; ctx.timeout(cpu, 350) }
    }
    function newRound() {
      b = Array(C * R).fill(0); over = false; render(-1)
      turn = wins % 2 === 0 ? 1 : 2
      if (turn === 2) { info.textContent = 'Empieza la máquina…'; ctx.timeout(cpu, 500) }
      else info.textContent = 'Empiezas tú: toca una columna'
    }
    newRound()
  },
})
