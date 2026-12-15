// Typewriter quotes in the case-study copy become curly ones on the page: an opening mark at the start of a word, a
// closing mark (or apostrophe) anywhere else. Copy stays easy to type and to search; code and prompts are never passed
// through this.
export const smart = (s: string) => s
  .replace(/(^|[\s([{—–-])"/g, '$1“').replace(/"/g, '”')
  .replace(/(^|[\s([{—–“])'/g, '$1‘').replace(/'/g, '’')

// Story text with `backticks` around a name from the code (a file, a token, a command): those parts are set as inline
// code, exactly as typed, and only the words around them get curly quotes.
export const rich = (s: string) => {
  if (!s.includes('`')) return smart(s)
  return s.split(/(`[^`]+`)/).map((part, i) => part.startsWith('`') && part.endsWith('`') && part.length > 2
    ? <code key={i} className="ic">{part.slice(1, -1)}</code>
    : smart(part))
}
