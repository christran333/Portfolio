import { lazy, Suspense } from 'react'
import type { StageDemo } from '../../caseStudies'

// The Mesa demos load only on the page that shows them (each is its own chunk, with the Stageshow kit and Inter)
const DEMOS: Record<StageDemo, ReturnType<typeof lazy>> = {
  answer: lazy(() => import('./AnswerDemo')),
  upload: lazy(() => import('./UploadDemo')),
  brand: lazy(() => import('./BrandDemo')),
  process: lazy(() => import('./ProcessDemo')),
  hero: lazy(() => import('./HeroDemo')),
  guard: lazy(() => import('./GuardDemo')),
  corners: lazy(() => import('./CornersDemo')),
  motion: lazy(() => import('./MotionDemo')),
  micro: lazy(() => import('./MicroDemo')),
  layers: lazy(() => import('./LayersDemo')),
  palette: lazy(() => import('./PaletteDemo')),
  night: lazy(() => import('./NightDemo')),
  rules: lazy(() => import('./RulesDemo')),
  ratchet: lazy(() => import('./RatchetDemo')),
}
// Room held while a demo loads, so the page doesn't jump
const HOLD: Record<StageDemo, string> = { answer: '880 / 540', upload: '880 / 520', brand: '16 / 10', process: '16 / 10', hero: '16 / 6', guard: '16 / 9', corners: '16 / 9', motion: '16 / 7', micro: '16 / 10', layers: '16 / 9', palette: '16 / 8', night: '16 / 13', rules: '16 / 9', ratchet: '16 / 9' }

export default function StageView({ demo }: { demo: StageDemo }) {
  const Demo = DEMOS[demo]
  return (
    <Suspense fallback={<div className="stage-hold" style={{ aspectRatio: HOLD[demo] }} />}>
      <Demo />
    </Suspense>
  )
}
