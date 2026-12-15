import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './look.css'
import './brand.css'

// The Mesa brand as it ended up, drawn from the product's own files: every value is the token of the same name in
// apps/web/src/styles/tokens.css (:root for Light, [data-theme="dark"] for Mesa's Dark), the logo paths are copied from
// apps/web/src/ui/Logo.tsx, and the rules quoted are docs/design/MESA-DESIGN.md §1, §2, §3 and §9. Type is Inter, the
// product's face; the landing page's licensed headline face (ABC Areal) is deliberately not shipped here.
const MARK = 'M54.1432 189.007L106.159 52.8241H155.109V189.007H205.442V0H72.1906L0 189.007H54.1432Z'
const WORD = [
  'M271.442 189.419V18.8272H313.852L349.114 133.19C350.226 136.526 351.258 139.941 352.211 143.435C353.164 146.93 354.117 150.424 355.07 153.919C356.023 150.424 356.976 146.93 357.929 143.435C358.882 139.941 359.835 136.526 360.788 133.19L396.289 18.8272H437.745V189.419H410.584V51.4683L367.936 189.419H340.536L298.603 50.0388V189.419H271.442Z',
  'M525.048 192.278C512.341 192.278 501.46 189.657 492.407 184.416C483.512 179.174 476.761 171.788 472.155 162.258C467.548 152.727 465.245 141.529 465.245 128.664C465.245 114.686 467.787 102.852 472.87 93.1633C477.952 83.3153 484.862 75.85 493.598 70.7672C502.334 65.6843 512.261 63.1429 523.38 63.1429C541.329 63.1429 555.386 69.0994 565.551 81.0122C575.876 92.7662 581.038 108.968 581.038 129.617C581.038 130.252 581.038 131.046 581.038 131.999C581.038 132.793 580.959 133.826 580.8 135.096H493.36C493.836 146.215 496.933 154.951 502.652 161.305C508.37 167.499 515.756 170.597 524.81 170.597C531.798 170.597 537.517 168.85 541.964 165.355C546.411 161.861 549.906 156.54 552.447 149.392L579.847 153.204C576.352 164.323 570.158 173.615 561.263 181.08C552.527 188.545 540.455 192.278 525.048 192.278ZM493.598 115.321H552.924C552.606 106.744 549.906 99.5168 544.823 93.6398C539.74 87.7628 532.751 84.8243 523.856 84.8243C515.279 84.8243 508.29 87.6834 502.89 93.4016C497.648 98.9609 494.551 106.267 493.598 115.321Z',
  'M652.152 192.278C639.286 192.278 629.041 190.293 621.417 186.322C613.952 182.351 608.392 177.347 604.739 171.312C601.086 165.276 598.544 159.081 597.115 152.727L624.038 148.915C625.309 155.269 628.088 160.511 632.377 164.64C636.665 168.77 643.654 170.835 653.343 170.835C662.238 170.835 668.512 169.326 672.166 166.308C675.978 163.131 677.884 159.637 677.884 155.825C677.884 151.854 676.693 148.915 674.31 147.009C671.927 144.944 667.321 142.959 660.491 141.053L632.615 133.667C611.648 127.949 601.165 116.83 601.165 100.311C601.165 89.9865 605.216 81.2505 613.316 74.1027C621.417 66.7962 633.648 63.1429 650.008 63.1429C664.462 63.1429 675.819 65.6843 684.079 70.7672C688.844 73.4674 692.497 76.9618 695.038 81.2505C697.739 85.5391 699.883 90.8601 701.471 97.2137L675.263 101.264C674.469 96.6577 672.245 92.6868 668.592 89.3512C665.097 85.8567 658.903 84.0301 650.008 83.8713C641.431 83.8713 635.474 85.3008 632.139 88.1599C628.803 90.8601 627.135 93.8781 627.135 97.2137C627.135 102.773 631.98 106.823 641.669 109.365L672.166 117.465C684.873 120.801 693.609 125.407 698.374 131.284C703.298 137.003 705.76 143.991 705.76 152.251C705.76 158.446 703.933 164.64 700.28 170.835C696.786 176.871 691.067 181.954 683.126 186.083C675.342 190.213 665.018 192.278 652.152 192.278Z',
  'M763.329 192.278C753.957 192.278 746.095 190.61 739.741 187.275C733.547 183.78 728.861 179.253 725.684 173.694C722.666 168.135 721.157 162.258 721.157 156.063C721.157 146.215 724.334 138.194 730.688 131.999C737.2 125.646 746.254 121.436 757.849 119.372C761.979 118.577 766.188 117.863 770.476 117.227C774.765 116.433 778.736 115.718 782.389 115.083C787.472 114.289 791.84 113.495 795.493 112.7C799.306 111.747 802.244 110.874 804.309 110.08V104.6C804.309 98.2461 802.482 93.4016 798.829 90.066C795.335 86.5715 788.425 84.8243 778.101 84.8243C768.888 84.8243 762.455 86.4921 758.802 89.8277C755.149 93.1633 752.448 98.0078 750.701 104.361L724.731 100.073C726.637 92.6074 729.496 86.1744 733.308 80.7739C737.279 75.2146 742.997 70.926 750.463 67.9081C757.928 64.7313 767.856 63.1429 780.245 63.1429C790.728 63.1429 799.782 64.2548 807.406 66.4785C815.03 68.7023 820.908 72.7526 825.037 78.6296C829.167 84.3478 831.232 92.4485 831.232 102.932V141.529C831.232 152.966 831.47 162.337 831.947 169.644C832.582 176.95 834.568 183.542 837.903 189.419H810.265C809.153 186.56 808.28 184.019 807.645 181.795C807.168 179.571 806.691 177.189 806.215 174.647C801.609 178.618 795.891 182.589 789.06 186.56C782.23 190.372 773.653 192.278 763.329 192.278ZM770.953 171.788C778.101 171.788 784.137 170.359 789.06 167.499C794.143 164.482 797.955 160.59 800.497 155.825C803.038 151.06 804.309 146.136 804.309 141.053V128.902C800.814 130.49 796.288 131.84 790.728 132.952C785.328 134.064 777.942 135.414 768.57 137.003C756.022 139.385 749.828 145.103 749.986 154.157C749.986 159.399 751.813 163.687 755.466 167.023C759.12 170.2 764.282 171.788 770.953 171.788Z',
]

type Theme = 'light' | 'dark'
// [name, token, light, dark], in the order of the doc's colour table
const SWATCHES: [string, string, string, string][] = [
  ['Ground', '--mesa-ground', '#ECECED', '#111113'],
  ['Panel', '--mesa-white', '#FFFFFF', '#18181B'],
  ['Stone', '--mesa-stone-1', '#F4F4F5', '#202024'],
  ['Line', '--mesa-line', '#E4E4E7', '#2C2C30'],
  ['Text', '--mesa-text', '#111113', '#F4F4F5'],
  ['Muted', '--mesa-text-muted', '#63636B', '#A1A1AA'],
  ['Oxide', '--mesa-oxide', '#8F4139', '#EA6A6E'],
  ['Sun', '--mesa-sun', '#F5C518', '#FACC15'],
]
const QUESTION = 'What royalty does the Hale lease pay?'
// The loop: Light at rest, the box focused while a question types, a colour copied; then the same in Mesa's Dark
type Phase = { theme: Theme; focus?: boolean; copy?: boolean; ms: number }
const LOOP: Phase[] = [
  { theme: 'light', ms: 1500 },
  { theme: 'light', focus: true, ms: 2600 },
  { theme: 'light', copy: true, ms: 1900 },
  { theme: 'dark', ms: 1700 },
  { theme: 'dark', focus: true, ms: 2600 },
  { theme: 'dark', copy: true, ms: 2100 },
]

export default function BrandDemo() {
  const root = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [manual, setManual] = useState(false)
  const [phase, setPhase] = useState(0)
  const [theme, setTheme] = useState<Theme>('light')
  const [text, setText] = useState('')
  const [pressed, setPressed] = useState<string | null>(null)
  const [toast, setToast] = useState<{ id: number; token: string; out?: boolean } | null>(null)
  const toastTimers = useRef<number[]>([])

  const showToast = (token: string) => {
    toastTimers.current.forEach(clearTimeout)
    const id = Date.now()
    setToast({ id, token })
    toastTimers.current = [
      window.setTimeout(() => setToast(t => (t && t.id === id ? { ...t, out: true } : t)), 1500),
      window.setTimeout(() => setToast(t => (t && t.id === id ? null : t)), 1500 + 150),
    ]
  }
  useEffect(() => () => toastTimers.current.forEach(clearTimeout), [])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])

  // The script, while on screen and until the visitor touches anything
  useEffect(() => {
    if (manual || !visible) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const p = LOOP[phase]
    setTheme(p.theme)
    const timers: number[] = []
    if (p.focus) {
      setText('')
      for (let k = 1; k <= QUESTION.length; k++) timers.push(window.setTimeout(() => setText(QUESTION.slice(0, k)), 450 + k * 38))
    } else setText('')
    if (p.copy) {
      timers.push(window.setTimeout(() => setPressed('--mesa-oxide'), 350))
      timers.push(window.setTimeout(() => { setPressed(null); showToast('--mesa-oxide') }, 470))
    }
    timers.push(window.setTimeout(() => setPhase(n => (n + 1) % LOOP.length), p.ms))
    return () => timers.forEach(clearTimeout)
  }, [phase, manual, visible])

  const takeOver = () => { if (!manual) { setManual(true); setText(''); setPressed(null) } }
  const replay = () => { setManual(false); setPhase(0); setText('') }
  const copy = (token: string) => {
    takeOver()
    navigator.clipboard?.writeText(token).catch(() => {})
    showToast(token)
  }
  const scripted = !manual && LOOP[phase].focus
  const dark = theme === 'dark'

  return (
    <div ref={root} className="mesa-look br">
      <div className="ss-stage br-plate" data-theme={theme}>
        <div className="br-top">
          <svg className="br-lockup" viewBox="0 0 838 193" role="img" aria-label="Mesa">
            <path d={MARK} />
            {WORD.map(d => <path key={d.slice(0, 12)} d={d} />)}
          </svg>
          <div className="br-seg" role="radiogroup" aria-label="Theme" style={{ '--x': dark ? 1 : 0 } as CSSProperties}>
            <span className="br-seg-thumb" aria-hidden />
            {(['light', 'dark'] as Theme[]).map(t => (
              <button key={t} type="button" role="radio" aria-checked={theme === t} onClick={() => { takeOver(); setTheme(t) }}>
                {t === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
        </div>

        <ul className="br-swatches" aria-label="Colours">
          {SWATCHES.map(([name, token, light, night]) => (
            <li key={token}>
              <button type="button" className="br-sw" data-pressed={pressed === token || undefined} onClick={() => copy(token)}
                aria-label={`${name}, ${token}, ${dark ? night : light}. Copy the token name`}>
                <span className="br-chip" style={{ background: `var(${token})` }} />
                <span className="br-name">{name}</span>
                <span className="br-token">{token}</span>
                <span className="br-hex">{dark ? night : light}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="br-rule">Neutral greys and one warm colour. Oxide means “this acts”: buttons, links, focus, the active thing.</p>

        <div className="br-cards">
          <div className="br-card br-type">
            <span className="br-type-head">
              <span className="br-face">Inter</span>
              <span className="br-weights"><span>400</span><span>500</span><span>600</span></span>
            </span>
            <span className="br-num-label">Hale lease, royalty decimal</span>
            <span className="br-num">0.02500000</span>
            <span className="br-small">Inter for every screen and all reading. ABC Areal, licensed, for big headlines only. No mono type, numbers included.</span>
          </div>
          <label className="br-card br-composer" data-focus={scripted || undefined}>
            <textarea rows={2} value={text} placeholder="Ask about Section 15" onFocus={takeOver}
              onChange={e => { takeOver(); setText(e.target.value) }} aria-label="Try the chat box" tabIndex={0} />
            <span className="br-send" data-ready={text.length > 0 || undefined} aria-hidden>
              <svg viewBox="0 0 16 16"><path d="M8 13V3.5M4 7l4-4 4 4" /></svg>
            </span>
          </label>
        </div>

        {toast && (
          <div className="br-toast" key={toast.id} data-out={toast.out || undefined} role="status">
            <svg viewBox="0 0 16 16" aria-hidden><path d="M3.5 8.5l3 3 6-7" /></svg>
            Copied <b>{toast.token}</b>
          </div>
        )}
      </div>
      <div className="mesa-demo-bar">
        {manual ? <button type="button" onClick={replay}>Replay</button>
          : <span className="hint">switch the theme, copy a colour, or type in the box</span>}
      </div>
    </div>
  )
}
