import { useEffect, useMemo, useRef, useState } from 'react'
import { Database, CornerDownLeft } from 'lucide-react'
import useLang from '../hooks/useLang'
import { runSql } from '../lib/miniSql'
import { asciiTable, sampleQueries, tablesFor } from '../data/source'

const PROMPT = 'ariadna=#'

// Consola SQL real sobre el contenido del portfolio: demuestra la especialidad
// (SQL) en vez de solo nombrarla. Los botones de ejemplo sirven a quien no sepa SQL.
export default function SqlConsole() {
  const { t } = useLang()
  const msg = t.ui.sql
  const tables = useMemo(() => tablesFor(t), [t])
  // Arranca con una consulta en vivo (el componente se remonta al cambiar de idioma).
  const [log, setLog] = useState(() => {
    const r = runSql(sampleQueries[0], tablesFor(t), msg)
    return [{ query: sampleQueries[0], body: `${asciiTable(r.rows, r.cols)}\n(${r.rows.length} ${msg.rows})` }]
  })
  const [value, setValue] = useState('')
  const [hist, setHist] = useState({ list: [], i: -1 })
  const out = useRef(null)
  const input = useRef(null)

  const exec = (query) => {
    const r = runSql(query, tables, msg)
    if (r.kind === 'empty') return
    if (r.kind === 'clear') { setLog([]); return }
    const body = r.kind === 'rows'
      ? `${asciiTable(r.rows, r.cols)}\n(${r.rows.length} ${msg.rows})`
      : r.text
    setLog((l) => [...l.slice(-12), { query, body, error: r.kind === 'error' }])
    setHist((h) => ({ list: [...h.list, query], i: -1 }))
  }

  useEffect(() => { out.current?.scrollTo({ top: out.current.scrollHeight }) }, [log])

  const onKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); exec(value); setValue('') }
    else if (e.key === 'ArrowUp' && hist.list.length) {
      e.preventDefault()
      const i = hist.i < 0 ? hist.list.length - 1 : Math.max(hist.i - 1, 0)
      setHist((h) => ({ ...h, i })); setValue(hist.list[i])
    } else if (e.key === 'ArrowDown' && hist.i >= 0) {
      e.preventDefault()
      const i = hist.i + 1
      if (i >= hist.list.length) { setHist((h) => ({ ...h, i: -1 })); setValue('') }
      else { setHist((h) => ({ ...h, i })); setValue(hist.list[i]) }
    }
  }

  return (
    <div className="spot border border-ink bg-paper">
      <div className="flex items-center gap-3 px-4 h-11 border-b border-ink">
        <Database size={14} className="text-accent" />
        <span className="font-mono text-[11px] uppercase tracking-[0.2em]">{msg.title}</span>
        <span className="ml-auto font-mono text-[10px] text-mute">psql · read-only</span>
      </div>
      <p className="px-4 pt-3 text-xs text-mute">{msg.note}</p>

      <div ref={out} onClick={() => input.current?.focus()}
        className="mt-2 h-64 overflow-auto px-4 pb-2 font-mono text-[11px] sm:text-xs leading-5 cursor-text"
        role="log" aria-live="polite">
        {log.map((entry, i) => (
          <div key={i} className="mb-3">
            <p><span className="text-accent">{PROMPT}</span> <span className="text-ink">{entry.query}</span></p>
            <pre className={`whitespace-pre ${entry.error ? 'text-accent' : 'text-ink/75'}`}>{entry.body}</pre>
          </div>
        ))}
      </div>

      <label className="flex items-center gap-2 px-4 h-11 border-t border-ink/20 font-mono text-xs">
        <span className="text-accent shrink-0">{PROMPT}</span>
        <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown}
          placeholder={msg.placeholder} spellCheck="false" autoCapitalize="off" autoComplete="off"
          aria-label={msg.title}
          className="flex-1 bg-transparent outline-none placeholder:text-mute/60" />
        <CornerDownLeft size={13} className="text-mute shrink-0" />
      </label>

      <div className="flex gap-2 overflow-x-auto px-4 py-3 border-t border-ink/20">
        {sampleQueries.slice(1).map((sq) => (
          <button key={sq} onClick={() => exec(sq)}
            className="shrink-0 font-mono text-[10px] border border-ink/20 px-2.5 py-1 text-mute hover:text-paper hover:bg-ink hover:border-ink transition-colors">
            {sq}
          </button>
        ))}
      </div>
    </div>
  )
}
