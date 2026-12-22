import { createContext, useContext, useMemo, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import useTheme from './useTheme'

// Estado de interfaz compartido: tema (blanco/negro), paleta de comandos
// (Ctrl/⌘ K) y vista rápida para recruiters. Las animaciones no se pueden
// quitar desde la web; solo se respeta prefers-reduced-motion del sistema.
const UIContext = createContext(null)

export function UIProvider({ children }) {
  const [theme, toggleTheme, setTheme] = useTheme()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const systemReduce = useReducedMotion()

  const value = useMemo(() => ({
    theme, toggleTheme, setTheme,
    systemReduce: !!systemReduce,
    paletteOpen, setPaletteOpen,
    quickOpen, setQuickOpen,
  }), [theme, toggleTheme, setTheme, systemReduce, paletteOpen, quickOpen])

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

export default function useUI() {
  return useContext(UIContext)
}

// true cuando no hay que animar: solo por el ajuste del sistema.
export function useCalm() {
  const ui = useContext(UIContext)
  return ui.systemReduce
}
