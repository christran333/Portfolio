// Edit this file to change the site's content.

export const profile = {
  name: 'Christopher Tran',
  location: 'Dallas, TX',
  email: 'christophertran2005@gmail.com',
  resume: '/Christopher-Tran-Resume.pdf',
  status: 'Open to Summer 2027 internships and full-time roles after I graduate in December 2027.',
  // The About page's intro: the personal side (the home hero covers the work side)
  aboutIntro: [
    "I grew up surrounded by creativity. My older brothers introduced me to music when I was very young, and some of my earliest memories are of dancing for as long as my little legs could handle. From there I grew up playing music, drawing, and making my own little YouTube videos, and that creative spark never dulled. When my oldest brother introduced me to design, my worlds collided: my love for computers and technology blended with art and creativity. I saw the beauty in creating polished work that could impact billions of people, and that’s what made me want to work in tech.",
    "I love all forms of art, and I’m always making something, even when it isn’t design. I play in a hardcore band called Hearth, design flyers for other bands, screen print shirts, dabble in analog photography, and make short films for @centeredbyvoid. I also love physical media, so I collect a lot of CDs from archive bands.",
    "Outside of making things, I’m big on fitness and the outdoors. I was an All-American collegiate powerlifter: I placed 7th at nationals my sophomore year, and at one point I was the strongest 67.5 kg collegiate powerlifter in the nation. These days I spend more time outside, hiking, bouldering, and cycling.",
  ],
  // Resume-style rows on the About page, newest first: logo, company / role, years. `logo` is a file in public/logos/
  // (shown on a white tile), or 'mesa' / 'francois' for the marks drawn in Info.tsx. `clients` lists the companies
  // worked with there (project ids below), each shown as its own row underneath with the logo from public/logos/<id>.*
  experience: [
    { when: '2026 – Now', role: 'Founding Design Engineer', org: 'Mesa', href: 'https://www.linkedin.com/company/142963029/', logo: 'mesa' },
    { when: '2024 – Now', role: 'Product Design Intern', org: 'Francois Labs', href: 'https://www.francoislabs.com/', logo: 'francois', clients: ['scout', 'act-one', 'janus', 'priority', 'oro', 'cosign', 'tennr', 'arist'] },
    { when: '2025', role: 'Product Design Intern', org: 'Backtrack', href: 'https://www.usebacktrack.com', logo: '/logos/backtrack.png' },
  ],
  education: [
    { when: 'Graduating 2027', role: 'Media Arts and Design, Applied Experience Design & Research certificate', org: 'UT Dallas', href: 'https://www.utdallas.edu', logo: '/logos/utd.png' },
  ],
  // Outside of work (no longer shown; the About intro covers it)
  interests: [
    { label: 'Art', items: ['Play in a band', 'Design band flyers', 'Screen print shirts', 'Make films', 'Take photos', 'Collect CDs and physical media'] },
    { label: 'Outdoors', items: ['Bouldering', 'Hiking', 'Cycling'] },
  ],
  // Photos on the Info page, from public/about/, laid out in the same staggered grid as the work.
  // `caption` hides behind a small (i) badge that expands into a label on hover, focus or tap
  photos: [
    { src: '/about/pup.webp', alt: 'Christopher holding a hairless chihuahua', aspect: '1200 / 1600', caption: 'Me with a hairless chihuahua. Need I say more?' },
    { src: '/about/band.jpg', alt: 'Playing a show with the band Hearth', aspect: '1 / 1', caption: 'My first show with my band, Hearth' },
    { src: '/about/capital-one.jpg', alt: 'With Professor Cox at a Capital One Design & Research award ceremony', aspect: '1154 / 1728', caption: 'With my dear Professor Cox at my first Capital One Design & Research award ceremony' },
    { src: '/about/bouldering.webp', alt: 'Bouldering outdoors with friends from the UTD climbing club, crash pads in hand', aspect: '1200 / 1600', caption: 'Rock climbing outdoors with friends and the UTD climbing club' },
    { src: '/about/friend.jpg', alt: 'Christopher with his friend Miguel at a ColorStack meeting', aspect: '1440 / 1014', caption: 'My friend Miguel and me at a ColorStack meeting' },
    { src: '/about/capital-one-backdrop.jpg', alt: 'Christopher with his mentor Ben Doctor at Capital One', aspect: '1071 / 1600', caption: 'My mentor Ben Doctor (Director of Design Systems, Capital One)!!!' },
    { src: '/about/capital-one-group.jpg', alt: 'With Corwin Stone and Dr. McKinney at a Capital One award ceremony', aspect: '1420 / 1600', caption: 'With the wonderful Corwin Stone (VP Product Design, Capital One) and Dr. McKinney (Program Head, Media Arts & Design) at my second Capital One Design & Research award ceremony' },
  ],
  recognition: [
    { label: 'Capital One Design & Research Scholar', detail: '2x', href: 'https://news.utdallas.edu/philanthropy/capital-one-scholarship-2025/' },
    { label: 'Figma Campus Leader', detail: 'UT Dallas', href: 'https://www.instagram.com/figmacampusleaders/' },
    { label: "Dean's List", detail: 'UT Dallas' },
  ],
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/christopherthanhtran/' },
    { label: 'X', href: 'https://x.com/christran05' },
    { label: 'Instagram', href: 'https://www.instagram.com/centeredbyvoid/' },
    { label: 'Spotify', href: 'https://open.spotify.com/user/pf2qr87jvq2lzroh3ux6pqw8u' },
  ],
}

export type Project = {
  id: string
  title: string
  tags: string[]
  summary: string // one sentence, shown under the title on the home grid
  when?: string // shown in the small line above the title
  opens?: string // what the card says it opens, when it isn't a single case study (e.g. a company's page of several)
  href: string // '/work/<id>' opens a case study; full URLs open in a new tab
  soon?: boolean // case study not ready: shows "Coming soon" on hover. With an href (e.g. a demo video) the tile still links there
  img: string // cover image; also the poster frame when there's a video
  video?: string // optional looping muted clip shown in place of the cover
  aspect: string // the cover image's own width / height, so it shows uncropped
  coverPos?: string // where the wide (16:9) crop at the top of its page sits on the cover (CSS object-position); default centered
  site?: string // the company's own website. Hovering the title shows a screenshot of it from
               // public/sites/<id>.jpg (run `npm run previews` to make those)
  siteLabel?: string // what the hover label says instead of "View site" (e.g. 'View on Devpost')
  featured?: boolean // true: a full case study in the big grid. Otherwise it goes in the "More work" list and opens a quick-view overlay
  hidden?: boolean // kept (its /work/<id> page still works) but not shown on the home page (school and competition projects)
}

const framer = (id: string) => `https://framerusercontent.com/images/${id}.png`

// Framer resizes images on request; ask for only as many pixels as the layout needs
export const imgAt = (src: string, width: number) => `${src}?scale-down-to=${width}`

// Images are hotlinked from the Framer site. Copy them into /public before cancelling Framer.
export const projects: Project[] = [
  { id: 'cosign', coverPos: 'center 30%', featured: true, title: 'Cosign', tags: ['Product Design'], summary: "What working with a non-technical founder taught me about selling a design.", when: 'Spring 2025', href: '/work/cosign', img: '/work/cosign/cover-loop.jpg', video: '/work/cosign/cover-loop.mp4', aspect: '1 / 1', site: 'https://rentwithcosign.com' },
  { id: 'scout', coverPos: 'center 26%', featured: true, title: 'Scout', tags: ['Product Design'], summary: "AI can find a hundred UX problems. Picking the few that matter is still the job.", when: 'Summer 2026', href: '/work/scout', img: '/work/scout/cover-loop.jpg', video: '/work/scout/cover-loop.mp4', aspect: '1 / 1', site: 'https://www.thescoutservices.com' },
  { id: 'backtrack', coverPos: 'center 28%', featured: true, title: 'Backtrack', tags: ['Product Design'], summary: "Given a fragment of a concept and no hand-holding, here's how I found the direction.", when: 'Fall 2025', href: '/work/backtrack', img: '/work/backtrack/cover-loop.jpg', video: '/work/backtrack/cover-loop.mp4', aspect: '1 / 1', site: 'https://www.usebacktrack.com' },
  { id: 'tactile', featured: true, title: 'Tactile', tags: ['Product Design'], summary: "Building fast, failing faster, and still making something thoughtful.", when: 'Spring 2026', href: '/work/tactile', img: '/work/tactile/cover-loop.jpg', video: '/work/tactile/cover-loop.mp4', aspect: '1600 / 786', site: 'https://devpost.com/software/tactile-tyoilq', siteLabel: 'View on Devpost' },
  // Mesa's two stories, each its own card: the product and design system (design engineering) and the rebrand (branding).
  // The product card plays the Mesa film
  { id: 'mesa-brand', featured: true, title: 'Mesa rebrand', tags: ['Brand Design'], summary: 'Rebranding a document software startup for oil and gas around proof, not magic.', when: 'Nov 2026', href: '/work/mesa-brand', img: '/work/mesa-brand/cover-sun.jpg', aspect: '2200 / 1233', site: 'https://www.linkedin.com/company/142963029/', siteLabel: 'Mesa on LinkedIn' },
  { id: 'mesa-product', featured: true, title: 'Mesa product', tags: ['Design Engineering'], summary: 'I designed the app and its landing page and shipped both in code, with the proof behind every answer one click away.', when: 'Nov 2026 – Now', href: '/work/mesa-product', img: '/work/mesa/mesa-landwork.jpg', video: '/work/mesa/mesa-landwork.mp4', aspect: '16 / 9', site: 'https://www.linkedin.com/company/142963029/', siteLabel: 'Mesa on LinkedIn' },
  { id: 'mesa-system', featured: true, title: 'Mesa design system', tags: ['Design Engineering'], summary: 'A self-healing design system: I make the calls, agents write them in, a test holds the line, and old code is grandfathered.', when: 'Nov 2026 – Now', href: '/work/mesa-system', img: '/work/mesa/loop.jpg', video: '/work/mesa/loop.mp4', aspect: '16 / 10', site: 'https://www.linkedin.com/company/142963029/', siteLabel: 'Mesa on LinkedIn' },
  { id: 'fit-check', featured: true, title: 'BSN Sports', tags: ['Product Design'], summary: 'Getting team uniform sizes right the first time, a mobile web app made with BSN Sports.', when: 'Fall 2026', href: '/work/fit-check', img: '/work/fit-check/result-coach.jpg', video: '/work/fit-check/film.mp4', aspect: '1920 / 996', site: 'https://bsn-fit.vercel.app', siteLabel: 'View the project' },
  { id: 'toolkit', featured: true, title: 'Toolkit', tags: ['Product Design'], summary: 'An app for collecting the design tools you hear about and building workflows to actually use them, made for the SVSD Design Competition.', when: 'Fall 2026', href: 'https://youtu.be/JbNiQUGHzNo', soon: true, img: '/work/toolkit/poster.jpg', video: '/work/toolkit/thumbnail.mp4', aspect: '1 / 1', site: 'https://svsd-ten.vercel.app', siteLabel: 'View live app' },
  { id: 'meteormate', featured: true, hidden: true, title: 'MeteorMate', tags: ['Product Design'], summary: "Joining a student design team six months in, and moving it forward without bulldozing it.", when: 'Summer 2025', href: '/work/meteormate', img: framer('7agbU5LMHCSPcfO7YHuy97L5PaQ'), aspect: '1 / 1' },
  { id: 'act-one', title: 'Act One Ventures', tags: ['Brand Design'], summary: 'A first-pass rebrand for a venture capital firm backing AI-native founders.', when: 'Summer 2026', href: '/work/act-one', img: '/work/act-one/thumbnail.webp', aspect: '1123 / 920', site: 'https://actoneventures.com' },
  { id: 'arist', coverPos: 'center 0%', title: 'Arist', tags: ['Visual Design'], summary: 'Scaling the visual system of an AI microlearning platform.', when: 'Spring 2025', href: '/work/arist', img: framer('m2dJpbsJveZCEiAWVrCpBELUX0'), aspect: '1 / 1', site: 'https://arist.co' },
  { id: 'tennr', title: 'Tennr', tags: ['Visual Design'], summary: 'Refreshing the brand and marketing of a healthcare AI startup.', when: 'Spring 2025', href: '/work/tennr', img: framer('bPD5Y8PqndjPdKUVdovvOTugaw'), aspect: '16 / 9', site: 'https://www.tennr.com' },
  { id: 'janus', title: 'Janus', tags: ['Brand Design'], summary: 'Brand and product marketing for a freight finance platform.', when: 'Summer 2026', href: '/work/janus', img: framer('EkeLjhylkYOjeDEBOhf5IiWJac'), aspect: '16 / 9' },
  { id: 'priority', title: 'Priority', tags: ['Visual Design'], summary: 'Sales sheets for a point-of-sale system, tailored to 13 industries.', when: 'Fall 2025', href: '/work/priority', img: '/work/priority/cover.jpg', aspect: '1 / 1', site: 'https://prioritycommerce.com' },
  { id: 'oro', hidden: true, title: 'Oro', tags: ['Product Design'], summary: 'Brand and platform UI for a fintech startup.', when: 'Fall 2025', href: '', soon: true, img: framer('LvAj1YZLb6lAVoXA7poLmqsEeEo'), aspect: '1 / 1', site: 'https://orogold.app' },
]

// Visual design, graphics, small projects and screens — shown on the Exploration page (/exploration).
// Titles below are placeholders: rename them, then drop each file into public/playground/
// and set `src` (e.g. '/playground/poster.png'). Videos (.mp4/.webm) autoplay muted on loop.
// `href` makes the tile a link; `youtube` (a video id) plays that video muted on loop in the frame;
// `poster` is the still shown while a video loads
export type Shot = { title: string; caption: string; aspect: string; src?: string; poster?: string; href?: string; youtube?: string }

export const playground: Shot[] = [
  { title: 'StackedCast', caption: 'Multimedia · Social content', aspect: '459 / 512', src: 'https://framerusercontent.com/images/wYOVZUc5oorG0NcYXskYt1ard8g.png', href: 'https://www.instagram.com/stackedcast/' },
  { title: 'Mocktails & Melodies', caption: 'UX Club · Event flyer', aspect: '1600 / 2071', src: '/playground/mocktails-melodies.webp', href: 'https://www.instagram.com/ux_utd/' },
  { title: 'Centeredbyvoid', caption: 'Personal brand', aspect: '16 / 9', src: '/playground/cbv-brand-2400.webp', href: 'https://www.instagram.com/centeredbyvoid/' },
  { title: 'I Bombed Out at Nationals', caption: 'Centeredbyvoid · Video', aspect: '16 / 9', src: '/playground/cbv-nationals.webp', href: 'https://www.youtube.com/watch?v=CbyjhjOL92M' },
  { title: 'Yolk', caption: 'Short film with my homies', aspect: '16 / 9', src: '/playground/yolk.mp4', poster: '/playground/yolk-poster.jpg', href: 'https://www.instagram.com/reel/DVg2mINDw4b/' },
  { title: 'Interview', caption: 'Centeredbyvoid · Short film', aspect: '16 / 9', src: '/playground/interview.mp4', poster: '/playground/interview-poster.jpg', href: 'https://www.instagram.com/reel/DVJewMcgLzd/' },
  { title: 'Hearth × Sugar Texas Run', caption: 'Tour flyer', aspect: '1080 / 1350', src: '/playground/hearth-sugar-tour.webp' },
  { title: 'Collegiate Nationals Roster', caption: 'UTD Powerlifting · Graphic', aspect: '1164 / 1323', src: '/playground/utdpl-nationals-roster.webp', href: 'https://www.instagram.com/p/DHMUCCpxenc/' },
  { title: 'C-State Roster', caption: 'UTD Powerlifting · Graphic', aspect: '1440 / 1529', src: '/playground/utdpl-c-state-roster.webp', href: 'https://www.instagram.com/p/DRTIxmqDI_p/' },
]

// External links open in a new tab; internal ones are handled by the router in App.tsx
export const linkProps = (href: string) =>
  href.startsWith('http') ? { href, target: '_blank', rel: 'noreferrer' } : { href }

// Interaction design: short looping clips of interactions I designed and built, no case study behind them. Every clip
// is recorded from the newest shipped code (the Mesa app's main branch, the landing page's dev branch, this site),
// on sample data, with teammates' photos hidden. Strongest first, opening on Mesa (the Polaroid is already on screen above the wall). Where someone else built the thing the interaction
// sits on, the title names only my part
// aspect is the tile's shape (and the opened clip's, so it grows without stretching); a very wide clip is shown cut to
// a narrower one, held at `focus` (object-position)
export type Interaction = { id: string; title: string; where: string; src: string; poster: string; aspect: string; focus?: string }
const IX = '/work/interactions/', MX = '/work/mesa/'
export const interactions: Interaction[] = [
  { id: 'sidebar', title: 'Sidebar rows that make room for their menu', where: 'Mesa app', src: IX + 'sidebar.mp4', poster: IX + 'sidebar.jpg', aspect: '1040 / 820' },
  { id: 'beam', title: 'A light beam that swings toward the pointer', where: 'Mesa landing page', src: '/work/mesa-brand/beam-live.mp4', poster: '/work/mesa-brand/beam-live.jpg', aspect: '1440 / 720' },
  { id: 'nav', title: 'A menu that folds back into the bar', where: 'Mesa landing page', src: MX + 'ix-nav.mp4', poster: MX + 'ix-nav.jpg', aspect: '2 / 1', focus: '0% 30%' },
  { id: 'polaroid', title: 'A print that tilts with the pointer', where: 'This site', src: IX + 'polaroid.mp4', poster: IX + 'polaroid.jpg', aspect: '960 / 1200' },
  { id: 'cover', title: 'A cover that folds away off Home', where: 'Mesa app', src: MX + 'ix-cover.mp4', poster: MX + 'ix-cover.jpg', aspect: '2 / 1', focus: '0% 50%' },
  { id: 'drop', title: 'Drop files anywhere in the window', where: 'Mesa app', src: IX + 'drop.mp4', poster: IX + 'drop.jpg', aspect: '1512 / 920' },
  { id: 'systems', title: 'Tiles that lift under the pointer', where: 'Mesa landing page', src: IX + 'systems.mp4', poster: IX + 'systems.jpg', aspect: '1800 / 700' },
  { id: 'composer', title: 'Menus that open below their button', where: 'Mesa app', src: MX + 'ix-composer.mp4', poster: MX + 'ix-composer.jpg', aspect: '1800 / 1160' },
  { id: 'cards', title: 'The full name on hover, only when it’s cut off', where: 'Mesa app', src: IX + 'cards.mp4', poster: IX + 'cards.jpg', aspect: '792 / 428' },
  { id: 'hero', title: 'A pointer that lands before every click', where: 'Mesa landing page', src: MX + 'ix-hero.mp4', poster: MX + 'ix-hero.jpg', aspect: '1720 / 852' },
  { id: 'usecases', title: 'Use cases that slide under their arrows', where: 'Mesa landing page', src: IX + 'usecases.mp4', poster: IX + 'usecases.jpg', aspect: '2040 / 1038' },
  { id: 'steps', title: 'Get-started steps, each with a drawing', where: 'Mesa app', src: MX + 'ix-steps.mp4', poster: MX + 'ix-steps.jpg', aspect: '1380 / 728' },
  { id: 'features', title: 'Feature cards that open their own page', where: 'Mesa landing page', src: IX + 'features.mp4', poster: IX + 'features.jpg', aspect: '1440 / 900' },
]
