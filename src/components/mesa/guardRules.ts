// Nine of the ten rules in Mesa's design guard (apps/web/tests/designGuard.test.ts, December 2026), with their
// patterns and messages copied as written. The tenth, no-compile, asks Tailwind's own engine whether a class makes
// any CSS, so it can't run in a portfolio page; it's left out rather than faked.

const all = (text: string, re: RegExp) => [...text.matchAll(re)].map(m => m[0])

const ALLOWED_MS = new Set([0, 120, 200, 320, 90, 150, 240])
const toMs = (v: string) => { const n = parseFloat(v); return v.endsWith('ms') ? n : n * 1000 }

function offScaleDurations(text: string): string[] {
  const out: string[] = []
  for (const m of text.matchAll(/\bduration-(\d+)\b/g)) if (!ALLOWED_MS.has(Number(m[1]))) out.push(m[0])
  for (const m of text.matchAll(/\b(transition|animation)(?:-duration)?\s*:\s*([^;}\n]+)/g)) {
    for (const part of m[2].split(',')) {
      const first = part.match(/(?<![\w-])(\d*\.?\d+)(ms|s)\b/)
      if (!first) continue
      const ms = toMs(first[1] + first[2])
      if (ms < 1000 && !ALLOWED_MS.has(ms)) out.push(`${m[1]}: ${first[0]}`)
    }
  }
  return out
}

function otherEasings(text: string): string[] {
  const out = all(text, /cubic-bezier\(|\bease-(?:in-out|in|out|linear)\b/g)
  for (const m of text.matchAll(/\b(?:transition|animation)(?:-timing-function)?\s*:\s*([^;}\n]+)/g)) {
    out.push(...all(m[1], /(?<![\w-])ease(?:-in-out|-in|-out)?(?![\w-])/g))
  }
  return out
}

export type GuardRule = { id: string; rule: string; find: (text: string) => string[] }

export const RULES: GuardRule[] = [
  { id: 'raw-colour', rule: 'Writes a colour by hand (hex, rgb(), hsl()). Use a token from tokens.css.',
    find: t => all(t, /(?<![\w&%-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(?:rgba?|hsla?)\(/g) },
  { id: 'off-scale-text', rule: 'Sets a text size outside the type scale. Use text-tag / caption / small / body / button / body-lg / title / big / heading / display.',
    find: t => all(t, /\btext-\[[\d.]+(?:px|rem|em)\]|font-size\s*:\s*[\d.]+(?:px|rem)|fontSize\s*:\s*["'`]?[\d.]+/g) },
  { id: 'tiny-text', rule: 'Text smaller than 12 px. The floor is 12 px (caption); 11 px only through text-tag.',
    find: t => all(t, /\btext-\[([\d.]+)px\]|font-size\s*:\s*([\d.]+)px|fontSize\s*:\s*["'`]?([\d.]+)/g).filter(m => Number(m.match(/[\d.]+/)?.[0]) < 12) },
  { id: 'off-scale-radius', rule: 'Sets a corner by hand. Use rounded-small / control / container (3 / 6 / 10 px), or rounded-full for round things.',
    find: t => all(t, /\brounded(?:-[a-z]{1,2})?-\[[^\]]+\]|border-radius\s*:\s*[\d.]+px|borderRadius\s*:\s*["'`]?[\d.]+/g) },
  { id: 'other-easing', rule: "Uses an easing other than Mesa's. Use ease-mesa / var(--mesa-ease).", find: otherEasings },
  { id: 'off-scale-duration', rule: 'Uses a duration off the motion scale. Use 120 (fast), 200 (base) or 320 ms (slow); exits 90 / 150 / 240 ms; loops 1 s and up.', find: offScaleDurations },
  { id: 'mono', rule: 'Uses a monospace face. Mesa has none: exact values use Inter with tabular digits (the num class).',
    find: t => all(t, /\bfont-mono\b|\bmonospace\b|Geist Mono/g) },
  { id: 'glass', rule: "Uses blur or frosted glass. Mesa's surfaces are solid with a soft shadow.",
    find: t => all(t, /\bbackdrop-blur\b|backdrop-filter|\bblur-(?:sm|md|lg|xl|\[)|filter\s*:\s*blur\(/g) },
  { id: 'gradient', rule: "Uses a gradient. Mesa's surfaces are one solid fill.",
    find: t => all(t, /\bbg-(?:gradient|linear|radial|conic)-|\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/g) },
]
