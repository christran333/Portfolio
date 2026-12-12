import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useReveal } from '../useReveal'
import { linkProps, profile, projects, type Project } from '../data'
import { caseStudies } from '../caseStudies'
import { FieldCover } from './FieldNotes'
import Peek from './Peek'
import Polaroid from './Polaroid'
// The 3D Polaroid loads wherever there's WebGL and motion is allowed, phones and tablets included (it works by touch);
// everyone else keeps the flat one.
// It's a separate download, fetched after the page is up, so it never slows the first paint
const Polaroid3D = lazy(() => import('./Polaroid3D'))
const can3D = (() => {
  if (typeof window === 'undefined') return false
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
})()

const visible = projects.filter(p => !p.hidden)
const byId = (id: string) => visible.find(p => p.id === id)!
const prints: Record<string, string> = {
  cosign: 'dashboard-overview.jpg', scout: 'thumbnail.webp', backtrack: 'cover.jpg',
  'fit-check': 'result-coach.jpg', toolkit: 'poster.jpg', tactile: 'cover.jpg',
}
const DESIGN_ENG = ['fit-check', 'toolkit', 'tactile']
const LISTS = [
  { id: 'product-design', label: 'Product design', items: visible.filter(p => p.featured && !DESIGN_ENG.includes(p.id)) },
  { id: 'design-engineering', label: 'Design engineering', items: DESIGN_ENG.map(byId) },
  { id: 'brand-visual', label: 'Brand & visual', items: visible.filter(p => !p.featured) },
]
// Brand and visual work without a site of its own opens a quick look
const peekable = LISTS[2].items.filter(p => !p.site && !p.soon && caseStudies[p.id])
const year = (when?: string) => when?.match(/\d{4}/)?.[0] ?? ''

// Underlined inline link for the hero paragraphs (external links open in a new tab)
const L = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="underline" {...linkProps(href)}>{children}</a>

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
const heroParas = [
  <>I'm the founding design engineer at <L href="/work/mesa"><MesaMark />Mesa</L>, building AI software for oil and gas. I also design for startups at <L href="https://www.francoislabs.com/"><FrancoisMark />Francois Labs</L>.</>,
]

export default function Work() {
  const root = useReveal<HTMLDivElement>()
  const polaroidCard = useRef<HTMLSpanElement>(null) // the flat Polaroid's card: where the 3D one sits
  const [ready3D, setReady3D] = useState(false) // the 3D print has drawn its first frame
  const [entered, setEntered] = useState(false) // the flat photo's entrance has finished
  useLayoutEffect(() => {
    document.documentElement.classList.add('hero-go')
  }, [])
  const show3D = ready3D && entered
  const [handedOver, setHandedOver] = useState(false)
  useEffect(() => {
    if (!show3D) return
    const t = setTimeout(() => setHandedOver(true), 320); return () => clearTimeout(t)
  }, [show3D])
  const [peek, setPeek] = useState<number | null>(null) // index into `peekable` of the open quick view

  // One line per project: the name, a one-line summary, and the year. The whole row opens it
  const renderRow = (p: Project) => {
    const at = peekable.indexOf(p) // >= 0: brand and visual work that opens a quick look
    const inner = (
      <>
        <span className="work-row-name">{prints[p.id] && <img loading="lazy" alt="" src={`/work/${p.id}/${prints[p.id]}`} />}{p.title}</span>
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

  return (
    <div ref={root}>
        <section className="intro intro-about">
          <div className="intro-text">
          <h1 className="intro-lead intro-hello">
            <span className="hero-in" style={{ '--i': 1 } as CSSProperties}>I'm Christopher Tran.</span>
            <span className="intro-hello-sub hero-in" style={{ '--i': 2 } as CSSProperties}>I design and build software.</span>
          </h1>
          {heroParas.map((para, i) => (
            <p key={i} className="intro-para hero-in" style={{ '--i': 3 + i } as CSSProperties}>{para}</p>
          ))}
          <p className="intro-para intro-status hero-in" style={{ '--i': 3 + heroParas.length } as CSSProperties}>
            <span className="intro-icons">
              <a className="fn-resume" href={profile.resume} target="_blank" rel="noreferrer">Résumé ↗</a>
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
            ghost={handedOver}
            nav={can3D}
            cardRef={polaroidCard}
            style={{ '--i': 3 } as CSSProperties}
            onEntered={() => setEntered(true)}
            src="/about/hero-night.jpg"
            alt="Christopher standing on a street at night, lit by a camera flash, with signs glowing behind"
            width={1400}
            height={1400}
          />
          {can3D && <Suspense fallback={null}><Polaroid3D slot={polaroidCard} show={show3D} enter={false} onReady={() => setReady3D(true)} /></Suspense>}
        </section>
      <FieldCover />
      <div className="work-lists hero-in" style={{ '--i': 6 } as CSSProperties}>
        {LISTS.map(g => (
          <section key={g.id} id={g.id} className="work-list" aria-labelledby={`${g.id}-label`}>
            <h2 id={`${g.id}-label`} className="work-list-label">{g.label}</h2>
            <ul>{g.items.map(renderRow)}</ul>
          </section>
        ))}
      </div>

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
