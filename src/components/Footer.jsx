import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import useLang from '../hooks/useLang'
import { useCalm } from '../hooks/useUI'
import { profile } from '../data/content'
import photo from '../assets/retrato_estudio.webp'
import RoundButton from './RoundButton'
import Magnetic from './Magnetic'
import { gmailProps } from '../lib/mail'

const pill = 'inline-flex items-center gap-2 rounded-full border border-paper/25 px-6 py-4 text-sm sm:text-base hover:bg-paper hover:text-ink transition-colors'

// Contacto y cierre en tinta: la página de arriba termina en curva y se aplana
// al llegar. Todos los enlaces de correo abren Gmail.
export default function Footer() {
  const { t } = useLang()
  const calm = useCalm()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const curve = useTransform(scrollYProgress, [0, 0.8], ['14vh', '0vh'])
  const btnX = useTransform(scrollYProgress, [0, 1], [-120, 0])

  return (
    <footer ref={ref} id="contact" className="relative z-10 bg-ink text-paper overflow-hidden">
      {!calm && (
        <motion.div aria-hidden="true" style={{ height: curve }} className="relative overflow-hidden">
          <div className="absolute left-[-15%] w-[130%] h-[1000%] bottom-0 bg-paper rounded-b-[50%]" />
        </motion.div>
      )}

      <div className="max-w-[1280px] mx-auto px-6 pt-24 sm:pt-32" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))' }}>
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
          {profile.linkedin && <Magnetic><a href={profile.linkedin} target="_blank" rel="noreferrer" className={pill}>LinkedIn <ArrowUpRight size={16} /></a></Magnetic>}
          {profile.github && <Magnetic><a href={profile.github} target="_blank" rel="noreferrer" className={pill}>GitHub <ArrowUpRight size={16} /></a></Magnetic>}
        </div>

      </div>
    </footer>
  )
}
