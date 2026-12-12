import { useEffect, useRef, useState } from 'react'
import './look.css'
import './layers.css'

// "One brand, two layers", from Chris's brand guidelines: one drawn mesa, seen three ways. The feeling is Terrain and
// Horizon Light (golden-hour wash, one sun beam, grain, a long shadow); the proof is Survey & Topography (thin Oxide
// contours of the same land, a plat grid, leader lines tracing a number to its source); together, light leads and the
// survey line work stays thin and quiet over it. The captions are the deck's own sentences. The lockup paths are the
// product's (apps/web/src/ui/Logo.tsx, as in BrandDemo). Everything is SVG and CSS: no images.
const MARK = 'M54.1432 189.007L106.159 52.8241H155.109V189.007H205.442V0H72.1906L0 189.007H54.1432Z'
const WORD = [
  'M271.442 189.419V18.8272H313.852L349.114 133.19C350.226 136.526 351.258 139.941 352.211 143.435C353.164 146.93 354.117 150.424 355.07 153.919C356.023 150.424 356.976 146.93 357.929 143.435C358.882 139.941 359.835 136.526 360.788 133.19L396.289 18.8272H437.745V189.419H410.584V51.4683L367.936 189.419H340.536L298.603 50.0388V189.419H271.442Z',
  'M525.048 192.278C512.341 192.278 501.46 189.657 492.407 184.416C483.512 179.174 476.761 171.788 472.155 162.258C467.548 152.727 465.245 141.529 465.245 128.664C465.245 114.686 467.787 102.852 472.87 93.1633C477.952 83.3153 484.862 75.85 493.598 70.7672C502.334 65.6843 512.261 63.1429 523.38 63.1429C541.329 63.1429 555.386 69.0994 565.551 81.0122C575.876 92.7662 581.038 108.968 581.038 129.617C581.038 130.252 581.038 131.046 581.038 131.999C581.038 132.793 580.959 133.826 580.8 135.096H493.36C493.836 146.215 496.933 154.951 502.652 161.305C508.37 167.499 515.756 170.597 524.81 170.597C531.798 170.597 537.517 168.85 541.964 165.355C546.411 161.861 549.906 156.54 552.447 149.392L579.847 153.204C576.352 164.323 570.158 173.615 561.263 181.08C552.527 188.545 540.455 192.278 525.048 192.278ZM493.598 115.321H552.924C552.606 106.744 549.906 99.5168 544.823 93.6398C539.74 87.7628 532.751 84.8243 523.856 84.8243C515.279 84.8243 508.29 87.6834 502.89 93.4016C497.648 98.9609 494.551 106.267 493.598 115.321Z',
  'M652.152 192.278C639.286 192.278 629.041 190.293 621.417 186.322C613.952 182.351 608.392 177.347 604.739 171.312C601.086 165.276 598.544 159.081 597.115 152.727L624.038 148.915C625.309 155.269 628.088 160.511 632.377 164.64C636.665 168.77 643.654 170.835 653.343 170.835C662.238 170.835 668.512 169.326 672.166 166.308C675.978 163.131 677.884 159.637 677.884 155.825C677.884 151.854 676.693 148.915 674.31 147.009C671.927 144.944 667.321 142.959 660.491 141.053L632.615 133.667C611.648 127.949 601.165 116.83 601.165 100.311C601.165 89.9865 605.216 81.2505 613.316 74.1027C621.417 66.7962 633.648 63.1429 650.008 63.1429C664.462 63.1429 675.819 65.6843 684.079 70.7672C688.844 73.4674 692.497 76.9618 695.038 81.2505C697.739 85.5391 699.883 90.8601 701.471 97.2137L675.263 101.264C674.469 96.6577 672.245 92.6868 668.592 89.3512C665.097 85.8567 658.903 84.0301 650.008 83.8713C641.431 83.8713 635.474 85.3008 632.139 88.1599C628.803 90.8601 627.135 93.8781 627.135 97.2137C627.135 102.773 631.98 106.823 641.669 109.365L672.166 117.465C684.873 120.801 693.609 125.407 698.374 131.284C703.298 137.003 705.76 143.991 705.76 152.251C705.76 158.446 703.933 164.64 700.28 170.835C696.786 176.871 691.067 181.954 683.126 186.083C675.342 190.213 665.018 192.278 652.152 192.278Z',
  'M763.329 192.278C753.957 192.278 746.095 190.61 739.741 187.275C733.547 183.78 728.861 179.253 725.684 173.694C722.666 168.135 721.157 162.258 721.157 156.063C721.157 146.215 724.334 138.194 730.688 131.999C737.2 125.646 746.254 121.436 757.849 119.372C761.979 118.577 766.188 117.863 770.476 117.227C774.765 116.433 778.736 115.718 782.389 115.083C787.472 114.289 791.84 113.495 795.493 112.7C799.306 111.747 802.244 110.874 804.309 110.08V104.6C804.309 98.2461 802.482 93.4016 798.829 90.066C795.335 86.5715 788.425 84.8243 778.101 84.8243C768.888 84.8243 762.455 86.4921 758.802 89.8277C755.149 93.1633 752.448 98.0078 750.701 104.361L724.731 100.073C726.637 92.6074 729.496 86.1744 733.308 80.7739C737.279 75.2146 742.997 70.926 750.463 67.9081C757.928 64.7313 767.856 63.1429 780.245 63.1429C790.728 63.1429 799.782 64.2548 807.406 66.4785C815.03 68.7023 820.908 72.7526 825.037 78.6296C829.167 84.3478 831.232 92.4485 831.232 102.932V141.529C831.232 152.966 831.47 162.337 831.947 169.644C832.582 176.95 834.568 183.542 837.903 189.419H810.265C809.153 186.56 808.28 184.019 807.645 181.795C807.168 179.571 806.691 177.189 806.215 174.647C801.609 178.618 795.891 182.589 789.06 186.56C782.23 190.372 773.653 192.278 763.329 192.278ZM770.953 171.788C778.101 171.788 784.137 170.359 789.06 167.499C794.143 164.482 797.955 160.59 800.497 155.825C803.038 151.06 804.309 146.136 804.309 141.053V128.902C800.814 130.49 796.288 131.84 790.728 132.952C785.328 134.064 777.942 135.414 768.57 137.003C756.022 139.385 749.828 145.103 749.986 154.157C749.986 159.399 751.813 163.687 755.466 167.023C759.12 170.2 764.282 171.788 770.953 171.788Z',
]

type State = 'feeling' | 'proof' | 'together'
const STATES: { id: State; name: string; mission: string; say: string }[] = [
  { id: 'feeling', name: 'The feeling', mission: 'See every acre clearly',
    say: 'The view from the top of the mesa in the last hour of sun: warm, calm, and wide open. One sun beam per view, at most.' },
  { id: 'proof', name: 'The proof', mission: 'Know where every number came from',
    say: 'The surveyor’s view of the same land: lines, layers, and every number traced to its source. Survey line work stays thin and quiet next to the light.' },
  { id: 'together', name: 'Together', mission: 'See every acre clearly. Know where every number came from.',
    say: 'Light leads, survey supports. White, Mesa Oxide, and the type are shared by both.' },
]
const HOLD: Record<State, number> = { feeling: 4400, proof: 5600, together: 6400 }

/* ---------- The land, drawn once (a 1600 × 900 scene) ---------- */
const HZ = 500                 // the horizon
const N = 180                  // points per contour
const VP = [800, HZ]           // where the plat's section lines meet
type P = [number, number]
const f = (n: number) => Math.round(n * 10) / 10
const line = (pts: P[], close = false) => 'M' + pts.map(p => `${f(p[0])} ${f(p[1])}`).join('L') + (close ? 'Z' : '')
const range = (a: number, b: number, step: number) => { const o: number[] = []; for (let z = a; step > 0 ? z <= b : z >= b; z += step) o.push(z); return o }

// A landform is a stack of contours: a footprint (worn and gullied, never a clean oval), a profile (a talus apron, a
// steep slope, then the near-vertical caprock and the flat top), and a tilt (the apron seen a little from above, the
// top nearer edge-on). The silhouette, the rock and the survey lines all come from the same stack.
type Form = { cx: number; cy: number; a: number; b: number; top: number; seed: number }
const landform = ({ cx, cy, a, b, top, seed }: Form) => {
  const FOOT = 0.5  // the share of the height that is talus slope; the rest is cliff
  const wobble = (t: number, z: number) => {
    const g = z < top * FOOT ? 0.35 + 0.65 * z / (top * FOOT) : 1  // talus smooths the gullies out
    return 1 + 0.07 * Math.sin(2 * t + 0.6 + seed) + g * (0.05 * Math.sin(3 * t + 1.3 + seed * 2) + 0.04 * Math.sin(5 * t + 0.4 + seed)
      + 0.026 * Math.sin(8 * t + 2.2 - seed) + 0.016 * Math.sin(13 * t + 0.9 + z * 0.01) + 0.01 * Math.sin(21 * t + seed * 3))
  }
  // Hard and soft beds: the cliff steps in and out a little as it climbs
  const ledge = (z: number) => z < top * FOOT ? 0 : 0.012 * Math.sin(z * 0.075 + seed) + 0.007 * Math.sin(z * 0.19 + 1 + seed)
  const spread = (z: number) => {
    const u = z / top
    return ledge(z) + (u < FOOT ? 1.05 + 0.43 * ((FOOT - u) / FOOT) ** 1.8 : 1.05 - 0.05 * (u - FOOT) / (1 - FOOT))
  }
  const tilt = (z: number) => 0.21 - 0.1 * (z / top)
  const ring = (z: number): P[] => Array.from({ length: N }, (_, i) => {
    const t = (i / N) * Math.PI * 2, r = wobble(t, z), s = spread(z)
    return [cx + s * a * r * Math.cos(t), cy - z + s * b * r * tilt(z) * Math.sin(t)]
  })
  const ext = (p: P[]) => {
    let lo = 0, hi = 0
    p.forEach((q, i) => { if (q[0] < p[lo][0]) lo = i; if (q[0] > p[hi][0]) hi = i })
    return { lo, hi }
  }
  const walk = (p: P[], from: number, to: number) => { const o: P[] = []; for (let i = from; ; i = (i + 1) % N) { o.push(p[i]); if (i === to) break } return o }
  // The near half of a contour (right to left, past the front); the far half hides behind the rock above it
  const front = (z: number) => { const p = ring(z), e = ext(p); return walk(p, e.hi, e.lo) }
  const back = (z: number) => { const p = ring(z), e = ext(p); return walk(p, e.lo, e.hi) }
  const side = (z: number, right: boolean) => { const p = ring(z), e = ext(p); return p[right ? e.hi : e.lo] }
  const foot = Math.round(top * 0.5 / 2) * 2
  // Weathering on the cliff: thin vertical runs of darker rock
  let r = seed * 9301 + 49297
  const rand = () => { r = (r * 9301 + 49297) % 233280; return r / 233280 }
  const M = Math.round(a / 10)
  const streaks = Array.from({ length: M }, (_, k) => {
    const x = cx - a * 1.08 + ((k + rand() * 0.8) / M) * a * 2.16
    const y1 = cy - top + 4 + rand() * 30, y2 = cy - foot - 30 + rand() * 70
    return { d: `M${f(x)} ${f(y1)}V${f(y2)}`, w: 1 + rand() * 4 }
  })
  return {
    streaks,
    silhouette: line([...back(top), ...range(top - 2, 0, -2).map(z => side(z, true)), ...front(0), ...range(0, top - 2, 2).map(z => side(z, false))], true),
    apron: line([...front(foot).reverse(), ...range(foot - 2, 0, -2).map(z => side(z, true)), ...front(0), ...range(0, foot - 2, 2).map(z => side(z, false))], true),
    cap: line(ring(top), true),
    rim: line(back(top).slice(0, Math.round(N * 0.2))),
    shoulder: side(top, false),
    // Contours every 10 units; every fifth is an index contour, a little heavier, as on a survey
    contours: range(0, top - 6, 10).map(z => ({ z, d: line(front(z)), index: z % 50 === 0 })),
  }
}
const MESA = landform({ cx: 800, cy: 650, a: 228, b: 100, top: 220, seed: 0 })
const BUTTE = landform({ cx: 1200, cy: 590, a: 64, b: 42, top: 116, seed: 1.7 })
const FORMS = [BUTTE, MESA]      // far to near
const SUN: P = [MESA.shoulder[0] + 20, MESA.shoulder[1] + 8]  // just behind the mesa's left shoulder

// The plat: section lines running to the horizon, and the rows between them closing up with distance
const RAKE = 170, DEEP = 900 - HZ
const ROWS = range(-2, 8, 1).map(n => HZ + DEEP * 0.66 ** n)
const COLS = range(-11, 11, 1)
const atY = (i: number, y: number) => VP[0] + i * RAKE * (y - HZ) / DEEP
// Section 15: the cell the well sits in
const [R1, R2] = [ROWS[3], ROWS[4]]
const CELL: P[] = [[atY(3, R2), R2], [atY(4, R2), R2], [atY(4, R1), R1], [atY(3, R1), R1]]
const WELL: P = [1124, 716]
// One beam, from behind the mesa's edge, across the plain toward us
const BEAM_END: P = [-80, 985]
// The scene is drawn past its 1600 × 900 frame (sky above, plain below), so a phone can show it tall: same land, more air
const VIEW = { wide: '0 0 1600 900', tall: '250 -170 1100 1375' }
const OUT = { top: -600, bottom: 1500 }
const beam = (end: number) => {
  const [sx, sy] = SUN, [ex, ey] = BEAM_END, len = Math.hypot(ex - sx, ey - sy)
  const nx = -(ey - sy) / len, ny = (ex - sx) / len
  return line([[sx + nx, sy + ny], [ex + nx * end, ey + ny * end], [ex - nx * end, ey - ny * end], [sx - nx, sy - ny]], true)
}
const BEAM = beam(30), BEAM_HAZE = beam(120)
// The long shadow, thrown toward us and to the right
const SHADOW = line([[560, 662], [800, 690], [1060, 678], [1140, 650], [1640, 800], [1700, 1300], [1250, 1300]], true)
// Far mesas on the horizon
const FAR = [
  `M30 ${HZ}L52 ${HZ - 10}L60 ${HZ - 16}L188 ${HZ - 18}L202 ${HZ - 11}L252 ${HZ - 8}L268 ${HZ}Z`,
  `M1320 ${HZ}L1334 ${HZ - 7}L1344 ${HZ - 12}L1470 ${HZ - 13}L1480 ${HZ - 7}L1560 ${HZ - 5}L1580 ${HZ}Z`,
]

export default function LayersDemo() {
  const reduced = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [state, setState] = useState<State>(reduced ? 'together' : 'feeling')
  const [tall, setTall] = useState(() => typeof window !== 'undefined' && matchMedia('(max-width: 620px)').matches)
  const [manual, setManual] = useState(false)
  const [visible, setVisible] = useState(false)
  const [run, setRun] = useState(0)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = matchMedia('(max-width: 620px)'), on = () => setTall(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.45 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])
  // Feeling, proof, together, and round again, while on screen and until the visitor picks one
  useEffect(() => {
    if (manual || !visible || reduced) return
    const i = STATES.findIndex(s => s.id === state)
    const id = window.setTimeout(() => setState(STATES[(i + 1) % STATES.length].id), HOLD[state])
    return () => clearTimeout(id)
  }, [state, manual, visible, run, reduced])

  const pick = (s: State) => { setManual(true); setState(s) }
  const replay = () => { setManual(false); setState('feeling'); setRun(r => r + 1) }
  const current = STATES.find(s => s.id === state)!

  return (
    <div ref={root} className="mesa-look ly">
      <div className="ss-stage ly-plate" data-s={state} data-idle={!visible || undefined}>
        <svg className="ly-scene" viewBox={tall ? VIEW.tall : VIEW.wide} preserveAspectRatio="xMidYMid slice" role="img"
          aria-label={`A mesa on a wide horizon, ${current.name.toLowerCase()}`}>
          <defs>
            <linearGradient id="ly-sky" x1="0" y1="0" x2="0" y2={HZ} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset=".45" stopColor="#FFF7EA" />
              <stop offset=".8" stopColor="#FCE6C0" />
              <stop offset="1" stopColor="#F7CF8E" />
            </linearGradient>
            <linearGradient id="ly-ground" x1="0" y1={HZ} x2="0" y2="900" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#F4D09C" />
              <stop offset=".25" stopColor="#FAEAD0" />
              <stop offset=".65" stopColor="#FEF8EF" />
              <stop offset="1" stopColor="#FFFEFB" />
            </linearGradient>
            <radialGradient id="ly-glow" cx={SUN[0]} cy={SUN[1]} r="520" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${SUN[0]} ${SUN[1]}) scale(1.7 .5) translate(${-SUN[0]} ${-SUN[1]})`}>
              <stop offset="0" stopColor="#FFF6E0" stopOpacity="1" />
              <stop offset=".08" stopColor="#F9CD6E" stopOpacity=".9" />
              <stop offset=".35" stopColor="#F0B23A" stopOpacity=".3" />
              <stop offset="1" stopColor="#E87A1E" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ly-core" cx={SUN[0]} cy={SUN[1]} r="60" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset=".3" stopColor="#FFF6DE" />
              <stop offset="1" stopColor="#FFE9B0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ly-rock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#BC6442" />
              <stop offset=".6" stopColor="#A44F3B" />
              <stop offset="1" stopColor="#934539" />
            </linearGradient>
            <linearGradient id="ly-rock-side" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#F0B23A" stopOpacity=".5" />
              <stop offset=".3" stopColor="#E87A1E" stopOpacity=".1" />
              <stop offset="1" stopColor="#2E1512" stopOpacity=".3" />
            </linearGradient>
            <linearGradient id="ly-apron" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#B65E43" stopOpacity="0" />
              <stop offset=".35" stopColor="#C6764F" stopOpacity=".45" />
              <stop offset=".8" stopColor="#DFA272" stopOpacity=".85" />
              <stop offset="1" stopColor="#EDC596" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="ly-cap" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#F5C27A" />
              <stop offset=".55" stopColor="#D88A5A" />
              <stop offset="1" stopColor="#BD6A47" />
            </linearGradient>
            <linearGradient id="ly-beam" x1={SUN[0]} y1={SUN[1]} x2={BEAM_END[0]} y2={BEAM_END[1]} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFFDF6" stopOpacity="1" />
              <stop offset=".2" stopColor="#FFF0C8" stopOpacity=".85" />
              <stop offset=".55" stopColor="#F7CB6A" stopOpacity=".35" />
              <stop offset=".85" stopColor="#F0B23A" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ly-shadow" x1="700" y1="640" x2="1500" y2="880" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#B4643F" stopOpacity=".34" />
              <stop offset=".55" stopColor="#C27A4E" stopOpacity=".14" />
              <stop offset="1" stopColor="#C27A4E" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ly-fade" x1="0" y1={HZ} x2="0" y2="760" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity="1" />
            </linearGradient>
            <mask id="ly-recede" maskUnits="userSpaceOnUse" x="0" y={OUT.top} width="1600" height={OUT.bottom - OUT.top}>
              <rect x="0" y={HZ} width="1600" height={OUT.bottom - HZ} fill="url(#ly-fade)" />
            </mask>
            <filter id="ly-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" /></filter>
            <filter id="ly-bloom" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18" /></filter>
            <filter id="ly-haze" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4" /></filter>
          </defs>

          {/* Paper: white, shared by both layers */}
          <rect y={OUT.top} width="1600" height={OUT.bottom - OUT.top} fill="#FFFFFF" />

          {/* The feeling: sky, sun and warm ground */}
          <g className="ly-warm">
            <rect y={OUT.top} width="1600" height={HZ + 1 - OUT.top} fill="url(#ly-sky)" />
            <rect y={HZ} width="1600" height={OUT.bottom - HZ} fill="url(#ly-ground)" />
            <rect y={OUT.top} width="1600" height={OUT.bottom - OUT.top} fill="url(#ly-glow)" />
            {FAR.map(d => <path key={d} d={d} fill="#E9B27A" opacity=".55" />)}
            <circle cx={SUN[0]} cy={SUN[1]} r="60" fill="url(#ly-core)" />
            <path d={SHADOW} fill="url(#ly-shadow)" filter="url(#ly-soft)" />
          </g>

          {/* The proof: the plat and the plain, measured */}
          <g className="ly-survey-ground">
            <line className="ly-hz" x1="0" y1={HZ} x2="1600" y2={HZ} />
            {FAR.map(d => <path key={d} className="ly-far" d={d} />)}
            <g className="ly-plat" mask="url(#ly-recede)">
              {COLS.map(i => <line key={`c${i}`} x1={VP[0]} y1={VP[1]} x2={atY(i, OUT.bottom)} y2={OUT.bottom} />)}
              {ROWS.map(y => <line key={`r${y}`} x1="0" y1={y} x2="1600" y2={y} />)}
            </g>
            <path className="ly-cell" d={line(CELL, true)} />
          </g>

          {FORMS.map((m, k) => (
            <g key={k}>
              {/* Paper underneath, so the plat passes behind the rock; then the rock itself */}
              <path d={m.silhouette} fill="#FFFFFF" />
              <clipPath id={`ly-clip-${k}`}><path d={m.silhouette} /></clipPath>
              <g className="ly-rock">
                <path d={m.silhouette} fill="url(#ly-rock)" />
                <g clipPath={`url(#ly-clip-${k})`}>
                  {m.streaks.map(st => <path key={st.d} d={st.d} className="ly-streak" style={{ strokeWidth: st.w }} />)}
                </g>
                <path d={m.silhouette} fill="url(#ly-rock-side)" />
                <path d={m.apron} fill="url(#ly-apron)" />
                {m.contours.map(c => <path key={c.z} d={c.d} className="ly-strata" />)}
                <path d={m.cap} fill="url(#ly-cap)" />
                <path d={m.rim} className="ly-rim" />
              </g>
              {/* Contours of the same rock, drawn bottom to top: the mesa first, then the butte behind it */}
              <g className="ly-lines">
                {[{ d: m.silhouette, index: true }, ...m.contours.map(c => ({ d: c.d, index: c.index })), { d: m.cap, index: true }].map((c, i) => (
                  <path key={i} d={c.d} pathLength={1} data-index={c.index || undefined}
                    style={{ ['--i' as string]: m === MESA ? i : MESA.contours.length + 2 + i }} />
                ))}
              </g>
            </g>
          ))}

          {/* One beam, from behind the mesa's edge */}
          <g className="ly-beam" style={{ transformOrigin: `${SUN[0]}px ${SUN[1]}px` }}>
            <path d={BEAM_HAZE} fill="url(#ly-beam)" filter="url(#ly-bloom)" opacity=".45" />
            <path d={BEAM} fill="url(#ly-beam)" filter="url(#ly-haze)" />
          </g>

          {/* Leader lines: each number, traced to its source */}
          <g className="ly-leads">
            <g className="ly-lead" style={{ ['--j' as string]: 0 }}>
              <path d="M800 427V336" pathLength={1} />
              <circle cx="800" cy="432" r="4.5" />
              {/* set from the bottom line up, so the leader never runs into the words at any type size */}
              <text x="800" y="318" textAnchor="middle"><tspan className="ly-src">Lease · Redbed to Hale, Page 3</tspan>
                <tspan className="ly-v" x="800" dy="-1.3em">0.02500000 royalty</tspan></text>
            </g>
            <g className="ly-lead" style={{ ['--j' as string]: 1 }}>
              <path d={`M${WELL[0] - 3} ${WELL[1] + 6}L${WELL[0] - 28} 790H${WELL[0] - 54}`} pathLength={1} />
              <circle cx={WELL[0]} cy={WELL[1]} r="6" className="ly-well" />
              <circle cx={WELL[0]} cy={WELL[1]} r="2.2" className="ly-dot" />
              <text x={WELL[0] - 64} y="782" textAnchor="end"><tspan className="ly-v">Section 15</tspan>
                <tspan className="ly-src" x={WELL[0] - 64} dy="1.3em">Mesa 15 Unit 1H</tspan></text>
            </g>
          </g>
        </svg>
        <div className="ly-grain" aria-hidden />

        <div className="ly-top">
          <svg className="ly-lockup" viewBox="0 0 838 193" role="img" aria-label="Mesa">
            <path d={MARK} />
            {WORD.map(d => <path key={d.slice(0, 12)} d={d} />)}
          </svg>
          <p className="ly-mission" aria-live="polite">
            {STATES.map(s => <span key={s.id} data-on={s.id === state || undefined}>{s.mission}</span>)}
          </p>
        </div>
      </div>

      <div className="ly-bar">
        <div className="ly-seg" role="group" aria-label="Layer">
          {STATES.map(s => (
            <button key={s.id} type="button" aria-pressed={s.id === state} onClick={() => pick(s.id)}>
              <span className={`ly-ico ly-ico-${s.id}`} aria-hidden />{s.name}
            </button>
          ))}
        </div>
        <div className="ly-end">
          {manual ? <button type="button" className="ly-replay" onClick={replay}>Replay</button>
            : <span className="ly-hint">{reduced ? 'Pick a layer' : 'Pick a layer to hold it'}</span>}
        </div>
      </div>
      <p className="ly-say" aria-live="polite">
        {STATES.map(s => <span key={s.id} data-on={s.id === state || undefined}>{s.say}</span>)}
      </p>
    </div>
  )
}
