import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Download, Mail, Zap } from 'lucide-react'
import useLang from '../hooks/useLang'
import useUI from '../hooks/useUI'
import TechIcon from './TechIcon'
import { techKey } from '../data/tech'
import { gmailProps } from '../lib/mail'
import { profile } from '../data/content'
import portrait from '../assets/retrato_estudio.webp'

const ease = [0.16, 1, 0.3, 1]

// "Vista de 60 segundos": todo lo que un recruiter necesita en una sola hoja.
export default function QuickView() {
  const { t } = useLang()
  const { quickOpen: open, setQuickOpen: setOpen } = useUI()
  const L = t.ui.tldr

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, setOpen])

  const rows = [
    [L.role, t.tldr.role],
    [L.education, t.tldr.education],
    [L.experience, t.tldr.experience],
    [L.strengths, t.tldr.strengths],
  ]

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex justify-end"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-paper/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.aside role="dialog" aria-modal="true" aria-label={L.title}
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.55, ease }}
            className="relative h-full w-full max-w-md overflow-y-auto border-l border-ink/10 bg-paper shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 h-16 border-b border-ink/10 bg-paper/90 backdrop-blur-xl">
              <span className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-mute">
                <Zap size={14} className="text-accent2" /> {t.ui.quickViewHint}
              </span>
              <button onClick={() => setOpen(false)} aria-label={t.ui.close} autoFocus
                className="grid place-items-center w-9 h-9 rounded-full border border-ink/15 hover:border-accent transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4">
                <img src={portrait} alt="" className="w-16 h-16 rounded-2xl object-cover object-top bg-accent/20" />
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">{profile.name}</h2>
                  <p className="text-sm text-mute">{L.title}</p>
                </div>
              </div>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent/10 text-accent px-3 py-1 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" /> {t.tldr.status}
              </div>

              <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
                {rows.map(([k, v]) => (
                  <div key={k} className="py-4 grid grid-cols-[110px_1fr] gap-4">
                    <dt className="text-[11px] uppercase tracking-[0.16em] text-mute pt-0.5">{k}</dt>
                    <dd className="text-sm leading-relaxed">{v}</dd>
                  </div>
                ))}
                <div className="py-4 grid grid-cols-[110px_1fr] gap-4">
                  <dt className="text-[11px] uppercase tracking-[0.16em] text-mute pt-0.5">{L.stack}</dt>
                  <dd className="flex flex-wrap gap-2">
                    {profile.stack.map((s) => {
                      const k = techKey(s)
                      return (
                        <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-2.5 py-1 text-xs font-mono">
                          {k && <TechIcon name={k} size={12} className="text-accent" />}{s}
                        </span>
                      )
                    })}
                  </dd>
                </div>
              </dl>

              <ul className="mt-6 space-y-2 text-sm text-ink/80">
                {t.competencies.map((c) => (
                  <li key={c} className="flex gap-2"><span className="text-accent">—</span>{c}</li>
                ))}
              </ul>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <a href={profile.cv} download
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-ink text-paper px-4 py-3 text-sm font-semibold hover:bg-ink/80 transition-colors">
                  <Download size={15} /> CV
                </a>
                <a {...gmailProps(t.ui.mailSubject)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 px-4 py-3 text-sm font-medium hover:border-ink/40 transition-colors">
                  <Mail size={15} /> Email
                </a>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
