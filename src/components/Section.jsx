import { motion } from 'framer-motion'

const ease = [0.16, 1, 0.3, 1]

// Cabecera común: línea que se dibuja y título que entra letra a letra desde su máscara.
export default function Section({ id, title, children }) {
  return (
    <section id={id} className="relative scroll-mt-16">
      <div className="max-w-[1280px] mx-auto px-6 py-14 sm:py-24">
        <div className="relative mb-8 sm:mb-14">
          <motion.span aria-hidden="true"
            initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1.1, ease }}
            className="block h-px w-full bg-ink/80 origin-left" />
          <div className="mt-6 grid lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-12">
              <motion.h2 aria-label={title}
                initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}
                transition={{ staggerChildren: 0.03 }}
                className="font-display text-5xl sm:text-7xl lg:text-8xl leading-[0.92]">
                {title.split(' ').map((word, w) => (
                  <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap mr-[0.2em] last:mr-0">
                    {[...word].map((ch, i) => (
                      <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.06em]">
                        <motion.span className="inline-block origin-bottom-left"
                          variants={{ hidden: { y: '110%', rotate: 8 }, show: { y: 0, rotate: 0, transition: { duration: 0.9, ease } } }}>
                          {ch}
                        </motion.span>
                      </span>
                    ))}
                  </span>
                ))}
                {/* El punto entra con las letras (antes aparecía solo, flotando) */}
                <span aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.06em]">
                  <motion.span className="inline-block text-accent"
                    variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.9, ease } } }}>.</motion.span>
                </span>
              </motion.h2>
            </div>
          </div>
        </div>
        {children}
      </div>
    </section>
  )
}
