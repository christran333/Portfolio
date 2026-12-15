import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown, FileText } from 'lucide-react'
import './look.css'
import './micro.css'

const TOUCH = typeof window !== 'undefined' && matchMedia('(hover: none)').matches

// Mesa's micro-interactions, one per tile, from the "What moves, and how" table in docs/design/MESA-DESIGN.md §7,
// with the keyframe shapes from apps/web/src/styles/index.css (mesa-pop, mesa-sheet, mesa-rise, mesa-sink, mesa-glow,
// mesa-check). While on screen they play one at a time, because that's a rule too ("one thing moves at a time");
// touch any tile and they stop and wait for you.
type Tile = { id: string; name: string; spec: string; play: (go: Go) => void; view: (t: TileState) => ReactNode; cls?: string }
type TileState = { on: number; n: number; poke: () => void }
type Go = { set: (on: number) => void; bump: () => void; after: (ms: number, f: () => void) => void }

const TILES: Tile[] = [
  {
    id: 'press', name: 'Press', spec: 'Scale to 0.97 and back; wide rows 0.992',
    play: go => { go.set(1); go.after(160, () => go.set(0)); go.after(760, () => go.set(2)); go.after(920, () => go.set(0)) },
    view: ({ on }) => (
      <div className="mi-press">
        <button type="button" className="mi-btn" data-down={on === 1 || undefined}>Ask Mesa</button>
        <button type="button" className="mi-row" data-down={on === 2 || undefined}><FileText size={14} strokeWidth={1.75} /><em className="mi-fade">Lease · Redbed to Hale</em></button>
      </div>
    ),
  },
  {
    id: 'hover', name: 'Card hover', spec: 'Rises 2 px with a deeper shadow, fast',
    play: go => { go.set(1); go.after(1400, () => go.set(0)) },
    view: ({ on }) => (
      <div className="mi-card" data-on={on > 0 || undefined}>
        <span className="mi-ico"><FileText size={15} strokeWidth={1.75} /></span>
        <b className="mi-fade">Unit designation</b><small className="mi-fade">Mesa 15 · 2 pages</small>
      </div>
    ),
  },
  {
    id: 'menu', name: 'Menu', spec: 'Fades and scales from 0.96, from where it opened',
    play: go => { go.set(1); go.after(1500, () => go.set(0)) },
    view: ({ on, poke }) => (
      <div className="mi-menu-wrap">
        <button type="button" className="mi-select" aria-expanded={on > 0} onClick={poke}>Newest first <ChevronDown size={14} /></button>
        <div className="mi-menu" role="menu" data-on={on > 0 || undefined}>
          {['Newest first', 'Oldest first', 'Name'].map((x, i) => <span key={x} role="menuitem" data-sel={i === 0 || undefined}>{x}{i === 0 && <Check size={13} />}</span>)}
        </div>
      </div>
    ),
  },
  {
    id: 'sheet', name: 'Panel', spec: 'Fades and slides 16 px from its edge, slow',
    play: go => { go.set(1); go.after(1700, () => go.set(0)) },
    view: ({ on, poke }) => (
      <button type="button" className="mi-win" onClick={poke} aria-label="Open the panel">
        <span className="mi-lines"><i /><i /><i style={{ width: '58%' }} /></span>
        <span className="mi-sheet" data-on={on > 0 || undefined}><b>Page 3</b><i /><i /><i style={{ width: '70%' }} /></span>
      </button>
    ),
  },
  {
    id: 'toast', name: 'Toast', spec: 'Rises in at base speed; leaves faster, just a fade',
    play: go => { go.set(1); go.after(1600, () => go.set(0)) },
    view: ({ on, poke }) => (
      <div className="mi-toast-wrap">
        <button type="button" className="mi-ghost" onClick={poke}>Save</button>
        <div className="mi-toast" data-on={on > 0 || undefined} role="status"><Check size={14} />Saved to Outputs</div>
      </div>
    ),
  },
  {
    id: 'new', name: 'Just made', spec: 'One Oxide glow, once',
    play: go => go.bump(),
    view: ({ n, poke }) => (
      <button type="button" className="mi-list" onClick={poke} aria-label="Add a file">
        {n > 0 && <span key={n} className="mi-item mi-glow"><FileText size={13} strokeWidth={1.75} /><em className="mi-fade">Division order · Hale</em></span>}
        <span className="mi-item"><FileText size={13} strokeWidth={1.75} /><em className="mi-fade">Lease · Redbed to Hale</em></span>
        <span className="mi-item"><FileText size={13} strokeWidth={1.75} /><em className="mi-fade">Mesa 15 Unit designation</em></span>
      </button>
    ),
  },
  {
    id: 'tick', name: 'Done', spec: 'The tick’s stroke draws in',
    play: go => go.bump(),
    view: ({ n, poke }) => (
      <button type="button" className="mi-done" onClick={poke} aria-label="Draw the tick">
        <svg key={n} viewBox="0 0 24 24" width="34" height="34" aria-hidden>
          <circle cx="12" cy="12" r="11" />
          <path d="M7.5 12.4l3 3 6-6.6" className="mi-check" />
        </svg>
        <span>Read 2 documents</span>
      </button>
    ),
  },
  {
    id: 'stagger', name: 'List arriving', spec: 'Fades and rises 8 px, 35 ms apart',
    play: go => go.bump(),
    view: ({ n, poke }) => (
      <button type="button" className="mi-stagger" key={n} onClick={poke} aria-label="Play the list">
        {[82, 64, 74, 52].map((w, i) => <span key={i}><FileText size={13} strokeWidth={1.75} /><i style={{ width: `${w}%` }} /></span>)}
      </button>
    ),
  },
]

export default function MicroDemo() {
  const [state, setState] = useState(() => TILES.map(() => ({ on: 0, n: 1 })))
  const [current, setCurrent] = useState(-1)
  const [manual, setManual] = useState(false)
  const [visible, setVisible] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const play = (i: number) => {
    const set = (on: number) => setState(s => s.map((t, j) => (j === i ? { ...t, on } : t)))
    const bump = () => setState(s => s.map((t, j) => (j === i ? { ...t, n: t.n + 1 } : t)))
    TILES[i].play({ set, bump, after: (ms, f) => { timers.current.push(window.setTimeout(f, ms)) } })
  }

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])
  // One tile at a time, in order, while the figure is on screen and nobody has touched it
  useEffect(() => {
    if (manual || !visible || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = current
    const tick = () => { i = (i + 1) % TILES.length; setCurrent(i); play(i) }
    tick()
    const id = window.setInterval(tick, 2100)
    return () => { clearInterval(id); clear() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manual, visible])

  // The first touch anywhere in the figure stops the tour and resets every tile
  const takeOver = (i: number) => {
    if (!manual) { clear(); setManual(true); setState(TILES.map(() => ({ on: 0, n: 1 }))) }
    setCurrent(i)
  }
  const poke = (i: number) => {
    takeOver(i)
    const id = TILES[i].id
    if (id === 'menu' || id === 'sheet' || id === 'toast') {
      setState(s => s.map((t, j) => (j === i ? { ...t, on: t.on ? 0 : 1 } : t)))
      if (id === 'toast') timers.current.push(window.setTimeout(() => setState(s => s.map((t, j) => (j === i ? { ...t, on: 0 } : t))), 1800))
    } else if (id !== 'hover' && id !== 'press') setState(s => s.map((t, j) => (j === i ? { ...t, n: t.n + 1 } : t)))
  }

  return (
    <div ref={root} className="mesa-look mi">
      <div className="ss-stage mi-plate">
        {TILES.map((t, i) => (
          <section key={t.id} className={`mi-tile ${t.cls ?? ''}`} data-current={i === current || undefined}
            onPointerDown={() => takeOver(i)}
            onPointerEnter={t.id === 'hover' ? e => { if (e.pointerType === 'mouse') { takeOver(i); setState(s => s.map((x, j) => (j === i ? { ...x, on: 1 } : x))) } } : undefined}
            onPointerLeave={t.id === 'hover' ? e => { if (e.pointerType === 'mouse') setState(s => s.map((x, j) => (j === i ? { ...x, on: 0 } : x))) } : undefined}
            onClick={t.id === 'hover' ? e => { if ((e.nativeEvent as PointerEvent).pointerType !== 'mouse') setState(s => s.map((x, j) => (j === i ? { ...x, on: x.on ? 0 : 1 } : x))) } : undefined}>
            <div className="mi-scene">{t.view({ ...state[i], poke: () => poke(i) })}</div>
            <p className="mi-label"><b>{t.name}</b><span>{t.spec}</span></p>
          </section>
        ))}
      </div>
      <div className="mesa-demo-bar">
        {manual
          ? <button type="button" onClick={() => { setManual(false); setCurrent(-1) }}>Play them in turn</button>
          : <span className="hint">{TOUCH ? 'press and open any of them' : 'press, hover and open any of them'}</span>}
      </div>
    </div>
  )
}
