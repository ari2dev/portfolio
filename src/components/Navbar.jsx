import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, ArrowUpRight, Command } from 'lucide-react'
import Magnetic from './Magnetic'
import { gmailProps } from '../lib/mail'
import useLang from '../hooks/useLang'
import useUI from '../hooks/useUI'
import useActiveSection from '../hooks/useActiveSection'
import { profile } from '../data/content'
import { links, sectionIds } from '../data/sections'

const ease = [0.16, 1, 0.3, 1]

// Interruptor segmentado de alto contraste (idioma y fondo usan el mismo).
function Segmented({ label, options, value, onChange, id }) {
  return (
    <div role="group" aria-label={label} className="flex items-center rounded-full border border-ink/15 p-0.5 text-[11px] font-medium">
      {options.map(([v, text]) => (
        <button key={v} onClick={(e) => onChange(v, e)} aria-pressed={value === v}
          className={`relative rounded-full px-2.5 py-1 transition-colors ${value === v ? 'text-paper' : 'text-ink hover:bg-ink/5'}`}>
          {value === v && <motion.span layoutId={id} transition={{ duration: 0.3, ease }} className="absolute inset-0 rounded-full bg-ink" />}
          <span className="relative">{text}</span>
        </button>
      ))}
    </div>
  )
}

export default function Navbar() {
  const { t, lang, setLang } = useLang()
  const { theme, setTheme, setPaletteOpen, systemReduce } = useUI()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const active = useActiveSection(sectionIds)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onResize = () => window.innerWidth >= 1024 && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Cambio de tema con una onda circular que nace en el botón pulsado (View Transitions API).
  const changeTheme = (v, e) => {
    if (v === theme) return
    if (!document.startViewTransition || systemReduce) { setTheme(v); return }
    const r = e.currentTarget.getBoundingClientRect()
    const root = document.documentElement
    root.style.setProperty('--vt-x', `${r.left + r.width / 2}px`)
    root.style.setProperty('--vt-y', `${r.top + r.height / 2}px`)
    document.startViewTransition(() => flushSync(() => setTheme(v)))
  }

  const themeSwitch = (k) => (
    <Segmented id={`theme-pill-${k}`} label={t.ui.theme} value={theme} onChange={changeTheme}
      options={[['light', t.ui.white], ['dark', t.ui.black]]} />
  )
  const langSwitch = (k) => (
    <Segmented id={`lang-pill-${k}`} label="Language" value={lang} onChange={setLang}
      options={[['en', 'EN'], ['es', 'ES']]} />
  )

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? 'bg-paper/90 backdrop-blur-md border-b border-ink/15' : 'border-b border-transparent'}`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <a href="#hero" onClick={() => setOpen(false)} className="font-display text-2xl leading-none">
          {profile.first}<span className="text-accent">.</span>
        </a>

        <nav className="hidden lg:block">
          <ul className="flex items-center gap-7 text-sm">
            {links.map((id) => (
              <li key={id}>
                <a href={`#${id}`} className={`relative py-1 transition-colors hover:text-ink ${active === id ? 'text-ink' : 'text-mute'}`}>
                  {t.ui.nav[id]}
                  {active === id && <motion.span layoutId="nav-underline" transition={{ duration: 0.4, ease }} className="absolute -bottom-0.5 inset-x-0 h-px bg-ink" />}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => setPaletteOpen(true)} aria-label={t.ui.commandPlaceholder} title="Ctrl / ⌘ K"
            className="hidden lg:grid place-items-center w-8 h-8 rounded-full border border-ink/20 hover:border-ink transition-colors">
            <Command size={14} />
          </button>
          <div className="hidden sm:flex items-center gap-2">
            {langSwitch('bar')}
            {themeSwitch('bar')}
          </div>
          <Magnetic className="hidden md:inline-block">
            <a {...gmailProps(t.ui.mailSubject)} className="inline-flex items-center gap-1.5 rounded-full bg-ink text-paper px-4 py-2 text-sm font-medium hover:bg-ink/85 transition-colors">
              {t.ui.hireMe} <ArrowUpRight size={14} />
            </a>
          </Magnetic>
          <button onClick={() => setOpen((v) => !v)} aria-label={open ? t.ui.close : 'Menu'} aria-expanded={open}
            className="lg:hidden grid place-items-center w-9 h-9 rounded-full border border-ink/20">
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="lg:hidden overflow-hidden border-t border-ink/15 bg-paper"
          >
            <ul className="px-6 py-4" onClick={() => setOpen(false)}>
              {links.map((id, i) => (
                <li key={id} className="border-b border-ink/10">
                  <a href={`#${id}`}
                    className={`flex items-baseline gap-3 py-4 font-serif text-3xl tracking-tight ${active === id ? 'text-ink' : 'text-ink/70'}`}>
                    <span className="font-mono text-xs text-mute tabular-nums">0{i + 1}</span>
                    {t.ui.nav[id]}
                  </a>
                </li>
              ))}
            </ul>
            <div className="px-6 pb-6 flex flex-wrap items-center gap-3">
              {langSwitch('menu')}
              {themeSwitch('menu')}
              <a {...gmailProps(t.ui.mailSubject)} onClick={() => setOpen(false)}
                className="ml-auto inline-flex items-center gap-1.5 bg-ink text-paper px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em]">
                {t.ui.hireMe} <ArrowUpRight size={13} />
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
