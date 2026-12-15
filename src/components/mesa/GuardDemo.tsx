import { useEffect, useMemo, useRef, useState } from 'react'
import { RULES } from './guardRules'
import './guard.css'
import { TermWindow, Ps, Seg } from '../Term'

// The design guard, live: a line of JSX is checked against the guard's real patterns on every keystroke. While it's on
// screen and untouched, it types four lines a designer or an AI might write, the last one the Mesa way. Clicking in
// stops it; from then on it's yours.
const PRESETS = [
  { label: 'Sand card', code: '<div style={{ background: "#FAF8F6", borderRadius: 12 }}>' },
  { label: 'Mono', code: '<span className="font-mono text-[11px]">0.01562500</span>' },
  { label: 'Glass', code: '<div className="backdrop-blur bg-gradient-to-b duration-300 ease-in-out">' },
  { label: 'Mesa way', code: '<div className="rounded-container bg-surface shadow-card duration-200 ease-mesa">' },
]

const sleep = (ms: number, t: { dead: boolean }) => new Promise<void>((res, rej) => setTimeout(() => (t.dead ? rej() : res()), ms))

export default function GuardDemo() {
  const [code, setCode] = useState(PRESETS[0].code)
  const [preset, setPreset] = useState(0)
  const [manual, setManual] = useState(false)
  const [visible, setVisible] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (manual || !visible || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = { dead: false }
    ;(async () => {
      try {
        for (let i = 0; ; i = (i + 1) % PRESETS.length) {
          setPreset(i)
          const target = PRESETS[i].code
          for (let n = 0; n <= target.length; n += 2) { setCode(target.slice(0, n)); await sleep(16, t) }
          setCode(target)
          await sleep(i === PRESETS.length - 1 ? 3200 : 2600, t)
        }
      } catch { /* stopped */ }
    })()
    return () => { t.dead = true }
  }, [manual, visible])

  const results = useMemo(() => RULES.map(r => ({ ...r, hits: [...new Set(r.find(code))] })), [code])
  const failed = results.filter(r => r.hits.length)

  const pick = (i: number) => { setManual(true); setPreset(i); setCode(PRESETS[i].code) }

  // One line per test, as vitest prints them. A failing test keeps to its line: the test's own message, cut short if
  // it has to be, so the window never jumps while the code is typed.
  return (
    <div ref={root} className="gd" onPointerDown={e => { if (e.isTrusted) setManual(true) }}>
      <TermWindow title="web — zsh">
        <p><Ps /><span className="term-dim">cat Screen.tsx</span></p>
        <textarea className="gd-input" value={code} spellCheck={false} rows={1} aria-label="A line of JSX to check. Click in and write your own." onChange={e => { setManual(true); setCode(e.target.value) }} />
        <p><Ps />npm test -- designGuard</p>
        <ul className="gd-list" aria-live="polite">
          {results.map(r => (
            <li key={r.id} data-fail={r.hits.length > 0 || undefined}>
              <span className={r.hits.length ? 'term-bad' : 'term-good'} aria-hidden>{r.hits.length ? '×' : '✓'}</span>
              <span className="gd-id">no new: {r.id}</span>
              {r.hits.length > 0 && <span className="gd-why">Screen.tsx: {r.hits.length} (allowed 0) e.g. {r.hits.slice(0, 3).join(' | ')}</span>}
            </li>
          ))}
        </ul>
        <p className="gd-sum">
          <span className="term-dim">Tests</span>{'  '}
          {failed.length > 0 && <><span className="term-bad">{failed.length} failed</span><span className="term-dim"> | </span></>}
          <span className="term-good">{RULES.length - failed.length} passed</span>
          <span className="term-dim"> ({RULES.length})</span>
        </p>
        <p><Ps /><span className="term-cursor" aria-hidden /></p>
      </TermWindow>
      <Seg options={PRESETS.map(p => p.label)} value={preset} onPick={pick} label="Examples" />
    </div>
  )
}
