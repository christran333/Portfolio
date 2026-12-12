import { Bar, Stage, Text, Window, type Act } from '../../stage'
import { useTakeover } from './useTakeover'
import './look.css'
import './answer.css'

// Mesa's core idea in one loop: an answer where every claim is tied to the words it came from. Beats: the answer is on
// screen; the cursor opens the first highlighted claim and the lease slides in at that page, the same words lit; it
// opens the second claim and the lease scrolls to its page; it closes the lease. Plays while on screen; a click on any
// claim takes over. The words are Mesa's own sample data (Redbed Minerals, the Hale lease); everything that isn't the
// story is a placeholder line.

type Cite = 0 | 1 | 2
type S = { cite: Cite; open: boolean; lit: boolean }

const TOUCH = typeof window !== 'undefined' && matchMedia('(hover: none)').matches
const initial: S = { cite: 0, open: false, lit: false }
const poster: S = { cite: 1, open: true, lit: true }

const PAGE_OF: Record<Exclude<Cite, 0>, number> = { 1: 0, 2: 2 } // index into PAGES

async function script(a: Act<S>) {
  await a.wait(900)
  await a.click('cite-1')
  a.put({ cite: 1, open: true, lit: false })
  await a.wait(420)
  a.put({ lit: true })
  await a.wait(2200)
  await a.click('cite-2')
  a.put({ cite: 2, lit: false })
  await a.wait(520)
  a.put({ lit: true })
  await a.wait(2400)
  await a.click('close')
  a.put({ open: false, lit: false })
  await a.wait(500)
  a.put({ cite: 0 })
  await a.wait(900)
}

function Mark({ n, s, onPick, children }: { n: 1 | 2; s: S; onPick: (n: 1 | 2) => void; children: string }) {
  return (
    <button type="button" className="ma-mark" data-target={`cite-${n}`} data-cursor="pointer" data-active={s.cite === n || undefined} onClick={() => onPick(n)}>
      <span className="ma-mark-words">{children}</span>
      <span className="ma-num">{n}</span>
    </button>
  )
}

const PAGES = [
  {
    label: 'Page 3',
    paras: [
      { bars: [96, 88, 54] },
      { before: '5. Royalties. Lessee shall pay Lessor as royalty ', hit: 'one-fifth (1/5) of the oil and gas produced and saved', after: ' from the leased premises, free of the costs of production.', cite: 1 as const },
      { bars: [92, 97, 40] },
    ],
  },
  { label: 'Page 4', paras: [{ bars: [95, 90, 72] }, { bars: [88, 60] }] },
  {
    label: 'Page 5',
    paras: [
      { bars: [94, 70] },
      { before: '11. Pugh clause. At the end of the primary term, this lease ', hit: 'shall terminate as to all land not included in a producing unit', after: ' or held by a well producing in paying quantities.', cite: 2 as const },
      { bars: [90, 84, 46] },
    ],
  },
  { label: 'Page 6', paras: [{ bars: [92, 86, 60] }, { bars: [94, 50] }] },
]

export default function AnswerDemo() {
  const { manual, take, replay } = useTakeover<S>()

  return (
    <div className="mesa-demo">
      <Stage<S>
        width={880}
        height={500}
        compact={{ below: 620, width: 358, height: 520 }}
        initial={initial}
        poster={poster}
        script={manual ? undefined : script}
        controlled={manual ?? undefined}
        cursor={{ at: { wide: { x: 700, y: 440 }, compact: { x: 300, y: 470 } } }}
        play="loop"
        fill
        fidelity="standard"
        className="mesa-look ma"
      >
        {(s, _rect, layout) => {
          const pick = (n: 1 | 2) => take(s, { cite: n, open: true, lit: true })
          const page = s.cite ? PAGE_OF[s.cite] : 0
          return (
            <Window
              className="ma-win"
              title="Section 15 acquisition"
              sidebarWidth={176}
              sidebar={layout === 'wide' ? (
                <div className="ma-side">
                  <div className="ma-org"><span className="ma-org-mark" aria-hidden /> <Text>Redbed Minerals</Text></div>
                  <div className="ma-nav">
                    {[64, 52, 46, 70].map((w, i) => <span key={i} className="ma-nav-row"><Bar w={12} h={12} r={3} tone={3} /><Bar w={w} h={6} tone={3} /></span>)}
                  </div>
                  <div className="ma-nav ma-spaces">
                    <span className="ma-nav-row is-on"><span className="ma-space-dot" aria-hidden /><Text>Section 15 acquisition</Text></span>
                    {[88, 70, 96].map((w, i) => <span key={i} className="ma-nav-row ma-sub"><Bar w={w} h={6} tone={2} /></span>)}
                  </div>
                </div>
              ) : undefined}
            >
              <div className="ma-main" data-open={s.open || undefined}>
                <div className="ma-thread">
                  <div className="ma-q"><Text>What royalty does the Hale lease pay, and does it have a Pugh clause?</Text></div>
                  <div className="ma-read"><span className="ma-logo" aria-hidden />Read 2 documents, 4 pages</div>
                  <p className="ma-lead">One-fifth royalty, and yes, it has a Pugh clause.</p>
                  <p className="ma-p">
                    The lease pays <Mark n={1} s={s} onPick={pick}>one-fifth (1/5)</Mark> of the oil and gas produced and saved, free of the costs of production.
                  </p>
                  <p className="ma-p">
                    The Pugh clause releases any land <Mark n={2} s={s} onPick={pick}>not included in a producing unit</Mark> at the end of the primary term.
                  </p>
                  <div className="ma-sources"><span className="ma-pdf">PDF</span><span className="ma-pdf">PDF</span> Sources: 2 documents</div>
                </div>
                <div className="ma-composer"><Bar w={140} h={7} tone={2} /></div>
                {layout === 'wide' && (
                  <div className="ma-rail">
                    <span className="ma-rail-h">In this chat</span>
                    <span className="ma-rail-label">Documents referenced</span>
                    <div className="ma-rail-row"><span className="ma-pdf">PDF</span><span>Lease · Redbed to Hale</span><em>3 cites</em></div>
                    <div className="ma-rail-row"><span className="ma-pdf">PDF</span><span>Unit designation · Mesa 15</span><em>Page 4</em></div>
                    <span className="ma-rail-label">Outputs</span>
                    <div className="ma-rail-row"><Bar w={14} h={14} r={3} tone={2} /><Bar w={110} h={6} tone={2} /></div>
                    <div className="ma-rail-row"><Bar w={14} h={14} r={3} tone={2} /><Bar w={80} h={6} tone={2} /></div>
                  </div>
                )}
              </div>

              <aside className="ma-doc" data-open={s.open || undefined} aria-hidden={!s.open}>
                <header className="ma-doc-head">
                  <span className="ma-pdf">PDF</span>
                  <span className="ma-doc-name">Lease · Redbed to Hale</span>
                  <button type="button" className="ma-close" data-target="close" data-cursor="pointer" onClick={() => take(s, { open: false, lit: false })} aria-label="Close">×</button>
                </header>
                <div className="ma-doc-scroll">
                  <div className="ma-pages" style={{ translate: `0 ${-page * 202}px` }}>
                    {PAGES.map(p => (
                      <section className="ma-page" key={p.label}>
                        <span className="ma-page-label">{p.label}{p.paras.some(x => 'cite' in x && x.cite === s.cite) && <em>Referenced</em>}</span>
                        <div className="ma-sheet">
                          {p.paras.map((x, i) => 'bars' in x
                            ? <div key={i} className="ma-bars">{x.bars!.map((w, j) => <Bar key={j} w={`${w}%`} h={6} tone={2} />)}</div>
                            : <p key={i} className="ma-para">{x.before}<mark data-lit={(s.lit && s.cite === x.cite) || undefined}><span className="ma-num">{x.cite}</span>{x.hit}</mark>{x.after}</p>)}
                        </div>
                      </section>
                    ))}
                  </div>
                </div>
              </aside>
            </Window>
          )
        }}
      </Stage>
      <div className="mesa-demo-bar">
        {manual ? <button type="button" onClick={replay}>Replay</button> : <span className="hint">{TOUCH ? 'Tap' : 'Click'} a highlighted claim to try it</span>}
      </div>
    </div>
  )
}
