import { useState } from 'react'
import type React from 'react'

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

// The language a file is in, from its extension, for the block's header
const LANG: Record<string, string> = { ts: 'TypeScript', tsx: 'TypeScript', js: 'JavaScript', mjs: 'JavaScript', css: 'CSS', json: 'JSON', svg: 'SVG', md: 'Markdown' }
export const langOf = (file: string) => LANG[file.split('.').pop() ?? ''] ?? ''

// Copy to the clipboard, shown as two squares; a tick for a moment once it's copied
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = (e: React.MouseEvent) => { e.stopPropagation(); navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400) }) }
  return (
    <button type="button" className="code-copy" onClick={copy} aria-label={copied ? 'Copied' : 'Copy'} title={copied ? 'Copied' : 'Copy'}>
      {copied
        ? <svg viewBox="0 0 16 16" aria-hidden><path d="M3.5 8.5l3 3 6-7" /></svg>
        : <svg viewBox="0 0 16 16" aria-hidden><rect x="5.5" y="5.5" width="8" height="8" rx="2" /><path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" /></svg>}
    </button>
  )
}

// A real excerpt from a codebase: the language and the file it's from, a copy button, then the code with line numbers.
export default function CodeBlock({ file, code, lang: given }: { file: string; code: string; lang?: string }) {
  // tokens can run across lines (a block comment), so split them into lines after highlighting
  const lines: React.ReactNode[][] = [[]]
  tokens(code).forEach((x, i) => x.t.split('\n').forEach((part, j) => {
    if (j > 0) lines.push([])
    if (part) lines[lines.length - 1].push(x.k ? <span key={i + '-' + j} className={`tk-${x.k}`}>{part}</span> : part)
  }))
  const lang = given ?? langOf(file)
  return (
    <div className="code">
      <div className="code-head">
        <span className="code-label">{lang && <b>{lang}</b>}<span>{file}</span></span>
        <CopyButton text={code} />
      </div>
      <pre className="code-lines"><code>{lines.map((l, n) => <span key={n} className="code-line"><span className="code-n" aria-hidden>{n + 1}</span><span>{l.length ? l : ' '}</span></span>)}</code></pre>
    </div>
  )
}
