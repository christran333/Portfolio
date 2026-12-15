// Typewriter quotes in the case-study copy become curly ones on the page: an opening mark at the start of a word, a
// closing mark (or apostrophe) anywhere else. Copy stays easy to type and to search; code and prompts are never passed
// through this.
export const smart = (s: string) => s
  .replace(/(^|[\s([{—–-])"/g, '$1“').replace(/"/g, '”')
  .replace(/(^|[\s([{—–“])'/g, '$1‘').replace(/'/g, '’')
