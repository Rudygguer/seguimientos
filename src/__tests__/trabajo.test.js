import { describe, expect, it } from 'vitest'
import * as L from '../../public/trabajo/logica.js'
import { readFileSync, readdirSync } from 'node:fs'
import { COLORES, LETRAS, TEMAS, dificiles } from '../../public/trabajo/apariencia.js'

const D = '2026-12-14' // lunes
const h = (t, d = D) => L.momento(d, t)
const MIN = 60000
const m = (t, e, nota) => ({ t: h(t), e, ...(nota ? { nota } : {}) })
const turno = [m('08:00:12', 'trabajo'), m('10:00:12', 'break'), m('10:15:40', 'trabajo'), m('11:00:00', 'issue'), m('11:05:00', 'trabajo'), m('12:00:00', 'fuera')]
const noche = h('23:00')

describe('tiempo', () => {
  it('separa trabajo, break e issues con segundos', () => {
    const t = L.totalesDia(turno, D, noche)
    expect(L.duracion(t.trabajo)).toBe('3:39:20')
    expect(L.duracion(t.break)).toBe('0:15:28')
    expect(L.duracion(t.issue)).toBe('0:05:00')
  })
  it('el tramo abierto corre hoy; en otro día espera el logout', () => {
    const abierto = [m('08:00', 'trabajo')]
    expect(L.totalesDia(abierto, D, h('09:30')).trabajo).toBe(90 * MIN)
    const manana = h('09:00', '2026-12-15')
    expect(L.totalesDia(abierto, D, manana).trabajo).toBe(0)
    expect(L.faltaLogout(abierto, D, manana)).toBe(true)
  })
  it('volver a entrar tras logout no cuenta el hueco', () => {
    const x = L.marcar(turno, 'trabajo', h('13:00'))
    expect(L.totalesDia(x, D, h('13:10')).trabajo - L.totalesDia(turno, D, noche).trabajo).toBe(10 * MIN)
  })
  it('suma rangos sin salirse de las fechas', () => {
    const dias = { [D]: { marcas: turno }, '2026-11-30': { marcas: turno } }
    expect(L.totalesRango(dias, '2026-12-01', '2026-12-31', h('08:00', '2026-12-20')).break).toBe(928000)
  })
})

describe('correcciones', () => {
  it('alargar un break acorta el trabajo siguiente', () => {
    const x = L.editarTramo(turno, 1, { e: 'break', ini: h('10:00:12'), fin: h('10:30:12') }, noche)
    expect(L.totalesDia(x, D, noche).break).toBe(30 * MIN)
    expect(x[2].t).toBe(h('10:30:12'))
  })
  it('rechaza cruces, orden invertido y futuro', () => {
    const ed = (ini, fin, ahora = noche) => () => L.editarTramo(turno, 1, { e: 'break', ini: h(ini), fin: h(fin) }, ahora)
    expect(ed('07:00', '10:10')).toThrow('anterior')
    expect(ed('10:00', '11:30')).toThrow('siguiente')
    expect(ed('10:20', '10:10')).toThrow('después')
    expect(ed('10:00', '10:10', h('09:00'))).toThrow('futuro')
  })
  it('poner fin al trabajo abierto es un logout', () => {
    const x = L.editarTramo([m('08:00', 'trabajo')], 0, { e: 'trabajo', ini: h('08:00'), fin: h('17:00') }, noche)
    expect(L.estadoFinal(x)).toBe('fuera')
  })
  it('agrega un break olvidado y sigue trabajando', () => {
    const x = L.agregarTramo([m('08:00', 'trabajo')], { e: 'break', ini: h('09:00'), fin: h('09:15') }, h('10:00'))
    expect(x.map((y) => y.e)).toEqual(['trabajo', 'break', 'trabajo'])
    expect(L.totalesDia(x, D, h('10:00')).trabajo).toBe(105 * MIN)
  })
  it('agrega un turno completo a un día vacío', () => {
    const x = L.agregarTramo([], { e: 'trabajo', ini: h('08:00'), fin: h('16:00') }, noche)
    expect(x.map((y) => y.e)).toEqual(['trabajo', 'fuera'])
  })
  it('quitar una pausa la vuelve trabajo', () => {
    const x = L.quitarTramo(turno, 1)
    expect(L.totalesDia(x, D, noche).break).toBe(0)
    expect(x).toHaveLength(4)
  })
})

describe('metas', () => {
  it('lee horas escritas de varias formas', () => {
    expect(['8', '8.5', '8,5', '8:30', ''].map(L.leerHoras)).toEqual([480 * MIN, 510 * MIN, 510 * MIN, 510 * MIN, null])
    expect([L.leerHoras('ocho'), L.leerHoras('0')]).toEqual([NaN, NaN])
  })
  it('lee el límite de break en minutos u horas', () => {
    expect(['45', '90', '1:15', ''].map(L.leerBreak)).toEqual([45 * MIN, 90 * MIN, 75 * MIN, null])
    expect(['0', 'x', '1:75', '1.5'].map(L.leerBreak)).toEqual([NaN, NaN, NaN, NaN])
  })
})

describe('apariencia', () => {
  it.each(Object.entries(TEMAS))('el tema %s tiene todos los colores y se lee bien', (_, t) => {
    expect(Object.keys(t).sort()).toEqual(Object.keys(COLORES).sort())
    expect(dificiles(t)).toEqual([])
  })
  it('cada letra tiene su archivo, su @font-face y su copia sin internet', () => {
    const letras = Object.keys(LETRAS).filter((l) => l !== 'normal').sort()
    const sacar = (archivo, re) => [...readFileSync(`public/trabajo/${archivo}`, 'utf8').matchAll(re)].map((m) => m[1]).sort()
    expect(readdirSync('public/trabajo/letras').filter((f) => f.endsWith('.woff2')).map((f) => f.slice(0, -6)).sort()).toEqual(letras)
    expect(sacar('letras/letras.css', /font-family: (\w+)/g)).toEqual(letras)
    expect(sacar('sw.js', /(?<=^  .*)'([a-z]+)'(?=,)(?!, \()/gm)).toEqual(letras)
  })
})
