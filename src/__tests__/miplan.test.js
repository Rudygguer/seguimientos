import { describe, expect, it } from 'vitest'
import { ALIMENTOS, OTRAS, PLATOS, REPARTO } from '../../public/miplan/comidas.js'
import { contraste, dificiles, TEMAS, variables } from '../../public/miplan/apariencia.js'
import { CUERPO } from '../../public/miplan/cuerpo.js'
import { ACTIVIDADES, CARDIO, CUIDADOS, EJERCICIOS, EQUIPO, MUSCULOS, musculosDe, PATRONES, videosDe } from '../../public/miplan/ejercicios.js'
import * as L from '../../public/miplan/logica.js'
import { empacar, leer, matriz, Reunir } from '../../public/miplan/qr.js'

const anio = new Date().getFullYear()
const p = (x = {}) => ({
  sexo: 'mujer', nacimiento: anio - 35, estatura: 160, meta: 65, ritmo: 0.5, actividad: 1, nivel: 1, minutos: 30, comidas: 5,
  dias: [0, 2, 4], equipo: [], cuidado: [], salud: [], noComo: [], ...x,
})
const LUN = '2026-12-21'
const estado = (x = {}) => ({ perfil: p(), inicio: '2026-12-01', ajuste: 0, pesos: {}, dias: {}, ...x })
const pesar = (ini, porDia, n = 20, desde = '2026-12-01') =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [L.sumar(desde, i), ini + porDia * i]))

describe('datos', () => {
  it('los platos usan alimentos que existen y las calorías cuadran con los nutrientes', () => {
    for (const x of PLATOS) for (const i of x.ing) expect(ALIMENTOS[i.a], `${x.id}: ${i.a}`).toBeTruthy()
    for (const [id, a] of Object.entries(ALIMENTOS)) expect(Math.abs(4 * a.p + 4 * a.c + 9 * a.g - a.k), id).toBeLessThan(a.k * 0.15 + 8)
    expect(new Set(PLATOS.map((x) => x.id)).size).toBe(PLATOS.length)
  })
  it('los ejercicios usan equipo, zonas y cuidados que existen', () => {
    for (const x of [...EJERCICIOS, ...CARDIO]) {
      if (x.equipo) expect(EQUIPO[x.equipo], x.id).toBeTruthy()
      for (const c of x.evita) expect(CUIDADOS[c], x.id).toBeTruthy()
      if (x.zona) expect(PATRONES[x.zona], x.id).toBeTruthy()
    }
  })
})

describe('calorías y ritmo', () => {
  it('usa la fórmula de Mifflin-St Jeor', () => {
    // 10*80 + 6.25*160 - 5*35 - 161 = 1464; por 1.2 + 3 días de 30 min
    expect(L.gastoDiario(p(), 80)).toBeCloseTo(1464 * 1.2 + (3 * 30 * 3 * 80) / 60 / 7, 5)
  })
  it('clasifica el ritmo', () => {
    const alto = p({ sexo: 'hombre', estatura: 175, meta: 80, actividad: 2 })
    expect(L.evaluarRitmo(alto, 100, 0.5).nivel).toBe('bueno')
    expect(L.evaluarRitmo(alto, 100, 0.9).nivel).toBe('exigente')
    expect(L.evaluarRitmo(alto, 100, 1.2).nivel).toBe('riesgoso')
    expect(L.evaluarRitmo(p(), 70, 0.7).nivel).toBe('imposible')
    expect(L.evaluarRitmo({ ...alto, salud: ['condicion'] }, 100, 0.7).nivel).toBe('riesgoso')
  })
  it('nunca baja del mínimo ni supera el ritmo seguro, elija lo que elija', () => {
    for (const sexo of ['mujer', 'hombre'])
      for (const peso of [55, 70, 90, 130])
        for (const estatura of [150, 165, 185])
          for (const ritmo of [0.1, 0.5, 1, 1.5])
            for (const ajuste of [-400, 0, 400]) {
              const x = L.calcularPlan(p({ sexo, estatura, ritmo, meta: 50 }), peso, ajuste)
              expect(x.objetivo).toBeGreaterThanOrEqual(L.MINIMO[sexo])
              expect(x.ritmo).toBeLessThanOrEqual(Math.min(1, peso * 0.01))
            }
  })
  it('no propone bajar en embarazo, antecedente alimentario, bajo peso o meta cumplida', () => {
    expect(L.calcularPlan(p({ salud: ['embarazo'] }), 80).ritmo).toBe(0)
    expect(L.calcularPlan(p({ salud: ['alimentario'] }), 80).motivo).toBe('alimentario')
    expect(L.calcularPlan(p({ meta: 40 }), 45).motivo).toBe('bajopeso')
    expect(L.calcularPlan(p(), 65).motivo).toBe('meta')
  })
})

it('pasa semanas a meses y semanas', () => {
  expect([1, 3, 4, 5, 9, 24, 31, 52].map(L.enMeses)).toEqual(['1 semana', '3 semanas', '1 mes', '1 mes y 1 semana', '2 meses', '5 meses y 2 semanas', '7 meses y 1 semana', '12 meses'])
})

describe('revisión cada dos semanas', () => {
  const HOY = '2026-12-20'
  const plan = L.calcularPlan(p(), 80).ritmo
  const comidas = { c: { D: { k: 1 }, A: { k: 1 }, C: { k: 1 } } }
  const dias = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [L.sumar('2026-12-01', i), comidas]))
  it('espera a tener dos semanas y suficientes pesos', () => {
    expect(L.revisar(estado({ inicio: '2026-12-15', pesos: pesar(80, 0) }), HOY).estado).toBe('falta')
    expect(L.revisar(estado({ pesos: { '2026-12-01': 80, [HOY]: 79 } }), HOY).estado).toBe('falta')
  })
  it('mide el ritmo real', () => expect(L.ritmoReal(pesar(80, -0.1), '2026-12-01', HOY)).toBeCloseTo(0.7, 5))
  it('si va como se esperaba no cambia nada', () => expect(L.revisar(estado({ pesos: pesar(81, -plan / 7), dias }), HOY).estado).toBe('bien'))
  it('si no baja propone un poco menos, pero primero pide anotar', () => {
    const pr = p({ actividad: 2 })
    expect(L.revisar(estado({ perfil: pr, pesos: pesar(80, 0), dias }), HOY)).toMatchObject({ estado: 'cambiar', cambio: -150 })
    expect(L.revisar(estado({ perfil: pr, pesos: pesar(80, 0) }), HOY).estado).toBe('registrar')
  })
  it('si baja demasiado rápido propone comer más', () => {
    const r = L.revisar(estado({ pesos: pesar(84, -0.2) }), HOY)
    expect(r).toMatchObject({ estado: 'cambiar', cambio: 150, rapido: true })
  })
})

describe('menú', () => {
  it('cada día queda cerca de las calorías del plan', () => {
    for (const comidas of [3, 4, 5])
      for (const obj of [1200, 1500, 1800, 2200, 2600])
        for (const [dia, cs] of Object.entries(L.menuSemana(LUN, p({ comidas }), obj))) {
          const k = cs.reduce((s, c) => s + c.k, 0)
          expect(Math.abs(k - obj) / obj, `${dia} ${comidas} comidas ${obj}: ${k}`).toBeLessThan(0.08)
        }
  })
  it('respeta lo que la persona no come y los cambios a mano', () => {
    const noComo = ['pollo', 'res', 'molida', 'cerdo', 'tilapia', 'atun', 'leche', 'queso', 'yogur']
    const m = L.menuSemana(LUN, p({ noComo }), 1500, { [`${LUN}A`]: 'lentejas', [`${LUN}D`]: 'changua' })
    for (const c of Object.values(m).flat()) {
      expect(c.plato).toBeTruthy()
      expect(c.items.some((i) => noComo.includes(i.a))).toBe(false)
    }
    expect(m[LUN].find((c) => c.m === 'A').plato.id).toBe('lentejas')
  })
  it('no repite plato el mismo día ni días seguidos', () => {
    const dias = Object.values(L.menuSemana(LUN, p(), 1600)).map((d) => d.map((c) => c.plato.id))
    dias.forEach((d, i) => {
      expect(new Set(d).size).toBe(d.length)
      if (i) expect(d.filter((x) => dias[i - 1].includes(x))).toEqual([])
    })
  })
  it('dos personas con los mismos gustos reciben los mismos platos con porciones distintas', () => {
    const a = Object.values(L.menuSemana(LUN, p(), 1300)).flat()
    const b = Object.values(L.menuSemana(LUN, p(), 2100)).flat()
    expect(a.map((c) => c.plato.id)).toEqual(b.map((c) => c.plato.id))
    expect(a.map((c) => c.k)).not.toEqual(b.map((c) => c.k))
  })
  it('sin opciones deja el espacio vacío en vez de usar algo prohibido', () => {
    const m = L.menuSemana(LUN, p({ noComo: Object.keys(ALIMENTOS) }), 1500)
    expect(m[LUN].every((c) => c.plato === null)).toBe(true)
  })
  it('escribe medidas caseras', () => {
    expect(L.medida('arroz', 180)).toBe('1½ pocillos')
    expect(L.medida('arepa', 40)).toBe('½ arepa mediana')
  })
  it('el reparto suma 1', () => {
    for (const r of Object.values(REPARTO)) expect(Object.values(r).reduce((a, b) => a + b)).toBeCloseTo(1)
  })
})

describe('ejercicio', () => {
  it('siempre hay rutina, cabe en el tiempo y respeta equipo y cuidados', () => {
    const equipos = [[], ['mancuernas'], ['gimnasio'], Object.keys(EQUIPO)]
    const cuidados = [[], ['rodilla'], ['espalda'], ['hombro'], ['rodilla', 'espalda', 'hombro']]
    for (const equipo of equipos) for (const cuidado of cuidados) for (const minutos of [15, 20, 30, 45, 60]) for (const nivel of [1, 2, 3]) {
      const x = p({ equipo, cuidado, minutos, dias: [0, 1, 2, 3, 4, 5, 6] })
      for (let d = 0; d < 7; d++) {
        const r = L.rutina(x, { nivel, vuelta: 0, fase: 0 }, d, { '0-1': 2 })
        if (r.tipo === 'cardio') {
          expect(r.vueltas * (r.fuerte + r.suave) + r.calentar + r.cerrar).toBeLessThanOrEqual(minutos)
          continue
        }
        expect(r.lista.length).toBeGreaterThanOrEqual(2)
        expect(new Set(r.lista.map((y) => y.x.id)).size).toBe(r.lista.length)
        for (const { x: e } of r.lista) {
          expect(!e.equipo || equipo.includes(e.equipo)).toBe(true)
          expect(e.evita.some((c) => cuidado.includes(c))).toBe(false)
        }
      }
    }
  })
  it('descansa los días no elegidos y sube con las rutinas cumplidas', () => {
    expect(L.rutina(p(), { nivel: 1, vuelta: 0, fase: 0 }, 1)).toBe(null)
    const dias = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [L.sumar(LUN, i), { fin: true }]))
    expect(L.etapa(estado({ dias }))).toMatchObject({ n: 4, vuelta: 1, fase: 0, nivel: 2 })
  })
})

describe('músculos', () => {
  it('cada ejercicio tiene músculos dibujados en las dos figuras', () => {
    for (const x of [...EJERCICIOS, ...CARDIO]) {
      const [fuertes, ayudan] = musculosDe(x.id)
      expect(fuertes.length, x.id).toBeGreaterThan(0)
      for (const z of [...fuertes, ...ayudan]) {
        expect(MUSCULOS[z], `${x.id}: ${z}`).toBeTruthy()
        for (const s of ['mujer', 'hombre']) expect(CUERPO[s].frente.zonas[z] || CUERPO[s].espalda.zonas[z], `${s} ${z}`).toBeTruthy()
      }
    }
  })
})

describe('buscar comida', () => {
  const lista = [...Object.values(ALIMENTOS), ...OTRAS]
  const primero = (q) => L.buscar(lista, q)[0]?.n
  it('entiende plurales, tildes, cantidades y errores comunes', () => {
    for (const q of ['huevos fritos', 'Huevo frito', '2 huevos fritos', 'guevos fritos']) expect(primero(q), q).toBe('Huevo frito (1 unidad)')
    expect(primero('arros')).toBe('Arroz')
    expect(primero('frijoles')).toBe('Fríjoles')
    expect(primero('panes')).toMatch(/^Pan/)
    expect(primero('buñuelos')).toBe('Buñuelo mediano')
    expect(primero('palomitas')).toMatch(/^Crispetas/)
    expect(primero('café con leche')).toMatch(/^Café con leche/)
    expect(primero('coca cola')).toMatch(/^Coca-Cola/)
    expect(L.buscar(lista, 'xyzw')).toEqual([])
  })
  it('si no hay nada exacto, muestra lo parecido', () => expect(L.buscar(lista, 'pollo teriyaki').length).toBeGreaterThan(0))
  it('saca la cantidad del texto', () => expect(['2 huevos', 'huevos', '1,5 arepas', '400 g de papa'].map(L.cantidadEn)).toEqual([2, 1, 1.5, 1]))
  it('los nutrientes cuadran con las calorías', () => {
    for (const x of OTRAS) {
      for (const c of ['p', 'h', 'f']) expect(Number.isFinite(x[c]), x.n).toBe(true)
      expect(4 * x.p + 4 * x.h + 9 * x.f, x.n).toBeLessThanOrEqual(x.k + 0.01)
    }
    const pl = L.calcularPlan(p(), 80)
    expect(Math.abs(pl.proteina * 4 + pl.carbos * 4 + pl.grasa * 9 - pl.objetivo)).toBeLessThan(25)
    expect(pl.carbos).toBeGreaterThan(80)
  })
  it('no hay comidas repetidas', () => expect(new Set(OTRAS.map((x) => x.n)).size).toBe(OTRAS.length))
  it('limpia lo que llega del código de barras', () => {
    const galleta = { product_name: 'Galletas de avena', brands: 'Marca, Otra', nutriments: { 'energy-kcal_100g': 450, proteins_100g: 7, carbohydrates_100g: 60, fat_100g: 18 }, serving_quantity: '30' }
    expect(L.deProducto(galleta)).toEqual({ n: 'Galletas de avena, Marca', k: 450, p: 7, h: 60, f: 18, g: 30, med: 'porción del paquete', meds: 'porciones del paquete' })
    expect(L.deProducto({ ...galleta, serving_quantity: null }).g).toBe(100)
    for (const malo of [null, undefined, {}, { ...galleta, nutriments: {} }, { ...galleta, product_name: '' }, { ...galleta, nutriments: { 'energy-kcal_100g': 4500 } }]) expect(L.deProducto(malo)).toBe(null)
  })
})

describe('videos', () => {
  it('cada ejercicio tiene su búsqueda', () => {
    for (const x of [...EJERCICIOS, ...CARDIO]) expect(videosDe(x)).toMatch(/^https:\/\/www\.youtube\.com\/results\?search_query=.{10}/)
  })
})

describe('anotar comida y medidas', () => {
  it('calcula por gramos y por cualquier medida', () => {
    expect(L.porGramos({ k: 130, p: 2.5 }, 180)).toEqual({ k: 234, p: 5, h: 0, f: 0 })
    const emp = L.cadaCien({ ...OTRAS.find((x) => x.n === 'Empanada de carne'), med: 'porción', meds: 'porciones' })
    const m = L.medidasDe(emp)
    expect(L.porGramos(emp, 2 * m.u[2]).k).toBe(500)
    expect(Object.keys(m)).toEqual(expect.arrayContaining(['u', 'g', 'cda', 'poc', 'pm']))
    const gas = L.medidasDe({ ...OTRAS.find((x) => x.n.startsWith('Gaseosa (')), med: 'porción', meds: 'porciones' })
    expect(gas.g[0]).toBe('ml')
    expect(gas.vaso[2]).toBe(200)
    expect(Object.keys(L.medidasDe({ ...OTRAS.find((x) => x.n.startsWith('Crispetas de')), med: 'porción' }))).toEqual(['u', 'g', 'puno'])
  })
  it('todas las comidas tienen un peso creíble', () => {
    for (const x of OTRAS) {
      expect(x.g, x.n).toBeGreaterThan(0)
      expect((x.k * 100) / x.g, x.n).toBeLessThanOrEqual(900)
    }
  })
  it('estima el gasto de otras actividades', () => {
    expect(L.gastoActividad(6, 80, 30)).toBe(200)
    for (const x of ACTIVIDADES) expect(1 < x.met.suave && x.met.suave < x.met.normal && x.met.normal < x.met.fuerte, x.n).toBe(true)
    expect(L.buscar(ACTIVIDADES, 'caminadora electrica')[0].n).toBe('Caminadora eléctrica')
    expect(L.buscar(ACTIVIDADES, 'natación')[0].n).toBe('Nadar')
  })
  it('marca series y completa la rutina', () => {
    const pasos = [{ i: 0, id: 'a', series: 1 }, { i: 1, id: 'b', series: 2 }]
    const d = {}
    expect(L.marcarSeries(d, pasos, 1, 1)).toBe(false)
    expect(d).toMatchObject({ fin: false, parte: 0.25, series: { b: 1 } })
    L.marcarSeries(d, pasos, 0, 1)
    expect(L.marcarSeries(d, pasos, 1, 2)).toBe(true)
    expect(L.ejercicioDia({ inicio: LUN, perfil: p({ minutos: 30 }), dias: { [LUN]: d } }, LUN).lleva).toBe(30)
    // Quitar una de un día cumplido deja las demás marcadas.
    const e = { fin: true }
    L.marcarSeries(e, pasos, 1, 0)
    expect(e).toMatchObject({ fin: false, series: { a: 1 }, parte: 0.5 })
  })
  it('la rutina de un día no cambia al terminarla', () => {
    const dias = Object.fromEntries([0, 2, 4].map((i) => [L.sumar(LUN, i), { fin: true }]))
    const e = { perfil: p({ dias: [0, 2, 4] }), dias }
    expect(L.etapa(e).n).toBe(1)
    expect(L.etapa(e, L.sumar(LUN, 4)).n).toBe(0)
  })
  it('suma los minutos de ejercicio del día y de la semana', () => {
    const e = { inicio: LUN, perfil: p({ dias: [0, 2, 4], minutos: 30 }), dias: { [LUN]: { fin: true, ej: [{ min: 20 }] }, [L.sumar(LUN, 1)]: { ej: [{ min: 45 }] } } }
    expect(L.ejercicioDia(e, LUN)).toEqual({ meta: 30, lleva: 50 })
    expect(L.ejercicioDia(e, L.sumar(LUN, 1))).toEqual({ meta: 0, lleva: 45 })
    expect(L.ejercicioSemana(e, L.sumar(LUN, 3))).toMatchObject({ meta: 90, lleva: 95 })
    // Quien empieza a mitad de semana no carga con los días que ya pasaron.
    expect(L.ejercicioSemana({ ...e, inicio: L.sumar(LUN, 3), dias: {} }, LUN).meta).toBe(30)
  })
  it('la lista de compras crece con las personas', () => {
    const m = L.menuSemana(LUN, p(), 1500)
    const huevos = (n) => parseInt(Object.values(L.compras(m, n)).flat().find((x) => x.a === 'huevo').cuanto)
    expect(huevos(2)).toBe(huevos(1) * 2)
  })
  it('junta varias cosas en una comida', () => {
    const l = [{ n: 'Arroz', k: 100, p: 2, h: 22, f: 1 }, { n: 'Pollo', k: 165, p: 31 }]
    expect(L.juntar(l)).toEqual({ n: 'Arroz, Pollo', k: 265, p: 33, h: 22, f: 1, l })
    expect(L.juntar([])).toBe(null)
  })
  it('compara la última medida con la primera', () => {
    const m = { '2026-12-01': { cintura: 95 }, '2026-12-15': { brazoD: 30, cintura: 93 } }
    expect(L.cambioMedida(m, 'cintura')).toEqual({ ultima: 93, desde: '2026-12-01', cambio: -2 })
    expect(L.cambioMedida(m, 'brazoD').cambio).toBe(null)
    expect(L.cambioMedida(m, 'piernaD')).toBe(null)
  })
})

describe('colores', () => {
  it('todos los temas se leen bien', () => {
    for (const [n, t] of Object.entries(TEMAS)) {
      expect(dificiles(t), n).toEqual([])
      const v = variables(t)
      expect(contraste(v.verde, v['verde-t']), n).toBeGreaterThanOrEqual(4.5)
      expect(contraste(v.enlace, t.panel), n).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('un color de botón que no se lee como texto no se usa en los enlaces', () => {
    expect(variables({ ...TEMAS.Menta, verde: '#ffee88' })).toMatchObject({ enlace: TEMAS.Menta.txt, 'verde-t': '#0d1524' })
  })
})

describe('pasar datos con QR', () => {
  // Pinta el QR como imagen y lo vuelve a leer.
  const foto = (t) => {
    const q = matriz(t)
    const n = q.getModuleCount()
    const w = (n + 8) * 4
    const px = new Uint8ClampedArray(w * w * 4).fill(255)
    for (let y = 0; y < n * 4; y++) for (let x = 0; x < n * 4; x++) if (q.isDark(y >> 2, x >> 2)) px.fill(0, ((y + 16) * w + x + 16) * 4, ((y + 16) * w + x + 16) * 4 + 3)
    return leer(px, w, w)
  }
  it('los datos llegan iguales aunque los QR se lean en desorden', async () => {
    const texto = JSON.stringify(Array.from({ length: 300 }, (_, i) => ({ n: `Fríjoles con ñame ${L.azar(String(i))}`, k: i })))
    const trozos = await empacar(texto)
    expect(trozos.length).toBeGreaterThan(5)
    const r = new Reunir()
    for (const t of [...trozos].reverse()) expect(r.agregar(foto(t))).toBe(true)
    expect(r.completo).toBe(true)
    expect(await r.texto()).toBe(texto)
  })
  it('ignora otros QR y no mezcla dos juegos', () => {
    const r = new Reunir()
    expect(r.agregar('https://ejemplo.com')).toBe(false)
    expect(r.agregar(null)).toBe(false)
    r.agregar('MP1|aaa|0|2|AAAA')
    r.agregar('MP1|bbb|1|2|BBBB')
    expect(r.completo).toBe(false)
  })
})

describe('copia de seguridad', () => {
  it('lee una copia buena y rechaza lo demás', () => {
    const datos = estado({ pesos: { [LUN]: 80 } })
    expect(L.leerCopia(JSON.stringify({ app: 'miplan', datos }))).toEqual(datos)
    expect(L.leerCopia('hola')).toBe(null)
    expect(L.leerCopia('{"app":"otra"}')).toBe(null)
    expect(L.leerCopia(JSON.stringify({ app: 'miplan', datos: { ...datos, perfil: {} } }))).toBe(null)
  })
})
