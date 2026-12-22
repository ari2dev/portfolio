import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import useLang from '../hooks/useLang'
import { useCalm } from '../hooks/useUI'
import { profile } from '../data/content'
import photo from '../assets/retrato_estudio.webp'
import RoundButton from './RoundButton'
import Magnetic from './Magnetic'
import { gmailProps } from '../lib/mail'

const pill = 'inline-flex items-center gap-2 rounded-full border border-paper/25 px-6 py-4 text-sm sm:text-base hover:bg-paper hover:text-ink transition-colors'

// Copia el email: para quien no usa Gmail (Outlook, correo de empresa…).
function CopyEmail({ label, done }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(id)
  }, [copied])
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true) } catch { /* sin permiso: no hace nada */ }
  }
  return (
    <button type="button" onClick={copy} aria-label={copied ? done : label} title={label}
      className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-4 text-sm sm:text-base hover:bg-paper hover:text-ink transition-colors">
      {copied ? <Check size={16} /> : <Copy size={16} />}
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  )
}

// Contacto y cierre en tinta: la página de arriba termina en curva y se aplana
// al llegar. Todos los enlaces de correo abren Gmail.
export default function Footer() {
  const { t } = useLang()
  const calm = useCalm()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const flat = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const btnX = useTransform(scrollYProgress, [0, 1], [-120, 0])

  return (
    <footer ref={ref} id="contact" className="relative z-10 bg-ink text-paper overflow-hidden">
      {/* Curva: se aplana escalando en vertical (sin cambiar alturas, así la
          página no da saltos al llegar al final) */}
      {!calm && (
        <motion.div aria-hidden="true" style={{ scaleY: flat }}
          className="absolute -left-[15%] top-0 w-[130%] h-[14vh] origin-top bg-paper rounded-b-[50%] will-change-transform" />
      )}

      <div className="relative max-w-[1280px] mx-auto px-6 pt-[max(6rem,17vh)] sm:pt-[max(8rem,18vh)]" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))' }}>
        <div className="flex items-center gap-5 sm:gap-7">
          <img src={photo} alt="" loading="lazy" className="w-16 h-16 sm:w-24 sm:h-24 rounded-full object-cover object-top ring-1 ring-paper/20" />
          <h2 className="font-display text-[clamp(3rem,8vw,8rem)] leading-[0.9]">{t.ui.sections.contact.title}</h2>
        </div>
        <p className="mt-6 max-w-lg text-paper/60 leading-relaxed">{t.availability}</p>

        <div className="relative mt-20 sm:mt-24 h-px bg-paper/20">
          <div className="absolute right-[6%] top-0 -translate-y-1/2">
            <motion.div style={calm ? undefined : { x: btnX }}>
              <RoundButton {...gmailProps(t.ui.mailSubject)} tone="light">{t.ui.hireMe}</RoundButton>
            </motion.div>
          </div>
        </div>

        <div className="mt-28 sm:mt-24 pb-6 flex flex-wrap gap-3">
          <Magnetic><a {...gmailProps(t.ui.mailSubject)} className={pill}>{profile.email}</a></Magnetic>
          <Magnetic><CopyEmail label={t.ui.copyEmail} done={t.ui.copied} /></Magnetic>
          {profile.linkedin && <Magnetic><a href={profile.linkedin} target="_blank" rel="noreferrer" className={pill}>LinkedIn <ArrowUpRight size={16} /></a></Magnetic>}
          {profile.github && <Magnetic><a href={profile.github} target="_blank" rel="noreferrer" className={pill}>GitHub <ArrowUpRight size={16} /></a></Magnetic>}
        </div>

      </div>
    </footer>
  )
}
