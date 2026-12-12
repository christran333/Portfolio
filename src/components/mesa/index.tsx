import { lazy, Suspense } from 'react'
import type { StageDemo } from '../../caseStudies'

// The Mesa demos load only on the page that shows them (each is its own chunk, with the Stageshow kit and Inter)
const DEMOS: Record<StageDemo, ReturnType<typeof lazy>> = {
  answer: lazy(() => import('./AnswerDemo')),
  reject: lazy(() => import('./RejectDemo')),
  guard: lazy(() => import('./GuardDemo')),
  corners: lazy(() => import('./CornersDemo')),
  motion: lazy(() => import('./MotionDemo')),
}
// Room held while a demo loads, so the page doesn't jump
const HOLD: Record<StageDemo, string> = { answer: '880 / 540', reject: '720 / 420', guard: '16 / 9', corners: '16 / 9', motion: '16 / 7' }

export default function StageView({ demo }: { demo: StageDemo }) {
  const Demo = DEMOS[demo]
  return (
    <Suspense fallback={<div className="stage-hold" style={{ aspectRatio: HOLD[demo] }} />}>
      <Demo />
    </Suspense>
  )
}
