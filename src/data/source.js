// Tablas que consulta la consola SQL, generadas a partir de content.js.
// No hay texto nuevo aquí: todo sale de los datos del perfil.
import { profile } from './content.js'

export function tablesFor(t) {
  return {
    projects: t.projects.map((p) => ({ title: p.title, kind: p.kind, tech: p.tech.join(', ') })),
    skills: t.skills.map((s) => ({ name: s.name, level: s.level })),
    journey: t.journey.map((j) => ({ title: j.title, place: j.place, period: j.period, type: j.type })),
    contact: [
      { channel: 'email', value: profile.email },
      ...(profile.linkedin ? [{ channel: 'linkedin', value: profile.linkedin }] : []),
      ...(profile.github ? [{ channel: 'github', value: profile.github }] : []),
      { channel: 'cv', value: profile.cv },
    ],
  }
}

// Tabla en texto plano, estilo psql.
export function asciiTable(rows, cols) {
  if (!rows.length) return '(0 rows)'
  const keys = cols || Object.keys(rows[0])
  const w = keys.map((k) => Math.min(Math.max(k.length, ...rows.map((r) => String(r[k] ?? '').length)), 48))
  const cut = (v, n) => { const s = String(v ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s.padEnd(n) }
  const line = (cells) => ' ' + cells.map((c, i) => cut(c, w[i])).join(' │ ')
  return [line(keys), '─' + w.map((n) => '─'.repeat(n)).join('─┼─') + '─', ...rows.map((r) => line(keys.map((k) => r[k])))].join('\n')
}


// Consultas de ejemplo de la consola (válidas en los dos idiomas).
export const sampleQueries = [
  'SHOW TABLES;',
  "SELECT name, level FROM skills WHERE level LIKE 'A%';",
  "SELECT title, tech FROM projects WHERE tech LIKE '%SQL%';",
  'SELECT period, title, place FROM journey;',
  'SELECT * FROM contact;',
]
