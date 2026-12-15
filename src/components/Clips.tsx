import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Clip } from '../caseStudies'
import Annotated from './Annotated'
import { smart } from '../smart'

// Screen recordings of real interactions, captured at 2x. Each one loads and plays only while it's on screen, so a page
// with several of them doesn't pull every video at once. With reduced motion they wait on their poster with controls.
function ClipView({ c, sides }: { c: Clip; sides?: ('top' | 'bottom')[] }) {
  const v = useRef<HTMLVideoElement>(null)
  const [still] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const el = v.current
    if (!el || still) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.play().catch(() => {})
      else el.pause()
    }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [still])
  const [w, h] = c.size
  return (
    <figure className={`cs-clip reveal${c.wide ? ' is-wide' : ''}${h > w ? ' is-tall' : ''}`}>
      <div className="cs-clip-stage">
        <Annotated notes={c.notes} sides={sides}>
        <video
          ref={v}
          src={c.src}
          poster={c.src.replace(/\.mp4$/, '.jpg')}
          width={w}
          height={h}
          muted
          loop
          playsInline
          preload="none"
          controls={still}
          aria-label={c.title}
          style={{ '--ar': `${w} / ${h}`, '--focus': c.focus, '--crop': c.crop } as CSSProperties}
        />
        </Annotated>
      </div>
      <figcaption>
        {smart(c.title)} {smart(c.text)}
        {c.credit && <span className="cs-clip-credit"> {c.credit}</span>}
      </figcaption>
    </figure>
  )
}

// Clips that share a row get column widths in proportion to their aspect ratios, so they come out exactly the same
// height and each one fills its column edge to edge: no mat, no letterboxing
export default function Clips({ items }: { items: Clip[] }) {
  const row = items.filter(c => !c.wide)
  // a row of clips shares its note margins, so a clip without notes still lines up with its neighbour
  const rowSides = [...new Set(row.flatMap(c => (c.notes ?? []).map(n => n.side ?? 'top')))]
  const cols = row.length > 1 ? row.map(c => `minmax(0, ${(c.size[0] / c.size[1]).toFixed(4)}fr)`).join(' ') : undefined
  return (
    <div className="cs-clips" style={cols ? ({ '--cols': cols } as CSSProperties) : undefined}>
      {items.map(c => <ClipView key={c.src} c={c} sides={c.wide ? undefined : rowSides} />)}
    </div>
  )
}
