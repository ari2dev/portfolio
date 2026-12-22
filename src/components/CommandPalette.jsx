import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, User, FolderGit2, Route, Mail, Download, Copy, SunMoon, Languages, Zap, Link, Wrench, CornerDownLeft } from 'lucide-react'
import useLang from '../hooks/useLang'
import useUI from '../hooks/useUI'
import { profile } from '../data/content'

const ease = [0.16, 1, 0.3, 1]
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

// Paleta de comandos (Ctrl/⌘ + K): navegar la web como en un editor de código.
export default function CommandPalette() {
  const { paletteOpen: open, setPaletteOpen: setOpen } = useUI()

  // Atajo global
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  return <AnimatePresence>{open && <Palette key="palette" />}</AnimatePresence>
}

// Se monta al abrir: la búsqueda empieza siempre vacía sin resetear estado a mano.
function Palette() {
  const { t, toggleLang } = useLang()
  const { setPaletteOpen: setOpen, toggleTheme, setQuickOpen } = useUI()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const input = useRef(null)
  const c = t.ui.commands

  const commands = useMemo(() => [
    { group: 'go', label: c.about, Icon: User, run: () => go('about') },
    { group: 'go', label: c.projects, Icon: FolderGit2, run: () => go('projects') },
    { group: 'go', label: c.skills, Icon: Wrench, run: () => go('skills') },
    { group: 'go', label: c.journey, Icon: Route, run: () => go('journey') },
    { group: 'go', label: c.contact, Icon: Mail, run: () => go('contact') },
    { group: 'actions', label: c.quick, Icon: Zap, run: () => setQuickOpen(true) },
    { group: 'actions', label: c.cv, Icon: Download, run: () => window.open(profile.cv, '_blank') },
    { group: 'actions', label: c.email, Icon: Copy, run: () => navigator.clipboard?.writeText(profile.email).catch(() => {}) },
    { group: 'actions', label: c.lang, Icon: Languages, run: toggleLang },
    { group: 'actions', label: c.theme, Icon: SunMoon, run: toggleTheme },
    profile.github && { group: 'actions', label: c.github, Icon: Link, run: () => window.open(profile.github, '_blank', 'noopener') },
    profile.linkedin && { group: 'actions', label: c.linkedin, Icon: Link, run: () => window.open(profile.linkedin, '_blank', 'noopener') },
  ].filter(Boolean), [c, toggleLang, toggleTheme, setQuickOpen])

  const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const results = commands.filter((cmd) => normal(cmd.label).includes(normal(query.trim())))

  useEffect(() => {
    const id = setTimeout(() => input.current?.focus(), 30)
    return () => clearTimeout(id)
  }, [])

  const run = (cmd) => { setOpen(false); setTimeout(cmd.run, 120) }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(i + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter' && results[index]) run(results[index])
  }

  let lastGroup = null

  return (
        <motion.div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[14vh]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="absolute inset-0 bg-paper/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.div role="dialog" aria-modal="true" aria-label={t.ui.commandPlaceholder}
            initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3, ease }}
            className="relative w-full max-w-xl rounded-2xl border border-ink/10 bg-paper/95 backdrop-blur-xl shadow-2xl shadow-black/40 overflow-hidden">
            <div className="flex items-center gap-3 px-4 border-b border-ink/10">
              <Search size={16} className="text-mute shrink-0" />
              <input ref={input} value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0) }} onKeyDown={onKeyDown}
                placeholder={t.ui.commandPlaceholder}
                role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={`cmd-${index}`}
                className="flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-mute" />
              <kbd className="kbd">Esc</kbd>
            </div>
            <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-mute">{t.ui.commandEmpty}</li>}
              {results.map((cmd, i) => {
                const header = cmd.group !== lastGroup
                lastGroup = cmd.group
                const active = i === index
                return (
                  <li key={cmd.label} role="presentation">
                    {header && <p className="px-3 pt-3 pb-1 text-[10px] uppercase tracking-[0.2em] text-mute">{t.ui.commandGroups[cmd.group]}</p>}
                    <button id={`cmd-${i}`} role="option" aria-selected={active}
                      onMouseEnter={() => setIndex(i)} onClick={() => run(cmd)}
                      className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${active ? 'text-ink' : 'text-ink/70'}`}>
                      {active && <motion.span layoutId="palette-active" transition={{ duration: 0.2 }} className="absolute inset-0 rounded-lg bg-ink/[0.07]" />}
                      <cmd.Icon size={16} className={`relative ${active ? 'text-accent' : 'text-mute'}`} />
                      <span className="relative flex-1">{cmd.label}</span>
                      {active && <CornerDownLeft size={14} className="relative text-mute" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </motion.div>
  )
}
