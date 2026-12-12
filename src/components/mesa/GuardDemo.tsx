import { useEffect, useMemo, useRef, useState } from 'react'
import { RULES } from './guardRules'
import './guard.css'

// The design guard, live: a line of JSX is checked against the guard's real patterns on every keystroke. While it's on
// screen and untouched, it types four lines a designer or an AI might write, the last one the Mesa way. Clicking in
// stops it; from then on it's yours.
const PRESETS = [
  { label: 'A sand card', code: '<div style={{ background: "#FAF8F6", borderRadius: 12 }}>' },
  { label: 'Mono numbers', code: '<span className="font-mono text-[11px]">0.01562500</span>' },
  { label: 'Frosted glass', code: '<div className="backdrop-blur bg-gradient-to-b duration-300 ease-in-out">' },
  { label: 'The Mesa way', code: '<div className="rounded-container bg-surface shadow-card duration-200 ease-mesa">' },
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

  return (
    <div ref={root} className="gd" onPointerDown={e => { if (e.isTrusted) setManual(true) }}>
      <div className="gd-presets" role="tablist" aria-label="Examples">
        {PRESETS.map((p, i) => (
          <button key={p.label} type="button" role="tab" aria-selected={preset === i} className="gd-chip" onClick={() => pick(i)}>{p.label}</button>
        ))}
      </div>
      <label className="gd-editor">
        <span className="gd-file">Screen.tsx</span>
        <textarea value={code} spellCheck={false} rows={2} aria-label="A line of JSX to check" onChange={e => { setManual(true); setCode(e.target.value) }} />
      </label>
      <div className="gd-run" aria-live="polite">
        <div className="gd-sum">
          <span className="gd-cmd">npm test -- designGuard</span>
          <span className={failed.length ? 'gd-bad' : 'gd-good'}>{failed.length ? `${failed.length} failed` : 'all passed'}</span>
          <span className="gd-dim">{RULES.length - failed.length} passed</span>
        </div>
        <ul className="gd-list">
          {results.map(r => (
            <li key={r.id} data-fail={r.hits.length > 0 || undefined}>
              <span className="gd-mark" aria-hidden>{r.hits.length ? '✕' : '✓'}</span>
              <span className="gd-id">no new: {r.id}</span>
              {r.hits.length > 0 && <span className="gd-why">{r.rule} <code>{r.hits.slice(0, 3).join('  ')}</code></span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
