import type { CSSProperties } from 'react'
import { useReveal } from '../useReveal'
import { distribute, useColumnCount } from '../layout'
import { linkProps, profile, projects } from '../data'
import { caseStudies } from '../caseStudies'

type Entry = { when: string; role: string; org: string; href?: string; logo: string; clients?: string[] }

// Client logos in public/logos/ (a client without one gets its first letter)
const CLIENT_LOGO: Record<string, string> = { janus: '/logos/janus.svg', scout: '/logos/scout.png', 'act-one': '/logos/act-one.png', priority: '/logos/priority.png', oro: '/logos/oro.png', cosign: '/logos/cosign.png', arist: '/logos/arist.png', tennr: '/logos/tennr.svg' }
const yearOf = (id: string) => ((caseStudies[id]?.date ?? projects.find(p => p.id === id)!.when ?? '').match(/\d{4}/) ?? [''])[0]

// The company's mark on a small rounded tile: Mesa and Francois Labs in white on black, the rest as their own icon on white
function Logo({ logo }: { logo: string }) {
  if (logo === 'mesa') return (
    <span className="exp-logo is-mesa" aria-hidden>
      <svg viewBox="0 0 225 207"><path fill="currentColor" d="M224.219 206.779H174.525V57.7912H116.141L59.2344 206.779H0L78.9788 0H224.219V206.779Z" /><path fill="currentColor" d="M170.818 0H225V206.779H170.818V0Z" /></svg>
    </span>
  )
  if (logo.length === 1) return <span className="exp-logo is-letter" aria-hidden>{logo}</span>
  if (logo === 'francois') return <span className="exp-logo is-dark" aria-hidden><span className="exp-logo-francois" /></span>
  return <span className="exp-logo" aria-hidden><img src={logo} alt="" /></span>
}

// Resume-style rows: logo, company / role, and the years on the right. The whole row links to the company
function Rows({ title, entries, delay }: { title: string; entries: Entry[]; delay: number }) {
  return (
    <>
      <h2 className="label rise">{title}</h2>
      <ul className="exp">
        {entries.map((e, i) => {
          const inner = (
            <>
              <Logo logo={e.logo} />
              <span className="exp-what"><span className="exp-org">{e.org}</span><span className="exp-sep" aria-hidden>/</span><span className="exp-role">{e.role}</span></span>
              <span className="exp-when">{e.when}</span>
            </>
          )
          return (
            <li key={e.org} className="rise" style={{ animationDelay: `${delay + i * 0.05}s` }}>
              {e.href ? <a className="exp-row" {...linkProps(e.href)}>{inner}</a> : <div className="exp-row">{inner}</div>}
              {/* The companies worked with there, indented under it. Each links to its own site when it has one */}
              {e.clients && (
                <ul className="exp-clients">
                  {e.clients.map(id => {
                    const p = projects.find(q => q.id === id)!
                    const row = (
                      <>
                        <Logo logo={CLIENT_LOGO[id] ?? p.title[0]} />
                        <span className="exp-what"><span className="exp-org">{p.title}</span><span className="exp-sep" aria-hidden>/</span><span className="exp-role">{p.tags[0]}</span></span>
                        <span className="exp-when">{yearOf(id)}</span>
                      </>
                    )
                    return <li key={id}>{p.site ? <a className="exp-row" {...linkProps(p.site)}>{row}</a> : <div className="exp-row">{row}</div>}</li>
                  })}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default function Info() {
  const root = useReveal<HTMLDivElement>()
  const n = useColumnCount()
  const photoColumns = distribute(profile.photos, n)

  return (
    <div ref={root}>
      <div className="info">
        <section className="info-col info-about">
          <h2 className="label rise">About</h2>
          {profile.aboutIntro.map((para, i) => (
            <p key={i} className="info-text rise" style={{ animationDelay: `${0.06 + i * 0.07}s` }}>{para}</p>
          ))}
        </section>

        {/* Right column: the resume-style timeline level with the About text, then the lists */}
        <section className="info-col info-experience">
          <Rows title="Experience" entries={profile.experience} delay={0.2} />
          <Rows title="Education" entries={profile.education} delay={0.35} />

          <h2 className="label rise">Elsewhere</h2>
          <ul className="info-list">
            {profile.links.map((l, i) => (
              <li key={l.label} className="rise" style={{ animationDelay: `${0.12 + i * 0.04}s` }}>
                <a href={l.href} target="_blank" rel="noreferrer">{l.label}<sup>↗</sup></a>
              </li>
            ))}
          </ul>

          <h2 className="label rise">Resume</h2>
          <p className="rise" style={{ animationDelay: '.36s' }}>
            <a className="underline" href={profile.resume} target="_blank" rel="noreferrer">View my resume<sup>↗</sup></a>
          </p>
        </section>
      </div>

      <section className="grid info-photos" aria-label="Photos" style={{ '--cols': n } as CSSProperties}>
        {photoColumns.map((col, c) => (
          <div key={c} className="grid-col">
            {col.map(p => (
              <figure
                key={p.src}
                className={`tile-media info-photo reveal${p.caption ? ' has-caption' : ''}`}
                style={{ aspectRatio: p.aspect }}
                tabIndex={p.caption ? 0 : undefined}
              >
                <img src={p.src} alt={p.alt} loading="lazy" />
                {p.caption && (
                  <figcaption className="info-tag">
                    <span className="info-tag-i" aria-hidden>i</span>
                    <span className="info-tag-text">{p.caption}</span>
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        ))}
      </section>
    </div>
  )
}
