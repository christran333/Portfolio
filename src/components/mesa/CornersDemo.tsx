import { useEffect, useRef, useState } from 'react'
import './look.css'
import './small.css'

// Mesa's concentric-corner rule (MESA-DESIGN.md §4), drawn at four times size so the corners can be seen: an inner
// rounded thing takes the outer radius minus the border minus the inset, never less than half the outer radius; once
// the inset is twice the outer radius or more, it goes back to its own radius. The outer is a 10 px container; the
// inner is a 6 px control. Drag the inset, or compare with every corner the same.
const OUTER = 10, BORDER = 1, OWN = 6, X = 4

export function concentric(inset: number) {
  if (inset >= 2 * OUTER) return { r: OWN, why: `inset ≥ 2 × ${OUTER}, so its own ${OWN} px` }
  const raw = OUTER - BORDER - inset
  if (raw < OUTER / 2) return { r: OUTER / 2, why: `${OUTER} − ${BORDER} − ${inset} = ${raw}, held at half: ${OUTER / 2} px` }
  return { r: raw, why: `${OUTER} − ${BORDER} − ${inset} = ${raw} px` }
}

export default function CornersDemo() {
  const [inset, setInset] = useState(2)
  const [same, setSame] = useState(false)
  const [manual, setManual] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  // While on screen and untouched, the inset breathes from 2 to 5 px and back, so the corner change is visible
  useEffect(() => {
    if (manual || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let id = 0, on = false
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting })
    if (root.current) io.observe(root.current)
    const seq = [2, 3, 4, 5, 4, 3]
    let i = 0
    id = window.setInterval(() => { if (on) setInset(seq[(i = (i + 1) % seq.length)]) }, 900)
    return () => { clearInterval(id); io.disconnect() }
  }, [manual])

  const { r, why } = same ? { r: OUTER, why: `the same ${OUTER} px as the card` } : concentric(inset)
  return (
    <div ref={root} className="mesa-look cn" onPointerDown={() => setManual(true)}>
      <div className="ss-stage cn-plate">
        <div className="cn-card" style={{ borderRadius: OUTER * X, padding: inset * X, borderWidth: BORDER * X / 2 }}>
          <div className="cn-inner" style={{ borderRadius: r * X }}>
            <span>Inner {r} px</span>
          </div>
          <span className="cn-tag">Outer {OUTER} px</span>
        </div>
      </div>
      <div className="cn-controls">
        <label className="cn-slider">
          <span>Inset <b>{inset} px</b></span>
          <input type="range" min={0} max={22} step={1} value={inset} onChange={e => { setManual(true); setInset(Number(e.target.value)) }} />
        </label>
        <div className="cn-toggle" role="group" aria-label="Rule">
          <button type="button" aria-pressed={!same} onClick={() => { setManual(true); setSame(false) }}>Concentric</button>
          <button type="button" aria-pressed={same} onClick={() => { setManual(true); setSame(true) }}>Same corner</button>
        </div>
        <p className="cn-why">Inner radius: {why}</p>
      </div>
    </div>
  )
}
