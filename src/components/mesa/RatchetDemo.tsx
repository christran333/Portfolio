import { useState } from 'react'
import './ratchet.css'

// The guard's baseline, as it was committed on 11 December 2026 (apps/web/tests/designGuard.baseline.json): every
// break already in the code, counted per rule, so old screens are left alone. The three buttons do what the real
// tooling does: a fix lowers a count for good, new code that breaks a rule fails, and the update script refuses to
// raise a number. The failure line uses the test's own message format.
const BASE = [
  { id: 'raw-colour', n: 672, files: 39, example: '#ffffff' },
  { id: 'off-scale-text', n: 410, files: 68, example: 'text-[13px]' },
  { id: 'tiny-text', n: 278, files: 58, example: 'text-[10px]' },
  { id: 'off-scale-radius', n: 252, files: 26, example: 'rounded-[12px]' },
  { id: 'mono', n: 90, files: 38, example: 'font-mono' },
  { id: 'off-scale-duration', n: 63, files: 19, example: 'duration-300' },
  { id: 'no-compile', n: 54, files: 14, example: 'bg-paper' },
  { id: 'other-easing', n: 32, files: 7, example: 'ease-in-out' },
  { id: 'glass', n: 26, files: 21, example: 'backdrop-blur' },
  { id: 'gradient', n: 20, files: 6, example: 'bg-gradient-to-b' },
]
const MAX = BASE[0].n
type Line = { kind: 'ok' | 'bad' | 'no'; text: string }

export default function RatchetDemo() {
  const [counts, setCounts] = useState(() => BASE.map(b => b.n))
  const [hot, setHot] = useState<number | null>(null)
  const [line, setLine] = useState<Line>({ kind: 'ok', text: '12 passed · baseline 1,897 across 108 files' })
  const total = counts.reduce((a, b) => a + b, 0)

  const fix = () => {
    const i = Math.floor(Math.random() * BASE.length)
    const by = Math.min(counts[i], 1 + Math.floor(Math.random() * 4))
    if (!by) return
    setCounts(c => c.map((n, j) => (j === i ? n - by : n))); setHot(i)
    setLine({ kind: 'ok', text: `guard:update  ${BASE[i].id} ${counts[i]} → ${counts[i] - by}. Lowered for good.` })
  }
  const breakIt = () => {
    const i = Math.floor(Math.random() * BASE.length); setHot(i)
    setLine({ kind: 'bad', text: `✕ no new: ${BASE[i].id}\n  app/NewScreen.tsx: 1 (allowed 0) e.g. ${BASE[i].example}` })
  }
  const raise = () => { setHot(null); setLine({ kind: 'no', text: 'guard:update  refused. Counts only go down; a real exception is Chris’s call.' }) }
  const reset = () => { setCounts(BASE.map(b => b.n)); setHot(null); setLine({ kind: 'ok', text: '12 passed · baseline 1,897 across 108 files' }) }

  return (
    <div className="rt">
      <div className="rt-head">
        <span>designGuard.baseline.json</span>
        <b>{total.toLocaleString('en-US')}<small> breaks already in the code</small></b>
      </div>
      <ul className="rt-bars">
        {BASE.map((b, i) => (
          <li key={b.id} data-hot={hot === i || undefined} data-bad={hot === i && line.kind === 'bad' || undefined}>
            <span className="rt-id">{b.id}</span>
            <span className="rt-bar"><i style={{ width: `${(counts[i] / MAX) * 100}%` }} /><s style={{ width: `${(b.n / MAX) * 100}%` }} /></span>
            <span className="rt-n">{counts[i]}</span>
          </li>
        ))}
      </ul>
      <pre className={`rt-out is-${line.kind}`} aria-live="polite">{line.text}</pre>
      <div className="rt-actions">
        <button type="button" onClick={fix}>Fix an old screen</button>
        <button type="button" onClick={breakIt}>Write new code the old way</button>
        <button type="button" onClick={raise}>Raise a number</button>
        <button type="button" className="rt-reset" onClick={reset} disabled={total === 1897 && hot === null}>Reset</button>
      </div>
    </div>
  )
}
