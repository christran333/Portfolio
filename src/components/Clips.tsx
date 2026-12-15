import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Clip } from '../caseStudies'

// Screen recordings of real interactions, captured at 2x. Each one loads and plays only while it's on screen, so a page
// with several of them doesn't pull every video at once. With reduced motion they wait on their poster with controls.
function ClipView({ c }: { c: Clip }) {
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
    <figure className={`cs-clip reveal${c.wide ? ' is-wide' : ''}`}>
      <div className="cs-clip-stage">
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
          style={{ '--ar': `${w} / ${h}`, '--focus': c.focus, maxWidth: c.max ? `${c.max}px` : undefined } as CSSProperties}
        />
      </div>
      <figcaption>
        {c.title} {c.text}
        {c.credit && <span className="cs-clip-credit"> {c.credit}</span>}
      </figcaption>
    </figure>
  )
}

export default function Clips({ items }: { items: Clip[] }) {
  return <div className="cs-clips">{items.map(c => <ClipView key={c.src} c={c} />)}</div>
}
