// Colores e íconos que se pueden elegir para cada hábito (estilo "vibrante").

export const COLORS = {
  azul: { bg: '#D9EAFF', ink: '#1F5FB8', label: 'Azul' },
  naranja: { bg: '#FFE2D1', ink: '#B4481A', label: 'Naranja' },
  verde: { bg: '#D3F3E1', ink: '#1C7A4A', label: 'Verde' },
  amarillo: { bg: '#FFF0BF', ink: '#8A6400', label: 'Amarillo' },
  rosa: { bg: '#FFDDEA', ink: '#B02A62', label: 'Rosa' },
  morado: { bg: '#E6DEFF', ink: '#5B3FD9', label: 'Morado' },
}
export const COLOR_NAMES = Object.keys(COLORS)

// Trazos SVG (24×24) de cada ícono.
export const ICONS = {
  agua: { label: 'Agua', d: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z' },
  lectura: { label: 'Lectura', d: 'M4 19V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h14' },
  ejercicio: { label: 'Ejercicio', d: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12' },
  caminar: { label: 'Caminar', d: 'M3 17l5-6 4 4 9-10M15 5h6v6' },
  calma: { label: 'Calma', d: 'M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7' },
  sueno: { label: 'Sueño', d: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z' },
  corazon: { label: 'Salud', d: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z' },
  estrella: { label: 'Meta', d: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z' },
  escribir: { label: 'Escribir', d: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4' },
  dinero: { label: 'Dinero', d: 'M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6' },
  comida: { label: 'Comida', d: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1-4 4-4 8h4' },
  reloj: { label: 'Tiempo', d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2' },
}
export const ICON_NAMES = Object.keys(ICONS)

export const colorOf = (name) => COLORS[name] || COLORS.morado
export const iconOf = (name) => ICONS[name] || ICONS.estrella
