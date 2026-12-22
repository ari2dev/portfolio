import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import useLang from '../hooks/useLang'
import { profile } from '../data/content'
import photo from '../assets/retrato_estudio.webp'
import { useCalm } from '../hooks/useUI'
import RoundButton from './RoundButton'

const ease = [0.16, 1, 0.3, 1]

// Declaración: frase enorme que sube palabra a palabra, texto breve y tu
// retrato de estudio, que entra subiendo y se desplaza con el scroll.
// El botón redondo magnético del CV flota sobre su esquina.
export default function About() {
  const { t } = useLang()
  const calm = useCalm()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const btnY = useTransform(scrollYProgress, [0, 1], [60, -60])
  const words = t.ui.aboutLead.split(' ')

  return (
    <section ref={ref} id="about" className="relative scroll-mt-16 bg-paper">
      <div className="max-w-[1280px] mx-auto px-6 py-16 sm:py-28">

        <div className="grid lg:grid-cols-12 gap-14 lg:gap-16 items-center">
          {/* Retrato: en móvil va después del texto */}
          <div className="relative order-2 lg:order-1 lg:col-span-5 max-w-[300px] sm:max-w-[400px] w-full mx-auto lg:mx-0 mb-10 lg:mb-0">
            <motion.figure
              initial={calm ? false : { opacity: 0, y: 50, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }} transition={{ duration: 1.1, ease }}
              className="relative aspect-[4/5] overflow-hidden rounded-[28px] [clip-path:inset(0_round_28px)] bg-ink/5">
              <motion.img src={photo} alt={profile.name} loading="lazy" style={calm ? undefined : { y: imgY }}
                className="absolute inset-0 w-full h-[116%] -top-[8%] object-cover object-top" />
              <figcaption className="absolute left-4 bottom-4 rounded-full bg-paper/85 backdrop-blur px-3 py-1.5 text-xs font-medium">
                {profile.name}
              </figcaption>
            </motion.figure>
            <motion.div style={calm ? undefined : { y: btnY }} className="absolute -right-4 sm:-right-10 -bottom-10 z-10">
              <RoundButton href={profile.cv} download size="w-32 h-32 sm:w-36 sm:h-36">{t.ui.downloadCv}</RoundButton>
            </motion.div>
          </div>

          {/* Texto */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <motion.h2 initial="hidden" whileInView="show" viewport={{ once: true, margin: '-100px' }}
              transition={{ staggerChildren: 0.06 }}
              className="font-display text-[clamp(2.4rem,5.2vw,5.5rem)] leading-[0.98]">
              {words.map((w, i) => (
                <span key={i} className="inline-block overflow-hidden align-bottom mr-[0.22em] pb-[0.06em]">
                  <motion.span className="inline-block"
                    variants={calm ? undefined : { hidden: { y: '110%' }, show: { y: 0, transition: { duration: 1, ease } } }}>
                    {w}
                  </motion.span>
                </span>
              ))}
            </motion.h2>
            <motion.p initial={calm ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }} transition={{ duration: 1, delay: 0.4, ease }}
              className="mt-8 max-w-xl text-base sm:text-lg leading-relaxed text-mute">
              {t.about}
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  )
}
