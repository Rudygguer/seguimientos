// Cómo se ve la rutina del día. Recibe los pasos y los botones ya armados por app.js.
// Opción 5, Camino: como un juego, de parada en parada hasta la meta.
const LUGAR = [0, 28, 44, 28] // qué tan a la derecha queda cada parada, en píxeles
export function pantalla({ pasos, hecho, lleva, dibujo, aviso, titulo, semana, total, hechos }) {
  const sigue = pasos.find((p) => !hecho(p))
  return `${ESTILO}${semana}${aviso}
  <section class="panel"><div class="fila"><h2 class="crece">${titulo}</h2><b>${hechos} de ${total}</b></div>
    <ol class="camino">${pasos.map((p) => `<li class="${hecho(p) ? 'ya' : p === sigue ? 'sigue' : ''}" style="--x:${LUGAR[p.i % LUGAR.length]}px"><button data-act="abrirEj" data-v="${p.i}"><span class="parada">${hecho(p) ? '<span aria-label="Hecho">✓</span>' : dibujo(p)}</span><span>${p === sigue ? `<span class="globo">${hechos || lleva(p) ? 'Sigue aquí' : 'Empieza aquí'}</span><br>` : ''}<b>${p.n}</b><br><span class="mut chico">${p.dosis}${!hecho(p) && lleva(p) ? `, llevas ${lleva(p)}` : ''}</span></span></button></li>`).join('')}
      <li class="${sigue ? '' : 'ya'} final" style="--x:${LUGAR[total % LUGAR.length]}px"><div><span class="parada" aria-hidden="true">${sigue ? '🏁' : '🏆'}</span><b>${sigue ? 'Meta de hoy' : '¡Llegaste! Rutina cumplida'}</b></div></li></ol></section>`
}
const ESTILO = `<style>
  .camino { list-style:none; margin:0; padding:0; display:grid; gap:14px; position:relative; }
  .camino li { position:relative; padding-left:var(--x); } .camino li:not(.final)::after { content:""; position:absolute; left:52px; top:64px; height:calc(100% - 42px); border-left:6px dotted var(--linea); } .camino li.ya:not(.final)::after { border-left:6px solid var(--verde); }
  .camino button, .camino li > div { position:relative; z-index:1; display:flex; align-items:center; justify-content:flex-start; gap:14px; width:100%; border:0; background:none; padding:0; text-align:left; line-height:1.35; }
  .parada { flex:none; width:68px; height:68px; border-radius:50%; display:grid; place-items:center; overflow:hidden; background:var(--panel); border:3px solid var(--linea); font-size:1.7rem; font-weight:800; } .parada svg { width:50px; height:50px; } .parada .icono { font-size:1.8rem; }
  .ya .parada { background:var(--verde); border-color:var(--verde); color:var(--verde-t); } .sigue .parada { border:5px solid var(--mango); }
  .globo { display:inline-block; background:var(--mango); color:#12211c; font-weight:700; font-size:.85rem; border-radius:10px; padding:1px 10px; margin-bottom:2px; }
</style>`
