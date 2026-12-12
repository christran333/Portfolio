import { Bar, Stage, type Act } from '../../stage'
import { useTakeover } from './useTakeover'
import './look.css'
import './reject.css'

// Four calls from the month, each drawn twice with Mesa's tokens: what was tried, and what stayed. The script shows
// the tried version, presses Kept, holds, and moves on; the visitor can pick any of the four and flip it themselves.
// Quotes are Chris's words from the work log.

const ITEMS = [
  { id: 'glass', label: 'Glass', quote: 'Back to flat', kept: 'White card, hairline edge, soft shadow' },
  { id: 'sand', label: 'Sand', quote: 'Feels tacky', kept: 'Neutral greys' },
  { id: 'mono', label: 'Mono', quote: 'So ugly', kept: 'One typeface, even-width digits' },
  { id: 'short', label: 'p.1', quote: 'No shorthand', kept: '"Page 1", written out' },
] as const

type S = { item: number; kept: boolean }
const initial: S = { item: 0, kept: false }
const poster: S = { item: 0, kept: true }

async function script(a: Act<S>) {
  for (let i = 0; i < ITEMS.length; i++) {
    await a.set({ item: i, kept: false })
    await a.wait(1700)
    await a.click('kept')
    a.put({ kept: true })
    await a.wait(2300)
  }
}

function Specimen({ id, kept }: { id: string; kept: boolean }) {
  if (id === 'glass') return (
    <div className="rj-glass">
      <div className="rj-orbs" aria-hidden />
      <div className="rj-card">
        <span className="rj-file">PDF</span>
        <div className="rj-card-text"><b>Run sheet · Section 15</b><span>Updated this morning</span></div>
        <Bar w="72%" h={6} tone={2} /><Bar w="48%" h={6} tone={2} />
      </div>
    </div>
  )
  if (id === 'sand') return (
    <div className="rj-spaces">
      {['Section 15 acquisition', 'Mineral Portfolio', 'Hale lease review'].map(t => (
        <div key={t} className="rj-space"><span className="rj-space-icon" aria-hidden /><b>{t}</b><Bar w="70%" h={5} tone={2} /></div>
      ))}
    </div>
  )
  if (id === 'mono') return (
    <div className="rj-table">
      {[['Hale lease', '0.02500000'], ['Division order', '0.01562500'], ['Unit tract', '0.01875000']].map(([k, v]) => (
        <div key={k} className="rj-row"><span>{k}</span><span className="rj-num">{v}</span></div>
      ))}
    </div>
  )
  return (
    <div className="rj-cites">
      {[['Lease · Redbed to Hale', '3'], ['Unit designation · Mesa 15', '4']].map(([d, p]) => (
        <div key={d} className="rj-cite">
          <span className="rj-file">PDF</span><span>{d}</span>
          <span className="rj-page"><span data-on={!kept || undefined}>p.{p}</span><span data-on={kept || undefined}>Page {p}</span></span>
        </div>
      ))}
    </div>
  )
}

export default function RejectDemo() {
  const { manual, take, replay } = useTakeover<S>()
  return (
    <div className="mesa-demo">
      <Stage<S>
        width={720}
        height={380}
        compact={{ below: 560, width: 358, height: 420 }}
        initial={initial}
        poster={poster}
        script={manual ? undefined : script}
        controlled={manual ?? undefined}
        cursor={{ at: { wide: { x: 600, y: 330 }, compact: { x: 300, y: 380 } } }}
        className="mesa-look rj"
      >
        {s => {
          const it = ITEMS[s.item]
          return (
            <div className="rj-stage" data-kept={s.kept || undefined}>
              <div className="rj-tabs" role="tablist" aria-label="Decisions">
                {ITEMS.map((x, i) => (
                  <button key={x.id} type="button" role="tab" aria-selected={s.item === i} onClick={() => take(s, { item: i, kept: false })}>{x.label}</button>
                ))}
              </div>
              <div className="rj-plate">
                {ITEMS.map((x, i) => (
                  <div key={x.id} className={`rj-spec rj-${x.id}`} data-on={s.item === i || undefined} data-kept={(s.item === i && s.kept) || undefined} aria-hidden={s.item !== i}>
                    <Specimen id={x.id} kept={s.item === i && s.kept} />
                  </div>
                ))}
              </div>
              <div className="rj-foot">
                <div className="rj-seg" role="group" aria-label="Version">
                  <span className="rj-thumb" aria-hidden />
                  <button type="button" aria-pressed={!s.kept} onClick={() => take(s, { kept: false })}>Tried</button>
                  <button type="button" aria-pressed={s.kept} data-target="kept" data-cursor="pointer" onClick={() => take(s, { kept: true })}>Kept</button>
                </div>
                <p className="rj-say">
                  <span data-on={!s.kept || undefined}>“{it.quote}”</span>
                  <span data-on={s.kept || undefined}>{it.kept}</span>
                </p>
              </div>
            </div>
          )
        }}
      </Stage>
      <div className="mesa-demo-bar">
        {manual ? <button type="button" onClick={replay}>Replay</button> : <span className="hint">Pick one, then flip between Tried and Kept</span>}
      </div>
    </div>
  )
}
