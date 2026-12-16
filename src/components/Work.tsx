import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useReveal } from '../useReveal'
import { balance, useColumnCount } from '../layout'
import { imgAt, interactions, linkProps, profile, projects, type Interaction, type Project } from '../data'
import { caseStudies } from '../caseStudies'
import Peek from './Peek'
import Polaroid from './Polaroid'
import IxView from './IxView'
// The 3D Polaroid loads wherever there's WebGL and motion is allowed, phones and tablets included (it works by touch);
// everyone else keeps the flat one.
// It's a separate download, fetched after the page is up, so it never slows the first paint
const Polaroid3D = lazy(() => import('./Polaroid3D'))
// How long the home page's entrance may wait for the 3D Polaroid, and how long the first-visit countdown runs
const HERO_WAIT = 3000, COUNT_LEN = 3 * 460
// The countdown plays once per browser session, on the first visit only, and never with reduced motion
// (sessionStorage can be blocked: then it just doesn't play)
function countdownDue() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { if (sessionStorage.getItem('intro-seen')) return false; sessionStorage.setItem('intro-seen', '1'); return true } catch { return false }
}
const can3D = (() => {
  if (typeof window === 'undefined') return false
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
})()

// Home page: the work as a short text list in three sections, no thumbnails; each project's cover sits at the top
// of its own page. Case studies open their page, brand and visual work opens the company's site (or a quick look when
// there's no site). Hidden projects (school work) stay off the list; their pages still work
const visible = projects.filter(p => !p.hidden)
const byId = (id: string) => visible.find(p => p.id === id)!
// Mesa's three stories are cards of their own: the product and its design system (design engineering, shipped in
// code) and the rebrand (branding)
const DESIGN_ENG = ['mesa-product', 'mesa-system', 'fit-check', 'toolkit', 'tactile']
const BRAND_CASES = ['mesa-brand']
// Strongest first: the order a hiring manager should meet the work in, everywhere it's listed. Mesa leads (the
// founding role, shipped in code, the deepest story), then the live client app, then the rest by depth. Anything not
// named keeps its place after these
const RANK = ['mesa-product', 'mesa-system', 'mesa-brand', 'fit-check', 'scout', 'cosign', 'tactile', 'backtrack', 'toolkit']
const rank = (p: Project) => { const i = RANK.indexOf(p.id); return i < 0 ? RANK.length : i }
const byRank = (list: Project[]) => list.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map(x => x.p)
const BY_KIND = [
  { id: 'design-engineering', label: 'Design engineering', items: byRank(DESIGN_ENG.map(byId)) },
  { id: 'product-design', label: 'Product & UX design', items: byRank(visible.filter(p => p.featured && !DESIGN_ENG.includes(p.id) && !BRAND_CASES.includes(p.id))) },
  { id: 'brand-visual', label: 'Branding', items: [...BRAND_CASES.map(byId), ...visible.filter(p => !p.featured)] },
]
const LISTS = BY_KIND
// Brand and visual work without a site of its own opens a quick look
// Cards show everything as one wall, in the same order as the lists
const ALL = byRank(LISTS.flatMap(g => g.items))
// A full case study: its own page on this site (not a quick look, an outside site, or a demo video)
// Backtrack (a concept) and Tactile (a hackathon) stay under All and their kind; Case studies is the strongest few
const NOT_IN_CASES = ['backtrack', 'tactile']
const isCase = (p: Project) => !!p.featured && !p.soon && p.href.startsWith('/work/') && !NOT_IN_CASES.includes(p.id)
// The tabs: the home page opens on the case studies; All and the three kinds sit beside it
const FILTERS = [
  { id: 'all', label: 'All', items: ALL },
  { id: 'case', label: 'Case studies', items: ALL.filter(isCase) },
  // Tab order: design engineering first, then product, then branding
  ...['design-engineering', 'product-design', 'brand-visual'].map(id => BY_KIND.find(g => g.id === id)!).map(g => ({ id: g.id, label: g.label, items: g.items })),
]
// The last tab isn't projects: it's a wall of interaction clips (data.ts, `interactions`), no case study behind them
const IX_TAB = { id: 'interactions', label: 'Interaction design', n: interactions.length }
const TABS = [...FILTERS.map(f => ({ id: f.id, label: f.label, n: f.items.length })), IX_TAB]
const peekable = BY_KIND.find(g => g.id === 'brand-visual')!.items.filter(p => !p.site && !p.soon && caseStudies[p.id] && !caseStudies[p.id].locked) // quick view would show a locked page's pictures
const year = (when?: string) => when?.match(/\d{4}/)?.[0] ?? ''

// The work shows as cards with covers (the default) or as text rows; the switch above the work remembers the choice
type View = 'rows' | 'cards'
const VIEW_KEY = 'work-view'
const savedView = (): View => { try { return localStorage.getItem(VIEW_KEY) === 'rows' ? 'rows' : 'cards' } catch { return 'cards' } }

// Card cover: a looping muted clip when the project has one (played only while on screen), otherwise the image
function Cover({ p }: { p: Project }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true // React doesn't reliably set this, and browsers only autoplay muted video
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.2 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  if (!p.img) return <span className="card-empty">{p.title}, coming soon</span> // nothing to show yet
  return p.video
    ? <video ref={ref} src={p.video} poster={p.img} muted loop playsInline preload="metadata" aria-label={`${p.title} preview`} />
    : <img src={p.img.includes('framerusercontent.com/images') ? imgAt(p.img, 1200) : p.img} alt={`${p.title} preview`} loading="lazy" />
}

// One interaction: the clip loops, muted, while it's on screen (with reduced motion it stays on its poster), and the
// title and where it ships sit under it. Clicking it opens the clip big (IxView), grown out of the tile
function IxTile({ x, onOpen }: { x: Interaction; onOpen: (x: Interaction, from: DOMRect, at: number) => void }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.2 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <figure className="card ix-tile reveal">
      <button
        type="button"
        className="ix-open"
        data-ix={x.id}
        aria-haspopup="dialog"
        aria-label={`Open: ${x.title}`}
        onClick={e => { const m = e.currentTarget.querySelector('.card-media')!; onOpen(x, m.getBoundingClientRect(), ref.current?.currentTime ?? 0) }}
      >
        <span className="card-media" style={{ aspectRatio: x.aspect }}>
          <video ref={ref} src={x.src} poster={x.poster} muted loop playsInline preload="metadata" style={x.focus ? { objectPosition: x.focus } : undefined} />
        </span>
      </button>
      <figcaption className="ix-cap"><span className="ix-title">{x.title}</span><span className="ix-where">{x.where}</span></figcaption>
    </figure>
  )
}

// Which hero the home page opens with: 'about' = the short intro paragraphs (like the old portfolio),
// 'tagline' = the big serif headline
const HERO: 'about' | 'tagline' = 'about'

// Underlined inline link for the hero paragraphs (external links open in a new tab)
const L = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="underline" {...linkProps(href)}>{children}</a>

// Small brand marks at the start of a link in the hero copy, sized to the text.
// Each sits in a nowrap span with the link's first word so it never ends up alone at the end of a line
const FigmaMark = () => (
  <svg className="inline-logo" viewBox="0 0 38 57" aria-hidden>
    <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
    <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
    <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
    <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
    <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
  </svg>
)
// Capital One's newer circle mark (traced from the official artwork; no public vector exists).
// Same height as the Figma mark so the two sit evenly in the sentence.
const CapitalOneLogo = () => (
  <svg className="inline-logo" viewBox="155 33 390 348" aria-hidden>
    <path d="M236.8 121.5A157 157 0 1 1 211.6 201.5" fill="none" stroke="#cc2427" strokeWidth="31" strokeLinecap="round" />
    <path fill="#cc2427" d="M174 137L255 134C292 126 352 125 421 140C450 147 463 164 463 180C462 196 441 222 409 250C380 274 333 306 292 327L270 316C300 290 332 254 330 222C328 197 300 171 252 166L174 165A14 14 0 0 1 174 137Z" />
  </svg>
)
// Francois Labs' mark: the white glyph from their logo, cut out of its black square (public/francois-labs-mark.png)
// and painted in the text's own color, so it sits on the dark page and in the light theme alike
const FrancoisMark = () => <span className="inline-logo inline-logo-francois" aria-hidden />
// Mesa's mark, in the text's color. Mesa has no public site yet, so its name is white like the links but isn't one
const MesaMark = () => (
  <svg className="inline-logo" viewBox="0 0 225 207" aria-hidden>
    <path fill="currentColor" d="M224.219 206.779H174.525V57.7912H116.141L59.2344 206.779H0L78.9788 0H224.219V206.779Z" />
    <path fill="currentColor" d="M170.818 0H225V206.779H170.818V0Z" />
  </svg>
)
const siteOf = (id: string) => projects.find(p => p.id === id)!.site!

// The intro paragraphs, with links (only shown here; the About page no longer repeats them)
const heroParas = [
  <>Right now I'm the founding design engineer at <L href="https://www.linkedin.com/company/142963029/"><span className="nowrap"><MesaMark />Mesa</span></L>, building AI software for oil &amp; gas. I own design, brand, and product, and I ship it in code. I also still do client work at <L href="https://www.francoislabs.com/"><span className="nowrap"><FrancoisMark />Francois</span> Labs</L>, a design studio for startups, where I've worked across <L href={siteOf('cosign')}>fintech</L>, <L href={siteOf('arist')}>AI</L>, <L href={siteOf('tennr')}>healthcare</L>, <L href="/work/scout">B2B</L>, and more.</>,
  <>I'm studying Media Arts and Design at UT Dallas with a certificate in Applied Experience Design &amp; Research. I'm also a <L href="https://www.instagram.com/figmacampusleaders/"><span className="nowrap"><FigmaMark />Figma</span> Campus Leader</L> and a <L href="https://bass.utdallas.edu/news/capital-one-expands-student-opportunities-with-new-scholarship/"><span className="nowrap"><CapitalOneLogo />2x Capital One</span> Design &amp; Research Scholar</L>.</>,
]

export default function Work() {
  const root = useReveal<HTMLDivElement>()
  const heroBox = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [previewing, setPreviewing] = useState(false)
  const polaroidCard = useRef<HTMLSpanElement>(null) // the flat Polaroid's card: where the 3D one sits
  // The first screen comes in as one sequence (.hero-in), and it waits for the 3D Polaroid so the print and its
  // arrows come in with everything else instead of popping in later. On a first visit a 3 2 1 countdown covers the
  // wait. It starts when the fonts are in, the 3D print has drawn, and the countdown is over, but never later than
  // HERO_WAIT after the page opened. If the 3D print is slower than that, the flat photo comes in with the hero and
  // the 3D print fades in on top of it once both are done, then the flat one steps aside
  const [ready3D, setReady3D] = useState(false) // the 3D print has drawn its first frame
  const [entered, setEntered] = useState(false) // the flat photo's entrance has finished
  const [go, setGo] = useState(() => document.documentElement.classList.contains('hero-go')) // the entrance has started
  const [withHero, setWithHero] = useState(false) // the 3D print was ready in time to come in with the hero
  const [counting] = useState(() => !go && countdownDue()) // show the countdown
  const [fontsOk, setFontsOk] = useState(false), [counted, setCounted] = useState(!counting), [late, setLate] = useState(false)
  useEffect(() => {
    if (go) return
    const ok = () => setFontsOk(true)
    Promise.all([document.fonts?.load('500 48px Geist'), document.fonts?.load('350 18px Geist')]).then(ok, ok)
    const t1 = setTimeout(ok, 1500)
    const t2 = counting ? setTimeout(() => setCounted(true), COUNT_LEN) : undefined
    const t3 = setTimeout(() => setLate(true), HERO_WAIT)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [go, counting])
  // Only worth waiting for when the photo is on the first screen. On a phone it sits below the text, the 3D print
  // doesn't draw until it's scrolled near, and the hero would sit waiting for nothing
  const [wait3D, setWait3D] = useState(can3D)
  useLayoutEffect(() => { const r = polaroidCard.current?.getBoundingClientRect(); if (r && r.top > innerHeight) setWait3D(false) }, [])
  useEffect(() => {
    if (go || !((fontsOk && counted && (ready3D || !wait3D)) || late)) return
    setWithHero(can3D && ready3D)
    document.documentElement.classList.add('hero-go')
    setGo(true)
  }, [go, fontsOk, counted, ready3D, wait3D, late])
  const show3D = ready3D && (withHero || entered)
  const [handedOver, setHandedOver] = useState(false)
  useEffect(() => {
    if (!show3D) return
    if (withHero) { setHandedOver(true); return } // came in together: the flat one was never on screen
    const t = setTimeout(() => setHandedOver(true), 320); return () => clearTimeout(t)
  }, [show3D, withHero])
  const [peek, setPeek] = useState<number | null>(null) // index into `peekable` of the open quick view
  const [view, setView] = useState<View>(savedView)
  const pickView = (v: View) => { setView(v); try { localStorage.setItem(VIEW_KEY, v) } catch { /* private mode */ } }
  const n = Math.min(useColumnCount(), 2) // cards: two big columns at most (one on phones)
  // Filter: all the work, or one kind of it (the tabs carry how many projects each holds)
  const [filter, setFilter] = useState('case')
  // The tabs stay hidden on the first screen (they'd peek in under the intro) and fade in on the first scroll
  const [barIn, setBarIn] = useState(() => typeof window !== 'undefined' && window.scrollY > 4)
  useEffect(() => {
    if (barIn) return
    const on = () => { if (window.scrollY > 4) setBarIn(true) }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [barIn])
  // Rows keep their sections (and labels) for Case studies and All; one kind shows just its own list
  const shown = filter === 'all' ? LISTS
    : filter === 'case' ? LISTS.map(g => ({ ...g, items: g.items.filter(isCase) })).filter(g => g.items.length)
    : BY_KIND.filter(g => g.id === filter)
  // Cards in rank order: the first two open the two columns, so the strongest work is the top row
  const columns = useMemo(() => balance(FILTERS.find(f => f.id === filter)?.items ?? [], n), [filter, n])
  // The interaction wall is denser: three columns on laptops, like a wall of clips, two on tablets, one on phones
  const nIx = useColumnCount()
  const ixColumns = useMemo(() => balance(interactions, nIx, 0.2), [nIx]) // 0.2: each tile's two-line caption
  const isIx = filter === IX_TAB.id
  // The open interaction: which one, the tile it grew from, and the moment its clip was at
  const [ixOpen, setIxOpen] = useState<{ i: number; from: DOMRect; at: number } | null>(null)
  const openIx = (x: Interaction, from: DOMRect, at: number) => setIxOpen({ i: interactions.indexOf(x), from, at })
  // An opened clip whose tile has a narrower crop shrinks back into the tile's own media box
  const tileOf = (id: string) => document.querySelector<HTMLElement>(`.ix-open[data-ix="${id}"] .card-media`)

  // Hovering the headline (or a company name) pops up a small window that trails the cursor.
  // Near the right edge it flips to the left of the cursor so it never runs off screen; the site
  // preview sits above the cursor (so the name you're hovering stays visible) unless there's no room.
  useEffect(() => {
    const boxes = [heroBox.current].filter((b): b is HTMLDivElement => !!b)
    const target = { x: 0, y: 0 }
    const pos = { x: 0, y: 0 }
    let raf = 0
    const loop = () => {
      pos.x += (target.x - pos.x) * 0.16
      pos.y += (target.y - pos.y) * 0.16
      boxes.forEach(box => {
        box.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
        box.classList.toggle('is-flipped', pos.x + box.offsetWidth + 48 > innerWidth)
        box.classList.toggle('is-below', pos.y - box.offsetHeight - 100 < 0) // too close to the top to fit above
      })
      raf = requestAnimationFrame(loop)
    }
    const move = (e: PointerEvent) => {
      if (!boxes.some(b => b.classList.contains('is-open'))) { pos.x = e.clientX; pos.y = e.clientY }
      target.x = e.clientX
      target.y = e.clientY
    }
    // Scrolling away closes the floating previews too (the pointer never "leaves" when the page moves instead)
    const scrolled = () => setPreviewing(false)
    raf = requestAnimationFrame(loop)
    window.addEventListener('pointermove', move)
    window.addEventListener('scroll', scrolled, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); window.removeEventListener('scroll', scrolled) }
  }, [])

  useEffect(() => {
    const v = video.current
    if (!v) return // the film preview only lives in the tagline hero
    v.muted = true // React doesn't reliably set this, and browsers only autoplay muted video
    if (previewing) v.play().catch(() => {})
    else v.pause()
  }, [previewing])


  // One line per project: the name, a one-line summary, and the year. The whole row opens it
  const renderRow = (p: Project) => {
    const at = peekable.indexOf(p) // >= 0: brand and visual work that opens a quick look
    const inner = (
      <>
        <span className="work-row-name">{p.title}</span>
        <span className="work-row-summary">{p.summary}</span>
        <span className="work-row-when">{year(p.when)}</span>
      </>
    )
    // Nothing to open yet
    if (!p.href) return <li key={p.id}><div className="work-row is-soon"><span className="work-row-name">{p.title}</span><span className="work-row-summary">{p.summary}</span><span className="work-row-when">Coming soon</span></div></li>
    // Brand and visual work with a live site links straight to it (new tab), no quick look
    if (!p.featured && p.site) return <li key={p.id}><a {...linkProps(p.site)} className="work-row is-external">{inner}</a></li>
    return (
      <li key={p.id}>
        {at >= 0
          ? <button type="button" className="work-row" onClick={() => setPeek(at)} aria-haspopup="dialog">{inner}</button>
          : <a {...linkProps(p.href)} className={`work-row${p.href.startsWith('http') ? ' is-external' : ''}`}>{inner}</a>}
      </li>
    )
  }

  // Cards: every cover at its own shape (never cropped), stacked in staggered columns. Each card says what it opens
  // (a case study, a quick look, the company's site, a demo); one with nothing to open yet carries a Coming soon badge
  // on its cover and doesn't react. The name sits under the cover on touch screens, over its bottom edge on hover
  const renderCard = (p: Project) => {
    const at = peekable.indexOf(p)
    const external = !p.featured && !!p.site
    const opens = !p.href ? null : at >= 0 ? 'Quick look' : external ? 'Visit site ↗' : p.href.startsWith('http') ? 'Watch demo ↗' : p.opens ?? (caseStudies[p.id]?.locked ? 'Private · Case study →' : 'Case study →')
    const inner = (
      <>
        <span className="card-media" style={{ aspectRatio: p.aspect }}>
          <Cover p={p} />
          {!opens && <span className="card-badge">Coming soon</span>}
        </span>
        <span className="card-cap">
          <span className="card-name">{p.title}<span className="card-when"> · {p.when}</span></span>
          {opens && <span className="card-opens">{opens}</span>}
        </span>
      </>
    )
    const label = `${p.title}: ${opens}`
    return (
      <article key={p.id} className="card reveal">
        {!opens
          ? <div className="card-link is-soon">{inner}</div>
          : at >= 0
            ? <button type="button" className="card-link" onClick={() => setPeek(at)} aria-haspopup="dialog" aria-label={label}>{inner}</button>
            : <a {...linkProps(external ? p.site! : p.href)} className="card-link" aria-label={label} data-cursor-label={external ? 'Visit site ↗' : undefined}>{inner}</a>}
      </article>
    )
  }

  return (
    <div ref={root}>
      {counting && (
        <div className={`intro-count${go ? ' is-done' : ''}`} aria-hidden>
          <div className="intro-count-slot">
            {['3', '2', '1'].map((n, i) => <span key={n} style={{ '--n': i } as CSSProperties}>{n}</span>)}
          </div>
        </div>
      )}
      {HERO === 'about' ? (
        <section className="intro intro-about">
          <div className="intro-text">
          <h1 className="intro-lead intro-hello">
            <span className="hero-in" style={{ '--i': 1 } as CSSProperties}>Hey, I'm Christopher.</span>
            <span className="intro-hello-sub hero-in" style={{ '--i': 2 } as CSSProperties}>A product designer who builds what he designs.</span>
          </h1>
          {heroParas.map((para, i) => (
            <p key={i} className="intro-para hero-in" style={{ '--i': 3 + i } as CSSProperties}>{para}</p>
          ))}
          <p className="intro-para intro-status hero-in" style={{ '--i': 3 + heroParas.length } as CSSProperties}>
            <span className="intro-icons">
              <a href={profile.links.find(l => l.label === 'X')!.href} target="_blank" rel="noreferrer" aria-label="X (Twitter)">
                <svg viewBox="0 0 24 24" aria-hidden><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
              <a href={profile.links.find(l => l.label === 'LinkedIn')!.href} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                {/* A solid square reads bigger than the open shapes beside it, so it's drawn a touch smaller */}
                <svg viewBox="0 0 24 24" aria-hidden className="is-solid"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.71 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 4.892v6.249zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
              </a>
              <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`}>
                <svg viewBox="0 0 24 24" aria-hidden><path fill="currentColor" d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" /></svg>
              </a>
            </span>
          </p>
          </div>
          {/* Instant-film print: thick paper border with the wide bottom edge, and a film look on the photo (all CSS) */}
          <Polaroid
            ghost={handedOver || withHero}
            nav={can3D}
            cardRef={polaroidCard}
            style={{ '--i': 3 } as CSSProperties}
            onEntered={() => setEntered(true)}
            src="/about/hero-night.jpg"
            alt="Christopher standing on a street at night, lit by a camera flash, with signs glowing behind"
            width={1400}
            height={1400}
          />
          {can3D && <Suspense fallback={null}><Polaroid3D slot={polaroidCard} show={show3D} enter={withHero} onReady={() => setReady3D(true)} /></Suspense>}
        </section>
      ) : (
      <section className="intro">
        <h1 className="intro-lead">
          {/* Inline, so only the words themselves (not the empty space around them) open the video */}
          <span
            onPointerEnter={e => e.pointerType === 'mouse' && setPreviewing(true)}
            onPointerLeave={() => setPreviewing(false)}
          >
            <span className="rise" style={{ animationDelay: '.1s' }}>I'm Christopher, a product designer who cares about</span>{' '}
            <span className="rise" style={{ animationDelay: '.35s' }}>storytelling, solving ambiguous problems, and <span className="nowrap">visual polish.</span></span>
          </span>
        </h1>
        <div ref={heroBox} className={`float-preview ${previewing ? 'is-open' : ''}`} aria-hidden>
          <div className="float-preview-frame">
            <video ref={video} src="/hero.mp4" muted loop playsInline preload="auto" />
          </div>
        </div>
      </section>
      )}

      {/* The work as a short text list under the intro (it comes in last in the first screen's entrance) */}
      <div className={`work-lists hero-in is-${isIx ? 'cards' : view}`} style={{ '--i': 6 } as CSSProperties}>
        {/* Above the work: the filter tabs on the left, the rows / cards switch on the right */}
        <div className={`work-bar${barIn ? ' is-in' : ''}`}>
          <div className="work-filter" role="group" aria-label="Filter the work">
            {TABS.map(f => (
              <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}<span className="work-filter-n">{f.n}</span>
              </button>
            ))}
          </div>
          {/* Clips have no list form, so the rows / cards switch steps aside on the interaction wall */}
          <div className="work-view" role="group" aria-label="Show the work as" hidden={isIx}>
            <button type="button" aria-pressed={view === 'rows'} aria-label="List" title="List" onClick={() => pickView('rows')}>
              <svg viewBox="0 0 16 16" aria-hidden><path d="M2 4h12M2 8h12M2 12h12" /></svg>
            </button>
            <button type="button" aria-pressed={view === 'cards'} aria-label="Cards" title="Cards" onClick={() => pickView('cards')}>
              <svg viewBox="0 0 16 16" aria-hidden><rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" /><rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" /></svg>
            </button>
          </div>
        </div>
        {isIx
          ? (
            <div key="ix" className="work-masonry ix-wall" style={{ '--cols': nIx } as CSSProperties}>
              {ixColumns.map((col, i) => <div key={i} className="work-masonry-col">{col.map(x => <IxTile key={x.id} x={x} onOpen={openIx} />)}</div>)}
            </div>
          )
          : view === 'rows'
          ? shown.map(g => (
            <section key={g.id} id={g.id} className="work-list" aria-labelledby={`${g.id}-label`}>
              {/* With one kind picked, its tab already names it: the label stays for screen readers only */}
              <h2 id={`${g.id}-label`} className={filter === 'all' || filter === 'case' ? 'work-list-label' : 'sr-only'}>{g.label}</h2>
              <ul>{g.items.map(renderRow)}</ul>
            </section>
          ))
          : (
            <div key={filter} className="work-masonry" style={{ '--cols': n } as CSSProperties}>
              {columns.map((col, i) => <div key={i} className="work-masonry-col">{col.map(renderCard)}</div>)}
            </div>
          )}
      </div>

      {ixOpen && (
        <IxView
          items={interactions}
          index={ixOpen.i}
          from={{ x: ixOpen.from.left, y: ixOpen.from.top, w: ixOpen.from.width, h: ixOpen.from.height }}
          startAt={ixOpen.at}
          tileOf={tileOf}
          onIndex={i => setIxOpen(o => o && { ...o, i })}
          onClose={() => setIxOpen(null)}
        />
      )}

      {peek !== null && (
        <Peek
          project={peekable[peek]}
          onNext={() => setPeek((peek + 1) % peekable.length)}
          onPrev={() => setPeek((peek - 1 + peekable.length) % peekable.length)}
          onClose={() => setPeek(null)}
        />
      )}

    </div>
  )
}
