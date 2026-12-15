import { useEffect, useRef, type CSSProperties } from 'react'
import { projects, type Project } from '../data'

// Cards that open other case studies: a company's own page lists its stories this way, and each story ends with the
// others. Covers are cropped to one shape so a row lines up; a clip plays only while it's on screen. With an odd
// number, the first card takes the whole row
function Cover({ p }: { p: Project }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true // React doesn't reliably set this, and browsers only autoplay muted video
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.3 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return p.video
    ? <video ref={ref} src={p.video} poster={p.img} muted loop playsInline preload="none" aria-hidden />
    : <img src={p.img} alt="" loading="lazy" />
}

export default function Studies({ ids }: { ids: string[] }) {
  const list = ids.map(id => projects.find(p => p.id === id)).filter((p): p is Project => !!p)
  return (
    <div className={`cs-studies${list.length % 2 ? ' is-odd' : ''}`}>
      {list.map(p => (
        <a key={p.id} href={p.href} className="cs-study reveal">
          <span className="cs-study-media" style={{ '--pos': p.coverPos ?? '50% 50%' } as CSSProperties}><Cover p={p} /></span>
          <span className="cs-study-name">{p.title}</span>
          <span className="cs-study-text">{p.summary}</span>
          <span className="cs-study-go">Read the case study <span aria-hidden>→</span></span>
        </a>
      ))}
    </div>
  )
}
