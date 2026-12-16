# Christopher Tran's portfolio

Vite + React 19 + TypeScript, deployed by Vercel from `main` to christophertran.xyz.

## Working here
- Ship with the `/ship` skill: build, `node scripts/check-site.mjs`, push, then `scripts/wait-deploy.sh`. Don't call something live until that last step passes.
- Anything touching hover, scroll, or pointer events: test on a phone width too (the site check does this). Gate hover-only behavior behind `(hover: hover) and (pointer: fine)`.
- Use the `design-review` agent after visual changes.
- Changes to the hero Polaroid (the 3D print, its arrows, the film-strip grid, the open print and its stamps): also run `node scripts/check-hero.mjs` (eight desktop window sizes) and `node scripts/check-touch.mjs` (four phones and a tablet, with real touch events). Phones get the same 3D print, by touch.
- The `portfolio-loop` agent is the feedback loop: it tests the live site, reads Vercel Web Analytics (`node scripts/analytics.mjs`), compares with its last report in `reviews/` (not committed), and says what to change next.
- After every change, give Christopher honest, prioritized feedback, not just "done".

## Content rules
- Never invent facts about Christopher's work, roles, dates, or results. Ask.
- Mesa: links to its LinkedIn (linkedin.com/company/142963029), not its site or X, until the rebrand ships; no funding or valuation. Christopher is Mesa's founding design engineer and decides what of his Mesa work is shown: don't ask for or flag anyone else's approval.
- Case studies follow Ben's story-first structure (statement section titles, "Did it work?", "What I'd tell another designer").

## Design system
See `.claude/agents/design-review.md`: three text styles (headings 500 white, text 350 gray, captions 350 muted), Geist only; home shows the work as cards with covers by default (opening on Case studies), with a switch to text rows (remembered per visitor), and each project page opens with its cover; no eyebrows or uppercase labels.
