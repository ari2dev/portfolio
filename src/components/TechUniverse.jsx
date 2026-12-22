import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Section from './Section'
import TechIcon from './TechIcon'
import { techKey } from '../data/tech'
import useLang from '../hooks/useLang'
import { useCalm } from '../hooks/useUI'
import useIsTouch from '../hooks/useIsTouch'
import { profile, universe } from '../data/content'

const DOT = { core: 'bg-accent', web: 'bg-accent2', tools: 'bg-mute' }
const GROUPS = ['core', 'web', 'tools']
const IDLE_SPIN = 0.0025 // giro lento en reposo (rad/frame)

// Puntos repartidos uniformemente sobre una esfera (espiral de Fibonacci).
function fibonacciSphere(n) {
  const pts = []
  const phi = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    pts.push({ x: Math.cos(phi * i) * r, y, z: Math.sin(phi * i) * r })
  }
  return pts
}

// ── Esfera 3D: proyección en perspectiva a mano sobre HTML + SVG (sin Three.js).
// Arrastrar = rotar, soltar = inercia, clic = impulso de giro. Bucle rAF que
// escribe al DOM y se pausa fuera de pantalla.
function Sphere() {
  const { t } = useLang()
  const calm = useCalm()
  const touch = useIsTouch()
  const box = useRef(null)
  const nodeEls = useRef({})
  const lineEls = useRef([])
  const [hover, setHover] = useState(null)
  const nodes = universe.nodes
  const base = useMemo(() => fibonacciSphere(nodes.length), [nodes.length])
  const st = useRef({ ax: -0.35, ay: 0.6, vx: 0, vy: 0, drag: null, moved: false, visible: false, raf: 0 })

  const neighbours = useMemo(() => {
    const m = { me: new Set(['me']) }
    nodes.forEach((n) => { m[n.id] = new Set([n.id]) })
    universe.links.forEach(([a, b]) => { m[a].add(b); m[b].add(a) })
    return m
  }, [nodes])

  const paint = useCallback(() => {
    const s = st.current
    const el = box.current
    if (!el) return
    const w = el.clientWidth, h = el.clientHeight
    const R = Math.min(w, h) * 0.42, f = 2.6
    const cx = Math.cos(s.ax), sx = Math.sin(s.ax), cy = Math.cos(s.ay), sy = Math.sin(s.ay)
    const P = { me: { x: w / 2, y: h / 2, z: 0, k: 1 } }
    nodes.forEach((n, i) => {
      const p = base[i]
      // rotación Y y luego X
      const x1 = p.x * cy + p.z * sy
      const z1 = -p.x * sy + p.z * cy
      const y2 = p.y * cx - z1 * sx
      const z2 = p.y * sx + z1 * cx
      const k = f / (f - z2) // perspectiva
      P[n.id] = { x: w / 2 + x1 * R * k, y: h / 2 + y2 * R * k, z: z2, k }
    })
    nodes.forEach((n) => {
      const node = nodeEls.current[n.id], p = P[n.id]
      if (!node) return
      const depth = (p.z + 1) / 2 // 0 detrás, 1 delante
      node.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${0.62 + depth * 0.45})`
      node.style.zIndex = String(Math.round(depth * 100))
      node.style.setProperty('--depth', String(0.3 + depth * 0.7))
    })
    universe.links.forEach(([a, b], i) => {
      const l = lineEls.current[i]
      if (!l) return
      l.setAttribute('x1', P[a].x); l.setAttribute('y1', P[a].y)
      l.setAttribute('x2', P[b].x); l.setAttribute('y2', P[b].y)
      l.style.setProperty('--depth', String(0.15 + ((P[a].z + P[b].z) / 2 + 1) / 2 * 0.6))
    })
  }, [base, nodes])

  const loop = useCallback(() => {
    const s = st.current
    const tick = () => {
      if (!s.drag) {
        s.ay += s.vy + (calm ? 0 : IDLE_SPIN)
        s.ax = Math.max(-1.2, Math.min(1.2, s.ax + s.vx))
        s.vx *= 0.94; s.vy *= 0.94
      }
      paint()
      const moving = s.drag || Math.abs(s.vx) + Math.abs(s.vy) > 0.0002 || !calm
      s.raf = s.visible && moving ? requestAnimationFrame(tick) : 0
    }
    if (!s.raf) s.raf = requestAnimationFrame(tick)
  }, [calm, paint])

  useEffect(() => {
    const s = st.current
    paint()
    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting
      if (s.visible) loop()
    })
    io.observe(box.current)
    const onResize = () => paint()
    window.addEventListener('resize', onResize)
    return () => { io.disconnect(); window.removeEventListener('resize', onResize); cancelAnimationFrame(s.raf); s.raf = 0 }
  }, [loop, paint])

  const onDown = (e) => {
    const s = st.current
    s.drag = { x: e.clientX, y: e.clientY }
    s.moved = false
    e.currentTarget.setPointerCapture(e.pointerId)
    loop()
  }
  const onMove = (e) => {
    const s = st.current
    if (!s.drag) return
    const dx = e.clientX - s.drag.x, dy = e.clientY - s.drag.y
    if (Math.abs(dx) + Math.abs(dy) > 3) s.moved = true
    s.vy = dx * 0.006; s.vx = -dy * 0.006
    s.ay += s.vy; s.ax = Math.max(-1.2, Math.min(1.2, s.ax + s.vx))
    s.drag = { x: e.clientX, y: e.clientY }
    if (calm) paint()
  }
  const onUp = () => {
    const s = st.current
    // Clic sin arrastre = impulso de giro.
    if (!s.moved) s.vy += 0.09
    s.drag = null
    loop()
  }

  const lit = (id) => !hover || neighbours[hover].has(id)

  return (
    <div className="relative">
      <div ref={box} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        className="spot relative h-[420px] sm:h-[540px] border border-ink/15 overflow-hidden select-none cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}>
        {/* Órbitas decorativas: dan lectura de "esfera" */}
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="w-[76%] max-w-[410px] aspect-square rounded-full border border-ink/10" />
          <div className="absolute w-[76%] max-w-[410px] aspect-[1/0.32] rounded-[50%] border border-ink/10" />
        </div>

        <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none">
          {universe.links.map(([a, b], i) => {
            const on = hover && (a === hover || b === hover)
            return (
              <line key={i} ref={(el) => { lineEls.current[i] = el }}
                className={on ? 'stroke-accent' : 'stroke-ink'}
                style={{ strokeOpacity: on ? 0.95 : hover ? 0.05 : 'var(--depth)', strokeWidth: on ? 1.5 : 1 }} />
            )
          })}
        </svg>

        {/* Centro: tú */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[50] grid place-items-center w-14 h-14 rounded-full bg-ink text-paper font-serif text-xl pointer-events-none">
          {profile.initials}
        </div>

        {nodes.map((n) => {
          const key = techKey(n.label)
          return (
            <span key={n.id} ref={(el) => { nodeEls.current[n.id] = el }}
              onPointerEnter={() => !touch && setHover(n.id)} onPointerLeave={() => !touch && setHover(null)}
              className={`absolute left-0 top-0 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-ink/25 bg-paper px-2 py-1 text-[10px] sm:px-3 sm:py-1.5 sm:text-sm font-medium transition-[background-color,color,border-color] duration-200 hover:bg-ink hover:text-paper hover:border-ink`}
              style={{ opacity: lit(n.id) ? 'var(--depth, 1)' : 0.12 }}>
              <span className={`w-1.5 h-1.5 rounded-full ${DOT[n.group]}`} />
              {key && <TechIcon name={key} size={13} />}
              {n.label}
            </span>
          )
        })}

        <span className="absolute left-3 bottom-3 font-mono text-[10px] uppercase tracking-[0.2em] text-mute pointer-events-none">{t.ui.universe.hint}</span>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-mute">
        {GROUPS.map((g) => (
          <li key={g} className="flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${DOT[g]}`} />{t.ui.universe[g]}</li>
        ))}
      </ul>
    </div>
  )
}

// Claves de tecnología que nombra una habilidad ("PHP & Laravel" → php, laravel).
// Caja de herramientas con pestañas: una cápsula se desliza a la categoría
// elegida y sus tecnologías entran en cascada como fichas con icono.
function Toolbox({ toolbox }) {
  const [active, setActive] = useState(0)
  const group = toolbox.groups[active]
  return (
    <div className="mt-14">
      <h3 className="mb-5 font-mono text-xs uppercase tracking-[0.25em] text-mute">{toolbox.title}</h3>

      <div role="tablist" aria-label={toolbox.title}
        className="flex gap-1 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 pb-1 [scrollbar-width:none]">
        {toolbox.groups.map((g, i) => (
          <button key={g.id} role="tab" aria-selected={i === active} onClick={(e) => { setActive(i); e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }) }}
            className={`relative shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${i === active ? 'text-paper' : 'text-mute hover:text-ink'}`}>
            {i === active && (
              <motion.span layoutId="toolbox-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-full bg-ink" />
            )}
            <span className="relative">{g.title}</span>
            <span className={`relative ml-2 font-mono text-[10px] ${i === active ? 'text-paper/60' : 'text-mute/70'}`}>{g.items.length}</span>
          </button>
        ))}
      </div>

      {/* Alto fijo del mayor grupo: al cambiar de pestaña nada de debajo se mueve */}
      <div role="tabpanel" className="mt-6 min-h-[340px] sm:min-h-[300px] lg:min-h-[200px]">
        <AnimatePresence mode="wait">
          <motion.ul key={group.id} initial="hidden" animate="show" exit="exit"
            variants={{ show: { transition: { staggerChildren: 0.05 } }, exit: { opacity: 0, transition: { duration: 0.15 } } }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {group.items.map((item, i) => {
              const k = techKey(item)
              return (
                <motion.li key={item}
                  variants={{ hidden: { opacity: 0, y: 24, filter: 'blur(6px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } }}
                  className="group">
                  {/* La entrada la anima Framer en el li; la elevación al pasar el ratón va aquí, sin pelearse */}
                  <div className="spot relative flex h-full items-center gap-3 rounded-2xl border border-ink/10 bg-paper p-4 sm:p-5 transition-[transform,border-color,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:border-ink/30 group-hover:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)]">
                  <span className="grid place-items-center shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-ink text-paper transition-colors duration-300 group-hover:bg-accent group-hover:text-white">
                    {k ? <TechIcon name={k} size={20} /> : <span className="font-display text-lg">{item[0]}</span>}
                  </span>
                  <span className="min-w-0 text-sm sm:text-base font-medium leading-tight">{item}</span>
                  <span className="absolute top-3 right-4 font-mono text-[10px] text-mute/60">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                </motion.li>
              )
            })}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function TechUniverse() {
  const { t } = useLang()
  const s = t.ui.sections.skills
  return (
    <Section id="skills" title={s.title}>
      <Sphere />
      <Toolbox toolbox={t.toolbox} />
    </Section>
  )
}
