import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import './look.css'
import './hero.css'

// The landing page's hero headline, ported from Mesa-Landing-Page (src/page/Page.tsx, Turning; page.css .lp-turn):
// the last words turn over letter by letter, the slot eases to each word's width, and an Oxide line sweeps under each
// one as it lands. The real page holds each word 5 s; here it's 3 s so a reader sees a turn, and a click turns it now.
// Inter stands in for the page's licensed heading face.
const TURNING = ['as one', 'faster', 'to closing', 'forward']
const HOLD = 3000

export default function HeroDemo() {
  const calm = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [i, setI] = useState(0)
  const [w, setW] = useState<number>()
  const words = useRef<(HTMLSpanElement | null)[]>([])
  const root = useRef<HTMLDivElement>(null)
  const [tick, setTick] = useState(0) // restarts the timer after a click
  const [sent, setSent] = useState(false)

  useLayoutEffect(() => {
    const el = words.current[i]
    if (!el) return
    const measure = () => setW(el.offsetWidth || undefined)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [i])

  useEffect(() => {
    if (calm) return
    const t = window.setInterval(() => {
      const r = root.current?.getBoundingClientRect()
      if (!document.hidden && r && r.bottom > 0 && r.top < innerHeight) setI(n => (n + 1) % TURNING.length)
    }, HOLD)
    return () => clearInterval(t)
  }, [calm, tick])

  return (
    <div ref={root} className="mesa-look hd">
      <div className="ss-stage hd-plate">
        <button type="button" className="hd-h1" onClick={() => { setI(n => (n + 1) % TURNING.length); setTick(t => t + 1) }} aria-label="The oil and gas workspace that moves your whole team as one">
          <span>The oil and gas workspace that</span>
          <span>moves your whole team{' '}
            <span className="hd-turn" aria-hidden style={{ width: w } as CSSProperties}>
              {TURNING.map((word, n) => (
                <span key={word} ref={el => { words.current[n] = el }} className="hd-word"
                  data-state={n === i ? 'in' : n === (i - 1 + TURNING.length) % TURNING.length ? 'out' : 'next'}>
                  {[...word].map((ch, k) => <span key={k} style={{ '--i': k } as CSSProperties}>{ch === ' ' ? ' ' : ch}</span>)}
                </span>
              ))}
              <span className="hd-line" key={calm ? 'calm' : i} data-calm={calm || undefined} />
            </span>
          </span>
        </button>
        <p className="hd-sub">Mesa reads thousands of deeds, leases and division orders, even faded scans, and shows you the page behind every answer.</p>
        {/* The hero's one action, as on the page: field and button in one box with concentric corners (10 - 1 - 4 = 5).
            Like the page's own preview, it sends nothing. */}
        <form className="hd-access" onSubmit={e => { e.preventDefault(); setSent(true) }}>
          <label htmlFor="hd-email" className="hd-sr">Work email</label>
          <div className="hd-box">
            <input id="hd-email" type="email" required placeholder="name@workemail.com" autoComplete="off" onInput={() => setSent(false)} />
            <button type="submit">Request access</button>
          </div>
          <p className="hd-note" role="status">{sent ? 'Preview only. Your email hasn’t been submitted.' : 'Pilot access is open. Set up with a founder in minutes.'}</p>
        </form>
      </div>
      <div className="mesa-demo-bar"><span className="hint">Click the headline to turn the word, or try the form</span></div>
    </div>
  )
}
