// Cómo se ve la rutina del día. Recibe los pasos y los botones ya armados por app.js.
// Opción 4, Mapa del cuerpo: qué se trabaja hoy, y los ejercicios de cada zona.
const GRUPOS = {
  Piernas: ['quadriceps', 'hamstring', 'adductors', 'calves'],
  Glúteos: ['gluteal'],
  Abdomen: ['abs', 'obliques'],
  Pecho: ['chest'],
  Espalda: ['upper-back', 'lower-back', 'trapezius'],
  Brazos: ['deltoids', 'biceps', 'triceps', 'forearm'],
}
export function pantalla({ pasos, hecho, lleva, marca, figura, musculosDe, MUSCULOS, chip, mayus, aviso, titulo, semana, total, hechos, ui }) {
  const fuertes = (p) => (p.x ? musculosDe(p.x.id)[0] : [])
  const enGrupo = (p, g) => fuertes(p).some((z) => GRUPOS[g].includes(z))
  const grupos = Object.keys(GRUPOS).filter((g) => pasos.some((p) => enGrupo(p, g)))
  const zona = grupos.includes(ui.zonaEj) ? ui.zonaEj : ''
  const lista = zona ? pasos.filter((p) => enGrupo(p, zona)) : pasos
  // Rojo lo que falta y verde lo que ya se trabajó por completo.
  const colores = {}
  for (const p of pasos) for (const z of fuertes(p)) colores[z] = !hecho(p) || colores[z]?.startsWith('fuerteM') ? 'fuerteM' : 'listoM'
  if (zona) for (const z in colores) if (!GRUPOS[zona].includes(z)) colores[z] += ' lejos'
  return `${ESTILO}${semana}${aviso}
  <section class="panel"><div class="fila"><h2 class="crece">${titulo}</h2><b>${hechos} de ${total}</b></div>
    <div class="cuerpos mapa">${[['frente', 'De frente'], ['espalda', 'De espaldas']].map(([v, t]) => `<figure>${figura(v, colores)}<figcaption>${t}</figcaption></figure>`).join('')}</div>
    <div class="leyenda"><span><i class="m1"></i>Por trabajar</span><span><i class="m1 m3"></i>Ya lo trabajaste</span></div>
    <div class="chips zonas">${chip('zonaEj', '', 'Todo', !zona)}${grupos.map((g) => chip('zonaEj', g, `${pasos.filter((p) => enGrupo(p, g)).every(hecho) ? '✓ ' : ''}${g}`, g === zona)).join('')}</div>
    <div>${lista.map((p) => `<div class="item" style="align-items:center">${marca(p)}<button class="abre" data-act="abrirEj" data-v="${p.i}"><span><b>${p.n}</b><br><span class="mut chico">${p.x ? `${mayus(fuertes(p).map((z) => MUSCULOS[z]).join(' y '))}. ` : ''}${p.dosis}${!hecho(p) && lleva(p) ? `, llevas ${lleva(p)}` : ''}</span></span><span aria-hidden="true">›</span></button></div>`).join('')}</div></section>`
}
const ESTILO = `<style>
  .mapa { margin:0; } .mapa svg { height:min(38dvh,300px); } .listoM { fill:#0a8f6a; } .lejos { opacity:.25; } .leyenda .m3 { background:#0a8f6a; }
  .zonas { gap:6px; } .zonas .chip { padding:6px 12px; font-size:.95rem; }
  .abre { justify-content:space-between; text-align:left; border:0; background:none; padding:4px 0; width:100%; } .abre > span:last-child { font-size:1.6rem; color:var(--mut); }
</style>`
