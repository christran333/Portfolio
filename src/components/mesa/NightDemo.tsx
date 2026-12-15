import { useEffect, useRef, useState, type ReactNode } from 'react'
import './night.css'

// The night of 11 December 2026, 18:25 to 20:31, replayed from the session transcript and the commits it made.
// Chris's lines are his own words as typed (swearing swapped for [brackets], obvious typos left). Claude's turns are
// summarised from what it did; its numbers are its own audit counts and the test runs. While on screen it plays one
// turn at a time; the time rail underneath jumps to any turn, and touching it stops the tour.
type Turn = { t: string; who: 'chris' | 'claude' | 'slack'; body: ReactNode; label: string }

const Stat = ({ n, l }: { n: string; l: string }) => <span className="nd-stat"><b>{n}</b>{l}</span>
const Pick = ({ q, a, own }: { q: string; a: string; own?: boolean }) => (
  <span className="nd-pick"><span>{q}</span><b data-own={own || undefined}>{a}</b></span>
)

const TURNS: Turn[] = [
  { t: '18:25', who: 'chris', label: 'The ask', body: <>I need to clean up the repo and create like a very strong design system, because it's kind of getting held by one markdown document… delete like previous random [stuff] that might be [messing] up when we're building things.</> },
  { t: '18:26', who: 'chris', label: 'Typed mid-turn', body: <>even like animations and stuff will be really important, and like having very specific things that you have to apply so the brand is coherent. And you can ask as many questions as you need because I'm in charge of all the design.</> },
  { t: '18:30', who: 'claude', label: 'Audit', body: <><p>Three agents read the web app, the landing page and every design doc. What they counted:</p><div className="nd-stats"><Stat n="~620" l="raw hex colours" /><Stat n="244" l="one-off text sizes" /><Stat n="218" l="one-off corners" /><Stat n="182" l="hand-built cards" /><Stat n="10" l="animation timings" /></div></> },
  { t: '18:33', who: 'claude', label: 'Questions', body: <><p>Four rounds of questions, each with a recommended answer. Chris took it seven times and wrote his own once:</p><div className="nd-picks"><Pick q="Palette" a="Neutral + Oxide" /><Pick q="Accents" a="The app's newer set" /><Pick q="Home" a="Main repo + tokens file" /><Pick q="Experiments" a="Remove Soft and Clay" /><Pick q="Motion" a="One curve, 3 speeds" /><Pick q="Card hover" a="Rise 2 px + deeper shadow" /><Pick q="Type floor" a="12 px, 11 for tags" /><Pick q="Icons" own a="“landing page icons should stay… it depends on which”" /></div></> },
  { t: '18:40', who: 'claude', label: 'The doc', body: <p>Drafts <code>MESA-DESIGN.md</code>: 405 lines, six rules, a “Do not” list and a checklist. One place for the rules; values live only in <code>tokens.css</code>.</p> },
  { t: '18:41', who: 'chris', label: 'The real question', body: <>is one markdown strong enough?</> },
  { t: '18:41', who: 'claude', label: 'No', body: <p>No. Most of Mesa's code is written by AI and by Collin, and a doc only works if someone reads it at the right moment. Four layers instead: tokens, components, checks that fail, and a live reference page.</p> },
  { t: '18:44', who: 'chris', label: 'The line', body: <>i dont want to destroy anything we have just make a coherent design system moving forward. im in control of this so i have to be careful</> },
  { t: '18:48', who: 'claude', label: 'The guard', body: <><p>A design guard, built on the pattern of Collin's UI guard: ten rules as tests. The 1,897 breaks already in the code are counted, and the counts can only go down.</p><div className="nd-run"><span>throwaway file, 7 breaks</span><b className="nd-ok">caught 7 of 7</b></div></> },
  { t: '18:49', who: 'chris', label: 'Huh', body: <>is this what design engineers are doing?<br />can we make these things</> },
  { t: '18:50', who: 'claude', label: 'More checks', body: <><p>A contrast test across both themes, and pixel-exact screenshots with accessibility checks on 12 sample screens.</p><div className="nd-run"><span>contrast pairs</span><b>51 of 54 pass</b></div><div className="nd-run"><span>first screenshot run missed Oxide turning blue on Home</span><b className="nd-bad">tolerance → 0 px</b></div></> },
  { t: '19:17', who: 'claude', label: 'Figma', body: <><p>Chris connects Figma. The file mirrors the code, names and all: “Code is the source.”</p><div className="nd-stats"><Stat n="51" l="colour variables, light + dark" /><Stat n="14" l="text styles" /><Stat n="73" l="component variants" /></div></> },
  { t: '20:01', who: 'claude', label: 'First catch', body: <><p>Five commits land. Then merging dev, the guard fails 4 rules in Collin's new dashboard file, which landed hours earlier.</p><div className="nd-run"><span>visualKit.ts</span><b>grandfathered, Chris's call</b></div></> },
  { t: '20:05', who: 'chris', label: 'Correction', body: <>no i just meant dont change like the main software and like landing page but like all the old [stuff] needs to be removed bc i keep pulling random old [stuff] sometimes</> },
  { t: '20:06', who: 'claude', label: 'Clean-up', body: <p>Claude had read “don't destroy anything” as “delete nothing”. Now: the personal design skill rewritten to hold no values, stale notes deleted, four old worktrees and eight old folders moved to the Trash. If it isn't there, nothing can pull from it.</p> },
  { t: '20:14', who: 'slack', label: 'Handoff', body: <p>To Collin in #design: one doc, the guard, the grandfathered dashboard, the screenshot checks, and two asks: run the check on every pull request, and delete the old desktop UI, because agents keep pulling design rules from it.</p> },
  { t: '20:16', who: 'chris', label: 'Test it', body: <>can we test lik emake a random page and apply our design system</> },
  { t: '20:31', who: 'claude', label: 'It held', body: <><div className="nd-run"><span>new page, shared parts only</span><b className="nd-ok">66 passed · 0 exceptions</b></div><p>And what's missing: no shared table, summary card or page header; one motion constant at 150 ms where the doc says 120; three chip styles on the landing page.</p></> },
]
const WHO = { chris: 'Chris', claude: 'Claude', slack: 'Slack · #design' }

export default function NightDemo() {
  const [shown, setShown] = useState(1)
  const [manual, setManual] = useState(false)
  const [visible, setVisible] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => { if (reduced) setShown(TURNS.length) }, [reduced])

  // One turn at a time; Chris's lines get a beat longer, since they're the point
  useEffect(() => {
    if (manual || !visible || reduced || shown >= TURNS.length) return
    const id = setTimeout(() => setShown(s => s + 1), TURNS[shown - 1].who === 'chris' ? 2600 : 3200)
    return () => clearTimeout(id)
  }, [shown, manual, visible, reduced])

  // Keep the newest turn in view, inside the log only (never scroll the page)
  useEffect(() => {
    const el = log.current; if (!el) return
    const last = el.querySelector<HTMLElement>(`[data-i="${shown - 1}"]`); if (!last) return
    el.scrollTo({ top: last.offsetTop + last.offsetHeight - el.clientHeight + 16, behavior: reduced ? 'auto' : 'smooth' })
  }, [shown, reduced])

  const jump = (i: number) => { setManual(true); setShown(i + 1) }
  const replay = () => { setManual(false); setShown(1) }
  const at = shown - 1

  return (
    <div ref={root} className="nd">
      <div className="nd-head">
        <span className="nd-dots" aria-hidden><i /><i /><i /></span>
        <span>11 December 2026 · one session</span>
        <span className="nd-clock">{TURNS[at].t}</span>
      </div>
      <div ref={log} className="nd-log" aria-live="polite" onWheel={() => setManual(true)} onTouchStart={() => setManual(true)}>
        {TURNS.slice(0, shown).map((x, i) => (
          <div key={i} data-i={i} className={`nd-turn is-${x.who}`}>
            <span className="nd-who">{WHO[x.who]} <em>{x.t}</em></span>
            <div className="nd-body">{x.body}</div>
          </div>
        ))}
      </div>
      <div className="nd-rail" role="tablist" aria-label="Jump to a moment">
        {TURNS.map((x, i) => (
          <button key={i} type="button" role="tab" aria-selected={i === at} aria-label={`${x.t} ${x.label}`} className={`is-${x.who}`} data-past={i < at || undefined} onClick={() => jump(i)}>
            <span className="nd-tip">{x.t} · {x.label}</span>
          </button>
        ))}
      </div>
      <div className="nd-foot">
        <span>{shown} of {TURNS.length}{manual ? '' : visible && shown < TURNS.length ? ' · playing' : ''}</span>
        <button type="button" onClick={replay}>Replay</button>
      </div>
    </div>
  )
}
