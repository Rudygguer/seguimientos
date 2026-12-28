// Cómo se ve la rutina del día. Recibe los pasos y los botones ya armados por app.js.
// Opción 1, Paso a paso: un ejercicio a la vez.
export function pantalla({ pasos, hecho, puede, aviso, titulo, semana, total, hechos, musculos, videosDe, botonesSerie, descanso, ui }) {
  const pendiente = pasos.findIndex((p) => !hecho(p))
  const i = ui.pasoEj ?? pendiente
  const tramos = `<div class="tramos" aria-hidden="true">${pasos.map((p) => `<i class="${p.i === i ? 'va' : hecho(p) ? 'ya' : ''}"></i>`).join('')}</div>`
  if (i < 0 || i >= total) {
    return `${ESTILO}${tramos}<section class="panel centro"><p style="font-size:3.5rem;line-height:1.2" aria-hidden="true">🎉</p><h2 class="nombreP">¡Rutina cumplida!</h2><p>Hiciste los ${total} pasos. Descansa y toma agua.</p><button data-act="irPaso" data-v="0">Volver a verla</button></section>${semana}`
  }
  const p = pasos[i]
  return `${ESTILO}
  <div class="fila"><b class="crece">Paso ${i + 1} de ${total}</b><span class="mut chico">${titulo}</span></div>${tramos}${aviso}
  <section class="panel centro">${p.x ? musculos(p) : `<p style="font-size:4rem;line-height:1.3" aria-hidden="true">${p.icono}</p>`}<h2 class="nombreP">${p.n}</h2><p class="cuantoP">${p.corta}</p>${botonesSerie(p)}${descanso}<p class="chico">${p.como}</p>
    ${p.x ? `<div class="dos juntos"><a class="enlace" href="${videosDe(p.x)}" target="_blank" rel="noopener">▶ Ver videos</a><button data-act="cambiarEj" data-v="${p.cambio}">Cambiar ejercicio</button></div>` : ''}</section>
  <div class="mandos"><button data-act="irPaso" data-v="${i - 1}" ${i ? '' : 'disabled'} aria-label="Paso anterior">‹</button>${!puede || hecho(p) ? `<button class="fuerte" data-act="irPaso" data-v="${i + 1 < total ? i + 1 : pendiente < 0 && puede ? total : ''}" ${i + 1 >= total && !puede ? 'disabled' : ''}>Siguiente ›</button>` : `<button class="fuerte" data-act="marcarEj" data-v="${i}">✓ Terminé, siguiente</button>`}<button data-act="irPaso" data-v="${i + 1}" ${i + 1 < total ? '' : 'disabled'} aria-label="Saltar este paso">›</button></div>
  <p class="mut chico" style="text-align:center">Llevas ${hechos} de ${total} pasos</p>
  ${semana}`
}
const ESTILO = `<style>
  .tramos { display:grid; grid-auto-flow:column; grid-auto-columns:1fr; gap:5px; } .tramos i { height:8px; border-radius:4px; background:var(--linea); } .tramos .ya { background:var(--verde); } .tramos .va { background:var(--mango); }
  .centro { text-align:center; } .centro .cuerpos { margin:0; } .centro .cuerpos svg { height:min(19dvh,190px); } .centro .leyenda { justify-content:center; } .nombreP { font-size:1.5rem; } .cuantoP { font-size:2rem; line-height:1.15; font-weight:750; }
  .mandos { position:sticky; bottom:calc(68px + env(safe-area-inset-bottom)); z-index:1; display:grid; grid-template-columns:44px minmax(0,1fr) 44px; gap:6px; background:var(--fondo); border-radius:18px; padding:8px 0; } .mandos button { min-height:56px; font-size:1.05rem; padding:8px 6px; }
</style>`
