import { useEffect, useRef, useState } from 'react'
import './look.css'
import './process.css'

// One Mesa answer card, drawn the way it went: each step changes one thing, in the order the calls were made, and the
// caption says what changed and why (quotes are Chris's own words from the work log). Steps through while on screen;
// pick any step to stop there. The structure follows Benji Taylor's stepped figures on benji.org/stageshow.
const STEPS = [
  { name: 'Sketch', say: 'Low fidelity first: the answer, the number and where it came from, before any colour.' },
  { name: 'Glass', say: 'A frosted glass card over colour. My call: “Back to flat.”' },
  { name: 'Sand', say: 'Flat, but on the warm sand of the first brand. “Feels tacky.”' },
  { name: 'Neutral', say: 'Neutral greys, a white card, a hairline edge and a tight shadow. The numbers were still in a mono face: “so ugly.”' },
  { name: 'Type', say: 'One typeface with even-width digits, and “Page 3”, never “p.3”. No shorthand.' },
  { name: 'Proof', say: 'The answer first, the proof one click behind it: the claim is lit, and its page opens with the same words.' },
]
const HOLD = 2900

export default function ProcessDemo() {
  const [step, setStep] = useState(0)
  const [manual, setManual] = useState(false)
  const [visible, setVisible] = useState(false)
  const [run, setRun] = useState(0)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.45 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (manual || !visible) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setStep(STEPS.length - 1); return }
    const id = window.setTimeout(() => setStep(s => (s + 1) % STEPS.length), step === STEPS.length - 1 ? HOLD + 1600 : HOLD)
    return () => clearTimeout(id)
  }, [step, manual, visible, run])

  const go = (i: number) => { setManual(true); setStep(i) }
  const replay = () => { setManual(false); setStep(0); setRun(r => r + 1) }

  return (
    <div ref={root} className="mesa-look pr">
      <div className="ss-stage pr-plate" data-step={step}>
        <div className="pr-orbs" aria-hidden />
        <div className="pr-card">
          <div className="pr-read"><span className="pr-logo" aria-hidden /><span className="pr-t">Read 2 documents, 4 pages</span><span className="pr-caret" aria-hidden>›</span></div>
          <p className="pr-lead"><span className="pr-t">One-fifth royalty, and yes, it has a Pugh clause.</span></p>
          <p className="pr-p">
            <span className="pr-t">The lease pays </span>
            <mark className="pr-mark"><span className="pr-t">one-fifth (1/5)</span><span className="pr-num">1</span></mark>
            <span className="pr-t"> of the oil and gas produced and saved.</span>
          </p>
          <div className="pr-value"><span className="pr-t">Hale lease, royalty decimal</span><span className="pr-digits">0.02500000</span></div>
          <div className="pr-source">
            <span className="pr-pdf">PDF</span><span className="pr-t">Lease · Redbed to Hale</span>
            <span className="pr-page"><span className="pr-p3">p.3</span><span className="pr-page3">Page 3</span></span>
          </div>
          <div className="pr-proof"><div>
            <span className="pr-proof-label">Page 3</span>
            <p>5. Royalties. Lessee shall pay Lessor as royalty <mark><span className="pr-num">1</span>one-fifth (1/5) of the oil and gas produced and saved</mark> from the leased premises.</p>
          </div></div>
        </div>
      </div>
      <ol className="pr-steps">
        {STEPS.map((s, i) => (
          <li key={s.name}>
            <button type="button" aria-current={i === step ? 'step' : undefined} data-done={i < step || undefined} onClick={() => go(i)}>
              <span className="pr-dot" aria-hidden>{i + 1}</span>{s.name}
            </button>
          </li>
        ))}
        {manual && <li className="pr-replay"><button type="button" onClick={replay}>Replay</button></li>}
      </ol>
      <p className="pr-say" aria-live="polite">{STEPS.map((s, i) => <span key={s.name} data-on={i === step || undefined}>{s.say}</span>)}</p>
    </div>
  )
}
