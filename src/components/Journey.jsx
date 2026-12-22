import { motion } from 'framer-motion'
import { Briefcase, Code2, Users } from 'lucide-react'
import Section from './Section'
import useLang from '../hooks/useLang'
import { useCalm } from '../hooks/useUI'

const ease = [0.16, 1, 0.3, 1]
const ICONS = { Briefcase, Code2, Users }

function Column({ title, items, offset }) {
  const calm = useCalm()
  return (
    <div>
      <h3 className="eyebrow flex items-center justify-between mb-4">
        {title}<span className="tabular-nums">{String(items.length).padStart(2, '0')}</span>
      </h3>
      <ul className="space-y-4">
        {items.map((j, i) => {
          const Icon = ICONS[j.icon]
          return (
            <motion.li key={j.title}
              initial={calm ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay: (offset + i) * 0.08, ease }}
              className="group">
              {/* Entrada en el li (Framer); elevación al pasar el ratón en la tarjeta (CSS) */}
              <div className="spot card card-hover relative h-full pl-20">
              <span className="absolute left-6 top-6 grid place-items-center w-10 h-10 rounded-xl bg-ink/[0.04] text-mute transition-colors duration-300 group-hover:bg-ink group-hover:text-paper">
                {Icon && <Icon size={16} />}
              </span>
              <p className="eyebrow tabular-nums">{j.period}</p>
              <h4 className="mt-1.5 font-display text-xl leading-snug">{j.title}</h4>
              <p className="text-sm text-mute">{j.place}</p>
              <p className="mt-3 text-sm text-ink/75 leading-relaxed">{j.desc}</p>
              </div>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}

export default function Journey() {
  const { t } = useLang()
  const s = t.ui.sections.journey
  const work = t.journey.filter((j) => j.type === 'work')
  const education = t.journey.filter((j) => j.type === 'education')

  return (
    <Section id="journey" title={s.title}>
      <div className="grid md:grid-cols-2 gap-10 md:gap-14">
        <Column title={t.ui.journeyCols.work} items={work} offset={0} />
        <Column title={t.ui.journeyCols.education} items={education} offset={1} />
      </div>
    </Section>
  )
}
