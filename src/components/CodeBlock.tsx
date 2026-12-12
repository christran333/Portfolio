import { useState } from 'react'

// A real excerpt from a codebase, with a small highlighter for TypeScript and CSS: comments, strings, numbers,
// keywords and CSS custom properties. Enough to read; not a parser.
const RULES: [RegExp, string][] = [
  [/\/\*[\s\S]*?\*\/|\/\/[^\n]*/y, 'c'],
  [/`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y, 's'],
  [/\/(?:\\.|\[[^\]]*\]|[^/\\\n])+\/[gimsuy]*(?=[,)\s])/y, 'r'],
  [/--[\w-]+/y, 'v'],
  [/\b(?:const|let|for|of|if|return|await|async|function|new|type|import|from|export|in|it|expect)\b/y, 'k'],
  [/\b\d+(?:\.\d+)?(?:ms|px|s)?\b/y, 'n'],
  [/[A-Za-z_$][\w$]*(?=\s*\()/y, 'f'],
]

function tokens(code: string) {
  const out: { t: string; k?: string }[] = []
  let i = 0, plain = ''
  outer: while (i < code.length) {
    // a regex literal only where one can start (after = ( , : or a line start), so division never matches
    for (const [re, k] of RULES) {
      if (k === 'r' && !/[=(,:]\s*$|^\s*$/.test(code.slice(Math.max(0, i - 20), i).split('\n').pop()!)) continue
      re.lastIndex = i
      const m = re.exec(code)
      if (m && m[0]) {
        if (plain) { out.push({ t: plain }); plain = '' }
        out.push({ t: m[0], k })
        i += m[0].length
        continue outer
      }
    }
    plain += code[i++]
  }
  if (plain) out.push({ t: plain })
  return out
}

export default function CodeBlock({ file, code }: { file: string; code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400) })
  return (
    <div className="code">
      <div className="code-head">
        <span>{file}</span>
        <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <pre><code>{tokens(code).map((x, i) => x.k ? <span key={i} className={`tk-${x.k}`}>{x.t}</span> : x.t)}</code></pre>
    </div>
  )
}
