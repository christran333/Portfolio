import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Note } from '../caseStudies'

// Hand-drawn notes around a picture, clip or live demo: a line of marker handwriting in the margin above or below it,
// and a pen arrow that curls in to the exact spot it's about. Same hand as the note over the Polaroid on the home page.
// The arrows are measured, not drawn by eye: a note points at a spot given in % of the media, or at an element inside a
// live demo (a CSS selector), and is redrawn whenever anything resizes. Phones get the notes as a list under the media.

type Ink = { left: number; top: number; d: string; head: string } | null // null: its target isn't on screen, so no note

const BAND = 56 // px of margin a row of notes takes, above or below
const r = (n: number) => Math.round(n * 10) / 10

// A loose hand curve from the label to the target. It always leaves the label heading for the media (down from a note
// above, up from a note below), so it never doubles back over its own words, then swings over and lands a few px short
// of the spot, with a two-stroke arrowhead along the line's last direction. Alternate notes bow opposite ways, like a hand
function stroke(sx: number, sy: number, ex: number, ey: number, i: number) {
  const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy) || 1
  const end = { x: ex - (dx / len) * 5, y: ey - (dy / len) * 5 }
  const bow = (i % 2 ? -1 : 1) * Math.min(18, Math.abs(dy) * 0.25)
  const c1 = { x: sx + dx * 0.12 + bow, y: sy + dy * 0.6 }
  const c2 = { x: end.x - dx * 0.4, y: end.y - dy * 0.12 }
  const a = Math.atan2(end.y - c2.y, end.x - c2.x)
  const h = (t: number) => `${r(end.x - 8 * Math.cos(a + t))} ${r(end.y - 8 * Math.sin(a + t))}`
  return {
    d: `M${r(sx)} ${r(sy)} C${r(c1.x)} ${r(c1.y)} ${r(c2.x)} ${r(c2.y)} ${r(end.x)} ${r(end.y)}`,
    head: `M${h(0.5)} L${r(end.x)} ${r(end.y)} L${h(-0.5)}`,
  }
}

export default function Annotated({ notes, sides, children }: { notes?: Note[]; sides?: ('top' | 'bottom')[]; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const media = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  const [ink, setInk] = useState<Ink[] | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const list = notes ?? []
  const used = new Set([...(sides ?? []), ...list.map(n => n.side ?? 'top')])

  useLayoutEffect(() => {
    const b = box.current, m = media.current
    if (!b || !m || !list.length) return
    let frame = 0
    const draw = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (getComputedStyle(b).getPropertyValue('--ann-on').trim() === '0') { setInk(null); return } // phones: the list takes over
        const B = b.getBoundingClientRect(), M = m.getBoundingClientRect()
        const out: Ink[] = list.map((n, i) => {
          // the spot it points at, in the box's own coordinates
          let tx = 0, ty = 0
          if (typeof n.to === 'string') {
            const t = m.querySelector(n.to)?.getBoundingClientRect()
            if (!t || !t.width) return null
            tx = t.left + (t.width * (n.x ?? 50)) / 100 - B.left; ty = (n.side === 'bottom' ? t.bottom - 2 : t.top + 2) - B.top
          } else { tx = M.left - B.left + (M.width * n.to[0]) / 100; ty = M.top - B.top + (M.height * n.to[1]) / 100 }
          const el = labels.current[i]
          const lw = el?.offsetWidth || 120, lh = el?.offsetHeight || 20 // 0 while hidden: use a sane size until it shows
          const want = n.at !== undefined ? (B.width * n.at) / 100 : tx
          const left = Math.max(0, Math.min(B.width - lw, want - lw / 2))
          const top = n.side === 'bottom' ? M.bottom - B.top + BAND - lh - 8 : 6
          // leave from the label's edge nearest the target
          const sx = Math.max(left + 10, Math.min(left + lw - 10, tx))
          const sy = n.side === 'bottom' ? top - 2 : top + lh + 2
          return { left, top, ...stroke(sx, sy, tx, ty, i) }
        })
        setSize({ w: B.width, h: B.height })
        setInk(out)
      })
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(b); ro.observe(m)
    labels.current.forEach(l => l && ro.observe(l)) // a label changes size once the hand font lands or it unhides
    // fonts.ready can settle before the hand font has even started loading, so ask for it by name
    document.fonts?.load('700 17px Daniel').then(draw, draw)
    return () => { ro.disconnect(); cancelAnimationFrame(frame) }
    // notes come from static case-study data, so their identity is stable for the life of the page
  }, [notes])

  if (!list.length && !used.size) return <>{children}</>
  return (
    <div ref={box} className={`ann${used.has('top') ? ' has-top' : ''}${used.has('bottom') ? ' has-bottom' : ''}`} style={{ '--band': `${BAND}px` } as CSSProperties}>
      <div ref={media} className="ann-media">{children}</div>
      {list.length > 0 && (
        <>
          {list.map((n, i) => (
            <span
              key={n.text}
              ref={el => { labels.current[i] = el }}
              className="ann-note"
              aria-hidden
              hidden={!!ink && !ink[i]}
              style={{ left: ink?.[i]?.left ?? 0, top: ink?.[i]?.top ?? 0, rotate: `${i % 2 ? 2.5 : -3}deg`, '--i': i } as CSSProperties}
            >
              {n.text}
            </span>
          ))}
          {ink && (
            <svg className="ann-ink" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden>
              {ink.map((k, i) => k && (
                <g key={i} style={{ '--i': i } as CSSProperties}>
                  <path d={k.d} pathLength={1} />
                  <path d={k.head} pathLength={1} />
                </g>
              ))}
            </svg>
          )}
          <ul className="ann-list">{list.map(n => <li key={n.text}>{n.text}</li>)}</ul>
        </>
      )}
    </div>
  )
}
