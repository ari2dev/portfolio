import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/content'

// Los fotogramas de public/avatar/ comparten exactamente la misma cabeza y
// cuerpo (los de centro.png); solo cambian los ojos. Por eso el cambio de
// mirada puede ser casi instantáneo, como un movimiento real de ojos: no hay
// pelo ni hombros que se dupliquen.
const FRAMES = ['center', 'left', 'right', 'up', 'down']
const DEAD = 0.22 // cursor cerca de la cara: mira al frente
const IDLE_MS = 2500 // ratón quieto: mira a su alrededor
const TILT_LERP = 0.06
const FADE = 'linear-gradient(to bottom, #000 72%, transparent 100%)'

const clamp = (v, a = -1, b = 1) => Math.min(Math.max(v, a), b)

function directionFor(x, y) {
  if (Math.hypot(x, y) < DEAD) return 'center'
  if (Math.abs(x) >= Math.abs(y) * 0.9) return x < 0 ? 'left' : 'right'
  return y < 0 ? 'up' : 'down'
}

// Escritorio: mira hacia el cursor, parpadea, respira e inclina levemente la
// cabeza. Táctil (sin cursor): se reproduce el vídeo del avatar.
export default function AvatarStage({ active, touch, alt, className, fade = true }) {
  const box = useRef(null)
  const body = useRef(null)
  const [dir, setDir] = useState('center')
  const [blink, setBlink] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (touch || failed) return
    const tilt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }
    let lastMove = performance.now(), nextIdle = 0, raf

    const onMove = (e) => {
      const r = box.current?.getBoundingClientRect()
      if (!r) return
      const x = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.35))
      const y = clamp((e.clientY - (r.top + r.height * 0.33)) / (window.innerHeight * 0.4))
      tilt.x = x; tilt.y = y
      setDir(directionFor(x, y))
      lastMove = performance.now()
    }
    const onLeave = () => { tilt.x = tilt.y = 0; setDir('center') }

    const paint = (now) => {
      if (!active) { tilt.x = tilt.y = 0 }
      else if (now - lastMove > IDLE_MS && now > nextIdle) {
        // Mirada "pensativa": un vistazo a un lado y vuelta al frente.
        const pick = Math.random() < 0.45 ? 'center' : FRAMES[1 + Math.floor(Math.random() * 3)]
        setDir(pick)
        tilt.x = pick === 'left' ? -0.35 : pick === 'right' ? 0.35 : 0
        tilt.y = pick === 'up' ? -0.3 : 0
        nextIdle = now + 1600 + Math.random() * 2200
      }
      cur.x += (tilt.x - cur.x) * TILT_LERP
      cur.y += (tilt.y - cur.y) * TILT_LERP
      if (body.current) {
        const breathe = active ? Math.sin(now / 1000 * 1.25) : 0
        // La cabeza "acompaña" a los ojos con un giro mínimo: sensación de vídeo, no de recorte.
        body.current.style.transform =
          `translate3d(${cur.x * 5}px, ${breathe * 2}px, 0) rotateY(${cur.x * 4}deg) rotateX(${-cur.y * 3}deg) scale(${1 + breathe * 0.0035})`
      }
      raf = requestAnimationFrame(paint)
    }

    // Parpadeo natural cada 3–6 s (los párpados del fotograma "abajo", 110 ms).
    let blinkTimer, openTimer
    const scheduleBlink = () => {
      blinkTimer = setTimeout(() => {
        setBlink(true)
        openTimer = setTimeout(() => { setBlink(false); scheduleBlink() }, 110)
      }, 3000 + Math.random() * 3000)
    }

    if (active) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
      scheduleBlink()
    }
    raf = requestAnimationFrame(paint)
    const stop = active ? null : setTimeout(() => cancelAnimationFrame(raf), 2000)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(stop); clearTimeout(blinkTimer); clearTimeout(openTimer)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [active, touch, failed])

  if (touch) {
    return (
      <div className={`relative overflow-hidden ${className ?? 'mx-auto w-full max-w-[360px] aspect-[4/5]'}`}
        style={{ maskImage: FADE, WebkitMaskImage: FADE }}>
        <video src={profile.clip} autoPlay muted loop playsInline preload="metadata" aria-label={alt}
          className="absolute inset-0 w-full h-full object-cover" />
      </div>
    )
  }

  // Con las animaciones en pausa mira siempre al frente.
  const shown = !active ? 'center' : blink ? 'down' : dir

  return (
    <div ref={box} className={`relative ${className ?? 'mx-auto w-full max-w-[480px]'}`}
      style={{ perspective: '1000px', ...(fade ? { maskImage: FADE, WebkitMaskImage: FADE } : {}) }}>
      <div ref={body} className="relative will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
        {failed ? (
          <img src={profile.avatarFallback} alt={alt} draggable="false" className="block w-full h-auto select-none" />
        ) : (
          FRAMES.map((f) => (
            <img key={f} src={profile.avatarFrames[f]}
              alt={f === 'center' ? alt : ''} aria-hidden={f === 'center' ? undefined : 'true'}
              draggable="false" width="900" height="967" decoding="async"
              onError={() => setFailed(true)}
              // El centro siempre debajo y opaco; los demás encima, con un fundido de 90 ms (un "sacádico").
              className={`block w-full h-auto select-none ${f === 'center' ? 'relative' : 'absolute inset-0 transition-opacity duration-[90ms] ease-out'} ${f === 'center' || shown === f ? 'opacity-100' : 'opacity-0'}`} />
          ))
        )}
      </div>
    </div>
  )
}
