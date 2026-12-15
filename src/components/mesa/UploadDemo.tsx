import { useEffect, useRef, useState, type CSSProperties, type DragEvent } from 'react'
import { Bar, Stage, Text, Window, type Act, type Point } from '../../stage'
import './look.css'
import './upload.css'

// Mesa's uploads, as reworked on 10 December: files dragged anywhere over the window light the whole window, not a
// small box; the upload and the reading each get a bar you can actually see; reading can be paused and picked up again;
// and when a file can't be read, Mesa says so in the chat, on its own line, with a Retry, instead of in a card off to
// the side. Copy is the product's own (UploadProgress.tsx, Composer.tsx, ChatErrorCard.tsx); the files are Mesa's
// sample data. Plays while on screen. Pause, Resume and Retry take over, and on a computer a real file dragged onto
// the window drops in by name (nothing is read or sent anywhere).

type Phase = 'idle' | 'upload' | 'reading' | 'paused' | 'end'
type S = {
  fly: Point | null // the dragged stack, in stage pixels, while it's carried in
  over: boolean // the window's drop veil
  phase: Phase
  up: number // upload, 0 to 100
  read: number // reading, 0 to 100
  names: string[]
  fails: number // which file can't be read; -1 for none
  retried: boolean
}

const SPACE = 'Section 15 acquisition'
const NAMES = ['Lease · Redbed to Hale.pdf', 'Mesa 15 Unit designation.pdf', 'Hale lease (scan).pdf']
const TOUCH = typeof window !== 'undefined' && matchMedia('(hover: none)').matches

const initial: S = { fly: null, over: false, phase: 'idle', up: 0, read: 0, names: NAMES, fails: 2, retried: false }
const poster: S = { ...initial, phase: 'paused', up: 100, read: 38 }

/** One tick of the upload and the reading, the same for the script and for a visitor who took over. */
function step(s: S): Partial<S> {
  if (s.phase === 'upload') return s.up >= 100 ? { phase: 'reading' } : { up: Math.min(100, s.up + 3.2) }
  if (s.phase === 'reading') return s.read >= 100 ? { phase: 'end' } : { read: Math.min(100, s.read + 1.25) }
  return {}
}

const n = (s: S) => s.names.length
const ready = (s: S) => Math.min(n(s), Math.floor((s.read / 100) * n(s) + 0.001))
const failedName = (s: S) => (s.fails >= 0 && !s.retried ? s.names[s.fails] : null)

async function script(a: Act<S>) {
  const tick = async (until: (s: S) => boolean) => {
    let s = initial
    for (let i = 0; i < 400; i++) {
      a.put(cur => { s = cur; return step(cur) })
      if (until(s)) return
      await a.wait(40)
    }
  }
  const wide = a.layout === 'wide'
  await a.wait(700)
  // The stack comes in off the desktop; the window lights the moment it crosses the edge
  const edge = wide ? 840 : 342
  await a.move(wide ? { x: 540, y: 352 } : { x: 96, y: 318 }, {
    duration: 1500,
    onMove: at => a.put({ fly: at, over: at.x < edge - 6 }),
  })
  a.mark('veil')
  await a.wait(900)
  await a.click()
  a.put({ fly: null, over: false, phase: 'upload' })
  await a.wait(300)
  await tick(s => s.phase === 'reading')
  await tick(s => s.read >= 36)
  await a.click('toggle')
  a.put({ phase: 'paused' })
  a.mark('paused')
  await a.wait(1700)
  await a.click('toggle')
  a.put({ phase: 'reading' })
  await tick(s => s.phase === 'end')
  a.mark('error')
  await a.wait(900)
  await a.move('retry')
  await a.wait(3200)
}

/* Phosphor's glyphs, drawn small and by hand so the demo carries no icon set */
const Spin = () => <svg className="up-spin" viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="38 60" /></svg>
const Done = () => <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="10" fill="currentColor" /><path d="M7.8 12.3l2.8 2.8 5.6-5.8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const Paused = () => <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="10" fill="currentColor" /><rect x="8.6" y="7.6" width="2.4" height="8.8" rx=".8" fill="#fff" /><rect x="13" y="7.6" width="2.4" height="8.8" rx=".8" fill="#fff" /></svg>
const PauseI = () => <svg viewBox="0 0 24 24" aria-hidden><rect x="5" y="3.5" width="5" height="17" rx="1.4" fill="currentColor" /><rect x="14" y="3.5" width="5" height="17" rx="1.4" fill="currentColor" /></svg>
const PlayI = () => <svg viewBox="0 0 24 24" aria-hidden><path d="M7 4.2v15.6a1 1 0 0 0 1.5.86l12.6-7.8a1 1 0 0 0 0-1.72L8.5 3.34A1 1 0 0 0 7 4.2z" fill="currentColor" /></svg>
const Again = () => <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L20 9.4" /><path d="M20 4.5v4.9h-4.9" /></svg>
const UploadI = ({ moving }: { moving?: boolean }) => (
  <svg viewBox="0 0 256 256" aria-hidden fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
    <path d="M216,144v64a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V144" />
    <g className={moving ? 'up-arrow' : undefined}><line x1="128" y1="144" x2="128" y2="32" /><polyline points="88 72 128 32 168 72" /></g>
  </svg>
)

function Progress({ value, tone }: { value: number; tone: 'work' | 'ok' | 'muted' }) {
  const v = Math.round(value)
  return (
    <div className="up-track" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className="up-fill" data-tone={tone} style={{ width: `${Math.max(v, v > 0 ? 4 : 0)}%` }} />
    </div>
  )
}

function File({ name }: { name: string }) {
  return <span className="up-file"><span className="up-pdf">PDF</span><span className="up-file-name">{name}</span></span>
}

export default function UploadDemo() {
  const [manual, setManual] = useState<S | null>(null)
  const drawn = useRef<S>(initial) // the state on screen, so taking over starts exactly where the script was
  const take = (patch: Partial<S>) => setManual(m => ({ ...(m ?? drawn.current), ...patch }))

  // A visitor's upload keeps moving on its own, the same tick the script uses
  const live = manual && (manual.phase === 'upload' || manual.phase === 'reading')
  useEffect(() => {
    if (!live) return
    const id = window.setInterval(() => setManual(m => (m ? { ...m, ...step(m) } : m)), 40)
    return () => clearInterval(id)
  }, [live])

  // A real file from the desktop: the same veil, and on drop the same upload, under the file's own name
  const depth = useRef(0)
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files')
  const drag = {
    onDragEnter: (e: DragEvent) => { if (!hasFiles(e)) return; e.preventDefault(); depth.current += 1; take({ over: true, fly: null }) },
    onDragOver: (e: DragEvent) => { if (hasFiles(e)) e.preventDefault() },
    onDragLeave: (e: DragEvent) => { if (!hasFiles(e)) return; depth.current = Math.max(0, depth.current - 1); if (!depth.current) take({ over: false }) },
    onDrop: (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth.current = 0
      const names = Array.from(e.dataTransfer.files).slice(0, 4).map(f => f.name)
      setManual({ ...initial, phase: 'upload', names: names.length ? names : NAMES, fails: -1 })
    },
  }

  return (
    <div className="mesa-demo" {...(TOUCH ? {} : drag)}>
      <Stage<S>
        width={880}
        height={500}
        compact={{ below: 620, width: 358, height: 470 }}
        initial={initial}
        poster={poster}
        script={manual ? undefined : script}
        controlled={manual ?? undefined}
        cursor={{ at: { wide: { x: 866, y: 300 }, compact: { x: 352, y: 300 } } }}
        play="loop"
        fill
        fidelity="standard"
        className="mesa-look up"
      >
        {(s, _rect, layout) => {
          drawn.current = s
          const total = n(s)
          const r = ready(s)
          const busy = s.phase === 'upload' || s.phase === 'reading' || s.phase === 'paused'
          const failed = failedName(s)
          const uploading = s.phase === 'upload'
          const filesDone = Math.min(total, Math.floor((s.up / 100) * total + 0.001))
          const readSub = (() => {
            const bits = [`${r} of ${total} ready`]
            if (r < total) bits.push('1 reading')
            if (total - r - 1 > 0) bits.push(`${total - r - 1} queued`)
            return bits.join(' · ')
          })()
          return (
            <>
              <Window
                className="up-win"
                title={SPACE}
                sidebarWidth={176}
                sidebar={layout === 'wide' ? (
                  <div className="up-side">
                    <div className="up-org"><span className="up-org-mark" aria-hidden /> <Text>Redbed Minerals</Text></div>
                    <div className="up-nav">
                      {[64, 52, 46, 70].map((w, i) => <span key={i} className="up-nav-row"><Bar w={12} h={12} r={3} tone={3} /><Bar w={w} h={6} tone={3} /></span>)}
                    </div>
                    <div className="up-nav up-spaces">
                      <span className="up-nav-row is-on"><span className="up-space-dot" aria-hidden /><Text>{SPACE}</Text></span>
                      {[88, 70, 96].map((w, i) => <span key={i} className="up-nav-row up-sub"><Bar w={w} h={6} tone={2} /></span>)}
                    </div>
                    {/* The same progress follows you round the app: flat in the sidebar, a 4 px bar */}
                    <div className="up-side-activity" data-on={busy || undefined} aria-hidden>
                      <div className="up-side-row">
                        {s.phase === 'paused' ? <span className="up-ico up-muted"><Paused /></span> : <span className="up-ico up-oxide"><Spin /></span>}
                        <span className="up-side-label">{uploading ? `Uploading · ${SPACE}` : s.phase === 'paused' ? `Paused · ${SPACE}` : `Reading · ${SPACE}`}</span>
                        <span className="up-num">{Math.round(uploading ? s.up : s.read)}%</span>
                      </div>
                      <div className="up-track is-slim"><div className="up-fill" data-tone={s.phase === 'paused' ? 'muted' : 'work'} style={{ width: `${Math.max(4, Math.round(uploading ? s.up : s.read))}%` }} /></div>
                    </div>
                  </div>
                ) : undefined}
              >
                <div className="up-main">
                  <div className="up-col">
                    <div className="up-q"><Bar w={layout === 'wide' ? 190 : 150} h={7} tone={2} /></div>
                    <div className="up-turn">
                      <span className="up-logo" aria-hidden />
                      <div className="up-bars"><Bar w="96%" h={6} tone={2} /><Bar w="88%" h={6} tone={2} /><Bar w="52%" h={6} tone={2} />
                        <span className="up-sources"><span className="up-pdf">PDF</span><span className="up-pdf">PDF</span><Bar w={92} h={6} tone={2} /></span>
                      </div>
                    </div>

                    {/* The banner: the upload, then the reading, each with a bar you can see */}
                    <div className="up-banner-wrap" data-on={busy || undefined}>
                      <div className="up-clip"><div className="up-banner" aria-live="polite">
                        {!s.retried && (
                          <div className="up-block">
                            <div className="up-row">
                              {uploading ? <span className="up-ico up-oxide"><UploadI moving /></span> : <span className="up-ico up-ok"><Done /></span>}
                              <div className="up-text">
                                <div className="up-title-line">
                                  <span className="up-title">{uploading ? `Uploading to ${SPACE}…` : 'Upload finished'}</span>
                                  <span className="up-pct">{Math.round(s.up)}%</span>
                                </div>
                                <span className="up-line2">{uploading ? `${filesDone} of ${total} ${total === 1 ? 'file' : 'files'}` : `${total} ${total === 1 ? 'document' : 'documents'} added`}</span>
                              </div>
                            </div>
                            <Progress value={s.up} tone={uploading ? 'work' : 'ok'} />
                          </div>
                        )}
                        <div className="up-block up-reading" data-on={!uploading || undefined}>
                          <div className="up-reading-in">
                          <div className="up-row">
                            {s.phase === 'paused' ? <span className="up-ico up-muted"><Paused /></span> : <span className="up-ico up-oxide"><Spin /></span>}
                            <div className="up-text">
                              <div className="up-title-line">
                                <span className="up-title" data-long={s.phase !== 'paused' || undefined}>{s.phase === 'paused' ? 'Reading paused' : 'Mesa is reading & labeling your documents…'}</span>
                                <span className="up-pct">{Math.round(s.read)}%</span>
                                <span className="up-actions">
                                  <button
                                    type="button"
                                    className="up-btn"
                                    data-target="toggle"
                                    data-cursor="pointer"
                                    disabled={uploading}
                                    onClick={() => take({ phase: s.phase === 'paused' ? 'reading' : 'paused' })}
                                  >
                                    {s.phase === 'paused' ? <PlayI /> : <PauseI />}{s.phase === 'paused' ? 'Resume' : 'Pause'}
                                  </button>
                                  {layout === 'wide' && <span className="up-quiet">Cancel</span>}
                                </span>
                              </div>
                              <span className="up-line2">{s.phase === 'paused' ? `${r} ready · ${total - r} ${total - r === 1 ? 'document' : 'documents'} waiting` : readSub}</span>
                            </div>
                          </div>
                          <Progress value={s.read} tone={s.phase === 'paused' ? 'muted' : 'work'} />
                          </div>
                        </div>
                      </div></div>
                    </div>

                    {/* When it ends, Mesa says what happened in the chat, on its own line */}
                    <div className="up-say" data-on={s.phase === 'end' || undefined} role={failed ? 'alert' : undefined}>
                      <span className="up-logo" aria-hidden />
                      {failed ? (
                        <span className="up-say-line">
                          <span className="up-danger">Mesa couldn't read “{failed.replace(/\.pdf$/, '')}” yet.</span>
                          <button
                            type="button"
                            className="up-retry"
                            data-target="retry"
                            data-cursor="pointer"
                            tabIndex={s.phase === 'end' ? 0 : -1}
                            onClick={() => take({ phase: 'reading', retried: true, read: Math.floor(((total - 1) / total) * 100) })}
                          >
                            <Again />Retry
                          </button>
                        </span>
                      ) : (
                        <span className="up-say-line"><span className="up-ico up-ok"><Done /></span>All {total} {total === 1 ? 'document' : 'documents'} ready</span>
                      )}
                    </div>
                  </div>
                  <div className="up-composer"><Bar w={140} h={7} tone={2} /><span className="up-send" aria-hidden /></div>
                </div>
              </Window>

              {/* The whole window while files are over it: a white veil inside a long-dashed Oxide edge */}
              <div className="up-veil" data-on={s.over || undefined} aria-hidden>
                <div className="up-veil-frame">
                  <svg className="up-dash"><rect x="0.75" y="0.75" rx="9.25" /></svg>
                  <span className="up-veil-icon"><UploadI /></span>
                  <p className="up-veil-title">Drop to add to {SPACE}</p>
                  <p className="up-veil-sub">PDFs, Word, Excel, scans, ZIPs or a whole folder</p>
                </div>
              </div>

              {/* The stack under the pointer, on its way in from the desktop */}
              {s.fly && (
                <div className="up-fly" style={{ translate: `${s.fly.x}px ${s.fly.y}px` }} aria-hidden>
                  <div className="up-stack">
                    {s.names.slice(0, 3).map((name, i) => <div key={name} className="up-card" style={{ '--i': i } as CSSProperties}><File name={name} /></div>)}
                  </div>
                  <span className="up-count">{s.names.length}</span>
                </div>
              )}
            </>
          )
        }}
      </Stage>
      <div className="mesa-demo-bar">
        {manual
          ? <button type="button" onClick={() => setManual(null)}>Replay</button>
          : <span className="hint">{TOUCH ? 'tap Pause to try it' : 'click Pause, or drag a file from your desktop onto the window'}</span>}
      </div>
    </div>
  )
}
