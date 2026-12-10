// Núcleo de los minijuegos: utilidades, sonido, dificultad, récords, menú y partidas.
// Cada juego vive en juegos/<nombre>.js y se agrega con registrar({...}).
'use strict'

const $main = document.getElementById('main')
const $title = document.getElementById('title')
const $score = document.getElementById('score')
const $back = document.getElementById('back')
const $mute = document.getElementById('mute')

// ---------- Utilidades ----------
const rnd = (n) => Math.floor(Math.random() * n)
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
const plural = (n, uno, varios = uno + 's') => n + ' ' + (n === 1 ? uno : varios)
const pts = (v) => plural(v, 'punto')
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// Lienzo nítido en pantallas de alta densidad.
function makeCanvas(w, hgt) {
  const c = document.createElement('canvas'), dpr = window.devicePixelRatio || 1
  c.width = Math.round(w * dpr); c.height = Math.round(hgt * dpr); c.style.width = w + 'px'; c.style.height = hgt + 'px'
  const g = c.getContext('2d'); g.scale(dpr, dpr)
  return [c, g]
}
// Tamaño de lienzo que cabe en la pantalla, dejando sitio para el encabezado y un texto.
const canvasSize = (maxW = 400, maxH = 600, reserve = 200) =>
  [Math.min(window.innerWidth - 28, maxW), Math.max(320, Math.min(window.innerHeight - reserve, maxH))]

// ---------- Sonido y vibración (se pueden silenciar) ----------
let muted = localStorage.getItem('mj_mute') === '1'
function paintMute() {
  $mute.textContent = muted ? '🔇' : '🔊'
  $mute.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar')
}
$mute.onclick = () => { muted = !muted; localStorage.setItem('mj_mute', muted ? '1' : '0'); paintMute(); good() }
paintMute()

let audio
function beep(freq = 600, ms = 90, type = 'sine', vol = 0.15) {
  if (muted) return
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)()
    const o = audio.createOscillator(), g = audio.createGain()
    o.type = type; o.frequency.value = freq
    g.gain.setValueAtTime(vol, audio.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000)
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + ms / 1000)
  } catch {}
}
const good = () => beep(880, 80, 'triangle')
const bad = () => beep(160, 220, 'sawtooth', 0.1)
const vibrate = (ms) => { if (!muted) navigator.vibrate?.(ms) }

// ---------- Dificultad ----------
const DIFS = [
  { id: 'facil', name: 'Fácil', e: '🙂' },
  { id: 'normal', name: 'Normal', e: '😎' },
  { id: 'dificil', name: 'Difícil', e: '🔥' },
]
let dif = clamp(Number(localStorage.getItem('mj_dif') ?? 1) || 0, 0, 2)
if (localStorage.getItem('mj_dif') === null) dif = 1

// ---------- Récords (uno por juego y dificultad) ----------
// Normal usa la clave de siempre, para no perder los récords anteriores.
const bestKey = (id, d) => 'mj_best_' + id + (d === 1 ? '' : '_' + DIFS[d].id)
const getBest = (id, d = dif) => { const v = localStorage.getItem(bestKey(id, d)); return v === null ? null : Number(v) }
function saveBest(game, value) {
  const prev = getBest(game.id)
  const better = prev === null || (game.lower ? value < prev : value > prev)
  if (better) localStorage.setItem(bestKey(game.id, dif), value)
  return { best: better ? value : prev, record: better && prev !== null }
}

// ---------- Registro de juegos ----------
const CATS = ['Agilidad', 'Pensar', 'Memoria y atención']
const GAMES = []
function registrar(game) {
  GAMES.push(game)
  if (game.css) { const s = document.createElement('style'); s.textContent = game.css; document.head.append(s) }
}

// Controles de dirección: flechas o WASD del teclado y deslizar el dedo sobre `el`.
// continuo: avisa durante el deslizamiento (serpiente); si no, una vez al soltar (fichas).
function direcciones(ctx, el, cb, continuo = false) {
  const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }
  ctx.on(window, 'keydown', (e) => { const k = keys[e.key]; if (k) { e.preventDefault(); cb(...k) } })
  let sx = 0, sy = 0
  const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])
  ctx.on(el, 'touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY }, { passive: true })
  ctx.on(el, 'touchmove', (e) => {
    e.preventDefault()
    if (!continuo) return
    const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
    cb(...dirOf(dx, dy)); sx = e.touches[0].clientX; sy = e.touches[0].clientY
  }, { passive: false })
  if (!continuo) ctx.on(el, 'touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 30) cb(...dirOf(dx, dy))
  })
}

// ---------- Partidas ----------
// Cada partida tiene su propio contexto: al salir se limpian todos sus temporizadores y eventos.
let current = null
function makeCtx(game) {
  const timers = [], ivs = [], offs = []
  let raf = 0
  const ctx = {
    alive: true,
    diff: dif,
    pick: (arr) => arr[dif],
    timeout(f, ms) { timers.push(setTimeout(() => ctx.alive && f(), ms)) },
    interval(f, ms) { const id = setInterval(() => ctx.alive && f(), ms); ivs.push(id); return id },
    clearInterval(id) { clearInterval(id) },
    frame(f) { raf = requestAnimationFrame((t) => ctx.alive && f(t)) },
    on(t, ev, f, o) { t.addEventListener(ev, f, o); offs.push(() => t.removeEventListener(ev, f, o)) },
    score(v) { $score.textContent = v },
    stop() {
      ctx.alive = false
      timers.forEach(clearTimeout); ivs.forEach(clearInterval); cancelAnimationFrame(raf); offs.forEach((f) => f())
    },
    // value null = partida perdida sin resultado (no guarda récord).
    end(value, text) {
      if (!ctx.alive) return
      ctx.stop()
      const res = value === null ? { best: getBest(game.id), record: false } : saveBest(game, value)
      $main.innerHTML = ''
      const card = h(`<div class="card">
        <div class="e">${game.emoji}</div>
        <div>${text || 'Tu resultado'}</div>
        ${value === null ? '' : `<div class="big">${game.fmt(value)}</div>`}
        ${res.record ? '<div class="rec">🏆 ¡Nuevo récord!</div>'
          : res.best === null ? '' : `<div class="msg">Récord: ${game.fmt(res.best)}</div>`}
        <div class="msg">${DIFS[dif].e} ${DIFS[dif].name}</div>
        <div class="row"><button class="btn">Otra vez</button><button class="btn sec">Menú</button></div>
      </div>`)
      const [again, menu] = card.querySelectorAll('button')
      again.onclick = () => play(game)
      menu.onclick = showMenu
      $main.append(card)
      if (res.record) { good(); setTimeout(() => beep(1175, 140, 'triangle'), 110) }
    },
  }
  return ctx
}

function header(title, inGame) {
  if (current) current.stop()
  current = null
  $title.textContent = title
  $score.textContent = ''
  $back.classList.toggle('hidden', !inGame)
  $main.innerHTML = ''
  window.scrollTo(0, 0)
}

function difSelector(onChange) {
  const seg = h('<div class="seg" role="group" aria-label="Dificultad"></div>')
  DIFS.forEach((d, i) => {
    const b = h(`<button class="${i === dif ? 'on' : ''}">${d.e} ${d.name}</button>`)
    b.onclick = () => { dif = i; localStorage.setItem('mj_dif', i); onChange() }
    seg.append(b)
  })
  return seg
}

function showMenu() {
  header('🎮 Minijuegos', false)
  $main.append(h('<p class="msg">Elige la dificultad y un juego. Tus récords se guardan en este celular.</p>'))
  $main.append(difSelector(showMenu))
  const recs = h('<button class="btn sec small">🏆 Ver todos los récords</button>')
  recs.onclick = showRecords
  $main.append(recs)
  for (const cat of CATS) {
    const games = GAMES.filter((g) => g.cat === cat)
    if (!games.length) continue
    $main.append(h(`<h2>${cat}</h2>`))
    const grid = h('<div class="grid"></div>')
    for (const g of games) {
      const b = getBest(g.id)
      const t = h(`<button class="tile">${g.nuevo ? '<span class="nuevo">NUEVO</span>' : ''}<div class="e">${g.emoji}</div><b>${g.name}</b>
        <small>${g.desc}</small><small class="best">${b === null ? '&nbsp;' : '🏆 ' + g.fmt(b)}</small></button>`)
      t.onclick = () => play(g)
      grid.append(t)
    }
    $main.append(grid)
  }
}

function showRecords() {
  header('🏆 Récords', true)
  const table = h(`<table class="recs"><tr><th>Juego</th>${DIFS.map((d) => `<th>${d.e} ${d.name}</th>`).join('')}</tr></table>`)
  for (const g of GAMES) {
    const row = document.createElement('tr')
    row.innerHTML = `<td>${g.emoji} ${g.name}</td>` + DIFS.map((_, i) => {
      const b = getBest(g.id, i)
      return b === null ? '<td>—</td>' : `<td class="v">${g.fmt(b)}</td>`
    }).join('')
    table.append(row)
  }
  $main.append(table)
  const del = h('<button class="btn sec small">Borrar todos los récords</button>')
  del.onclick = () => {
    if (!confirm('¿Borrar todos los récords de todos los juegos?')) return
    Object.keys(localStorage).filter((k) => k.startsWith('mj_best_')).forEach((k) => localStorage.removeItem(k))
    showRecords()
  }
  $main.append(del)
}

function play(game) {
  header(game.emoji + ' ' + game.name, true)
  current = makeCtx(game)
  game.start(current, $main)
}
$back.onclick = showMenu

window.addEventListener('DOMContentLoaded', showMenu)
