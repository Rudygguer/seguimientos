// Cómo se ve la rutina del día. Recibe los pasos y los botones ya armados por app.js.
// Opción 3, Tarjetas: un mosaico con el dibujo de cada ejercicio.
export function pantalla({ pasos, hecho, lleva, marca, dibujo, aviso, titulo, semana, total, hechos }) {
  const solo = pasos.filter((p) => p.x).length % 2 // con un número impar, la última va a lo ancho
  const ancha = (p) => !p.x || (solo && p.i === total - 2)
  return `${ESTILO}${semana}${aviso}
  <div class="fila"><h2 class="crece">${titulo}</h2><b>${hechos} de ${total}</b></div>
  <div class="mosaico">${pasos.map((p) => `<div class="tarjeta ${hecho(p) ? 'ya' : ''} ${ancha(p) ? 'baja' : ''}"><button data-act="abrirEj" data-v="${p.i}"><span class="dib">${dibujo(p)}</span><b>${p.n}</b><span class="mut chico">${p.dosis}${!hecho(p) && lleva(p) ? `, llevas ${lleva(p)}` : ''}</span></button>${marca(p)}</div>`).join('')}</div>
  <p class="mut chico" style="text-align:center">${hechos === total ? '¡Rutina cumplida! Descansa y toma agua.' : 'Toca una tarjeta para ver cómo se hace, o el círculo cuando termines.'}</p>`
}
const ESTILO = `<style>
  .mosaico { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; } .tarjeta { position:relative; } .tarjeta.baja { grid-column:1/-1; }
  .tarjeta > button:first-child { width:100%; height:100%; flex-direction:column; align-items:stretch; justify-content:flex-start; text-align:left; gap:4px; padding:10px; border-radius:18px; line-height:1.3; } .tarjeta.ya > button:first-child { border:2px solid var(--verde); background:var(--bien-f); color:var(--aviso-t); }
  .dib { display:grid; place-items:center; background:var(--suave); border-radius:12px; padding:8px; } .dib svg { height:104px; width:104px; }
  .baja > button:first-child { display:grid; grid-template-columns:64px minmax(0,1fr); grid-template-rows:auto auto; column-gap:12px; padding-right:64px; } .baja .dib { grid-row:1/3; padding:4px; } .baja .dib svg { width:56px; height:56px; } .baja b { align-self:end; }
  .tarjeta .check { position:absolute; top:14px; right:14px; background:var(--panel); color:var(--linea); } .tarjeta .check[aria-pressed=true] { background:var(--verde); color:var(--verde-t); } .tarjeta.baja .check { top:calc(50% - 22px); }
</style>`
