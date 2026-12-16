import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { RULES } from './guardRules'
import './loop.css'

// The loop that keeps Mesa's design system current, as it runs today, shown with one real call: the ground grey.
// Every value is real: Chris's message and the commit (d068cdce, 8 Dec 2026: --mesa-ground #F7F7F8 → #ECECED), the
// standing instruction he gave the AI on 23 Nov, the doc's row for the token, the 34 places in 23 files that read it on
// the app's main branch (14 Dec), the guard's own patterns (guardRules.ts) and the baseline as committed on 11 Dec.
// While on screen it plays one step after another and starts again; picking a step stops the tour.
const OLD = '#F7F7F8'
const NEW = '#ECECED'

const STEPS = [
  { title: 'Decide', sub: 'On a real screen' },
  { title: 'Write it in', sub: 'Into tokens.css' },
  { title: 'It spreads', sub: 'One token, 23 files' },
  { title: 'Guard holds', sub: 'New code can\'t drift' },
  { title: 'Grandfathered', sub: 'Only goes down' },
]
const DWELL = [6200, 7400, 6400, 7600, 7800]

// A sample of the 23 files that read the ground token on main (14 Dec)
const READERS = ['app/Shell.tsx', 'screens/Settings.tsx', 'screens/SidePanel.tsx', 'screens/settings/Usage.tsx', 'ui/ComparePanel.tsx', 'visuals/MesaDocEditor.tsx']
const TILES = READERS.slice(0, 4)

const BAD = '<aside className="bg-[#F7F7F8] rounded-[12px]">'
const GOOD = '<aside className="bg-ground rounded-container">'
const CHECKED = ['raw-colour', 'off-scale-radius']

// designGuard.baseline.json, 11 Dec: the five biggest rules, and the total
const BASE = [
  { id: 'raw-colour', n: 672 },
  { id: 'off-scale-text', n: 410 },
  { id: 'tiny-text', n: 278 },
  { id: 'off-scale-radius', n: 252 },
  { id: 'mono', n: 90 },
]

// A small Mesa screen: the grey frame with the sidebar on it, and the white work panel. `ground` is --mesa-ground
function Screen({ ground, rogue, old, label }: { ground: string; rogue?: 'bad' | 'good'; old?: boolean; label?: string }) {
  return (
    <div className="lp-screen" style={{ '--g': ground } as CSSProperties}>
      <div className="lp-side" aria-hidden>
        <i className="lp-mark" />
        {[0, 1, 2, 3, 4].map(i => <i key={i} className="lp-row" data-on={i === 1 || undefined} />)}
      </div>
      <div className="lp-panel" aria-hidden>
        <i className="lp-h" />
        <div className="lp-cards">
          <i data-old={old || undefined}>{old && <b>11 Dec · left as is</b>}</i>
          <i />
          {rogue ? <i className="lp-rogue" data-state={rogue}><b>{rogue === 'bad' ? 'NewScreen.tsx' : 'NewScreen.tsx ✓'}</b></i> : <i />}
        </div>
        <div className="lp-box"><i className="lp-send" /></div>
      </div>
      {label && <span key={label} className="lp-tag">{label}</span>}
    </div>
  )
}

const Msg = ({ when, children }: { when: string; children: ReactNode }) => (
  <div className="lp-msg"><span className="lp-who">Chris <em>{when}</em></span><p>{children}</p></div>
)
const Swatch = ({ c }: { c: string }) => <i className="lp-sw" style={{ background: c }} />

export default function LoopDemo() {
  const [step, setStep] = useState(0)
  // The beat belongs to the step it was set for, so a step always starts on its first beat (never a frame of the last)
  const [beat, setBeat] = useState({ s: 0, p: 0 })
  // The step being left: drawn as it last looked, under the new one, while the new one fades in over it
  const [leaving, setLeaving] = useState<{ s: number; p: number } | null>(null)
  const [manual, setManual] = useState(false)
  const [visible, setVisible] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const phase = reduced ? 2 : beat.s === step ? beat.p : 0
  const now = useRef({ step, phase })
  now.current = { step, phase }
  const go = (n: number) => {
    const { step: s, phase: p } = now.current
    if (n === s) return
    setLeaving({ s, p })
    setStep(n)
  }
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(() => setLeaving(null), 750)
    return () => clearTimeout(t)
  }, [leaving])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])

  // Each step plays in three beats (what was, the change, what follows); reduced motion shows the last beat
  useEffect(() => {
    if (reduced) return
    const a = setTimeout(() => setBeat({ s: step, p: 1 }), 1100)
    const b = setTimeout(() => setBeat({ s: step, p: 2 }), 2900)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [step, reduced])

  // On to the next step, and from the last back to the first: it's a loop
  useEffect(() => {
    if (manual || !visible || reduced) return
    const id = setTimeout(() => go((step + 1) % STEPS.length), DWELL[step])
    return () => clearTimeout(id)
  }, [step, manual, visible, reduced])

  const pick = (i: number) => { setManual(true); go(i) }
  const replay = () => { setManual(false); go(0) }

  // One highlight that slides from step to step. On a phone the current step also widens (flex-grow eases), so the
  // highlight follows it frame by frame until it settles
  const rail = useRef<HTMLOListElement>(null)
  const pill = useRef<HTMLLIElement>(null)
  useLayoutEffect(() => {
    const r = rail.current, p = pill.current
    if (!r || !p) return
    const place = () => {
      const b = r.querySelector<HTMLElement>('button[aria-current]')
      if (!b) return
      const rr = r.getBoundingClientRect(), br = b.getBoundingClientRect()
      p.style.width = `${br.width}px`
      p.style.height = `${br.height}px`
      p.style.transform = `translate(${br.left - rr.left}px, ${br.top - rr.top}px)`
    }
    place()
    let raf = 0
    const until = performance.now() + 700
    const follow = () => { place(); if (performance.now() < until) raf = requestAnimationFrame(follow) }
    raf = requestAnimationFrame(follow)
    const ro = new ResizeObserver(place)
    ro.observe(r)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [step])

  // One step's screen and file at one beat. Every step is drawn, stacked in one place, and only the current one is
  // shown, so the demo is always as tall as its tallest step and the page under it never moves
  const render = (step: number, phase: number) => {
  const line = step === 3 && phase >= 2 ? GOOD : BAD
  const checks = RULES.filter(r => CHECKED.includes(r.id)).map(r => ({ id: r.id, hits: [...new Set(r.find(line))] }))
  const failing = checks.filter(c => c.hits.length).length

  let visual: ReactNode
  let file = ''
  let body: ReactNode
  if (step === 0) {
    file = 'Chat · 8 December'
    visual = <Screen ground={phase >= 1 ? NEW : OLD} label={phase >= 1 ? '#ECECED' : '#F7F7F8'} />
    body = <>
      <Msg when="8 Dec">ECECED try this grey</Msg>
      <p className="lp-in" data-on={phase >= 1 || undefined}><span className="lp-dim">--mesa-ground</span> <Swatch c={OLD} />#F7F7F8 → <Swatch c={NEW} />#ECECED</p>
      <div className="lp-in" data-on={phase >= 2 || undefined}>
        <p><span className="lp-ps">web %</span>git commit</p>
        <p>d068cdce · style(web): ground grey #ECECED</p>
        <p className="lp-dim"># The sidebar and the frame around the work panel are a clearer mid grey, so the white panel stands out.</p>
        <p className="lp-dim">1 file changed · tokens.css</p>
      </div>
    </>
  } else if (step === 1) {
    file = 'tokens.css · MESA-DESIGN.md'
    visual = <Screen ground={NEW} label="1 line changed" />
    body = <>
      <Msg when="23 Nov">when i keep design choices at the end of the night just put them in the design system doc</Msg>
      <div className="lp-in" data-on={phase >= 1 || undefined}>
        <p className="lp-file">tokens.css</p>
        <p className="lp-dim">{'\u00a0\u00a0'}/* Ground and lines */</p>
        <p className="lp-del">-  --mesa-ground: #F7F7F8;</p>
        <p className="lp-add">+  --mesa-ground: #ECECED;</p>
        <p className="lp-dim">{'\u00a0\u00a0'}--mesa-white: #FFFFFF;</p>
      </div>
      <div className="lp-in" data-on={phase >= 2 || undefined}>
        <p className="lp-file">MESA-DESIGN.md · Colour</p>
        <p>| Frame | --mesa-ground | #ECECED | The grey around the app's panels |</p>
        <p className="lp-dim"># The code is still the truth: change tokens.css first, then the Figma variable of the same name.</p>
      </div>
    </>
  } else if (step === 2) {
    file = 'index.css'
    visual = (
      <div className="lp-tiles">
        {TILES.map((f, i) => (
          <div key={f} className="lp-tile" style={{ '--d': `${i * 260}ms` } as CSSProperties}>
            <Screen ground={phase >= 1 ? NEW : OLD} />
            <span>{f}</span>
          </div>
        ))}
      </div>
    )
    body = <>
      <p>--color-ground: var(--mesa-ground);</p>
      <p className="lp-dim"># bg-ground, anywhere in the app, reads the token</p>
      <p className="lp-in lp-count" data-on={phase >= 1 || undefined}><b>34</b> places in <b>23</b> files read it</p>
      <ul className="lp-files">
        {READERS.map((f, i) => <li key={f} className="lp-in" data-on={phase >= 2 || undefined} style={{ '--d': `${i * 90}ms` } as CSSProperties}><span className="lp-good">✓</span> {f}</li>)}
        <li className="lp-in lp-dim" data-on={phase >= 2 || undefined} style={{ '--d': '560ms' } as CSSProperties}>and 17 more</li>
      </ul>
    </>
  } else if (step === 3) {
    file = 'Shell · apps/web'
    visual = <Screen ground={NEW} rogue={phase >= 2 ? 'good' : 'bad'} />
    body = <>
      <p><span className="lp-ps">web %</span>cat NewScreen.tsx</p>
      <p className="lp-code-line" key={line}>{line}</p>
      <p><span className="lp-ps">web %</span>npm test -- designGuard</p>
      {checks.map(c => (
        <p key={c.id} className="lp-check" data-fail={c.hits.length > 0 || undefined}>
          <span className={c.hits.length ? 'lp-bad' : 'lp-good'}>{c.hits.length ? '×' : '✓'}</span> no new: {c.id}
          {c.hits.length > 0 && <span className="lp-dim"> NewScreen.tsx: {c.hits.length} (allowed 0) e.g. {c.hits[0]}</span>}
        </p>
      ))}
      <p className="lp-sum">{failing ? <span className="lp-bad">{failing} failed</span> : <span className="lp-good">passed</span>}<span className="lp-dim">{failing ? ' · fix it with the tokens' : ' · new code follows the system'}</span></p>
    </>
  } else {
    file = 'designGuard.baseline.json'
    visual = <Screen ground={NEW} old label="Old screens stay as they are" />
    body = <>
      <ul className="lp-bars">
        {BASE.map(b => (
          <li key={b.id}><span>{b.id}</span><i style={{ '--w': `${(b.n / BASE[0].n) * 100}%` } as CSSProperties} /><b>{b.n}</b></li>
        ))}
      </ul>
      <p className="lp-total"><b>1,897</b> <span className="lp-dim">old breaks across 108 files, as of 11 Dec</span></p>
      <p className="lp-in" data-on={phase >= 1 || undefined}><span className="lp-good">↓</span> A file may never go above its number. A new file starts at 0.</p>
      <p className="lp-in" data-on={phase >= 2 || undefined}><span className="lp-warn">!</span> Raising one is Chris's call, in its own commit, with the reason.</p>
    </>
  }
  return { visual, file, body }
  }

  return (
    <div ref={root} className="lp">
      <ol ref={rail} className="lp-rail" aria-label="The loop">
        <li ref={pill} className="lp-pill" aria-hidden />
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button type="button" aria-current={i === step ? 'step' : undefined} data-past={i < step || undefined} onClick={() => pick(i)}>
              <span className="lp-n">{i + 1}</span>
              <span className="lp-t"><b>{s.title}</b><span>{s.sub}</span></span>
              {i === step && !manual && visible && !reduced && <i className="lp-prog" style={{ animationDuration: `${DWELL[i]}ms` }} />}
            </button>
          </li>
        ))}
        <li className="lp-back" aria-hidden><svg viewBox="0 0 20 20"><path d="M15.5 7.5A6.5 6.5 0 1 0 16 12" /><path d="M16 3.5v4.2h-4.2" /></svg></li>
      </ol>
      <div className="lp-stage" data-to={step}>
        {STEPS.map((_, i) => {
          const on = i === step
          const out = !on && leaving?.s === i
          // the step being left keeps the beat it was on; the rest wait on their first beat, which is also their
          // tallest (the guard's step before its fix), so they hold the room and start clean when they come on
          const c = render(i, on ? phase : out ? leaving!.p : 0)
          return (
            <div key={i} className="lp-layer" data-on={on || undefined} data-out={out || undefined} aria-hidden={!on || undefined} inert={!on || undefined}>
              <div className="lp-visual">{c.visual}</div>
              <div className="lp-pane">
                <p className="lp-pane-head">{c.file}</p>
                <div className="lp-pane-body" aria-live={on && manual ? 'polite' : undefined}>{c.body}</div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="lp-foot">
        <span>Step {step + 1} of {STEPS.length}{manual ? '' : visible && !reduced ? ' · then it starts again' : ''}</span>
        <button type="button" onClick={replay}>Replay</button>
      </div>
    </div>
  )
}
