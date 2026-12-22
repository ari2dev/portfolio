// Motor SQL mínimo (solo lectura) sobre tablas en memoria.
// SELECT cols|*|COUNT(*) FROM tabla [WHERE col (=|!=|LIKE) valor] [ORDER BY col [ASC|DESC]] [LIMIT n]
// SHOW TABLES · HELP · CLEAR
const SELECT = /^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(\w+)\s*(=|!=|<>|like)\s*('(?:[^']|'')*'|[^\s]+))?(?:\s+order\s+by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i

const unquote = (v) => (v.startsWith("'") ? v.slice(1, -1).replace(/''/g, "'") : v)
const likeToRegex = (p) => new RegExp('^' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i')

export function runSql(input, tables, msg) {
  const sql = input.trim().replace(/;+\s*$/, '')
  if (!sql) return { kind: 'empty' }
  if (/^help$/i.test(sql)) return { kind: 'text', text: msg.help }
  if (/^clear$/i.test(sql)) return { kind: 'clear' }
  if (/^show\s+tables$/i.test(sql)) {
    return { kind: 'rows', cols: ['table', 'rows'], rows: Object.entries(tables).map(([table, r]) => ({ table, rows: r.length })) }
  }

  const m = sql.match(SELECT)
  if (!m) return { kind: 'error', text: msg.syntax }
  const [, colsRaw, tableName, whereCol, op, whereVal, orderCol, orderDir, limit] = m
  const table = tables[tableName.toLowerCase()]
  if (!table) return { kind: 'error', text: `${msg.unknownTable}: ${tableName}` }
  const all = Object.keys(table[0] || {})
  const check = (c) => all.includes(c)

  let rows = table
  if (whereCol) {
    const col = whereCol.toLowerCase()
    if (!check(col)) return { kind: 'error', text: `${msg.unknownColumn}: ${whereCol}` }
    const val = unquote(whereVal)
    const lower = val.toLowerCase()
    const test = op.toLowerCase() === 'like'
      ? (v) => likeToRegex(val).test(String(v))
      : op === '=' ? (v) => String(v).toLowerCase() === lower : (v) => String(v).toLowerCase() !== lower
    rows = rows.filter((r) => test(r[col]))
  }

  if (/^count\(\*\)$/i.test(colsRaw.trim())) return { kind: 'rows', cols: ['count'], rows: [{ count: rows.length }] }

  const cols = colsRaw.trim() === '*' ? all : colsRaw.split(',').map((c) => c.trim().toLowerCase())
  const bad = cols.find((c) => !check(c))
  if (bad) return { kind: 'error', text: `${msg.unknownColumn}: ${bad}` }

  if (orderCol) {
    const col = orderCol.toLowerCase()
    if (!check(col)) return { kind: 'error', text: `${msg.unknownColumn}: ${orderCol}` }
    const dir = orderDir?.toLowerCase() === 'desc' ? -1 : 1
    rows = [...rows].sort((a, b) => String(a[col]).localeCompare(String(b[col])) * dir)
  }
  if (limit) rows = rows.slice(0, Number(limit))
  return { kind: 'rows', cols, rows }
}
