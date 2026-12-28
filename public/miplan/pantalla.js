// Cómo se ve la rutina del día. Recibe los pasos y los botones ya armados por app.js.
// Opción 2, Lista para marcar: toda la rutina a la vista.
export function pantalla({ pasos, hecho, lleva, marca, aviso, titulo, semana, total, hechos }) {
  const sigue = pasos.find((p) => !hecho(p))
  return `${ESTILO}${semana}${aviso}
  <section class="panel"><div class="fila"><h2 class="crece">${titulo}</h2><b>${hechos} de ${total}</b></div><div class="barra"><i style="width:${(hechos / total) * 100}%"></i></div>
    <div>${pasos.map((p) => `<div class="renglon ${hecho(p) ? 'ya' : ''} ${p === sigue ? 'sigue' : ''}">${marca(p)}<button class="abre" data-act="abrirEj" data-v="${p.i}"><span><b>${p.n}</b><br><span class="mut chico">${p.dosis}${!hecho(p) && lleva(p) ? `, llevas ${lleva(p)}` : ''}</span></span><span aria-hidden="true">›</span></button></div>`).join('')}</div>
    <p class="mut chico">${sigue ? 'Toca el círculo al terminar, o el nombre para ver cómo se hace.' : '¡Rutina cumplida! Descansa y toma agua.'}</p></section>`
}
const ESTILO = `<style>
  .renglon { display:grid; grid-template-columns:44px minmax(0,1fr); gap:12px; align-items:center; padding:6px 8px; margin:0 -8px; border-top:1px solid var(--linea); } .renglon:first-child { border-top:0; }
  .abre { justify-content:space-between; text-align:left; border:0; background:none; padding:6px 0; width:100%; } .abre > span:last-child { font-size:1.6rem; color:var(--mut); }
  .renglon.ya b { text-decoration:line-through; color:var(--mut); } .renglon.sigue { background:var(--suave); border-radius:12px; border-top-color:transparent; }
</style>`
