import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { content } from '../data/content'

// Idioma EN/ES compartido por toda la web. Se recuerda en localStorage; la
// primera visita usa el idioma del navegador.
const LangContext = createContext(null)

const initial = () => {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'en' || saved === 'es') return saved
  } catch { /* modo privado */ }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initial)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = content[lang].meta.title
    try { localStorage.setItem('lang', lang) } catch { /* modo privado */ }
  }, [lang])

  const value = useMemo(() => ({
    lang,
    setLang,
    toggleLang: () => setLang((l) => (l === 'en' ? 'es' : 'en')),
    t: content[lang],
  }), [lang])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export default function useLang() {
  return useContext(LangContext)
}
