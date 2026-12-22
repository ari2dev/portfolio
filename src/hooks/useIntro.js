import { useSyncExternalStore } from 'react'

// ¿Ha terminado la pantalla de entrada? El hero espera a esto para animar.
const SEEN = 'intro-seen'
// Ya hecha si se vio en esta sesión o si el sistema pide menos movimiento.
let done = (() => {
  try {
    return !!sessionStorage.getItem(SEEN)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch { return true }
})()
const subs = new Set()

export function finishIntro() {
  try { sessionStorage.setItem(SEEN, '1') } catch { /* modo privado */ }
  done = true
  subs.forEach((f) => f())
}
export const introPending = () => !done

export default function useIntroDone() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => done)
}
