# Hábitos

App personal para seguir hábitos diarios, pensada para el celular.

## Qué hace

- **Hoy:** tarjetas de colores con los hábitos que tocan ese día; tocas una para marcarla. Los hábitos de varias veces al día (por ejemplo 8 vasos de agua) muestran "3/8": cada toque suma 1 y el botón − corrige. Arriba ves cuántos llevas, la barra de progreso, los días seguidos y tus puntos. En la semana puedes tocar un día anterior para marcar lo que se te olvidó.
- **Progreso:** racha actual, mejor racha, porcentaje cumplido en los últimos 30 días y una sola tabla con todos los hábitos (una fila por hábito, últimos 7 o 30 días). Al tocar un hábito se ve su calendario de 6 semanas.
- **Premios:** ganas puntos por cada hábito, con bono por día completo y cada 7 días seguidos. Los canjeas en una tienda de premios que tú defines. Hay medallas por logros. Como castigo puedes elegir perder puntos, castigos propios (por ejemplo "20 sentadillas si fallo 2 días seguidos"), los dos o ninguno.
- **Mi galería:** cada medalla y cada semana completa te dan una imagen para elegir; también se puede canjear una en la tienda (50 puntos). Escribes o eliges un tema, ves fotos de toda internet (Brave Search, sin filtro; busca en español y en inglés) y te quedas con la que quieras. Se guarda una copia en el celular y la galería se ordena en álbumes por tema. Si la función no tiene la clave `BRAVE_API_KEY`, busca en Openverse (fotos libres), también sin filtro.
- **Notificaciones:** recordatorio por hábito a una hora, resumen de la noche y aviso de racha en riesgo. Llegan aunque la app esté cerrada (Android: instalar la app y activarlas en Hábitos › Notificaciones).
- **Hábitos:** crear, editar o borrar hábitos con nombre, más de 40 íconos por grupos, 16 colores, días de la semana y veces al día.
- Se puede **instalar en la pantalla de inicio** del celular y abre sin internet.

Los datos se guardan solo en el navegador del celular. Solo si activas las notificaciones se guarda en Supabase lo necesario para enviarlas: la suscripción del navegador, la hora y el nombre de los hábitos con recordatorio y cuántos te faltan hoy.

## Tecnologías

React 19 + Vite. Se publica en GitHub Pages con `.github/workflows/deploy.yml` cada vez que se sube un cambio a `main`.

## Comandos

```bash
npm install
npm run dev      # abrir en modo desarrollo
npm test         # pruebas de rachas y fechas
npm run build    # versión para publicar (carpeta dist/)
```

## Estructura

- `src/logic.js`: fechas, rachas y porcentajes.
- `src/rewards.js`: puntos, castigos y medallas (pruebas de ambos en `src/__tests__/`).
- `src/store.js`: guardado de hábitos, días marcados, premios y ajustes.
- `src/theme.js`: colores e íconos para elegir.
- `src/pages/`: pantallas Hoy, Progreso, Premios y Hábitos.
- `src/components/`: editor de hábitos, ajustes de puntos y castigos, íconos.
- `src/notify.js`: activar, desactivar y sincronizar las notificaciones.
- `src/trophies.js`: temas, búsqueda y guardado de imágenes de la galería; `src/imagestore.js`: copias de las fotos en el celular.
- `supabase/`: tablas, cron, la función `habitos-avisos` que envía los avisos y `habitos-imagenes` que busca y descarga las fotos (proyecto `crochet`, tablas `habitos_*`). Para buscar en toda la web, la clave de Brave Search va en Supabase › Edge Functions › Secrets como `BRAVE_API_KEY`.
- `public/`: ícono, manifiesto para instalarla y `sw.js` para que abra sin internet y muestre los avisos.

## Minijuegos

Página aparte en `public/minijuegos/` (sin dependencias) con 19 minijuegos para el celular, en tres grupos:

- **Agilidad:** Atrapa al topo, Serpiente, Reflejos, Lluvia de frutas, Pelota rebotona, Pájaro saltarín, Carretera, Tiro al blanco.
- **Pensar:** Junta los números (2048), Cálculo rápido, Tres en raya, Cuatro en línea, Buscaminas, Rompecabezas, Adivina la palabra.
- **Memoria y atención:** Memoria, Secuencia de colores, Color engañoso, Encuentra el diferente.

Se elige dificultad (fácil, normal o difícil); hay un récord por juego y dificultad, una pantalla con todos los récords y un botón para silenciar sonido y vibración. Todo se guarda en el navegador.

- `nucleo.js`: menú, dificultad, récords, sonido y lo que comparten los juegos.
- `juegos/<juego>.js`: un archivo por juego. Para quitar uno, borra su archivo y su línea `<script>` en `index.html`.

Se abre en `minijuegos/` (en desarrollo: `npm run dev` y luego `/minijuegos/index.html`).

## Mi turno

Página aparte en `public/trabajo/` (sin dependencias) para llevar las horas del trabajo desde la PC: login, logout, breaks y cortes de Internet, con segundos.

- Break y Sin Internet pausan el cronómetro y llevan su propia cuenta. El historial muestra también trabajado + break.
- La meta de horas por día se edita en la página y se puede cambiar solo por hoy.
- El break se cuenta siempre; si ese día se pone un límite, muestra cuánto queda o por cuánto se pasó.
- **Apariencia:** temas listos, hasta 4 temas propios, colores a gusto, letra (30 estilos y tamaño; archivos en `letras/`) e imagen de fondo con atenuado y transparencia.
- Cualquier hora se puede corregir a mano. Si faltó un logout, la página pide la hora.
- Los datos se guardan solo en ese navegador (`localStorage`, y la imagen en IndexedDB, sin copia de respaldo) y la página abre sin Internet (`sw.js` propio).

`logica.js` tiene los cálculos (pruebas en `src/__tests__/trabajo.test.js`) `app.js` la pantalla y `apariencia.js` los colores y el fondo. Se abre en `trabajo/` (en desarrollo: `/trabajo/index.html`).

## Mi plan

Página aparte en `public/miplan/` (sin dependencias) con menú y rutina a la medida para bajar de peso, pensada para el celular. Cada persona la usa en su propio celular.

- **Meta y ritmo:** la persona elige cuánto quiere bajar por semana y la app dice si es saludable, exigente, riesgoso o imposible. El plan nunca pasa de 1 kg ni del 1 % del peso por semana, ni baja de 1200 calorías (mujer) o 1500 (hombre). En embarazo, lactancia, antecedente de trastorno alimentario o bajo peso solo propone mantener.
- **Menú:** platos colombianos con porciones calculadas, platos sugeridos, registro de lo que se comió con su cantidad (medida casera o gramos), código de barras (Open Food Facts) y lista de compras por personas en su propia pestaña. Las calorías del día y los nutrientes quedan siempre a la vista. Dos celulares con los mismos gustos reciben los mismos platos con porciones distintas.
- **Rutina:** según días, tiempo, equipo, nivel y partes que cuidar. Sube con las semanas cumplidas. Cada ejercicio muestra en una figura los músculos que trabaja y un enlace a videos de YouTube. También se anotan otras actividades (nadar, caminadora…) con su gasto aproximado, que no se suma a las calorías del día. La rutina tiene cinco vistas (`vistas/`), que se cambian con el botón Vista. Un marcador compara los minutos hechos con la meta del día y de la semana. Cada plato sugerido enlaza a videos de la receta.
- **Revisión:** peso, cintura, brazos y piernas, con un maniquí que enseña dónde medir.
- **Colores y fondo:** temas, colores a gusto e imagen de fondo (no van en la copia de seguridad).
- **Ajuste cada dos semanas:** compara el peso real con el esperado y propone un ajuste de calorías.
- Los datos se guardan solo en ese navegador (`localStorage`), con copia de seguridad en un archivo. También se pasan a otro equipo con QR, sin servidor (`qr.js`; lector y generador en `externo/`: jsQR, Apache 2.0, y qrcode-generator, MIT).

`comidas.js` y `ejercicios.js` son las listas (para agregar platos o ejercicios), `cuerpo.js` las figuras (de react-native-body-highlighter, licencia MIT), `apariencia.js` los colores, `logica.js` los cálculos (pruebas en `src/__tests__/miplan.test.js`) y `app.js` las pantallas. Se abre en `miplan/` (en desarrollo: `/miplan/index.html`).
