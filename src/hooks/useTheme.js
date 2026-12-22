import { useCallback, useEffect, useState } from 'react'

// El script de index.html ya puso data-theme antes de pintar; aquí solo lo leemos y lo cambiamos.
// Úsalo una sola vez (en UIProvider); el resto de la web lo lee con useUI().
export default function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* modo privado: no pasa nada */ }
  }, [theme])

  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])
  return [theme, toggle, setTheme]
}
