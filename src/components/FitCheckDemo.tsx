// Live, animated versions of two Fit Check flows for its case study, rebuilt from the product's own
// markup and styles (github.com/christran333/BSN-Fit): the athlete's text → five taps → size, and the
// coach's roster → "Needs a look" → order. Each plays itself on a loop with a finger showing the taps;
// tapping inside the phone hands control to the visitor, and "Replay" restarts the loop.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import './FitCheckDemo.css'

type Which = 'athlete' | 'coach'

const W = 430, H = 884 // the product's drawn phone

// ── shared: the phone, its scale, and the scripted finger ────────────────────────────────

function useScale(stage: React.RefObject<HTMLDivElement | null>) {
  const [s, setS] = useState(0.6)
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const fit = () => setS(Math.min((el.clientHeight - 68) / H, (el.clientWidth * 0.9) / W)) // 68 = the stage's top + bottom padding (the bottom holds the hint)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [stage])
  return s
}

const Status = () => (
  <div className="fc-status" aria-hidden>
    <span>9:41</span>
    <span className="fc-status-icons">
      <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
      <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0L8 11.5Zm-4.3-4.4L2.3 5.6a8 8 0 0 1 11.4 0l-1.4 1.5a6 6 0 0 0-8.6 0ZM.9 4.2-.5 2.8a11 11 0 0 1 17 0L15.1 4.2a9 9 0 0 0-14.2 0Z" /></svg>
      <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="20" height="9" rx="2" /><path d="M25 4.5v4a2 2 0 0 0 0-4Z" opacity=".5" /></svg>
    </span>
  </div>
)

const Url = ({ path }: { path: string }) => (
  <div className="fc-url" aria-hidden>
    <svg width="10" height="13" viewBox="0 0 10 13"><path d="M2 5.5V4a3 3 0 0 1 6 0v1.5h.5A1.5 1.5 0 0 1 10 7v4.5A1.5 1.5 0 0 1 8.5 13h-7A1.5 1.5 0 0 1 0 11.5V7a1.5 1.5 0 0 1 1.5-1.5H2Zm1.4 0h3.2V4a1.6 1.6 0 0 0-3.2 0v1.5Z" fill="currentColor" /></svg>
    fitcheck.team{path}
  </div>
)

const Check = ({ size = 10, width = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden><path d="M1.5 5.2l2.2 2.2L8.5 2.6" stroke="#fff" strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

const sleep = (ms: number, token: { dead: boolean }) =>
  new Promise<void>((res, rej) => setTimeout(() => (token.dead ? rej(new Error('stopped')) : res()), ms))

/** Runs `script` on a loop while the demo is on screen and the visitor hasn't taken over */
function useAutoplay(root: React.RefObject<HTMLDivElement | null>, script: (t: { dead: boolean }) => Promise<void>, reset: () => void) {
  const [manual, setManual] = useState(false)
  const [visible, setVisible] = useState(false)
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [run, setRun] = useState(0)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [root])

  useEffect(() => {
    if (manual || !visible || reduced) return
    const token = { dead: false }
    ;(async () => {
      try { for (;;) { reset(); await script(token) } } catch { /* stopped */ }
    })()
    return () => { token.dead = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manual, visible, reduced, run])

  const takeOver = useCallback((e: React.PointerEvent) => { if (e.isTrusted && !manual) setManual(true) }, [manual])
  const replay = () => { setManual(false); setRun(r => r + 1) }
  return { manual: manual || reduced, takeOver, replay, reduced }
}

/** The finger: moves to the element marked data-t={target} inside the screen, then presses it */
function useFinger(screen: React.RefObject<HTMLDivElement | null>, scale: number) {
  const [f, setF] = useState<{ x: number; y: number; down: boolean; on: boolean }>({ x: W / 2, y: H * 0.75, down: false, on: false })
  const scaleRef = useRef(scale)
  scaleRef.current = scale
  const locate = (t: string) => {
    const sc = screen.current
    const el = sc?.querySelector<HTMLElement>(`[data-t="${t}"]`)
    if (!sc || !el) return null
    // keep it in view inside a scrolling area
    const scroller = el.closest<HTMLElement>('.fc-scroll')
    if (scroller) {
      const k = scaleRef.current
      const top = (el.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / k + scroller.scrollTop
      const h = el.offsetHeight
      if (top + h > scroller.scrollTop + scroller.clientHeight - 24 || top < scroller.scrollTop + 8)
        scroller.scrollTo({ top: Math.max(0, top - scroller.clientHeight * 0.45), behavior: 'smooth' })
    }
    return el
  }
  const tap = async (t: string, token: { dead: boolean }, act: () => void) => {
    const el = locate(t)
    await sleep(260, token)
    const sc = screen.current
    if (!el || !sc) { act(); return }
    const k = scaleRef.current
    const a = sc.getBoundingClientRect(), b = el.getBoundingClientRect()
    setF({ x: (b.left - a.left + b.width / 2) / k, y: (b.top - a.top + b.height / 2) / k, down: false, on: true })
    await sleep(420, token)
    setF(p => ({ ...p, down: true }))
    await sleep(140, token)
    act()
    setF(p => ({ ...p, down: false }))
  }
  const hide = () => setF(p => ({ ...p, on: false }))
  const node = <span className={`fc-finger${f.on ? ' on' : ''}${f.down ? ' down' : ''}`} style={{ left: f.x, top: f.y }} aria-hidden />
  return { tap, hide, node }
}

function Phone({ scale, screen, children, onPointerDown }: { scale: number; screen: React.RefObject<HTMLDivElement | null>; children: ReactNode; onPointerDown: (e: React.PointerEvent) => void }) {
  return (
    <div className="fc-fit" style={{ width: W * scale, height: H * scale }}>
      <div className="fc-phone" style={{ transform: `scale(${scale})` }} onPointerDown={onPointerDown}>
        <div className="fc-screen" ref={screen}>
          <div className="fc-island" aria-hidden />
          {children}
          <div className="fc-home" aria-hidden />
        </div>
      </div>
    </div>
  )
}

// ── athlete: text → fit check → result ────────────────────────────────────────────────────

type Opt = { v: string; l: string; wide?: boolean }
const QS: { id: string; label: string; options: Opt[] }[] = [
  { id: 'size', label: 'Your usual size in athletic tops', options: ['XS', 'S', 'M', 'L', 'XL'].map(v => ({ v, l: v })) },
  { id: 'brand', label: 'In that size, which brand?', options: [{ v: 'nike', l: 'Nike' }, { v: 'ua', l: 'Under Armour', wide: true }, { v: 'adidas', l: 'Adidas' }, { v: 'other', l: 'Other' }] },
  { id: 'shoulders', label: 'Across the shoulders, your tops feel...', options: [{ v: 'snug', l: 'Snug' }, { v: 'right', l: 'Just right' }, { v: 'loose', l: 'Loose' }] },
  { id: 'hem', label: 'When you reach overhead, the hem...', options: [{ v: 'up', l: 'Rides up' }, { v: 'stays', l: 'Stays put' }] },
  { id: 'height', label: 'Height', options: [{ v: 'a', l: 'Under 5’4"' }, { v: 'b', l: '5’4"–5’8"' }, { v: 'c', l: '5’8"–6’' }, { v: 'd', l: '6’+' }] },
]
const SIZES = ['XS', 'S', 'M', 'L', 'XL']
// The product's rule in short: start from their usual size; a tight fit means the next size up (between sizes, round up)
function recommend(a: Record<string, string>) {
  if (!a.size) return null
  const reasons: string[] = []
  if (a.shoulders === 'snug') reasons.push('Snug across the shoulders')
  if (a.hem === 'up') reasons.push('Hem rides up when reaching')
  const i = Math.min(SIZES.length - 1, SIZES.indexOf(a.size) + (reasons.length ? 1 : 0))
  return { size: SIZES[i], reasons }
}
const JORDAN: Record<string, string> = { size: 'S', brand: 'ua', shoulders: 'snug', hem: 'up', height: 'b' }

function Athlete() {
  const stage = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const scale = useScale(stage)
  const [view, setView] = useState<'sms' | 'form' | 'result'>('sms')
  const [ans, setAns] = useState<Record<string, string>>({})
  const [picked, setPicked] = useState<string | null>(null)
  const finger = useFinger(screen, scale)
  const answered = QS.filter(q => ans[q.id]).length
  const complete = answered === QS.length
  const live = answered >= 3 ? recommend(ans) : null
  const rec = recommend(ans)

  const reset = () => {
    setView('sms'); setAns({}); setPicked(null); finger.hide()
    screen.current?.querySelector('.fc-scroll')?.scrollTo({ top: 0 })
  }
  const { manual, takeOver, replay } = useAutoplay(stage, async t => {
    await sleep(900, t)
    await finger.tap('letsgo', t, () => setView('form'))
    await sleep(500, t)
    for (const q of QS) {
      await finger.tap(`${q.id}:${JORDAN[q.id]}`, t, () => setAns(a => ({ ...a, [q.id]: JORDAN[q.id] })))
      await sleep(q.id === 'shoulders' ? 600 : 220, t)
    }
    await sleep(400, t)
    await finger.tap('submit', t, () => setView('result'))
    finger.hide()
    await sleep(4200, t)
  }, reset)

  const size = picked ?? rec?.size ?? 'M'
  return (
    <div className="fcd-stage" ref={stage}>
      <Phone scale={scale} screen={screen} onPointerDown={takeOver}>
        <Status />
        {view === 'sms' && (
          <div className="fc-sms fc-in">
            <div className="fc-sms-head">
              <span className="fc-sms-back">‹</span>
              <div className="fc-sms-who"><span className="fc-sms-av"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 19 13 4l2 7 5 1-14 7Z" fill="#c8102e" /></svg></span>BSN Sports ›</div>
            </div>
            <div className="fc-sms-body">
              <div className="fc-sms-meta">Text Message · RCS<br /><b>Today</b> 6:03 PM</div>
              <div className="fc-bubble">Hey Jordan! 👋 Coach Newman needs your Fall 2026 jersey size. <u>fitcheck.team/r/jordan-x2p</u></div>
              <div className="fc-bubble fc-card-bubble">
                <div className="fc-card-red"><b>Jordan's Fall 2026 fit check</b><span>5 questions · due 12/10</span></div>
                <div className="fc-card-foot"><b>Fit Check from Coach Newman</b><span>fitcheck.team</span></div>
              </div>
              <div className="fc-bubble">Just 5 quick taps to nail your size. 7 teammates already did! Ready?</div>
              <div className="fc-qr">
                <button type="button" data-t="letsgo" onClick={() => setView('form')}>Let's go</button>
                <button type="button" tabIndex={-1}>Remind me later</button>
              </div>
            </div>
          </div>
        )}
        {view === 'form' && (
          <div className="fc-app fc-in">
            <Url path="/r/jordan-x2p" />
            <div className="fc-scroll">
              <div>
                <h3 className="fc-h1">Hey Jordan, lock in your fit</h3>
                <p className="fc-lede">The whole team does this, even if you know your size. Jerseys fit differently by brand. About a minute.</p>
              </div>
              {QS.map((q, i) => (
                <div className="fc-q" key={q.id}>
                  <div className="fc-ql"><span className="fc-qn">0{i + 1}</span>{q.label}</div>
                  <div className="fc-chips" role="group" aria-label={q.label}>
                    {q.options.map(o => (
                      <button key={o.v} type="button" data-t={`${q.id}:${o.v}`} className={`fc-chip${o.wide ? ' wide' : ''}`} aria-pressed={ans[q.id] === o.v}
                        onClick={() => setAns(a => ({ ...a, [q.id]: o.v }))}>{o.l}</button>
                    ))}
                  </div>
                </div>
              ))}
              <div className={`fc-suggest${live ? '' : ' empty'}`} aria-live="polite">
                <div className="fc-suggest-size">{live ? live.size : '?'}</div>
                <div className="fc-suggest-text">
                  {live
                    ? <><b>Looking like Women's {live.size}.</b> {live.reasons[0] ? `${live.reasons[0]}, so we went with the safer size.` : 'Between sizes, we round up.'}</>
                    : <>Answer {3 - answered} more and we'll suggest a size.</>}
                </div>
              </div>
            </div>
            <div className="fc-foot">
              <button type="button" className="fc-btn" data-t="submit" disabled={!complete} onClick={() => setView('result')}>
                {complete ? 'Submit' : `Submit · ${answered} of ${QS.length}`}
              </button>
            </div>
          </div>
        )}
        {view === 'result' && (
          <div className="fc-app fc-in">
            <Url path="/r/jordan-x2p/done" />
            <div className="fc-scroll fc-result">
              <div className="fc-result-hero">
                <div className="fc-jersey-wrap" aria-hidden>
                  <span className="fc-spark s1" /><span className="fc-spark s2" /><span className="fc-spark s3" /><span className="fc-spark s4" /><span className="fc-spark s5" />
                  <svg className="fc-jersey" viewBox="0 0 160 176" width="148" height="163">
                    <path className="fc-jersey-body" d="M48 6 C54 22 66 30 80 30 C94 30 106 22 112 6 L130 10 C128 34 132 50 146 60 L146 168 C146 172 143 174 139 174 L21 174 C17 174 14 172 14 168 L14 60 C28 50 32 34 30 10 Z" />
                    <path className="fc-jersey-trim" d="M48 6 C54 22 66 30 80 30 C94 30 106 22 112 6" />
                    <path className="fc-jersey-trim" d="M30 10 C32 34 28 50 14 60 M130 10 C128 34 132 50 146 60" />
                    <text x="80" y="62" className="fc-jersey-team">EAGLES</text>
                    <text key={size} x="80" y="132" className="fc-jersey-size">{size}</text>
                  </svg>
                  <span className="fc-jersey-badge"><Check size={13} width={2.2} /></span>
                </div>
                <div className="fc-result-big" key={size}>Women's {size}</div>
                <div className="fc-result-sent"><i><Check size={9} width={2.4} /></i>Sent to Coach Newman</div>
                {picked && picked !== rec?.size
                  ? <p className="fc-result-why">Got it. We'll ask Coach Newman to double-check, since your answers pointed to {rec?.size}.</p>
                  : <div className="fc-reasons">{rec?.reasons.map(r => <span key={r}>↑ {r}</span>)}</div>}
              </div>
              <div className="fc-pick-card">
                <div className="fc-pick-head"><b>Not quite right? Tap your size.</b></div>
                <div className="fc-pick-row">
                  {SIZES.map(s => (
                    <button key={s} type="button" className={`fc-pick${s === size ? ' on' : ''}`} onClick={() => setPicked(s === rec?.size ? null : s)}>
                      {s}{s === rec?.size && <small>Our pick</small>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="fc-foot">
              <button type="button" className="fc-btn">Done</button>
              <button type="button" className="fc-lnk" onClick={() => { setView('form'); setPicked(null) }}>Change my answers</button>
            </div>
          </div>
        )}
        {finger.node}
      </Phone>
      {manual
        ? <button type="button" className="fcd-replay" onClick={() => { reset(); replay() }}>Replay</button>
        : <span className="fcd-hint" aria-hidden>Tap the phone to try it</span>}
    </div>
  )
}

// ── coach: the roster updates → Jordan needs a look → order the suggested size ──────────────

type Row = { id: string; av: string; name: string; num: number; sub: string; state: 'waiting' | 'review' | 'ready' }
const ROWS: Row[] = [
  { id: 'jordan', av: 'JL', name: 'Jordan Lee', num: 4, sub: '3 of 5 answered', state: 'waiting' },
  { id: 'mia', av: 'MT', name: 'Mia Torres', num: 3, sub: 'Not opened · 1 day ago', state: 'waiting' },
  { id: 'dana', av: 'DO', name: 'Dana Ortiz', num: 11, sub: 'Not opened · 1 day ago', state: 'waiting' },
  { id: 'kayla', av: 'KB', name: 'Kayla Brooks', num: 12, sub: '3 of 5 answered', state: 'waiting' },
]

function Coach() {
  const stage = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const scale = useScale(stage)
  const [view, setView] = useState<'dash' | 'player'>('dash')
  const [jordan, setJordan] = useState<'waiting' | 'review' | 'ordered'>('waiting')
  const [notice, setNotice] = useState(false)
  const finger = useFinger(screen, scale)

  const ready = 7 + (jordan === 'ordered' ? 1 : 0)
  const review = jordan === 'review' ? 1 : 0
  const waiting = 12 - ready - review
  const rows = ROWS.map(r => r.id === 'jordan'
    ? { ...r, state: (jordan === 'waiting' ? 'waiting' : jordan === 'review' ? 'review' : 'ready') as Row['state'], sub: jordan === 'waiting' ? r.sub : jordan === 'review' ? 'Asked for S · answers point to M' : 'Ordering M' }
    : r)

  const reset = () => { setView('dash'); setJordan('waiting'); setNotice(false); finger.hide() }
  const { manual, takeOver, replay } = useAutoplay(stage, async t => {
    await sleep(1600, t)
    setNotice(true)
    await sleep(900, t)
    setJordan('review')
    await sleep(1800, t)
    setNotice(false)
    await finger.tap('row:jordan', t, () => setView('player'))
    finger.hide()
    await sleep(2600, t)
    await finger.tap('order', t, () => setJordan('ordered'))
    await sleep(1200, t)
    finger.hide()
    await finger.tap('back', t, () => setView('dash'))
    finger.hide()
    await sleep(3200, t)
  }, reset)

  return (
    <div className="fcd-stage" ref={stage}>
      <Phone scale={scale} screen={screen} onPointerDown={takeOver}>
        <Status />
        <div className={`fc-notice${notice ? ' on' : ''}`} aria-live="polite">
          <span className="fc-notice-av">JL</span>
          <div><b>Jordan Lee submitted</b><span>Picked S · answers point to M</span></div>
        </div>
        {view === 'dash' && (
          <div className="fc-app fc-in">
            <Url path="/coach" />
            <div className="fc-scroll">
              <div>
                <h3 className="fc-h1">Fall 2026 uniforms</h3>
                <div className="fc-due"><i />Order due Dec 10 · 4 days left</div>
              </div>
              <div className="fc-progress">
                <div className="fc-progress-top">
                  <div><span className="fc-progress-num">{ready + review}<span>/12</span></span> <span className="fc-progress-cap">fit checks in</span></div>
                  <span className="fc-notify">Notify {waiting}</span>
                </div>
                <div className="fc-bar">
                  <div style={{ flex: ready, background: '#fff' }} />
                  <div style={{ flex: review, background: 'var(--fc-amber)' }} />
                  <div style={{ flex: waiting, background: '#3a3c41' }} />
                </div>
                <div className="fc-legend">
                  <span><i style={{ background: '#fff' }} />{ready} ready</span>
                  {review > 0 && <span><i style={{ background: 'var(--fc-amber)' }} />{review} need a look</span>}
                  <span><i style={{ background: '#6b7079' }} />{waiting} waiting</span>
                </div>
              </div>
              <div className="fc-seg">
                <span className="on">All <em>12</em></span><span>Review <em>{review}</em></span><span>Waiting <em>{waiting}</em></span><span>Ready <em>{ready}</em></span>
              </div>
              <div className="fc-roster">
                {rows.map(r => (
                  <button key={r.id + r.state} type="button" data-t={`row:${r.id}`} className={`fc-prow${r.state === 'review' ? ' flag' : ''}`}
                    onClick={() => r.id === 'jordan' && setView('player')}>
                    <span className="fc-av">{r.av}</span>
                    <span className="fc-pinfo"><span className="fc-pname">{r.name} <span>#{r.num}</span></span><span className="fc-psub">{r.sub}</span></span>
                    {r.state === 'review' ? <span className="fc-pill amber">Review</span> : r.state === 'ready' ? <span className="fc-pill ink">M</span> : <span className="fc-pill">Notify</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {view === 'player' && (
          <div className="fc-app fc-in fc-push">
            <Url path="/coach/p/jordan" />
            <div className="fc-scroll">
              <div>
                <button type="button" className="fc-back" data-t="back" onClick={() => setView('dash')}><i>‹</i>Roster</button>
                <div className="fc-player-head"><h3 className="fc-h1">Jordan Lee</h3><span>#4 · Women's · 17</span></div>
              </div>
              <div className="fc-card">
                <div className="fc-row-gap">
                  {jordan === 'ordered' ? <span className="fc-pill ink">Ordering M</span> : <span className="fc-pill amber">Needs a look</span>}
                  <span className="fc-muted">Submitted just now</span>
                </div>
                <div className="fc-compare">
                  <div className="was"><small>Jordan picked</small><b>S</b></div>
                  <svg width="36" height="20" viewBox="0 0 36 20" aria-hidden><path d="M4 10h26M24 4l6 6-6 6" stroke="#111316" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <div className="now"><small>{jordan === 'ordered' ? 'Ordering' : 'We suggest'}</small><b>M</b></div>
                </div>
                <div className="fc-why">Snug across the shoulders. Hem rides up when reaching. Between sizes, we round up.</div>
                <div className="fc-asked">Jordan asked for S instead.</div>
              </div>
              <div className="fc-card fc-kvs">
                <div className="fc-card-label">Jordan's answers</div>
                <div className="fc-kv"><span>Your usual size in athletic tops</span><span>S</span></div>
                <div className="fc-kv"><span>In that size, which brand?</span><span>Under Armour</span></div>
                <div className="fc-kv"><span>Across the shoulders</span><span>Snug</span></div>
              </div>
            </div>
            <div className="fc-foot">
              <button type="button" className={`fc-btn${jordan === 'ordered' ? ' done' : ''}`} data-t="order" onClick={() => setJordan('ordered')}>
                {jordan === 'ordered' ? <><Check size={14} width={2} /> Ordering M</> : 'Order M'}
              </button>
              <div className="fc-two"><button type="button" className="fc-btn2">Keep S</button><button type="button" className="fc-btn2">Message Jordan</button></div>
            </div>
          </div>
        )}
        {finger.node}
      </Phone>
      {manual
        ? <button type="button" className="fcd-replay" onClick={() => { reset(); replay() }}>Replay</button>
        : <span className="fcd-hint" aria-hidden>Tap the phone to try it</span>}
    </div>
  )
}

export default function FitCheckDemo({ which }: { which: Which }) {
  return which === 'athlete' ? <Athlete /> : <Coach />
}
