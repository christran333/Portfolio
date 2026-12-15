// Staggered grid helpers shared by the work grid and the Info page photos
import { useEffect, useState } from 'react'

// 3 columns on laptops, 2 on tablets, 1 on phones. The grid's CSS reads this same number
// (via --cols), so JS and CSS can never disagree about how many columns there are.
const THREE = '(min-width: 1024px)'
const TWO = '(min-width: 640px)'
export function useColumnCount() {
  const get = () => (matchMedia(THREE).matches ? 3 : matchMedia(TWO).matches ? 2 : 1)
  const [n, setN] = useState(get)
  useEffect(() => {
    const queries = [matchMedia(THREE), matchMedia(TWO)]
    const update = () => setN(get())
    queries.forEach(q => q.addEventListener('change', update))
    return () => queries.forEach(q => q.removeEventListener('change', update))
  }, [])
  return n
}

// Fill columns left to right, always adding to the shortest one, so the grid staggers but stays balanced
export function distribute<T extends { aspect: string }>(items: T[], n: number) {
  const cols: T[][] = Array.from({ length: n }, () => [])
  const heights = new Array(n).fill(0)
  items.forEach(p => {
    const [w, h] = p.aspect.split('/').map(Number)
    const i = heights.indexOf(Math.min(...heights))
    cols[i].push(p)
    heights[i] += h / w + 0.25 // + caption (meta line, title, summary)
  })
  return cols
}

// Like distribute, but looks at every way of dealing the items into n columns (each column keeps the list's order,
// and the first n items open the n columns) and keeps the one whose columns end most evenly. For a short list (the
// home page's cards) that's a few thousand tries. `gap` is the space between items as a share of the column width
export function balance<T extends { aspect: string }>(items: T[], n: number, gap = 0.05) {
  if (n <= 1 || items.length <= n) return distribute(items, n)
  const hs = items.map(p => { const [w, h] = p.aspect.split('/').map(Number); return h / w + gap })
  const heights = hs.slice(0, n)
  const pick: number[] = items.map((_, i) => i)
  let best = Infinity, bestSpread = Infinity, bestPick = pick.slice()
  const go = (i: number) => {
    const max = Math.max(...heights)
    if (max > best) return
    if (i === items.length) {
      const spread = max - Math.min(...heights)
      if (max < best - 1e-9 || spread < bestSpread) { best = max; bestSpread = spread; bestPick = pick.slice() }
      return
    }
    for (let c = 0; c < n; c++) { heights[c] += hs[i]; pick[i] = c; go(i + 1); heights[c] -= hs[i] }
  }
  go(n)
  const cols: T[][] = Array.from({ length: n }, () => [])
  items.forEach((p, i) => cols[bestPick[i]].push(p))
  return cols
}
