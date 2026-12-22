import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { greetings, profile } from '../data/content'
import useLang from '../hooks/useLang'
import { finishIntro, introPending } from '../hooks/useIntro'

const ease = [0.76, 0, 0.24, 1]

// Entrada: "Hola" en varios idiomas (empezando por el de la visita) y, al
// final, el nombre. Luego la cortina sube con el borde curvo que se aplana.
// Una vez por sesión; un clic o una tecla la saltan.
export default function Preloader() {
  const { lang } = useLang()
  const [show, setShow] = useState(introPending)
  const [i, setI] = useState(0)
  const words = lang === 'es' ? greetings : ['Hello', ...greetings.filter((g) => g !== 'Hello')]
  const last = words.length // índice del nombre

  useEffect(() => {
    if (!show) return
    document.documentElement.style.overflow = 'hidden'
    const end = () => { setShow(false); finishIntro() }
    // El primer saludo se queda un poco más; el resto pasan rápido; el nombre se lee.
    const delay = i === 0 ? 700 : i < last ? 170 : 1000
    const id = setTimeout(() => (i < last ? setI(i + 1) : end()), delay)
    window.addEventListener('pointerdown', end, { once: true })
    window.addEventListener('keydown', end, { once: true })
    return () => {
      clearTimeout(id)
      window.removeEventListener('pointerdown', end); window.removeEventListener('keydown', end)
    }
  }, [show, i, last])

  useEffect(() => {
    if (!show) document.documentElement.style.overflow = ''
  }, [show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div key="pre" exit={{ y: '-100%' }} transition={{ duration: 0.85, ease }}
          className="fixed inset-0 z-[100] bg-ink text-paper" aria-hidden="true">
          <svg className="absolute top-full left-0 w-full h-[16vh]" viewBox="0 0 100 100" preserveAspectRatio="none">
            <motion.path className="fill-ink" initial={{ d: 'M0 0 L100 0 Q50 100 0 0' }}
              exit={{ d: 'M0 0 L100 0 Q50 0 0 0' }} transition={{ duration: 0.85, ease }} d="M0 0 L100 0 Q50 100 0 0" />
          </svg>

          <div className="absolute inset-0 grid place-items-center px-6">
            <motion.div key={i < last ? 'hi' : 'name'} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: i < last ? 0.25 : 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-4 text-center">
              <span className="w-3 h-3 shrink-0 rounded-full bg-accent" />
              <span className="font-display text-5xl sm:text-7xl">{i < last ? words[i] : profile.name}</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
