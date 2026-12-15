import { useEffect, useRef, useState } from 'react'

// The pointer is the system's own. The one thing added to it: over a card that opens a company's site (anything with a
// data-cursor-label) a small label rides just below the pointer and says so.
export default function Cursor() {
  const tag = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')
    const at = { x: -100, y: -100 }
    const sense = (el: Element | null) => {
      const named = el?.closest('[data-cursor-label]')?.getAttribute('data-cursor-label')
      if (named) setLabel(named)
      setVisible(!!named)
    }
    const move = (e: PointerEvent) => {
      at.x = e.clientX
      at.y = e.clientY
      // Follow the pointer exactly, with no easing lag
      tag.current!.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`
      sense(e.target as Element)
    }
    // Content moves under a still pointer while scrolling
    const scroll = () => sense(document.elementFromPoint(at.x, at.y))
    const leave = () => setVisible(false)

    window.addEventListener('pointermove', move)
    window.addEventListener('scroll', scroll, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
      document.removeEventListener('pointerleave', leave)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return <div ref={tag} className={`cursor cursor-tag${visible ? ' is-visible' : ''}`} aria-hidden><span>{label}</span></div>
}
