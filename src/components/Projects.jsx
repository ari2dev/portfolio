import { useEffect, useRef, useState } from 'react'
import { Monitor } from 'lucide-react'
import Section from './Section'
import TechIcon from './TechIcon'
import { techKey } from '../data/tech'
import useLang from '../hooks/useLang'
import { useCalm } from '../hooks/useUI'

const SPEED = 50 // px/s de avance automático
const FRICTION = 0.94 // inercia al soltar
const FEATHER = 26 // px de suavizado del borde del escaneo
const COPIES = 4
const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789{}[]();:.,_-+=/*<>#@$%&|'

// Texto decorativo tipo "compilando": se genera a partir del título y las
// tecnologías del proyecto (no es código real de la web). Determinista por título.
function scanText(p, lang) {
  let seed = [...p.title].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) >>> 0
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
  const noise = (n) => Array.from({ length: n }, () =>
    Array.from({ length: 3 + Math.floor(rnd() * 9) }, () => GLYPHS[Math.floor(rnd() * GLYPHS.length)]).join('')).join(' ')
  return [
    `// ${lang === 'es' ? 'compilando proyecto' : 'compiling project'}`,
    `const project = "${p.title}";`,
    `stack: [${p.tech.map((x) => `"${x}"`).join(', ')}]`,
    noise(6), noise(7), `scan(${Math.floor(rnd() * 900 + 100)}) -> build`,
    noise(6), noise(7), noise(5), 'await render(project);', noise(7), noise(6),
  ].join('\n')
}

function Card({ p, i, lang, setRef, hidden, drag }) {
  return (
    <article ref={setRef} aria-hidden={hidden || undefined} {...drag}
      className="slide-card group relative shrink-0 w-[280px] sm:w-[340px]">
      <pre aria-hidden="true" className="slide-code">{scanText(p, lang)}</pre>
      <div className="slide-content">
        {/* "Pantalla" del proyecto */}
        <div className="slide-media relative h-44 sm:h-52 rounded-3xl overflow-hidden bg-ink text-paper p-5 flex flex-col justify-between transition-shadow duration-300">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-paper/60">
            <span>{p.kind}</span><span>0{(i % 3) + 1}</span>
          </div>
          <div className="flex items-center gap-3">
            {p.tech.map((tech) => {
              const k = techKey(tech)
              return k ? <TechIcon key={tech} name={k} size={30} className="opacity-90" /> : null
            })}
            {!p.tech.some(techKey) && <Monitor size={30} />}
          </div>
          <span aria-hidden="true" className="absolute -right-6 -bottom-10 font-display text-[9rem] leading-none text-paper/[0.07] select-none">
            0{(i % 3) + 1}
          </span>
        </div>
        <h3 className="mt-4 font-display text-lg sm:text-xl leading-snug line-clamp-2">{p.title}</h3>
        <p className="mt-1.5 text-xs sm:text-sm text-mute leading-relaxed line-clamp-2">{p.desc}</p>
        <span className="mt-3 flex flex-wrap gap-1.5">
          {p.tech.map((tech) => (
            <span key={tech} className="rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-accent/10 text-accent">{tech}</span>
          ))}
        </span>
      </div>
    </article>
  )
}

// Carrusel infinito con haz de escaneo: avanza solo, se arrastra con inercia
// y cada tarjeta se "compila" al cruzar el haz central. En móvil, solo arrastre;
// con animaciones en pausa, una fila desplazable normal.
function Carousel({ projects, lang, label }) {
  const calm = useCalm()
  const wrapRef = useRef(null)
  const trackRef = useRef(null)
  const cards = useRef([])
  const st = useRef({ offset: 0, velocity: 0, dragging: false, lastX: 0, lastT: 0, visible: true, raf: 0, loopW: 0 })
  const [manual, setManual] = useState(() => window.matchMedia('(max-width: 768px)').matches)
  const items = Array.from({ length: COPIES }, () => projects).flat()

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const on = () => setManual(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    if (calm) return
    const wrap = wrapRef.current
    const track = trackRef.current
    const s = st.current
    let geo = []
    const measure = () => {
      s.loopW = track.scrollWidth / COPIES
      const left0 = track.getBoundingClientRect().left
      geo = cards.current.filter(Boolean).map((el) => {
        const r = el.getBoundingClientRect()
        return { el, left: r.left - left0, width: r.width, content: el.querySelector('.slide-content'), code: el.querySelector('.slide-code'), a: null, b: null }
      })
    }
    const mask = (el, v) => { el.style.maskImage = v; el.style.webkitMaskImage = v }
    // Sin escaneo (móvil o ventana estrecha): todas las tarjetas completas y visibles,
    // también las que se quedaron ocultas por el escaneo antes de cambiar de tamaño.
    const showAll = () => {
      for (const g of geo) {
        g.el.dataset.scan = 'clean'; g.a = g.b = null
        mask(g.content, 'none'); g.code.style.opacity = '0'; g.el.classList.remove('slide-lit')
      }
    }
    measure()
    if (manual) showAll()
    const ro = new ResizeObserver(() => { measure(); if (manual) showAll() })
    ro.observe(track)
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting }, { threshold: 0.05 })
    io.observe(wrap)

    let last = performance.now()
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (s.visible && s.loopW > 0) {
        if (!s.dragging) {
          if (Math.abs(s.velocity) > 1) { s.offset += s.velocity * dt; s.velocity *= FRICTION }
          else { s.velocity = 0; if (!manual) s.offset += SPEED * dt }
        }
        const z = ((s.offset % s.loopW) + s.loopW) % s.loopW
        track.style.transform = `translate3d(${-(s.loopW + z)}px,0,0)`

        if (!manual) {
          const tl = track.getBoundingClientRect().left
          const beam = wrap.getBoundingClientRect().left + wrap.clientWidth / 2
          for (const g of geo) {
            const { content, code, width } = g
            const x = beam - (tl + g.left) // posición del haz dentro de la tarjeta
            if (x + FEATHER <= 0) { // aún no ha llegado al haz: tarjeta final
              if (g.el.dataset.scan !== 'clean') { g.el.dataset.scan = 'clean'; g.a = g.b = null; mask(content, 'none'); code.style.opacity = '0' }
            } else if (x - FEATHER >= width) { // ya lo ha cruzado entero: código
              if (g.el.dataset.scan !== 'code') {
                g.el.dataset.scan = 'code'; g.a = g.b = null; code.style.opacity = '1'; mask(code, 'none')
                mask(content, 'linear-gradient(to right, transparent 0px, transparent 100%)')
              }
            } else { // cruzando: corte suave en el haz
              g.el.dataset.scan = 'mix'
              const c = Math.min(width + FEATHER, Math.max(-FEATHER, x))
              const a = Math.round(c - FEATHER), b = Math.round(c + FEATHER)
              if (a !== g.a || b !== g.b) {
                g.a = a; g.b = b
                mask(content, `linear-gradient(to right, transparent 0px, transparent ${a}px, black ${b}px)`)
                mask(code, `linear-gradient(to right, black 0px, black ${a}px, transparent ${b}px)`)
                code.style.opacity = '1'
              }
            }
            g.el.classList.toggle('slide-lit', Math.abs(tl + g.left + width / 2 - beam) < 120)
          }
        }
      }
      s.raf = requestAnimationFrame(frame)
    }
    s.raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(s.raf); ro.disconnect(); io.disconnect() }
  }, [calm, manual])

  const drag = {
    onPointerDown: (e) => {
      const s = st.current
      s.dragging = true; s.lastX = e.clientX; s.lastT = performance.now(); s.velocity = 0
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e) => {
      const s = st.current
      if (!s.dragging) return
      const now = performance.now()
      const dx = e.clientX - s.lastX
      s.offset -= dx
      s.velocity = -(dx / Math.max(1, now - s.lastT)) * 1000
      s.lastX = e.clientX; s.lastT = now
    },
    onPointerUp: () => { st.current.dragging = false },
    onPointerCancel: () => { st.current.dragging = false },
  }

  if (calm) {
    return (
      <div className="flex gap-5 overflow-x-auto pb-2" role="region" aria-label={label}>
        {projects.map((p, i) => <Card key={p.title} p={p} i={i} lang={lang} />)}
      </div>
    )
  }

  return (
    <div ref={wrapRef} role="region" aria-label={label}
      className={`slide-wrap relative select-none overflow-hidden touch-pan-y -mx-6 px-6 ${manual ? 'slide-manual' : ''}`}>
      <div className="slide-beam" aria-hidden="true" />
      <div ref={trackRef} className="flex w-max gap-5 py-3 cursor-grab active:cursor-grabbing" style={{ touchAction: 'pan-y', willChange: 'transform' }}>
        {items.map((p, k) => (
          <Card key={k} p={p} i={k} lang={lang} hidden={k >= projects.length}
            setRef={(el) => { cards.current[k] = el }} drag={drag} />
        ))}
      </div>
    </div>
  )
}

export default function Projects() {
  const { t, lang } = useLang()
  const s = t.ui.sections.projects
  return (
    <Section id="projects" title={s.title}>
      <Carousel key={lang} projects={t.projects} lang={lang} label={s.title} />
    </Section>
  )
}
