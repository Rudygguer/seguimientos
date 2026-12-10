// Copias de las imágenes de la galería, guardadas en el celular (IndexedDB).
import { useEffect, useState } from 'react'

const DB = 'habitos-galeria'
const STORE = 'imagenes'
let dbPromise = null

function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }
  return dbPromise
}

async function run(mode, fn) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const req = fn(tx.objectStore(STORE))
    tx.oncomplete = () => resolve(req.result)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

export const putImage = (id, blob) => run('readwrite', (s) => s.put(blob, id))
export const getImage = (id) => run('readonly', (s) => s.get(id))
export const deleteImage = (id) => run('readwrite', (s) => s.delete(id))

/** Dirección para mostrar un trofeo: su copia en el celular o, si no hay, el enlace. */
export function useTrophySrc(trophy) {
  const [src, setSrc] = useState(trophy.local ? null : trophy.thumb)
  useEffect(() => {
    if (!trophy.local) {
      setSrc(trophy.thumb)
      return undefined
    }
    let url = null
    let alive = true
    getImage(trophy.id)
      .then((blob) => {
        if (!alive) return
        if (blob) {
          url = URL.createObjectURL(blob)
          setSrc(url)
        } else setSrc(trophy.thumb)
      })
      .catch(() => alive && setSrc(trophy.thumb))
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [trophy.id, trophy.local, trophy.thumb])
  return src
}
