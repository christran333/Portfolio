import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Interaction } from '../data'

// One interaction clip, opened big. It grows out of its tile to the middle of the screen (the way the Polaroid opens),
// keeps playing from the same moment, and carries its title underneath. Arrows (or ← →) step through the wall, Esc or a
// click outside closes it, and it shrinks back into the tile it came from
type Rect = { x: number; y: number; w: number; h: number }
const fit = (aspect: string): Rect => {
  const [aw, ah] = aspect.split('/').map(Number)
  const phone = innerWidth < 640
  const maxW = Math.min(innerWidth - (phone ? 24 : 160), 1600), maxH = innerHeight - (phone ? 200 : 180)
  let w = maxW, h = (w * ah) / aw
  if (h > maxH) { h = maxH; w = (h * aw) / ah }
  return { x: (innerWidth - w) / 2, y: (innerHeight - h) / 2 - (phone ? 24 : 20), w, h }
}
const toRect = (r: DOMRect): Rect => ({ x: r.left, y: r.top, w: r.width, h: r.height })
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const MS = 420

export default function IxView({ items, index, from, startAt, tileOf, onIndex, onClose }: {
  items: Interaction[]
  index: number
  from: Rect | null // the tile it opened from
  startAt: number // where the tile's clip was, so the big one carries on from there
  tileOf: (id: string) => HTMLElement | null
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const x = items[index]
  const media = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [box, setBox] = useState<Rect>(() => fit(x.aspect))
  const [phase, setPhase] = useState<'from' | 'open' | 'closing'>(from && !still() ? 'from' : 'open')
  const first = useRef(true)

  // The transform that puts the big box over the tile
  const over = (r: Rect | null) => r ? `translate(${r.x - box.x}px, ${r.y - box.y}px) scale(${r.w / box.w}, ${r.h / box.h})` : 'none'

  useLayoutEffect(() => {
    if (phase !== 'from') return
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setPhase('open')))
    return () => cancelAnimationFrame(raf)
  }, [phase])

  // Each clip refits to its own shape; the first one carries on from the tile's moment
  useEffect(() => {
    setBox(fit(x.aspect))
    const v = video.current
    if (!v) return
    v.muted = true
    if (first.current) { first.current = false; try { v.currentTime = startAt } catch { /* not loaded yet */ } }
    if (!still()) v.play().catch(() => {})
  }, [x, startAt])
  useEffect(() => { const on = () => setBox(fit(x.aspect)); addEventListener('resize', on); return () => removeEventListener('resize', on) }, [x])

  const close = useCallback(() => {
    if (phase === 'closing') return
    const tile = tileOf(x.id)
    const r = tile?.getBoundingClientRect()
    const onScreen = r && r.bottom > 0 && r.top < innerHeight
    if (still() || !onScreen) { onClose(); return }
    tile!.scrollIntoView({ block: 'nearest' })
    setPhase('closing')
    setTimeout(onClose, MS)
  }, [phase, tileOf, x.id, onClose])
  const step = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex])

  useEffect(() => {
    const html = document.documentElement, prev = html.style.overflow
    html.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', key)
    return () => { html.style.overflow = prev; removeEventListener('keydown', key) }
  }, [close, step])

  const back = phase === 'closing' ? (() => { const t = tileOf(x.id); return t ? toRect(t.getBoundingClientRect()) : null })() : null
  const transform = phase === 'from' ? over(from) : phase === 'closing' ? over(back) : 'none'
  const shown = phase === 'open'

  return createPortal(
    <div className={`ixv${shown ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label={x.title} onClick={close}>
      <button type="button" className="zoom-close ixv-close" onClick={e => { e.stopPropagation(); close() }} aria-label="Close">
        <svg viewBox="0 0 16 16" aria-hidden><path d="M2 2l12 12M14 2L2 14" /></svg>
      </button>
      <div
        ref={media}
        className="ixv-media"
        style={{ left: box.x, top: box.y, width: box.w, height: box.h, transform, transition: phase === 'from' ? 'none' : undefined }}
        onClick={e => e.stopPropagation()}
      >
        <video key={x.id} ref={video} src={x.src} poster={x.poster} muted loop playsInline autoPlay preload="auto" style={x.focus ? { objectPosition: x.focus } : undefined} />
      </div>
      <div className="ixv-bar" style={{ top: box.y + box.h + 14 }} onClick={e => e.stopPropagation()}>
        <button type="button" className="ixv-arrow" onClick={() => step(-1)} aria-label="Previous interaction">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </button>
        <p className="ixv-cap" aria-live="polite"><span className="ix-title">{x.title}</span><span className="ix-where">{x.where} · {index + 1} of {items.length}</span></p>
        <button type="button" className="ixv-arrow" onClick={() => step(1)} aria-label="Next interaction">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>,
    document.body,
  )
}
