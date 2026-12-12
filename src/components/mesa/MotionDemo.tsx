import { useEffect, useRef, useState } from 'react'
import './look.css'
import './small.css'

// Mesa's motion tokens (tokens.css): one curve, three speeds. Each row moves a chip at its real duration; the curve
// is drawn from the same four numbers, and a dot rides it. Real speeds are quick on purpose, so there's a 4× slower
// switch to see the shape of the curve.
const EASE = [0.15, 0.35, 0.05, 1] as const
const SPEEDS = [
  { name: 'Fast', ms: 120, use: 'Hover, press, colour' },
  { name: 'Base', ms: 200, use: 'Menus, popovers, chips' },
  { name: 'Slow', ms: 320, use: 'Panels, sheets, pages' },
]
const curve = `M0 100 C ${EASE[0] * 100} ${100 - EASE[1] * 100}, ${EASE[2] * 100} ${100 - EASE[3] * 100}, 100 0`

export default function MotionDemo() {
  const [on, setOn] = useState(false)
  const [slow, setSlow] = useState(false)
  const [manual, setManual] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const k = slow ? 4 : 1

  useEffect(() => {
    if (manual || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let vis = false
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting })
    if (root.current) io.observe(root.current)
    const id = window.setInterval(() => { if (vis) setOn(v => !v) }, 1300)
    return () => { clearInterval(id); io.disconnect() }
  }, [manual])

  const ease = `cubic-bezier(${EASE.join(', ')})`
  return (
    <div ref={root} className="mesa-look mo">
      <div className="ss-stage mo-plate" data-on={on || undefined}>
        <div className="mo-rows">
          {SPEEDS.map(s => (
            <div key={s.name} className="mo-row">
              <div className="mo-label"><b>{s.name}</b><span>{s.ms} ms · {s.use}</span></div>
              <div className="mo-track"><span className="mo-chip" style={{ transition: `translate ${s.ms * k}ms ${ease}` }} /></div>
            </div>
          ))}
        </div>
        <figure className="mo-curve" aria-label="The Mesa curve">
          <div className="mo-box">
          <svg viewBox="-6 -6 112 112" aria-hidden>
            <path d="M0 100 L100 0" className="mo-diag" />
            <path d={curve} className="mo-path" />
          </svg>
          <span className="mo-dot" style={{ transition: `left ${320 * k}ms linear, bottom ${320 * k}ms ${ease}` }} />
          </div>
          <figcaption>cubic-bezier(0.15, 0.35, 0.05, 1)</figcaption>
        </figure>
      </div>
      <div className="cn-controls">
        <button type="button" className="mo-play" onClick={() => { setManual(true); setOn(v => !v) }}>Play</button>
        <div className="cn-toggle" role="group" aria-label="Speed">
          <button type="button" aria-pressed={!slow} onClick={() => setSlow(false)}>Real speed</button>
          <button type="button" aria-pressed={slow} onClick={() => setSlow(true)}>4× slower</button>
        </div>
      </div>
    </div>
  )
}
