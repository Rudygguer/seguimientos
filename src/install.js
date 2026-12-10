// Instalar la app en la pantalla de inicio.
// En Android/PC el navegador avisa con "beforeinstallprompt" y podemos abrir su
// ventana de instalar; en iPhone no existe, así que se muestran los pasos.
import { useSyncExternalStore } from 'react'

let promptEvent = null
let installed = isStandalone()
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault() // la guardamos para lanzarla con nuestro botón
  promptEvent = e
  emit()
})
window.addEventListener('appinstalled', () => {
  installed = true
  promptEvent = null
  emit()
})

export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

let snapshot = { installed, canPrompt: false }
function getSnapshot() {
  if (snapshot.installed !== installed || snapshot.canPrompt !== Boolean(promptEvent)) {
    snapshot = { installed, canPrompt: Boolean(promptEvent) }
  }
  return snapshot
}

export function useInstall() {
  return useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, getSnapshot)
}

/** Abre la ventana de instalar del navegador. Devuelve false si no está disponible. */
export async function promptInstall() {
  if (!promptEvent) return false
  const e = promptEvent
  promptEvent = null
  emit()
  await e.prompt()
  const { outcome } = await e.userChoice
  if (outcome === 'accepted') installed = true
  emit()
  return true
}
