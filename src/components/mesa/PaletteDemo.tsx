import { useEffect, useRef, useState } from 'react'
import './look.css'
import './palette.css'

// The palette before and after the brand met the product. "November" is the landing page's own values (they held until 8 Dec;
// mono numbers went on 7 Dec)
// (Mesa-Landing-Page, page.css before a8cfb56, "Neutral greys across the landing page"); "after" is tokens.css in the
// product repo on 12 Dec. Oxide is the one value that never moved.
type Swatch = { role: string; before: string; after: string | null; beforeName: string; afterName: string; note?: string }
const SWATCHES: Swatch[] = [
  { role: 'Ground', beforeName: 'Sand', before: '#E9E5E1', afterName: 'Ground', after: '#ECECED', note: 'Warm to neutral' },
  { role: 'Card', beforeName: 'Paper', before: '#FAF8F6', afterName: 'White', after: '#FFFFFF', note: 'Warm to neutral' },
  { role: 'Line', beforeName: 'Limestone', before: '#E6E0DA', afterName: 'Line', after: '#E4E4E7', note: 'Warm to neutral' },
  { role: 'Text', beforeName: 'Deep Oxide', before: '#2E1512', afterName: 'Text', after: '#111113', note: 'Brown to near black' },
  { role: 'Action', beforeName: 'Mesa Oxide', before: '#8F4139', afterName: 'Mesa Oxide', after: '#8F4139', note: 'Unchanged' },
  { role: 'Light', beforeName: 'Sun', before: '#F0B23A', afterName: 'Sun', after: '#F5C518', note: 'Brighter, for highlights' },
]
const MODES = ['November', '12 December'] as const

export default function PaletteDemo() {
  const [after, setAfter] = useState(false)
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
    const id = window.setInterval(() => setAfter(a => !a), 3200)
    return () => clearInterval(id)
  }, [manual, visible])

  const v = (k: keyof Pick<Swatch, 'before' | 'after'>, i: number) => SWATCHES[i][k] ?? SWATCHES[i].before
  const vars = Object.fromEntries(SWATCHES.map((s, i) => [`--p-${s.role.toLowerCase()}`, after ? v('after', i) : v('before', i)])) as React.CSSProperties

  return (
    <div ref={root} className="mesa-look pa">
      <div className="ss-stage pa-plate" style={vars} data-after={after || undefined}>
        <div className="pa-scene">
          <div className="pa-card">
            <p className="pa-read">Read 2 documents, 4 pages</p>
            <p className="pa-lead">One-fifth royalty, and yes, it has a Pugh clause.</p>
            <div className="pa-row"><span>Hale lease, royalty decimal</span><span className="pa-num">0.02500000</span></div>
            <p className="pa-p">The lease pays <mark>one-fifth (1/5)</mark> of the oil and gas produced and saved.</p>
            <div className="pa-actions"><span className="pa-btn">Open Page 3</span><span className="pa-ghost">Copy</span></div>
          </div>
        </div>
        <ul className="pa-list">
          {SWATCHES.map((s, i) => (
            <li key={s.role} data-same={s.before === s.after || undefined}>
              <span className="pa-chip" style={{ background: after ? v('after', i) : s.before }} />
              <span className="pa-role">{s.role}</span>
              <span className="pa-name">{after ? s.afterName : s.beforeName}</span>
              <span className="pa-hex">{after ? v('after', i) : s.before}</span>
              <span className="pa-note">{s.note}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="pa-bar">
        <div className="pa-seg" role="radiogroup" aria-label="Palette">
          {MODES.map((m, i) => (
            <button key={m} type="button" role="radio" aria-checked={after === (i === 1)} onClick={() => { setManual(true); setAfter(i === 1) }}>{m}</button>
          ))}
        </div>
        {manual && <button type="button" className="pa-replay" onClick={() => setManual(false)}>Replay</button>}
      </div>
    </div>
  )
}
