import { useRef } from 'react'
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { ArrowDownRight } from 'lucide-react'
import useIsTouch from '../hooks/useIsTouch'
import useLang from '../hooks/useLang'
import { useCalm } from '../hooks/useUI'
import useIntroDone from '../hooks/useIntro'
import AvatarStage from './AvatarStage'
import { profile } from '../data/content'

const ease = [0.16, 1, 0.3, 1]
const wrap = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min }

// Tu nombre en una cinta infinita gigante. Corre sola, acelera con la
// velocidad del scroll y cambia de sentido según subas o bajes.
function NameRibbon({ calm }) {
  const base = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [0, 1000], [0, 1.5], { clamp: false })
  const dir = useRef(-1)
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`)

  useAnimationFrame((_, delta) => {
    if (calm) return
    let move = dir.current * 1.2 * (delta / 1000) // % por segundo: lento
    const f = factor.get()
    if (f < 0) dir.current = 1
    else if (f > 0) dir.current = -1
    move += move * Math.abs(f)
    base.set(base.get() + move)
  })

  // Dos mitades idénticas y la tira mide exactamente su texto (w-max): al
  // llegar al -50 % vuelve al 0 sin ningún salto, así que nunca se corta.
  const half = `${profile.name} — ${profile.name} — `
  return (
    <motion.div style={{ x }} className="flex w-max whitespace-nowrap will-change-transform font-display text-[22vw] sm:text-[15vw] leading-[0.9]">
      <span className="pr-[0.25em]">{half}</span>
      <span className="pr-[0.25em]">{half}</span>
    </motion.div>
  )
}

// Hero a pantalla completa: el avatar protagonista, tu rol con la cápsula de
// disponibilidad debajo y tu nombre
// cruzando la pantalla por delante (invierte el color sobre el avatar).
// Sin vídeo: en móvil el avatar se queda quieto (decisión de Ariadna).
export default function Hero() {
  const { t } = useLang()
  const calm = useCalm()
  const touch = useIsTouch()
  const ready = useIntroDone()
  const section = useRef(null)

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const avatarY = useTransform(scrollYProgress, [0, 1], [0, 140])
  const ribbonY = useTransform(scrollYProgress, [0, 1], [0, -90])

  // Entradas: esperan a que termine la pantalla de carga.
  const enter = (delay, from) => calm ? { initial: false } : {
    initial: from, animate: ready ? { x: 0, y: 0, opacity: 1 } : from,
    transition: { duration: 1.2, delay, ease },
  }

  return (
    <section ref={section} id="hero" className="relative h-[min(100svh,calc(190px+127vw))] min-h-[560px] lg:h-[100svh] lg:min-h-[640px] overflow-hidden bg-paper">
      <h1 className="sr-only">{profile.name} — {t.roles[0]}</h1>

      {/* Avatar: por debajo de 1024 px ocupa todo el alto que deja el bloque
          del rol (sea móvil o ventana estrecha); en escritorio, la mitad del ancho */}
      <motion.div style={calm ? undefined : { y: avatarY }} className="absolute inset-x-0 bottom-0 flex justify-center">
        <motion.div {...enter(0.1, { y: 90, opacity: 0 })}
          className="w-[min(118vw,calc((100svh-210px)*0.93))] lg:w-[min(50vw,calc((100svh-64px)*0.93))]">
          <AvatarStage active={!calm && !touch} touch={false} fade={false} alt={`${profile.name} — avatar`} className="w-full" />
        </motion.div>
      </motion.div>

      {/* Rol y disponibilidad, juntos en un bloque: arriba a la izquierda en
          pantallas pequeñas y a la derecha en escritorio */}
      <div className="absolute left-6 right-6 top-20 sm:top-24 lg:left-auto lg:right-[5vw] lg:top-[28%] z-20 lg:max-w-xs">
        <motion.div {...enter(0.6, { y: 40, opacity: 0 })}>
          <ArrowDownRight size={30} strokeWidth={1.4} className="hidden lg:block" />
          <p className="lg:mt-8 font-display text-[2.1rem] sm:text-5xl leading-[0.95]">{t.roles[0]}</p>
          <a href="#contact"
            className="group mt-4 lg:mt-6 inline-flex items-center gap-3 rounded-full bg-ink text-paper pl-4 pr-1.5 py-1.5 text-sm shadow-[0_14px_30px_-14px_rgb(0_0_0/0.55)]">
            {t.ui.available}
            <span className="relative grid place-items-center w-8 h-8 rounded-full bg-paper/10 transition-colors group-hover:bg-accent">
              <span className="absolute w-2.5 h-2.5 rounded-full bg-accent animate-ping opacity-60 group-hover:hidden" />
              <span className="w-2.5 h-2.5 rounded-full bg-accent group-hover:bg-paper" />
            </span>
          </a>
        </motion.div>
      </div>

      {/* Nombre en cinta, por delante del avatar con color invertido */}
      <div className="absolute inset-x-0 bottom-[3vh] z-30 pointer-events-none text-white mix-blend-difference" aria-hidden="true">
        <motion.div style={calm ? undefined : { y: ribbonY }}>
          <motion.div {...enter(0.3, { y: 160, opacity: 0 })}>
            <NameRibbon calm={calm} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
