import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { FileText } from 'lucide-react'
import './look.css'
import './rules.css'

// Every rule changed at least once. One small Mesa screen (sample data only), redrawn at each version of four rules,
// with the date, the rule as the doc wrote it, and why it changed (Chris's words as typed, or the commit's). Values
// are from the brand doc's history (docs/reference/brand/mesa-design-system.md, 19–30 Nov), the web app's tokens.css and
// MESA-DESIGN.md (11 Dec). While on screen it steps through them; touching it stops the tour.
type Look = { ground: string; panelLine: string; shadow: string; lift: string; glass?: boolean; rs: number; rc: number; rk: number; inner: string; mono: boolean; hover?: boolean }
type Version = { date: string; rule: string; why: string; quote?: boolean; cut?: boolean; set: Partial<Look> }
type Rule = { id: string; name: string; versions: Version[] }

const BASE: Look = { ground: '#ECECED', panelLine: 'transparent', shadow: '0 1px 2px rgb(0 0 0 / 4%), 0 6px 20px -8px rgb(0 0 0 / 9%)', lift: '0px', rs: 3, rc: 6, rk: 10, inner: 'max(calc(var(--rk) - 4px), calc(var(--rk) / 2))', mono: false }
const FLAT = { shadow: 'none', panelLine: '#E4E4E7' }

const RULES: Rule[] = [
  { id: 'ground', name: 'Ground', versions: [
    { date: '19 Nov', rule: 'White is the only ground.', why: "The first doc, written for the landing page's demo shots. Everything sat flat on white.", set: { ground: '#FFFFFF', ...FLAT } },
    { date: '23 Nov', rule: 'One warm ground, white on top.', why: 'looks super flat right now and not anything close to premium', quote: true, set: { ground: '#FAF8F6' } },
    { date: '8 Dec', rule: 'Neutral greys. The cream and sand are gone.', why: 'match the new grey since were killing the weird creme sand color', quote: true, set: { ground: '#F7F7F8' } },
    { date: '8 Dec', rule: '#ECECED, a clearer mid grey.', why: 'ECECED try this grey', quote: true, set: {} },
  ] },
  { id: 'lift', name: 'Cards', versions: [
    { date: '19 Nov', rule: 'Flat. A shadow only on something that floats.', why: 'The first doc kept cards in the page flat, edged with a line. Only menus and popovers cast a shadow.', set: { ...FLAT } },
    { date: '23 Nov', rule: 'Frosted glass. Tried, then cut the same night.', why: 'Try glass … Back to flat', quote: true, cut: true, set: { glass: true, shadow: 'none', panelLine: 'rgb(255 255 255 / 60%)' } },
    { date: '23 Nov', rule: 'Flat fills, one soft lift.', why: 'i want them to at least have drop shadow', quote: true, set: {} },
    { date: '11 Dec', rule: 'A clickable card rises 2 px with a deeper shadow.', why: 'My pick the night the system was rebuilt. Before it, cards rose 0, 1 or 4 px depending on the screen.', set: { hover: true, lift: '-2px' } },
  ] },
  { id: 'corners', name: 'Corners', versions: [
    { date: '19 Nov', rule: 'Two radii. 4 px on controls, 6 px on containers.', why: "The first doc's numbers, from 19 November.", set: { rs: 2, rc: 4, rk: 6, inner: 'var(--rk)' } },
    { date: '25 Nov', rule: 'Three corners, 3 / 6 / 10 px. Never a pill.', why: 'too brutalist … round corners a bit more … avoid pills', quote: true, set: { inner: 'var(--rk)' } },
    { date: '30 Nov', rule: 'Nested corners are concentric: the outer radius less the gap, never under half.', why: "corners shouldn't have the big gap", quote: true, set: {} },
  ] },
  { id: 'numbers', name: 'Numbers', versions: [
    { date: '19 Nov', rule: 'A mono face for values that must be read exactly.', why: 'Geist Mono, for decimal interests like 0.01875000.', set: { mono: true } },
    { date: '24 Nov', rule: 'Mesa has two faces. The mono is gone.', why: 'ai actually ruined how i see mono text now. Gone from the doc, but still shipping in the app.', quote: true, set: { mono: true } },
    { date: '7 Dec', rule: 'Numbers in the text face, tabular figures. The guard fails font-mono.', why: 'the mono numbers are so ugly', quote: true, set: {} },
  ] },
]

export default function RulesDemo() {
  const [rule, setRule] = useState(0)
  const [step, setStep] = useState(0)
  const [manual, setManual] = useState(false)
  const [visible, setVisible] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])
  // The tour: each version of each rule in turn, then the next rule
  useEffect(() => {
    if (manual || !visible || reduced) return
    const id = setTimeout(() => {
      if (step < RULES[rule].versions.length - 1) setStep(step + 1)
      else { setRule((rule + 1) % RULES.length); setStep(0) }
    }, step === RULES[rule].versions.length - 1 ? 3400 : 2600)
    return () => clearTimeout(id)
  }, [rule, step, manual, visible, reduced])

  const r = RULES[rule]
  const v = r.versions[step]
  const look: Look = { ...BASE, ...v.set }
  const vars = { '--g': look.ground, '--pl': look.panelLine, '--sh': look.shadow, '--lift': look.lift, '--rs': `${look.rs}px`, '--rc': `${look.rc}px`, '--rk': `${look.rk}px`, '--inner': look.inner } as CSSProperties
  const pickRule = (i: number) => { setManual(true); setRule(i); setStep(RULES[i].versions.length - 1) }
  const pickStep = (i: number) => { setManual(true); setStep(i) }

  return (
    <div ref={root} className="mesa-look rd" onPointerDown={e => { if (e.isTrusted) setManual(true) }}>
      <div className="ss-stage rd-plate">
        <div className="rd-tabs" role="tablist" aria-label="Rule">
          {RULES.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === rule} onClick={() => pickRule(i)}>{x.name}</button>)}
        </div>
        <div className="rd-body">
          {/* The screen, redrawn with this version's values */}
          <div className="rd-screen" style={vars} data-glass={look.glass || undefined} data-mono={look.mono || undefined} data-hover={look.hover || undefined} aria-hidden>
            <div className="rd-blob" />
            <div className="rd-panel">
              <div className="rd-top"><b>Mesa 15 Unit 1H</b><span className="rd-chip">3 documents</span></div>
              <div className="rd-card">
                <span className="rd-ico"><FileText size={15} strokeWidth={1.75} /></span>
                <span><b>Division order</b><small>Hale Operating · Page 1</small></span>
              </div>
              <div className="rd-row"><span>Net revenue interest</span><b className="rd-num">0.01875000</b></div>
              <div className="rd-row"><span>Royalty owner</span><b>Redbed Minerals</b></div>
              <div className="rd-ask"><span>Ask about this unit…</span><button type="button" tabIndex={-1}>Ask Mesa</button></div>
            </div>
          </div>
          {/* The history of this rule */}
          <ol className="rd-steps">
            {r.versions.map((x, i) => (
              <li key={i}>
                <button type="button" aria-current={i === step || undefined} data-past={i < step || undefined} onClick={() => pickStep(i)}>
                  <span className="rd-date">{x.date}{x.cut && <em>cut</em>}</span>
                  <span className="rd-rule">{x.rule}</span>
                  <span className={`rd-why${x.quote ? ' is-quote' : ''}`}>{x.quote ? `“${x.why}”` : x.why}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
