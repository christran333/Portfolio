import { useState, type CSSProperties } from 'react'
import type { Note, Plate } from '../caseStudies'
import Annotated from './Annotated'
import { Seg } from './Term'
import { smart } from '../smart'

// A set of pictures that belong together (one prompt run over five places, three logo widths), each with its own label
// underneath. Rows hold `columns` pictures. When the count doesn't divide evenly the odd ones go first, in a wider row
// of their own, so the grid never ends on a gap. On a phone a set stacks, unless it is small enough to read two across:
// rows of three photographs cropped to one shape, or any set marked `pair` (the first one full width when there's an
// odd one out).
export function Plates({ items, columns = 3, ratio, contain, pair }: { items: Plate[]; columns?: 2 | 3 | 4 | 5; ratio?: string; contain?: boolean; pair?: boolean }) {
  const lead = items.length % columns
  const two = pair ?? !!(ratio && columns === 3)
  return (
    <div className={`cs-plates${contain ? ' is-contain' : ''}${two ? ` is-photos${items.length % 2 ? ' is-odd' : ''}` : ''}`} style={{ '--cols': columns, '--lead': lead || columns, '--ratio': ratio } as CSSProperties}>
      {items.map((p, i) => (
        <figure key={p.src} className={`cs-plate${i < lead ? ' is-lead' : ''}${ratio ? ' is-cropped' : ''}`}>
          <img src={p.src} alt={p.label} loading="lazy" style={p.pos ? { objectPosition: p.pos } : undefined} />
          <figcaption><span>{smart(p.label)}</span>{p.sub && <> {smart(p.sub)}</>}</figcaption>
        </figure>
      ))}
    </div>
  )
}

// Two versions of one picture (light and dark, before and after), switched by a two-option control underneath: one
// click shows the other whole picture, crossfaded in place, so the two line up exactly.
export function Compare({ before, after, labels, ratio, notes }: { before: string; after: string; labels: [string, string]; ratio?: string; notes?: Note[] }) {
  const [on, setOn] = useState(0)
  return (
    <Annotated notes={notes}>
      <div className="cs-compare" data-on={on} style={{ '--ratio': ratio } as CSSProperties}>
        <img src={before} alt={labels[0]} loading="lazy" draggable={false} aria-hidden={on !== 0} />
        <img src={after} alt={labels[1]} loading="lazy" draggable={false} aria-hidden={on !== 1} />
      </div>
      <Seg options={labels} value={on} onPick={setOn} label="Show" />
    </Annotated>
  )
}

// A prompt exactly as it was sent to an image model. The phrases in `mark` are the ones that did the work and read
// brighter; the model's own flags (--ar 16:9 and so on) sit dimmer at the end.
export function Prompt({ tool, date, text, mark = [] }: { tool: string; date: string; text: string; mark?: string[] }) {
  const [copied, setCopied] = useState(false)
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400) })
  const cut = text.search(/\s--\w/)
  const body = cut < 0 ? text : text.slice(0, cut), flags = cut < 0 ? '' : text.slice(cut)
  // split on the marked phrases, keeping them
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = mark.length ? new RegExp(`(${mark.map(esc).join('|')})`) : null
  const lit = (t: string) => (re ? t.split(re) : [t]).map((x, i) => mark.includes(x) ? <mark key={i}>{x}</mark> : x)
  // a flag's own name (--ar, --no) never breaks across two lines
  const flag = (t: string) => t.split(/(--\w+)/).map((x, i) => /^--\w+$/.test(x) ? <span key={i} className="cs-prompt-flag">{x}</span> : <span key={i}>{lit(x)}</span>)
  return (
    <div className="code cs-prompt">
      <div className="code-head">
        <span>{tool}<i>{date}</i></span>
        <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <p>
        {lit(body)}
        {flags && <span className="cs-prompt-flags">{flag(flags)}</span>}
      </p>
    </div>
  )
}
