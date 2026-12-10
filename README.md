# Hábitos

App personal para seguir hábitos diarios, pensada para el celular.

## Qué hace

- **Hoy:** tarjetas de colores con los hábitos que tocan ese día; tocas una para marcarla. Arriba ves cuántos llevas, la barra de progreso y los días seguidos con todo hecho. En la semana puedes tocar un día anterior para marcar lo que se te olvidó.
- **Progreso:** racha actual, mejor racha, porcentaje cumplido en los últimos 30 días y, por cada hábito, su racha y un calendario de las últimas 6 semanas.
- **Hábitos:** crear, editar o borrar hábitos con nombre, ícono, color y días de la semana.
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

- `src/logic.js`: fechas, rachas y porcentajes (con pruebas en `src/__tests__/`).
- `src/store.js`: guardado de hábitos y días marcados.
- `src/theme.js`: colores e íconos para elegir.
- `src/pages/`: pantallas Hoy, Progreso y Hábitos.
- `src/components/`: editor de hábitos e íconos.
- `public/`: ícono, manifiesto para instalarla y `sw.js` para que abra sin internet.
