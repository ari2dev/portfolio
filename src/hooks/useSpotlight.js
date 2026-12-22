import { useEffect } from 'react'

// Un único listener para toda la web: coloca el foco de luz de la tarjeta .spot
// que está bajo el cursor. Sin re-renders y solo en dispositivos con ratón.
export default function useSpotlight(enabled) {
  useEffect(() => {
    if (!enabled || !window.matchMedia('(pointer: fine)').matches) return
    const onMove = (e) => {
      const el = e.target.closest?.('.spot')
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [enabled])
}
