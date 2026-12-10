# Hábitos

App personal para seguir hábitos diarios, pensada para el celular.

## Qué hace

- **Hoy:** tarjetas de colores con los hábitos que tocan ese día; tocas una para marcarla. Los hábitos de varias veces al día (por ejemplo 8 vasos de agua) muestran "3/8": cada toque suma 1 y el botón − corrige. Arriba ves cuántos llevas, la barra de progreso, los días seguidos y tus puntos. En la semana puedes tocar un día anterior para marcar lo que se te olvidó.
- **Progreso:** racha actual, mejor racha, porcentaje cumplido en los últimos 30 días y, por cada hábito, su racha y un calendario de las últimas 6 semanas.
- **Premios:** ganas puntos por cada hábito, con bono por día completo y cada 7 días seguidos. Los canjeas en una tienda de premios que tú defines. Hay medallas por logros. Como castigo puedes elegir perder puntos, castigos propios (por ejemplo "20 sentadillas si fallo 2 días seguidos"), los dos o ninguno.
- **Hábitos:** crear, editar o borrar hábitos con nombre, más de 40 íconos por grupos, color, días de la semana y veces al día.
- Se puede **instalar en la pantalla de inicio** del celular y abre sin internet.

Los datos se guardan solo en el navegador del celular (no se envían a ningún servidor).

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
- `public/`: ícono, manifiesto para instalarla y `sw.js` para que abra sin internet.
