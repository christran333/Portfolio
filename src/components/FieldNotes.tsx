import { useId, useState } from 'react'

// An original contour print. The lines gradually flatten towards the foot of the page.
function Print({ sun = 401, lines = 42, color = "#bf4428" }) {
  const clip = useId()
  return <svg className="fn-print" viewBox="0 0 600 300" aria-hidden="true">
    <defs><clipPath id={clip}><circle cx={sun} cy="117" r="94" /></clipPath></defs>
    <g clipPath={`url(#${clip})`} fill={color}>
      {Array.from({length: 66}, (_, i) => <rect key={i} x={sun-101} y={20+i*3} width="200" height={3-i*.032} />)}
    </g>
    {Array.from({length: lines+1}, (_, i) => {
      const t = i/lines
      const y = (v:number) => Math.round(v*(1-t)+297*t)
      const x = Math.round(55*t)
      return <path key={i} fill="var(--paper)" stroke="currentColor" strokeWidth={1.55}
        d={`M0 300 L0 ${y(260)} Q67 ${y(225)} 105 ${y(229)}
        L${160-x} ${y(201)} L${183-x} ${y(144)} L${205-x} ${y(139)}
        L${222-x} ${y(85)} Q${260-x} ${y(74)} 319 ${y(81)}
        L${337+x} ${y(125)} L${356+x} ${y(129)} L${369+x} ${y(172)}
        Q${390+x} ${y(182)} 437 ${y(190)} L464 ${y(149)} L479 ${y(145)}
        L491 ${y(114)} Q545 ${y(104)} 600 ${y(114)} V310 H0Z`} />
    })}
  </svg>
}

export function FieldCover() {
  return <a className="fn-cover" href="/work/mesa">
    <div><small>Field notes &nbsp; / &nbsp; 01 &nbsp; &nbsp; Fall 2026</small>
      <h2>Mesa</h2><p>Teaching a machine my taste.</p>
      <span>Open journal <b aria-hidden>→</b></span>
    </div>
    <Print />
  </a>
}

const frames = [
  ['Display', 'The title reads from across the room. The date disappears when I shrink the print.'],
  ['Ledger', 'The data lines up beautifully, but my eye goes to the reference number first.'],
  ['Editorial', 'My pick. A strong title, then a quiet line of details I can still read at a glance.'],
]
function ContactSheet() {
  const [selected, select] = useState(2)
  return <figure className="fn-sheet">
    <figcaption>01 / Type studies <em>pick a frame ↓</em></figcaption>
    <div className="fn-film">
      {frames.map(([name], i) => <button key={name} aria-pressed={i===selected} onClick={()=>select(i)}>
        <span>0{i+1} &nbsp; {name}</span>
        <div className="fn-poster" aria-hidden="true">
          <strong>West Texas</strong><Print /><small>Roll 06 · Oct 2026</small>
        </div>
      </button>)}
    </div>
    <p aria-live="polite"><b>{frames[selected][0]} / </b>{frames[selected][1]}</p>
  </figure>
}

const records = [
  ['06', 'Marfa', '24', '4'],
  ['07', 'Alpine', '36', '7'],
  ['08', 'Terlingua', '24', '3'],
]
function Evidence() {
  const [row, setRow] = useState<number | null>(null)
  return <figure className="fn-sheet">
    <figcaption>02 / Source check <em>try a number ↓</em></figcaption>
    <div className="fn-proof">
      <div><small>Which roll had the most keepers?</small>
        <p>Alpine had <button aria-pressed={row===1} onClick={()=>setRow(1)}>7</button>, followed by Marfa with <button aria-pressed={row===0} onClick={()=>setRow(0)}>4</button> and Terlingua with <button aria-pressed={row===2} onClick={()=>setRow(2)}>3</button>.</p>
      </div>
      <table><caption>Negative log / October</caption>
        <thead><tr>{['Roll','Location','Shots','Kept'].map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{records.map((r,i)=><tr key={r[0]} aria-current={i===row}>{r.map(v=><td key={v}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p aria-live="polite">{row===null ? 'Select a figure to trace it to the original log.' : `Roll ${records[row][0]} · ${records[row][1]} · ${records[row][3]} of ${records[row][2]} frames selected.`}</p>
  </figure>
}

const rules = [
  {label:'Type size', key:'fontSize', draft:13, target:18},
  {label:'Corner radius', key:'borderRadius', draft:32, target:6},
  {label:'Inset', key:'padding', draft:8, target:18},
]
function RuleCheck() {
  const [values, set] = useState(rules.map(r=>r.draft))
  const errors = rules.filter((r,i)=>values[i]!==r.target).length
  return <figure className="fn-sheet">
    <figcaption>03 / Design check <em>adjust the print ↓</em></figcaption>
    <div className="fn-check">
      <div className="fn-sample"><div style={Object.fromEntries(rules.map((r,i)=>[r.key, values[i]]))}>
        <Print /><strong>West Texas</strong> · 35mm
      </div></div>
      <div>{rules.map((r,i)=><label key={r.key}>{r.label}
        <span>{values[i]}px {values[i]===r.target ? '✓' : '→ '+r.target+'px'}</span>
        <input type="range" min={i===0?12:0} max={32} value={values[i]} onChange={e=>set(values.map((v,j)=>j===i?Number(e.target.value):v))}/>
      </label>)}
      <button onClick={()=>set(rules.map(r=>errors?r.target:r.draft))}>{errors?'Apply design rules':'Reset draft'} ↻</button>
      </div>
    </div>
    <p aria-live="polite">{errors ? `${errors} of 3 values outside the system` : 'All three checks pass.'}</p>
  </figure>
}

export function FieldNotes() {
  return <article className="fn-book">
    <header>
      <small><a href="/">← Work</a> &nbsp; / &nbsp; Field notes 01</small><small>Mesa &nbsp; / &nbsp; Fall 2026</small>
    </header>
    <div className="fn-title"><h1>Teaching a machine <i>my taste.</i></h1><Print /></div>
    <div className="fn-copy">
      <small>Christopher Tran<br/>Founding design engineer</small>
      <p>In my first month at Mesa, I kept making the same design decision twice. I’d settle on a detail, then see an older version turn up on the next screen I built with AI.</p>
    </div>
    <aside>These interactive sketches use a fictional photography archive to illustrate my process. All artwork and data are original examples.</aside>
    <section>
      <h2>01 / Art direction</h2>
      <div><h3>I needed to see it in a browser.</h3>
        <p>I compared brand directions on a working page. Changing the type while the rest of the layout stayed put made it much easier to spot what each choice cost me.</p>
        <p>Here’s the same exercise with a set of prints. When the images get small, which details survive?</p></div>
    </section>
    <ContactSheet />
    <section>
      <h2>02 / Interaction</h2>
      <div><h3>Where did that number come from?</h3>
        <p>Working on AI software made me think about how quickly someone can check an answer. For this sketch, I started with a photographer picking frames from three rolls of film.</p>
        <p>A link to the whole log still leaves you hunting for a row. I made each number point straight to its evidence.</p></div>
    </section>
    <Evidence />
    <section>
      <h2>03 / Engineering</h2>
      <div><h3>A rule I could run.</h3>
        <p>When old styles resurfaced, I found that my coding tools could still read earlier design directions. I brought the current decisions together, gave shared values a single home in code and added checks for changes that broke the rules.</p>
        <p>For existing exceptions, I kept a count. Fixing one lowered the limit for the next change. That let me tighten the system a little at a time.</p></div>
    </section>
    <RuleCheck />
    <section>
      <h2>04 / Afterword</h2>
      <div><h3>What I still do by eye.</h3>
      <p>A test can tell me if I’ve used the right text size. It can’t tell me if the date on a print is competing with the title. That’s the part I want to spend my time on.</p></div>
    </section>
    <footer><a href="/">← All work</a><a href="/work/scout">Next study · Scout →</a></footer>
  </article>
}

export function PrintLab() {
  const [sun, move] = useState(401)
  const [lines, etch] = useState(42)
  const [color, ink] = useState('#bf4428')
  return <section className="fn-lab">
    <div>
      <small>Code experiment / 01</small>
      <h2>West Texas</h2>
      <p>Make a variation of the contour print from the <a href="/work/mesa">Mesa journal</a>.</p>
      <label>Sun position<input type="range" min="100" max="500" value={sun} onChange={e=>move(+e.target.value)} /></label>
      <label>Contour lines · {lines}<input type="range" min="8" max="70" value={lines} onChange={e=>etch(+e.target.value)} /></label>
      <label>Ink <input type="color" value={color} onChange={e=>ink(e.target.value)} /></label>
      <button onClick={()=>{move(401); etch(42); ink('#bf4428')}}>Reset print ↻</button>
    </div>
    <Print sun={sun} lines={lines} color={color} />
  </section>
}
