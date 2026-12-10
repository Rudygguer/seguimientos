// Colores e íconos que se pueden elegir para cada hábito (estilo "vibrante").

// Las claves se guardan en cada hábito: no cambiarlas.
export const COLORS = {
  rojo: { bg: '#FFD9D9', ink: '#B3261E', label: 'Rojo' },
  coral: { bg: '#FFE1DA', ink: '#C0392B', label: 'Coral' },
  naranja: { bg: '#FFE2D1', ink: '#B4481A', label: 'Naranja' },
  amarillo: { bg: '#FFF0BF', ink: '#8A6400', label: 'Amarillo' },
  lima: { bg: '#E9F6C8', ink: '#4D6B0E', label: 'Lima' },
  verde: { bg: '#D3F3E1', ink: '#1C7A4A', label: 'Verde' },
  menta: { bg: '#D2F5EB', ink: '#0F7259', label: 'Menta' },
  turquesa: { bg: '#CDEFF2', ink: '#0B6B75', label: 'Turquesa' },
  cian: { bg: '#D4F0FF', ink: '#0A6696', label: 'Cian' },
  azul: { bg: '#D9EAFF', ink: '#1F5FB8', label: 'Azul' },
  indigo: { bg: '#DDE0FF', ink: '#3342B0', label: 'Índigo' },
  morado: { bg: '#E6DEFF', ink: '#5B3FD9', label: 'Morado' },
  lavanda: { bg: '#F1E2FF', ink: '#7D35B8', label: 'Lavanda' },
  rosa: { bg: '#FFDDEA', ink: '#B02A62', label: 'Rosa' },
  cafe: { bg: '#F0E1D3', ink: '#7A4A26', label: 'Café' },
  gris: { bg: '#E7E6EE', ink: '#4D4B5E', label: 'Gris' },
}
export const COLOR_NAMES = Object.keys(COLORS)
/** Orden en que se proponen colores a los hábitos nuevos (bien distintos entre sí). */
export const DEFAULT_COLORS = ['azul', 'naranja', 'verde', 'rosa', 'morado', 'amarillo', 'turquesa', 'coral', 'lima', 'indigo', 'lavanda', 'menta', 'cian', 'rojo', 'cafe', 'gris']

/** Trazo de un círculo, para combinarlo con otros trazos en un solo path. */
const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
const STRIKE = 'M3 3l18 18'

// Íconos por grupo. Los nombres (claves) se guardan en cada hábito: no cambiarlos.
export const ICON_GROUPS = [
  {
    label: 'Salud',
    icons: {
      agua: { label: 'Agua', d: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z' },
      pastilla: { label: 'Medicina', d: 'M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7zM8.5 8.5l7 7' },
      dientes: {
        label: 'Dientes',
        d: 'M7 3C5 3 4 5 4 7c0 3 1 5 2 8 .5 2 1 6 2.5 6S10 16 12 16s2 5 3.5 5 2-4 2.5-6c1-3 2-5 2-8 0-2-1-4-3-4s-3 1-5 1-3-1-5-1z',
      },
      manzana: {
        label: 'Fruta',
        d: 'M12 7c-1.5-1-5-1.5-6.5 1.5S5 16 7 19s3.5 2 5 1.2c1.5.8 3 1.8 5-1.2s3-8 1.5-10.5S13.5 6 12 7zM12 7c0-2 1-3.5 3-4',
      },
      corazon: { label: 'Salud', d: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z' },
      balanza: { label: 'Peso', d: 'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM8 11a4 4 0 0 1 8 0M12 11l1.5-2' },
      comida: { label: 'Comida', d: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1-4 4-4 8h4' },
    },
  },
  {
    label: 'Ejercicio',
    icons: {
      ejercicio: { label: 'Pesas', d: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12' },
      correr: { label: 'Correr', d: `${circle(15, 4.5, 1.8)}M5 20l3.5-5 3 2 1.5-5 3 3h3M8 11l3-3h4l-2 4` },
      bici: {
        label: 'Bicicleta',
        d: `${circle(5.5, 17, 3.5)}${circle(18.5, 17, 3.5)}M5.5 17L9 9h6l3.5 8M9 9l3.5 8M15 9l-1-3h-2.5`,
      },
      yoga: { label: 'Yoga', d: `${circle(12, 4.5, 1.8)}M12 8v6M5 9l7 2 7-2M7 21l5-7 5 7` },
      nadar: {
        label: 'Nadar',
        d: `${circle(16, 6, 1.8)}M2 18c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M4 13l5-4 3 3`,
      },
      caminar: { label: 'Avanzar', d: 'M3 17l5-6 4 4 9-10M15 5h6v6' },
      deporte: { label: 'Deporte', d: `${circle(12, 12, 9)}M12 7.5l4 3-1.5 4.5h-5L8 10.5zM12 3v4.5M3.5 9.5L8 10.5M20.5 9.5l-4.5 1M9.5 15l-3 4M14.5 15l3 4` },
    },
  },
  {
    label: 'Mente y descanso',
    icons: {
      calma: { label: 'Calma', d: 'M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7' },
      musica: { label: 'Música', d: `M9 18V5l12-2v13${circle(6, 18, 3)}${circle(18, 16, 3)}` },
      idiomas: { label: 'Idiomas', d: `${circle(12, 12, 9)}M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18` },
      gratitud: {
        label: 'Gratitud',
        d: `${circle(12, 12, 4)}M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4`,
      },
      diario: { label: 'Diario', d: 'M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6zM6 3v18M10 8h5M10 12h5' },
      ideas: {
        label: 'Aprender',
        d: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
      },
      sueno: { label: 'Sueño', d: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z' },
      reloj: { label: 'Tiempo', d: `${circle(12, 12, 9)}M12 7v5l3 2` },
    },
  },
  {
    label: 'Hogar',
    icons: {
      casa: { label: 'Casa', d: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-5h4v5' },
      planta: { label: 'Plantas', d: 'M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5zM7 21h10' },
      mascota: {
        label: 'Mascota',
        d: `${circle(6, 10, 1.6)}${circle(9.5, 6, 1.6)}${circle(14.5, 6, 1.6)}${circle(18, 10, 1.6)}M12 12c-3 0-5 3-5 5.5 0 1.5 1 2.5 2.5 2.5 1 0 1.5-.5 2.5-.5s1.5.5 2.5.5c1.5 0 2.5-1 2.5-2.5 0-2.5-2-5.5-5-5.5z`,
      },
      cocinar: { label: 'Cocinar', d: 'M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 10h20M9 6.5c0-1 1-1 1-2.5M14 6.5c0-1 1-1 1-2.5' },
      cama: { label: 'Cama', d: `M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6${circle(7, 11.5, 1.8)}` },
    },
  },
  {
    label: 'Estudio, trabajo y dinero',
    icons: {
      lectura: { label: 'Lectura', d: 'M4 19V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h14' },
      escribir: { label: 'Escribir', d: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4' },
      computador: { label: 'Computador', d: 'M4 5h16v11H4zM2 20h20' },
      estudio: { label: 'Estudio', d: 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v5' },
      enfoque: { label: 'Enfoque', d: `${circle(12, 12, 9)}${circle(12, 12, 5)}${circle(12, 12, 1)}` },
      estrella: { label: 'Meta', d: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z' },
      dinero: { label: 'Ahorro', d: 'M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6' },
      tarjeta: { label: 'Gastos', d: 'M3 6h18v12H3zM3 10h18M7 15h3' },
    },
  },
  {
    label: 'Dejar algo',
    icons: {
      nofumar: { label: 'No fumar', d: `M2 15h13v3H2zM17 15h2v3h-2zM21 15v3M17 11c0-2 2-2 2-4${STRIKE}` },
      noazucar: { label: 'Sin azúcar', d: `M5 11h14l-2 9H7zM5 11a7 4 0 0 1 14 0M12 4v3${STRIKE}` },
      nopantalla: { label: 'Menos celular', d: `M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2${STRIKE}` },
      noalcohol: { label: 'Sin alcohol', d: `M8 2h8l-1 7a3 3 0 0 1-6 0zM12 12v8M8 22h8${STRIKE}` },
      evitar: { label: 'Evitar', d: `${circle(12, 12, 9)}M5.6 5.6l12.8 12.8` },
    },
  },
  {
    label: 'Personas',
    icons: {
      llamar: {
        label: 'Llamar',
        d: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
      },
      familia: { label: 'Familia', d: `${circle(9, 7, 3)}M3 21v-1a6 6 0 0 1 12 0v1${circle(17, 9, 2.5)}M17 14a5 5 0 0 1 5 5v1` },
      mensaje: { label: 'Mensajes', d: 'M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z' },
      regalo: {
        label: 'Regalo',
        d: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8c-1-3-5-4-5-1.5S10 8 12 8zM12 8c1-3 5-4 5-1.5S14 8 12 8z',
      },
    },
  },
]

export const ICONS = Object.assign({}, ...ICON_GROUPS.map((g) => g.icons))
export const ICON_NAMES = Object.keys(ICONS)

export const colorOf = (name) => COLORS[name] || COLORS.morado
export const iconOf = (name) => ICONS[name] || ICONS.estrella
