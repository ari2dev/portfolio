import { useEffect, useRef } from 'react'
import { profile } from '../data/content'

// El avatar es una sola imagen (center.webp). Los ojos salen de las
// secuencias de Ariadna: 5 miradas (c centro, l izquierda, r derecha,
// u arriba, d abajo) y entre cada par un movimiento real de 16 fotogramas,
// guardado como tira vertical en public/avatar/gaze/<de><a>.webp
// (cd, cl, cr, cu, lr, ud, ld, lu, rd, ru).
//
// Para que se vea limpio:
// · Los ojos se pintan DENTRO de la imagen (un canvas del tamaño original,
//   900 × 967): mismo escalado y posición al píxel, sin capas encima.
// · La mirada se FIJA: solo cambia de destino cuando el cursor se mueve de
//   verdad (con tolerancia y un instante de espera), no a cada píxel.
// · Viaja por los caminos fotograma a fotograma, por la ruta más corta,
//   rápido al arrancar y suave al llegar, como un ojo de verdad.
const EDGES = ['cd', 'cl', 'cr', 'cu', 'lr', 'ud', 'ld', 'lu', 'rd', 'ru']
const LAST = 15 // 16 fotogramas por camino
const IMG_W = 900, IMG_H = 967
const PATCH = { x: 331, y: 224, w: 249, h: 170 } // zona de los ojos en la imagen
const DEAD = 0.18 // cursor sobre la cara: mira al frente
const LEVELS = [0, 0.55, 1] // cuánto mira: al frente, a medias, del todo
const DWELL_MS = 90 // el destino nuevo debe mantenerse un instante
const IDLE_MS = 2800 // ratón quieto: mira a su alrededor
const TILT_LERP = 0.06
const FADE = 'linear-gradient(to bottom, #000 72%, transparent 100%)'

const clamp = (v, a = -1, b = 1) => Math.min(Math.max(v, a), b)
const edgeOf = (a, b) => (EDGES.includes(a + b) ? { key: a + b, rev: false } : { key: b + a, rev: true })
const sameTarget = (p, q) => p.dir === q.dir && p.k === q.k

export default function AvatarStage({ active, alt, className, fade = true }) {
  const box = useRef(null)
  const body = useRef(null)
  const canvas = useRef(null)
  const photo = useRef(null)

  useEffect(() => {
    if (!active) return
    const el = body.current, cv = canvas.current, im = photo.current
    const ctx = cv?.getContext('2d')
    let alive = true, ready = false
    const base = new Image(), strips = {}
    const load = (img, src) => new Promise((ok) => { img.onload = img.onerror = ok; img.src = src })
    // Todo se descarga solo aquí (escritorio con animación).
    Promise.all([load(base, profile.avatar), ...EDGES.map((e) => load(strips[e] = new Image(), `/avatar/gaze/${e}.webp`))])
      .then(() => {
        if (!alive || !ctx) return
        ctx.drawImage(base, 0, 0, IMG_W, IMG_H)
        // Idéntico a la imagen: se cambia uno por otro sin que se note (los dos a la
        // vez oscurecerían los bordes semitransparentes del pelo).
        cv.style.opacity = '1'
        if (im) im.style.opacity = '0'
        ready = true
      })

    const tilt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }
    // Posición: en el camino a→b, a t fotogramas de a (t = 0: parada en a).
    const pos = { a: 'c', b: 'c', t: 0 }
    let target = { dir: 'c', k: 0 }, pending = null, pendingSince = 0
    let lastMove = performance.now(), nextIdle = 0, acc = 0, prev = performance.now(), drawn = '', raf

    // Cursor → destino, con histéresis: no cambia de eje ni de nivel por poco.
    const want = (x, y) => {
      const m = Math.hypot(x, y)
      const lvl = target.dir === 'c' ? 0 : LEVELS.indexOf(target.k)
      const dead = DEAD * (target.dir === 'c' ? 1.15 : 0.85)
      if (m < dead) return { dir: 'c', k: 0 }
      const horizNow = target.dir === 'l' || target.dir === 'r'
      const bias = target.dir === 'c' ? 1 : horizNow ? 0.8 : 1.25 // cuesta más cambiar de eje
      const dir = Math.abs(x) >= Math.abs(y) * bias ? (x < 0 ? 'l' : 'r') : (y < 0 ? 'u' : 'd')
      const n = clamp((m - DEAD) / (0.75 - DEAD), 0, 1)
      let k = n > 0.5 ? 1 : 0.55
      if (dir === target.dir && lvl > 0) { // margen para no bailar entre niveles
        if (lvl === 2 && n > 0.38) k = 1
        if (lvl === 1 && n < 0.62) k = 0.55
      }
      return { dir, k }
    }
    const propose = (t, now) => {
      if (sameTarget(t, target)) { pending = null; return }
      if (!pending || !sameTarget(t, pending)) { pending = t; pendingSince = now }
    }

    const onMove = (e) => {
      const r = box.current?.getBoundingClientRect()
      if (!r) return
      const x = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.35))
      const y = clamp((e.clientY - (r.top + r.height * 0.3)) / (window.innerHeight * 0.4))
      tilt.x = x; tilt.y = y
      lastMove = performance.now()
      propose(want(x, y), lastMove)
    }
    const onLeave = () => { tilt.x = tilt.y = 0; propose({ dir: 'c', k: 0 }, performance.now()) }

    // Destino como punto del grafo: un nodo o un punto del camino c→dir.
    const goal = () => {
      const g = Math.round(target.k * LAST)
      if (target.dir === 'c' || g === 0) return { node: 'c' }
      if (g === LAST) return { node: target.dir }
      return { a: 'c', b: target.dir, t: g }
    }
    const costFrom = (n, G) => {
      if (G.node) return n === G.node ? 0 : LAST
      if (n === G.a) return G.t
      if (n === G.b) return LAST - G.t
      return LAST + Math.min(G.t, LAST - G.t)
    }
    const onGoalEdge = (G) => !G.node && ((pos.a === G.a && pos.b === G.b) || (pos.a === G.b && pos.b === G.a))
    // Fotogramas que faltan hasta el destino (para frenar al final).
    const remaining = () => {
      const G = goal(), { a, b, t } = pos
      if (t === 0) return costFrom(a, G)
      if (onGoalEdge(G)) return Math.abs(t - (a === G.a ? G.t : LAST - G.t))
      return Math.min(t + costFrom(a, G), LAST - t + costFrom(b, G))
    }

    // Un fotograma hacia el destino por la ruta más corta.
    const step = () => {
      const G = goal()
      const { a, b, t } = pos
      if (t === 0) { // parada en el nodo a
        if (G.node) { if (G.node !== a) { pos.b = G.node; pos.t = 1 } }
        else if (a === G.a || a === G.b) { pos.b = a === G.a ? G.b : G.a; pos.t = 1 }
        else { pos.b = G.t <= LAST - G.t ? G.a : G.b; pos.t = 1 }
      } else if (onGoalEdge(G)) {
        const w = a === G.a ? G.t : LAST - G.t
        if (t < w) pos.t++; else if (t > w) pos.t--
      } else if (t + costFrom(a, G) <= (LAST - t) + costFrom(b, G)) pos.t--
      else pos.t++
      if (pos.t >= LAST) { pos.a = pos.b; pos.t = 0 } // llegada al nodo b
    }

    // Pinta el fotograma actual en la zona de los ojos (restaura y superpone).
    const draw = () => {
      let { a, b, t } = pos
      if (t === 0 && a !== 'c') { b = a; a = 'c'; t = LAST } // parada en un nodo
      const key = t === 0 ? 'c' : `${a}${b}${t}`
      if (key === drawn) return
      drawn = key
      const { x, y, w, h } = PATCH
      ctx.clearRect(x, y, w, h)
      ctx.drawImage(base, x, y, w, h, x, y, w, h)
      if (key === 'c') return
      const { key: e, rev } = edgeOf(a, b)
      const f = rev ? LAST - t : t
      ctx.drawImage(strips[e], 0, f * h, w, h, x, y, w, h)
    }

    const paint = (now) => {
      const dt = Math.min(now - prev, 64); prev = now
      // Ratón quieto: un vistazo a un lado y vuelta al frente.
      if (now - lastMove > IDLE_MS && now > nextIdle) {
        const look = Math.random() < 0.4 ? 'c' : ['l', 'r', 'u', 'd'][Math.floor(Math.random() * 4)]
        target = { dir: look, k: look === 'c' ? 0 : LEVELS[1 + Math.floor(Math.random() * 2)] }
        pending = null
        tilt.x = look === 'l' ? -0.3 : look === 'r' ? 0.3 : 0
        tilt.y = look === 'u' ? -0.25 : look === 'd' ? 0.2 : 0
        nextIdle = now + 1800 + Math.random() * 2400
      }
      if (pending && now - pendingSince >= DWELL_MS) { target = pending; pending = null }

      if (ready) {
        // Un avance por refresco (como mucho 60 por segundo, también en pantallas
        // de 120 Hz). Rápido al arrancar (2 fotogramas), suave al llegar (1).
        // Si el navegador va justo, va más lento pero nunca se salta fotogramas.
        acc += dt
        if (acc >= 14) {
          acc = 0
          const r = remaining()
          if (r > 0) { step(); if (r > 6) step() }
        }
        draw()
      }

      cur.x += (tilt.x - cur.x) * TILT_LERP
      cur.y += (tilt.y - cur.y) * TILT_LERP
      if (el) {
        const breathe = Math.sin(now / 1000 * 1.25)
        // La cabeza acompaña a los ojos con un giro mínimo.
        el.style.transform =
          `translate3d(${cur.x * 5}px, ${breathe * 2}px, 0) rotateY(${cur.x * 4}deg) rotateX(${-cur.y * 3}deg) scale(${1 + breathe * 0.0035})`
      }
      raf = requestAnimationFrame(paint)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(paint)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      if (el) el.style.transform = ''
      if (cv) cv.style.opacity = '0'
      if (im) im.style.opacity = ''
    }
  }, [active])

  return (
    <div ref={box} className={`relative ${className ?? 'mx-auto w-full max-w-[480px]'}`}
      style={{ perspective: '1000px', ...(fade ? { maskImage: FADE, WebkitMaskImage: FADE } : {}) }}>
      <div ref={body} className="relative will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
        <img ref={photo} src={profile.avatar} alt={alt} draggable="false" width={IMG_W} height={IMG_H}
          decoding="async" fetchpriority="high" className="relative block w-full h-auto select-none" />
        {/* Misma imagen en un canvas donde se pintan los ojos (solo con animación) */}
        {active && (
          <canvas ref={canvas} width={IMG_W} height={IMG_H} aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity: 0 }} />
        )}
      </div>
    </div>
  )
}
