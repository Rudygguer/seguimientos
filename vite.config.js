import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: la página funciona en GitHub Pages dentro de /seguimientos/.
  base: './',
})
