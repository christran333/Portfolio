import type { CSSProperties, ReactNode } from 'react'
import './term.css'

// A terminal, on the same panel as every code block on the site (index.css, "Code"): the header carries the macOS
// traffic lights, then the language, as every code block names its own (Shell, like TypeScript or CSS), and where it
// runs. The mesa demos that show the command line (the design guard,
// its baseline) sit in one, so they read as a real terminal and not as a made-up dashboard.
export function TermWindow({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`code term ${className}`}>
      <div className="code-head">
        <span className="code-label"><span className="term-lights" aria-hidden><i /><i /><i /></span><b>Shell</b><span>{title}</span></span>
      </div>
      <div className="term-body">{children}</div>
    </div>
  )
}

// The zsh prompt, as macOS prints it in a folder called web
export const Ps = () => <span className="term-ps">web %</span>

// A segmented control: equal options with a thumb that slides under the chosen one. Used for the light/dark switch and
// for picking the guard's examples, so every "pick one" on the page looks and moves the same.
export function Seg({ options, value, onPick, label }: { options: string[]; value: number; onPick: (i: number) => void; label: string }) {
  return (
    <div className="cs-switch" role="group" aria-label={label} style={{ '--n': options.length } as CSSProperties}>
      <span className="cs-switch-thumb" aria-hidden style={{ translate: `${value * 100}% 0` }} />
      {options.map((o, i) => (
        <button key={o} type="button" aria-pressed={value === i} onClick={e => { e.stopPropagation(); onPick(i) }}>{o}</button>
      ))}
    </div>
  )
}
