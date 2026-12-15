import { useState } from 'react'
import './ratchet.css'
import { TermWindow, Ps } from '../Term'

// The guard's baseline, as it was committed on 11 December 2026 (apps/web/tests/designGuard.baseline.json): every
// break already in the code, counted per rule, so old screens are left alone. The three buttons do what the real
// tooling does: a fix lowers a count for good, new code that breaks a rule fails, and the update (DESIGN_GUARD_UPDATE=1)
// keeps the lower of the two numbers, so it can't raise one. Commands and failure lines are the test's own.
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
const TEST = 'npm test -- designGuard'
const UPDATE = 'DESIGN_GUARD_UPDATE=1 npm test -- designGuard'
// What the terminal shows after each button: the command, then its output as lines ([class, text])
type Run = { cmd: string; out: [string, string][] }
const PASS: [string, string] = ['term-good', ' Tests  12 passed (12)']
const START: Run = { cmd: TEST, out: [PASS] }

export default function RatchetDemo() {
  const [counts, setCounts] = useState(() => BASE.map(b => b.n))
  const [hot, setHot] = useState<{ i: number; bad: boolean } | null>(null)
  const [run, setRun] = useState<Run>(START)
  const total = counts.reduce((a, b) => a + b, 0)

  // Fixing old code and running the update lowers that rule's number for good
  const fix = () => {
    const i = Math.floor(Math.random() * BASE.length)
    const by = Math.min(counts[i], 1 + Math.floor(Math.random() * 4))
    if (!by) return
    setCounts(c => c.map((n, j) => (j === i ? n - by : n))); setHot({ i, bad: false })
    setRun({ cmd: UPDATE, out: [PASS, ['term-dim', ` # baseline: ${BASE[i].id} ${counts[i]} → ${counts[i] - by}`]] })
  }
  // New code that breaks a rule fails the test, in the test's own words
  const breakIt = () => {
    const i = Math.floor(Math.random() * BASE.length); setHot({ i, bad: true })
    setRun({ cmd: TEST, out: [['term-bad', ` × no new: ${BASE[i].id}`], ['term-dim', `   app/NewScreen.tsx: 1 (allowed 0) e.g. ${BASE[i].example}`], ['', ' Tests  '], ] })
  }
  // Running the update over new breaks keeps the lower number, so the test still fails
  const raise = () => {
    const i = hot?.i ?? 0; setHot({ i, bad: true })
    setRun({ cmd: UPDATE, out: [['term-bad', ` × no new: ${BASE[i].id}`], ['term-dim', ` # baseline: ${BASE[i].id} stays ${counts[i]}. The update only ever lowers a number.`], ['term-dim', ' # A real exception is raised by hand, in its own commit, and Chris approves it.']] })
  }
  const reset = () => { setCounts(BASE.map(b => b.n)); setHot(null); setRun(START) }

  return (
    <div className="rt">
      <TermWindow title="web — zsh">
        <p className="term-dim"># designGuard.baseline.json, as committed on 11 December: breaks already in the code</p>
        <ul className="rt-bars">
          {BASE.map((b, i) => (
            <li key={b.id} data-hot={hot?.i === i || undefined} data-bad={(hot?.i === i && hot.bad) || undefined}>
              <span className="rt-id">{b.id}</span>
              <span className="rt-bar"><i style={{ width: `${(counts[i] / MAX) * 100}%` }} /><s style={{ width: `${(b.n / MAX) * 100}%` }} /></span>
              <span className="rt-n">{counts[i]}</span>
            </li>
          ))}
        </ul>
        <p className="rt-total"><span className="term-dim"># total</span> {total.toLocaleString('en-US')} <span className="term-dim">across 108 files</span></p>
        <div className="rt-out" aria-live="polite">
          <p><Ps />{run.cmd}</p>
          {run.out.map(([c, t], k) => t === ' Tests  '
            ? <p key={k} className="rt-pre"><span className="term-dim"> Tests  </span><span className="term-bad">1 failed</span><span className="term-dim"> | </span><span className="term-good">11 passed</span><span className="term-dim"> (12)</span></p>
            : <p key={k} className={`rt-pre ${c}`}>{t}</p>)}
          <p><Ps /><span className="term-cursor" aria-hidden /></p>
        </div>
      </TermWindow>
      <div className="cs-actions">
        <span className="cs-tray">
          <button type="button" onClick={fix}>Fix an old screen</button>
          <button type="button" onClick={breakIt}>Write new code the old way</button>
          <button type="button" onClick={raise}>Try to raise a number</button>
        </span>
        <button type="button" className="cs-quiet" onClick={reset} disabled={total === 1897 && hot === null}>Reset</button>
      </div>
    </div>
  )
}
