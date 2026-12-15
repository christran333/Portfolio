import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react'
import { useReveal } from '../useReveal'
import { imgAt, profile, projects } from '../data'
import type { Block, CaseStudy as Study } from '../caseStudies'
import Zoom from './Zoom'
import FitCheckDemo from './FitCheckDemo'
import StageView from './mesa'
import CodeBlock from './CodeBlock'
import Clips from './Clips'
import Annotated from './Annotated'
import Studies from './Studies'
import { Compare, Plates, Prompt } from './Plates'
import { smart } from '../smart'
import type { Note } from '../caseStudies'

// Framer serves jpg/png at any size; anything else (like video) is used as-is
const sized = (src: string, w: number) => (src.includes('/images/') ? imgAt(src, w) : src)

function Media({ src, caption, video, notes }: { src: string; caption?: string; video?: boolean; notes?: Note[] }) {
  return (
    <figure className="cs-media reveal">
      <Annotated notes={notes}>
        {video
          ? <video src={src} autoPlay muted loop playsInline />
          : <img src={sized(src, 2048)} alt={caption ?? ''} loading="lazy" />}
      </Annotated>
      {caption && <figcaption>{smart(caption)}</figcaption>}
    </figure>
  )
}

// Rows of `columns` images. Each image's flex share is its own aspect ratio (read on load),
// so a row lines up at one height without cropping anything. A short last row gets spacers
// so its images stay the same size as the rows above.
// Gallery images stack one per row at the full width of the content column, so the work is big
// enough to actually read. Pass `columns` in caseStudies.ts to put small sets side by side instead.
function Gallery({ images, columns }: { images: string[]; columns: number }) {
  const [ratios, setRatios] = useState<Record<string, number>>({})
  const known = Object.values(ratios)
  const rows: string[][] = []
  for (let i = 0; i < images.length; i += columns) rows.push(images.slice(i, i + columns))
  const avg = known.length ? known.reduce((a, r) => a + r, 0) / known.length : 16 / 9
  return (
    <div className="cs-gallery">
      {rows.map((row, ri) => (
        <div key={ri} className="cs-gallery-row">
          {row.map(src => (
            <img
              key={src}
              src={sized(src, 1600)}
              alt=""
              loading="lazy"
              style={{ '--r': ratios[src] ?? 16 / 9 } as CSSProperties}
              onLoad={e => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                if (w && h) setRatios(r => (r[src] === w / h ? r : { ...r, [src]: w / h }))
              }}
            />
          ))}
          {Array.from({ length: columns - row.length }, (_, i) => (
            <span key={`s${i}`} className="cs-gallery-spacer" aria-hidden style={{ '--r': avg } as CSSProperties} />
          ))}
        </div>
      ))}
    </div>
  )
}

function BlockView({ b }: { b: Block }) {
  switch (b.kind) {
    case 'p': return <p className="cs-p reveal">{smart(b.text)}</p>
    case 'lead': return <p className="cs-lead reveal">{smart(b.text)}</p>
    case 'list':
      return (
        <div className="cs-list reveal">
          {b.title && <h4>{smart(b.title)}</h4>}
          <ul>{b.items.map(i => <li key={i}>{smart(i)}</li>)}</ul>
        </div>
      )
    case 'cards':
      return (
        <div className={`cs-cards ${b.items.length % 2 === 0 ? 'two' : 'three'}`}>
          {b.items.map((c, i) => (
            <div key={c.title} className="cs-card reveal">
              {b.numbered && <span className="cs-num">{String(i + 1).padStart(2, '0')}</span>}
              <h4>{smart(c.title)}</h4>
              {c.body && <p>{smart(c.body)}</p>}
              {c.points && <ul>{c.points.map(pt => <li key={pt}>{smart(pt)}</li>)}</ul>}
            </div>
          ))}
        </div>
      )
    case 'image': return <Media src={b.src} caption={b.caption} notes={b.notes} />
    case 'finding':
      return (
        <div className={`cs-finding reveal ${b.src ? '' : 'no-image'}`}>
          {b.src && <img src={sized(b.src, 1600)} alt="" loading="lazy" />}
          <div>
            <h4>{smart(b.title)}</h4>
            <dl>
              <dt>Problem</dt><dd>{smart(b.problem)}</dd>
              <dt>Recommendation</dt><dd>{smart(b.fix)}</dd>
            </dl>
          </div>
        </div>
      )
    case 'feature':
      return (
        <div className="cs-feature reveal">
          <div className="cs-feature-media">
            {b.video
              ? <video src={b.src} autoPlay muted loop playsInline />
              : <img src={sized(b.src, 1600)} alt="" loading="lazy" />}
          </div>
          <div>
            <h4>{smart(b.title)}</h4>
            <p>{smart(b.text)}</p>
          </div>
        </div>
      )
    case 'link':
      return b.href.startsWith('/')
        ? <a className="cs-link reveal" href={b.href}>{b.label} →</a> // another page of this site: same tab
        : <a className="cs-link reveal" href={b.href} target="_blank" rel="noreferrer">{b.label} ↗</a>
    case 'gallery':
      return (
        <figure className="cs-media reveal">
          <Gallery images={b.images} columns={b.columns ?? 1} />
          {b.caption && <figcaption>{smart(b.caption)}</figcaption>}
        </figure>
      )
    case 'video': return <Media src={b.src} caption={b.caption} video />
    case 'demo':
      return (
        <figure className="cs-media cs-demo reveal">
          <FitCheckDemo which={b.which} />
          {b.caption && <figcaption>{smart(b.caption)}</figcaption>}
        </figure>
      )
    case 'stage':
      return (
        <figure className="cs-media cs-stage reveal">
          <Annotated notes={b.notes}><StageView demo={b.demo} /></Annotated>
          {b.caption && <figcaption>{smart(b.caption)}</figcaption>}
        </figure>
      )
    case 'code':
      return (
        <figure className="cs-media cs-code reveal">
          <CodeBlock file={b.file} code={b.code} />
          {b.caption && <figcaption>{smart(b.caption)}</figcaption>}
        </figure>
      )
    case 'clips': return <Clips items={b.items} />
    case 'studies': return <Studies ids={b.ids} />
    case 'plates':
      return (
        <figure className="cs-media reveal">
          <Plates items={b.items} columns={b.columns} ratio={b.ratio} contain={b.contain} pair={b.pair} />
          {b.caption && <figcaption>{smart(b.caption)}</figcaption>}
        </figure>
      )
    case 'compare':
      return (
        <figure className="cs-media reveal">
          <Compare before={b.before} after={b.after} labels={b.labels} ratio={b.ratio} notes={b.notes} />
          {b.caption && <figcaption>{smart(b.caption)}</figcaption>}
        </figure>
      )
    case 'prompt':
      return (
        <figure className="cs-media cs-code reveal">
          <Prompt tool={b.tool} date={b.date} text={b.text} mark={b.mark} />
          {b.caption && <figcaption>{smart(b.caption)}</figcaption>}
        </figure>
      )
    case 'todo':
      return <p className="cs-todo reveal"><b>To fill in:</b> {b.text}</p>
    case 'table':
      return (
        <div className="cs-table reveal">
          <table>
            <thead><tr>{b.head.map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{b.rows.map(r => <tr key={r[0]}>{r.map((c, i) => <td key={i} data-label={b.head[i]}>{smart(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )
  }
}

// "Mesa design system" under Mesa → "Design system"
const short = (title: string, company: string) => { const t = title.replace(`${company} `, ''); return t[0].toUpperCase() + t.slice(1) }

// "Principles around an idea" -> "principles-around-an-idea", for section anchors
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// A moving cover keeps most of its own shape (between 4:3 and 2.2:1), so a square loop isn't cut down to a strip and a
// wide one keeps its edges. Stills stay 16:9.
function coverRatio(p: { video?: string; aspect?: string }) {
  if (!p.video || !p.aspect) return undefined
  const [a, b] = p.aspect.split('/').map(Number)
  return b ? String(Math.min(2.2, Math.max(4 / 3, a / b))) : undefined
}

export default function CaseStudy({ id, study }: { id: string; study: Study }) {
  const root = useReveal<HTMLElement>()
  // Click any image in the case study to see it full screen (handled once here, for every block type)
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null)
  const closeZoom = useCallback(() => setZoom(null), [])
  const openZoom = (e: ReactMouseEvent) => {
    const img = (e.target as HTMLElement).closest('img')
    if (!img || !img.closest('.cs-sections')) return
    // the page shows a scaled-down copy of Framer images; the zoom loads the original
    setZoom({ src: img.currentSrc.replace(/\?scale-down-to=\d+$/, ''), alt: img.alt })
  }
  const project = projects.find(p => p.id === id)!
  const more = study.group && study.siblings?.length ? `More from ${study.group}` : null

  // Sections listed in the sticky "on this page" nav
  const toc = ['Overview', ...study.sections.map(s => s.nav ?? s.title), ...(more ? [more] : []), 'Want to learn more?'].map(t => ({ title: t, id: slug(t) }))
  const [active, setActive] = useState(toc[0].id)

  // Highlight the last section whose top has passed the upper third of the screen. Once you hit the bottom of
  // the page, the last section wins: "Want to learn more?" is too short to ever reach that line on its own
  useEffect(() => {
    const update = () => {
      let cur = toc[0].id
      for (const t of toc) {
        const el = document.getElementById(t.id)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.3) cur = t.id
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = toc[toc.length - 1].id
      setActive(cur)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update) }
  }, [id])

  const activeIndex = toc.findIndex(t => t.id === active)
  // On a short window a long contents list scrolls inside itself; keep the section you're reading in view there
  // (only the list moves, never the page)
  const tocRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = tocRef.current, li = nav?.querySelectorAll('li')[activeIndex]
    if (!nav || !li || nav.scrollHeight <= nav.clientHeight) return
    const n = nav.getBoundingClientRect(), r = li.getBoundingClientRect()
    if (r.top < n.top + 24 || r.bottom > n.bottom - 24) nav.scrollTo({ top: nav.scrollTop + r.top - n.top - n.height / 2 + r.height / 2, behavior: 'smooth' })
  }, [activeIndex])

  // Mark which edges of the list are cut off, so the CSS can fade them (and nobody mistakes a cut list for the whole one)
  useEffect(() => {
    const nav = tocRef.current
    if (!nav) return
    const mark = () => {
      nav.classList.toggle('is-more-below', nav.scrollTop + nav.clientHeight < nav.scrollHeight - 2)
      nav.classList.toggle('is-more-above', nav.scrollTop > 2)
    }
    mark()
    nav.addEventListener('scroll', mark, { passive: true })
    window.addEventListener('resize', mark)
    return () => { nav.removeEventListener('scroll', mark); window.removeEventListener('resize', mark) }
  }, [])

  const jump = (e: React.MouseEvent, to: string) => {
    e.preventDefault()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(to)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', `#${to}`)
    setActive(to)
  }

  return (
    <article ref={root} className="cs" onClick={openZoom}>
      <header className="cs-head">
        <p className="cs-meta rise">
          {/* Just the project and what it is. The rest of the old label ("UX audit · Design system") repeated Scope below */}
          {/* One of a company's stories: the company, then which story this is */}
          {study.group ? <><span>{study.group}</span><span>{short(project.title, study.group)}</span></>
            : <><span>{project.title}</span><span>{study.type.split(' · ')[0]}</span></>}
        </p>
        <h1 className="cs-title rise" style={{ animationDelay: '.08s' }}>{smart(study.headline)}</h1>
      </header>

      {/* The project's cover, first thing under the title (the home page lists the work as text, so this is where
          the picture lives) */}
      <figure className={`cs-cover rise${study.coverDemo ? ' is-demo' : ''}`} style={{ animationDelay: '.16s', aspectRatio: study.coverDemo ? undefined : coverRatio(project) }}>
        {study.coverDemo ? <StageView demo={study.coverDemo} /> : project.video
          ? <video style={{ objectPosition: project.coverPos }} src={project.video} poster={project.img} autoPlay muted loop playsInline aria-label={`${project.title} cover`} />
          : <img src={project.img.includes('framerusercontent.com/images') ? imgAt(project.img, 2000) : project.img} alt={`${project.title} cover`} style={{ objectPosition: project.coverPos }} />}
      </figure>

      {/* Short labels stacked one per line, like a credits list */}
      <dl className="cs-facts">
        <div className="reveal"><dt>Role</dt>{study.role.map(r => <dd key={r}>{r}</dd>)}</div>
        {study.team && <div className="reveal"><dt>Team</dt>{study.team.map(t => <dd key={t}>{t}</dd>)}</div>}
        <div className="reveal"><dt>Timeline</dt><dd>{study.date}</dd></div>
        <div className="reveal"><dt>Scope</dt>{study.scope.map(s => <dd key={s}>{s}</dd>)}</div>
      </dl>

      {study.highlights && (
        <section className="cs-highlights" style={{ '--n': study.highlights.length } as CSSProperties}>
          {study.highlights.map(h => (
            <div key={h.label} className="cs-highlight reveal">
              <strong>{h.value}</strong>
              <p>{smart(h.label)}</p>
            </div>
          ))}
        </section>
      )}

      <div className="cs-main">
      <nav ref={tocRef} className="cs-toc" aria-label="On this page">
        {/* Way back to all the work, above the contents (the home page remembers where you were) */}
        <a href="/" className="cs-back"><span aria-hidden>←</span> Work</a>
        <ul>
          {toc.map((t, i) => (
            // Progress line: sections you've passed are checked off, the one you're in is checked and bright,
            // the rest wait as empty rings. The line between markers fills in up to where you are
            <li key={t.id} className={i < activeIndex ? 'is-done' : i === activeIndex ? 'is-current' : ''}>
              <a href={`#${t.id}`} className={active === t.id ? 'is-active' : ''} aria-current={active === t.id ? 'location' : undefined} onClick={e => jump(e, t.id)}>
                {t.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="cs-sections">
      <section id={toc[0].id} className="cs-section">
        {/* Kept for screen readers and the contents list. On screen it was just an eyebrow over the first paragraph */}
        <h3 className="cs-section-title sr-only">Overview</h3>
        <div className="cs-body">
          {study.overview.map(t => <p key={t} className="cs-lead reveal">{smart(t)}</p>)}
        </div>
      </section>

      {study.sections.map(s => (
        <section key={s.title} id={slug(s.nav ?? s.title)} className="cs-section">
          <h3 className={`cs-section-title${s.nav ? ' is-statement' : ''}`}>{smart(s.title)}</h3>
          <div className="cs-body">{s.blocks.map((b, i) => <BlockView key={i} b={b} />)}</div>
        </section>
      ))}

      {more && (
        <section id={slug(more)} className="cs-section">
          <h3 className="cs-section-title">{more}</h3>
          <div className="cs-body">
            <Studies ids={study.siblings!} />
          </div>
        </section>
      )}

      <section id={slug('Want to learn more?')} className="cs-section">
        <h3 className="cs-section-title">Want to learn more?</h3>
        <div className="cs-body">
          <p className="cs-lead reveal">
            I'd love to walk through the thinking behind this one. Reach out at{' '}
            <a className="underline" href={`mailto:${profile.email}`}>{profile.email}</a>.
          </p>
        </div>
      </section>
      </div>
      </div>
      {zoom && <Zoom src={zoom.src} alt={zoom.alt} onClose={closeZoom} />}
    </article>
  )
}
