import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import useIsTouch from '../hooks/useIsTouch'
import { useCalm } from '../hooks/useUI'

// El hijo se deja atraer por el cursor cuando está cerca y vuelve con muelle.
export default function Magnetic({ children, strength = 0.35, className = 'inline-block' }) {
  const ref = useRef(null)
  const touch = useIsTouch()
  const calm = useCalm()
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 15, mass: 0.4 })
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 15, mass: 0.4 })
  if (touch || calm) return <span className={className}>{children}</span>

  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => { x.set(0); y.set(0) }

  return (
    <motion.span ref={ref} onPointerMove={move} onPointerLeave={reset} style={{ x, y }} className={`${className} p-3 -m-3`}>
      {children}
    </motion.span>
  )
}
