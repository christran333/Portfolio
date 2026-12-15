// Case study content, keyed by project id (see projects in data.ts).
// Each page is: meta line → headline → hero → highlights → overview → a few short, visual sections.
// Kept deliberately concise; the full long-form write-ups live in notes/case-studies-long-form.ts.


const img = (id: string, ext = 'png') => `https://framerusercontent.com/images/${id}.${ext}`
const video = (id: string) => `https://framerusercontent.com/assets/${id}.mp4`

// Locally hosted images live in public/work/<project>/
const A = '/work/act-one/'
const S = '/work/scout/'
const T = '/work/tactile/'
const P = '/work/priority/'
const F = '/work/fit-check/'

export type Card = { title: string; body?: string; points?: string[] }

// A hand-drawn note (components/Annotated): marker handwriting in the margin above or below a picture, clip or live
// demo, with a pen arrow to the spot it's about. `to` is a point in % of the media, or a CSS selector inside a live
// demo; `at` places the handwriting along the margin (in %), otherwise it sits over the target
export type Note = { text: string; to: [number, number] | string; side?: 'top' | 'bottom'; at?: number; x?: number } // x: where across a selector's element to land (%, default the middle)

// One screen recording: an mp4 with a same-named .jpg poster beside it. size is the video's pixel size; wide takes the
// whole row (the others share one, sized so they match in height)
export type Clip = { src: string; size: [number, number]; title: string; text: string; credit?: string; wide?: boolean; focus?: string; crop?: string; notes?: Note[] } // focus: object-position for the phone crop of a wide clip; crop: its aspect there (default 4 / 3)

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'lead'; text: string } // a larger pull-quote style paragraph
  | { kind: 'list'; title?: string; items: string[] }
  | { kind: 'cards'; items: Card[]; numbered?: boolean }
  | { kind: 'image'; src: string; caption?: string; notes?: Note[] }
  | { kind: 'gallery'; images: string[]; columns?: 2 | 3; caption?: string } // a grid of images
  | { kind: 'finding'; theme: string; title: string; problem: string; fix: string; src?: string } // audit finding with its screenshot
  | { kind: 'link'; href: string; label: string }
  | { kind: 'feature'; title: string; text: string; src: string; video?: boolean } // a big shot beside a short title and text
  | { kind: 'video'; src: string; caption?: string }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'demo'; which: 'athlete' | 'coach'; caption?: string } // a live, animated rebuild of product screens (FitCheckDemo)
  | { kind: 'stage'; demo: StageDemo; caption?: string; notes?: Note[] } // a live Stageshow demo (components/mesa), loaded only on its page
  | { kind: 'code'; file: string; code: string; caption?: string } // a real excerpt from a codebase, highlighted
  | { kind: 'todo'; text: string } // a gap only Christopher can fill; shows as a dashed box so it can't ship unnoticed
  | { kind: 'clips'; items: Clip[] } // screen recordings of real interactions, two to a row unless wide (components/Clips)
  | { kind: 'studies'; ids: string[] } // cards that open other case studies (a company's own page lists its stories this way)

export type StageDemo = 'answer' | 'upload' | 'brand' | 'process' | 'hero' | 'guard' | 'corners' | 'motion' | 'micro' | 'layers' | 'palette' | 'night' | 'rules' | 'ratchet'

// `title` can be a full statement ("Volume isn't value"); `nav` is the short label for the side nav.
// When `nav` is set the title renders as a sentence-case heading instead of a small label.
export type Section = { title: string; nav?: string; blocks: Block[] }

export type CaseStudy = {
  // The facts row under the headline: short labels, one per line (like a credits list).
  // Who led what belongs in the overview, not here.
  role: string[] // title, then where, e.g. ['Product Design Intern', 'Francois Labs']
  team?: string[] // names of the people you worked with
  scope: string[] // what you made, 2–3 short items
  date: string
  type: string
  headline: string
  hero: string
  coverDemo?: StageDemo // a live demo instead of the cover image at the top of the page
  highlights?: { value: string; label: string }[]
  overview: string[]
  sections: Section[]
  locked?: boolean // behind the passcode screen (components/Lock); for pages that aren't public yet
  // One of several stories about the same company: `parent` is that company's own page, which the page's crumb and
  // back link go to; `siblings` are the other stories, shown as cards at the end
  parent?: string
  siblings?: string[]
}

export const caseStudies: Record<string, CaseStudy> = {
  meteormate: {
    role: ['Lead Product Designer', 'ACM at UTD'],
    team: ['2 designers', '4 engineers', '2 project leads'],
    scope: ['User research', 'MVP design', 'Brand refresh'],
    date: 'Summer 2025 → Present',
    type: 'Roommate-finding web app',
    hero: img('7agbU5LMHCSPcfO7YHuy97L5PaQ'),
    headline: 'Joining a design team six months in, without stepping on toes',
    overview: [
      "When I joined MeteorMate, ACM's roommate-matching app for UT Dallas students, it already had a designer, a concept, a landing page, and six months of work. My first instinct was to rebuild the design system. My co-designer wanted to build on it. We were both a little right.",
    ],
    sections: [
      {
        title: 'Figure out what the last person got right',
        nav: 'Meeting in the middle',
        blocks: [
          { kind: 'p', text: "Over one-on-one calls, with fresh eyes from leads on other ACM teams, we found the middle: keep the color themes and core ideas like swiping, and redesign the logo, components, and onboarding. I let go of some of my own ideas along the way." },
          { kind: 'gallery', images: [img('ZopPj00XIp0pniokIhqRlyL4kR4'), img('w9BGAa4AdOcQIxY739lWypxJKo')], caption: 'From the original handshake badge to the meteor mark I designed, bold enough to scale down to an app icon' },
        ],
      },
      {
        title: "Nobody here is anyone's boss",
        nav: 'Earning buy-in',
        blocks: [
          { kind: 'p', text: "Everyone on MeteorMate is a student volunteering their time, so nothing moves by authority. It moves by showing up to standups, sharing work early, and earning buy-in. When the refresh was ready, the dev team signed off, and I presented it to all of ACM. Along the way I grew from the second designer into the lead." },
          { kind: 'gallery', images: ['/work/meteormate/standup-updates.jpg', '/work/meteormate/standup-logo.jpg'], caption: 'Slides from my standup updates: matching-card iterations, and the new logo reveal' },
        ],
      },
      {
        title: 'Design for the team you actually have',
        nav: 'Designing for the team',
        blocks: [
          { kind: 'p', text: "Our engineers have classes, so elaborate card animations weren't worth the build time. ACM's servers couldn't handle real-time chat, so the MVP gets async messaging and real-time waits for V2. Saying “not yet” made the MVP better, not smaller." },
          { kind: 'image', src: img('7agbU5LMHCSPcfO7YHuy97L5PaQ'), caption: 'Compatibility at a glance: matched preferences in orange, mismatches in grey, and a thumbs-up instead of a heart' },
          { kind: 'p', text: "Swiping cards are the core feature. I studied how existing matching apps handle cards, then iterated on layouts with the engineers until we landed on one that showed compatibility at a glance and was realistic for a student team to build." },
        ],
      },
      {
        title: 'The research still had to be right',
        nav: 'The research',
        blocks: [
          { kind: 'p', text: "In 15+ interviews, students cared about sleep schedules, cleanliness, and guests, not major or year. The onboarding survey feeds an LLM that sorts students into matches, so every question had to earn its place. I cut the survey down to those habits, and in testing against the original questionnaire, students finished 37% faster." },
          { kind: 'feature', video: true, src: video('OOE0SIJKu07KI4xEU7drDjBE'), title: 'A survey that feels quick', text: 'Card-based choices with custom icons and three options per category replaced a long questionnaire.' },
          { kind: 'feature', src: img('8TqtpA6Rx4UBurd2Y7dAoJUbmw'), title: 'Match first, message second', text: 'One onboarding path collects preferences before swiping, so matches are accurate from day one and nobody gets cold messages.' },
        ],
      },
      {
        title: 'Where it is now',
        nav: 'Where it is now',
        blocks: [
          { kind: 'p', text: "Every MVP screen is designed, and engineering is building it now." },
        ],
      },
      {
        title: "What I'd tell another designer",
        nav: 'What I learned',
        blocks: [
          { kind: 'lead', text: "Joining a project midway is mostly a people problem. Earn trust before you change things." },
        ],
      },
    ],
  },

  scout: {
    role: ['Product Design Intern', 'Francois Labs'],
    team: ['Vu Francois'],
    scope: ['Buyer app audit', 'Design system'],
    date: 'Summer 2026',
    type: 'B2B marketplace · UX audit · Design system',
    hero: `${S}insights.jpg`,
    headline: 'AI found the problems. I had to decide which ones mattered.',
    overview: [
      "AI made it easy to find problems. In two weeks of walking Scout's buyer app with AI tools at my side, I logged 50+ findings and felt pretty good about it. Then Vu, the senior designer I worked with, started crossing them out.",
    ],
    sections: [
      {
        title: "Volume isn't value",
        nav: "Volume isn't value",
        blocks: [
          { kind: 'p', text: "Scout is a marketplace where apartment teams order replacement parts straight from vendors. I walked 15 buyer flows end to end, using AI to move fast and draft write-ups. Some of those write-ups didn't even fit the screen they were about. Finding issues was never the hard part." },
          { kind: 'image', src: `${S}audit-notes.jpg`, caption: 'My buyer-app notes, each issue logged on the screen where it happened' },
        ],
      },
      {
        title: 'If you have to dig for a problem, the screen is probably working',
        nav: "Vu's rule",
        blocks: [
          { kind: 'p', text: "That was Vu's rule on our weekly calls. AI can generate a finding for any screen. A person has to decide whether it changes anything for someone who orders parts every week." },
          { kind: 'p', text: "Vu cut more than one of mine. AI mostly caught UI inconsistencies one screen at a time. Those did compound, but on their own they read as a pile of minor details. They only connected into something meaningful once I walked the whole flow." },
          { kind: 'image', src: `${S}audit-board.jpg`, caption: 'The full audit board, flow by flow, with Vu reviewing alongside' },
        ],
      },
      {
        title: 'Building the intuition',
        nav: 'Building the intuition',
        blocks: [
          { kind: 'p', text: "Over the two weeks, my question changed from “what's wrong here?” to “would fixing this change the experience?” The biggest thing I learned: in a UX audit, work through the flows yourself. Vu explained that polish can only really happen after the fact, once the core flow holds up." },
          { kind: 'p', text: "These are the findings that made the cut." },
          { kind: 'finding', theme: 'Information hierarchy', src: `${S}insights.jpg`, title: "The homepage isn't where users expect it", problem: 'Insights acts as the dashboard home but sits second in the navigation, so there is no obvious way back.', fix: 'Rename it Home and make it the first tab.' },
          { kind: 'finding', theme: 'Related features are split apart', src: `${S}price-lists.jpg`, title: 'Features that belong together live on separate pages', problem: 'Customer Groups exist mainly to assign price lists, yet they are a separate page.', fix: 'Collapse co-dependent features into one page with tabs.' },
          { kind: 'finding', theme: 'Friction in repeat workflows', src: `${S}import-landing.jpg`, title: 'A weekly task built like a first-time tour', problem: 'The import page repeats the same pitch three times before the button, and the wizard shows six steps in one place and four in another.', fix: 'Lead with the action and show one consistent step count.' },
          { kind: 'finding', theme: 'Buyer trust', src: `${S}buyer-card.jpg`, title: 'A price warning with no context', problem: 'Cards flag a price increase in red but never say compared to what, with no way to dig in.', fix: 'Explain the change and let buyers drill into price history.' },
        ],
      },
      {
        title: 'The few that mattered pointed at the cause',
        nav: 'The root cause',
        blocks: [
          { kind: 'p', text: "Seen across the whole flow, those small inconsistencies added up: the same button, card, or table looked different on every page. Patching screens one by one would drift again, so we fixed it at the root with a shared design system. That's why the system was so valuable in the end: we found the leaks in the core flow first, then worked backward from the flow to the components, so it came out as one coherent system instead of a pile of patches." },
        ],
      },
      {
        title: 'What we shipped',
        nav: 'What we shipped',
        blocks: [
          { kind: 'p', text: "34 components, 6 foundations, and 8 patterns, in light and dark. Vu coded it; I organized the Figma files and findings for handoff and reviewed the built components. It's live." },
          { kind: 'image', src: `${S}ds-colors.jpg` },
          { kind: 'gallery', images: [`${S}ds-buttons.jpg`, `${S}ds-type.jpg`] },
          { kind: 'link', href: 'https://scout-design-system-beta.vercel.app/', label: 'Explore the live design system' },
        ],
      },
      {
        title: "What I'd tell another designer",
        nav: 'What I learned',
        blocks: [
          { kind: 'lead', text: "AI is great at finding problems. Your value is knowing which few are worth anyone's time." },
        ],
      },
    ],
  },

  cosign: {
    role: ['Product Design Intern', 'Francois Labs'],
    team: ['Vu Francois'],
    scope: ['Application flow', 'Dashboard', 'Landing page'],
    date: 'Spring 2025',
    type: 'Rental platform · Fintech',
    hero: img('5pvYzGg5sCSysJdt9R5xFw0zvw'),
    headline: 'Selling design to a non-technical founder is storytelling',
    overview: [
      "Cosign's founder knew exactly what was broken: 65% of applicants were dropping off. What he didn't have was a picture of what fixed looked like, and our first directions didn't land.",
    ],
    sections: [
      {
        title: 'The old flow lost people before they started',
        nav: 'The old flow',
        blocks: [
          { kind: 'p', text: "Data from the old flow showed where: 30% of users entered the wrong path because renter and guarantor looked the same, 40% never took an action on the dashboard, and the 8-step application took 12 minutes on average." },
          { kind: 'list', title: 'Key decisions', items: ['Split the renter and guarantor paths from the very first screen', 'Grouped related information into 4 sections instead of 8 steps', 'Added visual progress tracking', 'Put trust signals and plain explanations up front'] },
          { kind: 'image', src: img('BPhNVYI5YheOZ6Pp9uuWIBdT7c'), caption: 'Metrics up top, a prioritized action panel, and status badges that pair color with a label, so managers can scan a whole page at once' },
          { kind: 'image', src: '/work/cosign/dashboard-overview.jpg', caption: 'The property-manager overview: applications, approvals, and defaults at a glance, with Refer New Applicant always one click away' },
        ],
      },
      {
        title: "Design words don't mean much to people who don't design",
        nav: 'Show, not tell',
        blocks: [
          { kind: 'p', text: "His feedback came as reactions more than reasons, so part of our job was understanding each one and digging for what it really meant." },
          { kind: 'p', text: "“Reduce cognitive load” and “clear hierarchy” are obvious to us and abstract to everyone else. So we cut the words only designers understand, like text hierarchy, cognitive load, condensing screens, or user flows, and chose language that was more compelling and made sense to anyone." },
        ],
      },
      {
        title: 'It clicked when we told the story behind each fix',
        nav: 'The moment it clicked',
        blocks: [
          { kind: 'p', text: "The direction clicked once we presented the work with stronger explanations and clear context: why we made each fix, framed so a non-technical founder could absorb it. We walked him through the one-pager's design choices and the fixes on the application screens for both flows, bit by bit. We kept pushing passes along until everyone felt the design was right, and telling the story behind each choice was what moved every pass forward." },
        ],
      },
      {
        title: 'The founder knew the users. We knew the language.',
        nav: 'Users and language',
        blocks: [
          { kind: 'p', text: "Many Cosign users have already been declined for an apartment, and the founder understood that better than we did. Our job was turning what he knew into plain copy, a calm palette, and trust signals up front." },
          { kind: 'feature', src: img('9hSes9fVwMjoVkUM5UA5k6tp0'), title: "A landing page for people who've been declined before", text: 'Plain language over clever copy, a calm palette, and a four-step overview that makes co-signing feel manageable before anyone signs up.' },
        ],
      },
      {
        title: 'How we worked',
        nav: 'How we worked',
        blocks: [
          { kind: 'p', text: "Vu and I co-worked the design process from start to finish. We had weekly syncs, plus extra meetings during busier weeks, to feed concepts to each other, brainstorm, and bounce ideas around, with a running thread in Figma comments in between. Vu led the conversations with the founder, and I learned a lot from how he works." },
          { kind: 'p', text: "With a small engineering team, we also weighed how easy each idea would be to build." },
        ],
      },
      {
        title: 'Conversions happen off the website too',
        nav: 'Beyond the screens',
        blocks: [
          { kind: 'p', text: "Cosign sells to leasing offices as much as to renters, so we designed the landlord one-pager, desk flyers, and partner flyer too." },
          { kind: 'gallery', columns: 3, images: ['/work/cosign/landlord-onepager.jpg', '/work/cosign/how-it-works.jpg', '/work/cosign/partner-flyer.jpg'], caption: 'Landlord one-pager, leasing-office handout, and partner revenue-share flyer' },
        ],
      },
      {
        title: 'Did it work?',
        nav: 'Did it work?',
        blocks: [
          { kind: 'p', text: "After launch, site analytics showed conversions up 17% and traffic up 22%." },
        ],
      },
      {
        title: "What I'd tell another designer",
        nav: 'What I learned',
        blocks: [
          { kind: 'lead', text: "A non-technical founder isn't an obstacle. They usually know the users better than you. Give them something concrete to react to, tell the story behind it in terms they care about, and they'll tell you what's right." },
        ],
      },
    ],
  },

  backtrack: {
    role: ['Product Design Intern', 'Sole designer'],
    team: ['Founder', 'Lead engineer', 'Sales team'],
    scope: ['AI assistant', 'Event setup tool', 'Usability testing'],
    date: 'Fall 2025',
    type: 'AI-powered enterprise tools',
    hero: img('XKHJwFkDB4kDxYxSEONjAoi0'),
    headline: 'Starting with fragments: finding direction when no one hands it to you',
    overview: [
      "I didn't get a spec at Backtrack. I got fragments: a rough idea for an AI assistant, a problem with users not acting on their meeting notes, and a founder too busy to hold my hand. Figuring out the rest was the job.",
    ],
    sections: [
      {
        title: "First, find who's already solved a piece of it",
        nav: 'Find who solved it',
        blocks: [
          { kind: 'p', text: "My founder's advice was simple: find who's doing it well and build from there. So I went deep on competitive analysis and moodboards. Notion showed me AI actions that live in context. Granola showed me one-tap prompts instead of a blank box." },
          { kind: 'p', text: "The reference that stuck most was Notion's own writing on how they built their AI note taker: how closely it could work with people in tech, or any industry, to shape what it picked up, and how it made the possibilities easy to find with a list of commands you could run on your transcripts. It changed how I thought about the work. Design choices should feel native and natural to work with, especially for a tool that's supposed to be like a third hand." },
          { kind: 'video', src: video('1QddOeE35EtR2Qa05oLSMwrNtc'), caption: 'Notion: AI actions appear in context, with progress shown while it works' },
          { kind: 'image', src: img('09QLXGndgYI0c30SZosmFBEaQ'), caption: 'Granola: one-tap prompts instead of a blank box' },
        ],
      },
      {
        title: 'Then, ground it in what people actually ask for',
        nav: 'Real requests',
        blocks: [
          { kind: 'p', text: "Inspiration gave me options. Real requests told me which ones mattered. I went through 50+ support conversations and transcripts and boiled them down to 12 scenarios people kept running into." },
        ],
      },
      {
        title: 'The direction: get rid of the blank box',
        nav: 'The direction',
        blocks: [
          { kind: 'p', text: "A blank chat box makes users do all the work. The next pass added prompt starters, so the question became “which do I need?” instead of “what do I type?” The last pass added inline refinements like “make this more casual.”" },
          { kind: 'image', src: img('hB1L8qYWkMRkiyEWudGnNYoT8Mc') },
          { kind: 'image', src: img('9jY6fcfvX4vnsP1zFCzZqJiFFQ'), caption: 'From a blank input to guided, refinable prompts' },
          { kind: 'image', src: img('gY8uoiMxW7YpvWuX0wOIhBHiB0M'), caption: 'The final design' },
        ],
      },
      {
        title: 'Go wide before you narrow',
        nav: 'Go wide',
        blocks: [
          { kind: 'p', text: "The founder's one big push was to explore lots of passes, even weird ones, before committing. The rule of thumb I was taught: make at least four different design directions before narrowing down." },
          { kind: 'p', text: "Some of my most abstract passes were the complete opposite of my first design choices. Others weren't UI at all: what if this lived in an email chain, an SMS, or a template instead of a dashboard or an app? Those didn't ship as they were, but they shaped the final design. I kept comparing them in the back of my head to find what would feel most native, with the least friction and the best outcome." },
          { kind: 'p', text: "Going wide felt uncomfortable. I was used to making one thing and polishing it to perfection. But exploring early is also a feasibility call: changing direction is cheap at the start and expensive at the end, once you've narrowed down too soon." },
        ],
      },
      {
        title: 'Same approach, second problem',
        nav: 'Event tool',
        blocks: [
          { kind: 'p', text: "The sales team ran live demos on a pile of phones at crowded events, and setting each one up for the right sponsor was a pain. Starting from that complaint, I worked with them and the lead engineer on a setup tool. In internal testing, setup for one sponsor took under 5 minutes." },
        ],
      },
      {
        title: 'Did it work?',
        nav: 'Did it work?',
        blocks: [
          { kind: 'p', text: "Across 8 rounds of testing with coworkers and outside friends, task completion went from 37% to 64%." },
        ],
      },
      {
        title: "What I'd tell another designer",
        nav: 'What I learned',
        blocks: [
          { kind: 'lead', text: "Ambiguity isn't a blocker. It's the brief. Find who's solved a piece of it, ground it in real requests, and go wide before you decide." },
        ],
      },
    ],
  },

  'act-one': {
    role: ['Product Design Intern', 'Francois Labs'],
    team: ['Vu Francois', 'Taylor Nguyen'],
    scope: ['Moodboards', 'Logo directions', 'Website UI'],
    date: 'Summer 2026',
    type: 'Venture capital · Brand identity',
    headline: 'Giving a venture capital firm something worth believing in',
    hero: `${A}hero.jpg`,
    highlights: [
      { value: '8', label: 'logo directions explored' },
      { value: '5', label: 'moodboards to set the visual territory' },
      { value: '3', label: 'designers on the project' },
    ],
    overview: [
      "Act One Ventures is a venture capital firm backing founders who are re-architecting the enterprise for the AI economy. They needed a full rebrand, and with no product to design around, the challenge was purely brand: attaching real meaning to a category that usually looks and sounds the same. With two other designers, I helped build a first pass at the whole system.",
    ],
    sections: [
      {
        title: 'Foundation',
        blocks: [
          { kind: 'lead', text: '"Intelligence is becoming a commodity. What remains scarce is the conviction to rebuild, not optimize."' },
          { kind: 'p', text: 'Everything hangs on that thesis. Visually, the brand sits where early computing, institutional finance, and the restlessness of a research lab meet, with blue replacing the old orange entirely.' },
        ],
      },
      { title: 'Moodboards', blocks: [{ kind: 'gallery', images: [1, 2, 3, 4, 5].map(n => `${A}moodboard-${n}.jpg`) }] },
      {
        title: 'Logo exploration',
        blocks: [
          { kind: 'p', text: 'Eight directions, from a quiet serif monogram to bolder tech-forward wordmarks. The engagement wrapped after this first pass, so the range was the point.' },
          { kind: 'gallery', images: [1, 2, 3, 4, 5, 6, 7, 8].map(n => `${A}logo-concept-${n}.jpg`) },
        ],
      },
      { title: 'Type & color', blocks: [{ kind: 'gallery', columns: 3, images: ['type-instrument-serif', 'type-abc-favorit', 'type-geist-mono', 'color-primary', 'color-secondary', 'color-gradients'].map(n => `${A}${n}.jpg`) }] },
      { title: 'Texture', blocks: [{ kind: 'gallery', images: ['texture-wave', 'texture-dither-1', 'texture-dither-2', 'texture-dither-3'].map(n => `${A}${n}.jpg`) }] },
      { title: 'Website UI', blocks: [{ kind: 'gallery', images: ['ui-components', 'ui-quote-cards', 'ui-cms-cards', 'ui-site-section'].map(n => `${A}${n}.jpg`) }] },
    ],
  },

  priority: {
    role: ['Product Design Intern', 'Francois Labs'],
    team: ['Vu Francois'],
    scope: ['Sales sheets', 'Shared layout system'],
    date: 'Fall 2025',
    type: 'Payments · POS · Print collateral',
    headline: 'A family of sales sheets for a point-of-sale system, one for every kind of business',
    hero: `${P}hero.jpg`,
    overview: ["Priority is a payments company, and MX™ POS is its cloud-based point-of-sale system. I helped create and update its sales sheets: 13 two-sided sheets tailored to different industries, plus 4 product sheets, all built on one shared layout so the sales team could hand every prospect a sheet that spoke to their business."],
    sections: [
      {
        title: 'Where it started',
        blocks: [
          { kind: 'p', text: 'Priority wanted its existing sales sheets updated. The originals were loud and playful, with lime grids, collage hands, and floating icons, but the bold graphics competed with the product, and the POS system itself never appeared.' },
          { kind: 'gallery', columns: 2, images: [`${P}00-original-pizza-front.webp`, `${P}00-original-pizza-back.webp`], caption: 'The original pizza sheet, front and back' },
        ],
      },
      {
        title: 'The update',
        blocks: [
          { kind: 'p', text: "The update brought the sheets onto Priority's brand: deep green, the teal-to-yellow gradient from the logo, and the actual MX™ POS screen front and center. Fronts sell the system at a glance with hardware, key features, and benefits. Backs group the essential tools and add-on solutions into scannable cards, with a real person using the product in place of clip art." },
          { kind: 'gallery', columns: 3, images: [`${P}17-salons.webp`, `${P}04-pizza-back.webp`, `${P}15-integrations.webp`], caption: 'Updated sheets: salons, the pizza back, and integrations' },
          { kind: 'p', text: 'Each of the 13 industry sheets gets its own headline, icon, screen imagery, and feature list, like age verification for liquor stores, a pizza builder for pizzerias, or a drive-thru module for quick service.' },
        ],
      },
    ],
  },

  janus: {
    role: ['Product Design Intern', 'Francois Labs'],
    team: ['Vu Francois', 'Taylor Nguyen'],
    scope: ['One-pagers', 'Pitch deck', 'Application UI'],
    date: 'Summer 2026',
    type: 'Logistics startup · Branding · Visual design',
    headline: 'Brand and product marketing for a freight finance platform',
    hero: img('UtCoo42KbgxyNsiJbJ4LdzBpcE'),
    overview: ['Janus is a finance platform that manages freight operations from order to cash for forwarders, carriers, and shippers. I worked alongside two other designers on product marketing and brand design.'],
    sections: [
      { title: 'One pager & deck', blocks: [{ kind: 'gallery', images: [img('kddOjm4sKmKCVtVZGuAccBTv2Dk'), img('tiaGBEsPT4JNuTd5sscnDogY')] }] },
      { title: 'Application', blocks: [{ kind: 'gallery', images: [img('II4Y0Sh23NH9jyif7nltwhKlM'), img('FRduQB6lOJLpMSjLm87fyHGhfs')] }] },
      { title: 'Imagery & UI', blocks: [{ kind: 'image', src: img('ouaoBHk6WuTaOkwavCuwVZBvkq8') }, { kind: 'gallery', images: [img('2LMBB8O4ukntlUMbYldvuJ0U5j0'), img('yDq0Q1gYBxkd3Q1u70DaYUnl0')] }] },
    ],
  },

  tennr: {
    role: ['Product Design Intern', 'Francois Labs'],
    team: ['Vu Francois'],
    scope: ['Investor deck', 'Marketing collateral'],
    date: 'Spring 2025 → Fall 2025',
    type: 'Healthcare AI startup · Branding · Visual design',
    headline: 'Revamping brand and marketing for a healthcare AI startup',
    hero: img('bPD5Y8PqndjPdKUVdovvOTugaw'),
    overview: ['Tennr is a healthcare AI platform that automates patient referrals, from fax intake to scheduling. During my time at Francois Labs, I worked on pitch decks, collateral, thumbnails, and marketing materials alongside one other designer.'],
    sections: [
      { title: 'Refresh', blocks: [{ kind: 'gallery', images: [img('IS6wKZaisLvzkUsrZJUuZ7pxmSw'), img('EDbtRUJXKixT5xZakGzTokjRJ8')], caption: 'The old thumbnail (left) and the refresh (right)' }] },
      { title: 'Application', blocks: [{ kind: 'image', src: img('CieBjR6lUj4MEnCHlOzpd3Tt9mg') }, { kind: 'gallery', images: [img('OAtPxEfcRffy7RZXwGHk5prcM'), img('tYEzUVawZDCajEJ4s8FdVX2sjE')] }] },
    ],
  },

  arist: {
    role: ['Product Design Intern', 'Francois Labs'],
    team: ['Vu Francois'],
    scope: ['Component system', 'Documentation'],
    date: 'Spring 2025 → Fall 2025',
    type: 'AI e-learning startup · Branding · Visual design',
    headline: 'Scaling the visual system of an AI microlearning platform',
    hero: img('BGG1xL6mAgP5bl9i3x50kdKRY'),
    overview: ["Arist helps enterprises deliver bite-sized training through SMS, Slack, and Teams. As the product scaled, its visual language wasn't keeping up, so I built a component system alongside Vu Francois, founder and senior designer at Francois Labs: reusable UI components, scalable asset libraries, and tighter consistency across product surfaces."],
    sections: [
      { title: 'UI components', blocks: [{ kind: 'image', src: img('XW7B4K8FDwhddmvFZURHcjQaBI') }, { kind: 'p', text: 'System-first: reusable components over one-off designs, rolled out incrementally so the product stayed familiar while the quality bar went up.' }] },
      { title: 'Final design', blocks: [{ kind: 'gallery', images: [img('3E4aTSItRP5dd7rQWtz1pE43rWw', 'jpg'), img('8xdlWkdbchwwJStdWcihwLqET58', 'jpg')] }] },
      { title: 'What I learned', blocks: [{ kind: 'p', text: "Design systems are built for scale. Finding components that stay coherent, follow design principles, still have character, and serve a real purpose takes far more effort and deep thinking than polishing a single screen." }] },
    ],
  },


  // Draft on the case-study-lab branch. Sourced from ~/Portfolio/mesa-work-log/research/ (meetings.md, slack.md,
  // figma.md): Chris's own words are quoted; teammates are paraphrased, never quoted, until they agree. Images come
  // from the "Rebranding Mesa" Figma file. Collin has to OK this before it reaches main.
  'mesa-brand': {
    locked: true,
    parent: 'mesa',
    siblings: ['mesa-product', 'mesa-system'],
    role: ['Founding Design Engineer', 'Mesa'],
    team: ['Collin, Founder', 'Daniel, Co-Founder & COO', 'Tabi, Co-Founder & CTO'],
    scope: ['Brand story', 'Logo', 'Colour and type', 'Guidelines'],
    date: 'Nov 2026',
    type: 'Rebrand of a document software startup for oil and gas',
    hero: '/work/mesa-brand/lockup-photo.jpg',
    headline: 'Most AI brands sell magic. I\u00a0built Mesa\'s brand around proof',
    overview: [
      "I joined Mesa in November 2026 as its first designer. It had a placeholder brand in white and blue that the founders weren't happy with, and a product built on a stock design system. Within a week the logo and the colour were locked, and the brand was on its way into the product.",
      "I ran it the way I'd run it for a client: the story first, then directions, then the logo, colour and type, then guidelines. The difference is that I stayed, so this page ends where the brand met the real product and had to change.",
    ],
    sections: [
      {
        title: 'I asked the founders what Mesa should feel like before drawing anything',
        nav: 'The brief',
        blocks: [
          { kind: 'image', src: '/work/mesa-brand/before.jpg', caption: "Mesa the week I started: Mesa blue and a mountain mark, loaded into the brand lab I built to compare directions" },
          { kind: 'p', text: "I wrote an intake form and had both founders fill it in. Their answers pulled two ways: one wanted Mesa to feel premium and state of the art, the other trustworthy, plain-spoken and calm. I didn't pick a side. I wrote a voice that holds both: confident, trustworthy, plain-spoken, premium, calm, dependable, thorough, clear-sighted and transparent." },
          { kind: 'p', text: "Transparent was the one that mattered. Land teams already have tools that take documents in and hand answers back with no way to check them. At our brand review on 13 November I called it \"the winning pitch\": Mesa is \"completely transparent like you see everything.\"" },
          { kind: 'p', text: "The story came from the name. A mesa is flat on top and steep on its sides, and from the top you can see the whole landscape at once. That's what Mesa gives a land team buried in leases, deeds and division orders: one view, where every number can be traced to the page it came from." },
        ],
      },
      {
        title: 'Three directions, and I dropped the first one myself',
        nav: 'Directions',
        blocks: [
          { kind: 'p', text: "On 12 November I shared three directions. Direction zero was a desert horizon, and I dropped it before anyone else could. It was too generic: every company already called Mesa reaches for a mountain." },
          { kind: 'image', src: '/work/mesa-brand/other-mesas.jpg', caption: 'Other companies called Mesa, from my research board. Nearly every one is a mountain.' },
          { kind: 'p', text: "The other two were strong and opposite. Terrain and Horizon Light sold the feeling: standing on the mesa in the last hour of sun, everything below visible, nothing hidden. Survey & Topography sold the proof: the same land as a surveyor sees it, in lines, layers and coordinates. Contour lines were already on Mesa's old site as decoration; this direction gave them a job." },
          { kind: 'lead', text: "\"Most AI brands sell magic. Survey sells proof, with the visual language of the people who've always been trusted to measure land.\"" },
        ],
      },
      {
        title: "I didn't choose. Light became the feeling and survey became the proof",
        nav: 'Two layers',
        blocks: [
          { kind: 'p', text: "The founders liked parts of both, and so did I. By 18 November the brief was one brand with two layers. Light leads: the sun beam, golden-hour photography, grain and white space, for marketing, hero moments and empty states. Survey supports: contour and leader lines in thin Oxide, for product screens, citations and data." },
          { kind: 'p', text: "The mission needed both. \"See every acre clearly\" is the feeling. \"Know where every number came from\" is the proof. Below, the two layers drawn from the guidelines, over the same land." },
          { kind: 'stage', demo: 'layers', caption: 'The feeling, the proof, and both together. Pick a layer to hold it.' },
          { kind: 'list', title: 'The rules that keep them from fighting', items: [
            'One sun beam per view, at most.',
            'Survey line work stays thin and quiet next to the light.',
            'White, Mesa Oxide and the type are shared by both.',
          ] },
        ],
      },
      {
        title: 'Five logos in black, then one tall block',
        nav: 'Logo',
        blocks: [
          { kind: 'p', text: "I drew five concepts in black: a mesa throwing off the sun's rays, a crown-like mark with a serif wordmark, a slanted block, an outline arch and a split sun-star. Three made it into the guidelines." },
          { kind: 'gallery', columns: 3, images: ['/work/mesa-brand/logo-1.jpg', '/work/mesa-brand/logo-2.jpg', '/work/mesa-brand/logo-3.jpg', '/work/mesa-brand/logo-4.jpg', '/work/mesa-brand/logo-5.jpg'], caption: 'The five concepts from my exploration deck' },
          { kind: 'p', text: "The sun marks had the most character, and I ruled them out myself. By our review on 18 November the blocky sun \"reminds me too much of Claude\", and the serif made the crown look like Claude again. The slanted block was the one Collin and I had each picked on our own: taller, more sleek, a mesa cut down to its flat top and its steep side. We locked it that day." },
          { kind: 'image', src: '/work/mesa-brand/merch.jpg', caption: 'The block on merch mockups, shown at the 18 November review' },
        ],
      },
      {
        title: 'Oxide, the colour of the ground Mesa is about',
        nav: 'Oxide',
        blocks: [
          { kind: 'p', text: "Colour took three rounds. On 13 November it was amber and copper. On 16 November I was working with what I called a weird crimson brown. By 18 November it was Oxide, #8F4139. I named it for what it is, closer to brick or iron oxide than to a true crimson, because an accurate name helps anyone reading the system, AI coding agents included. And I knew why it worked: \"it really fits well in oil and gas because it reminds me of like the dirt.\"" },
          { kind: 'p', text: "White comes first. I cut a warm paper colour that day because it looked too similar to Claude, and kept Oxide for the things that act, so the interface stays calm and the one thing to do is obvious." },
          { kind: 'image', src: '/work/mesa-brand/palette-nov.jpg', caption: 'Land and light, the November palette. "White first. Oxide acts. The light stays in the beam."' },
          { kind: 'p', text: "Oxide needed one partner, for data. The guidelines give it a single teal, the exact opposite of Oxide on the colour wheel at the same lightness, so in a chart or on a map Oxide is yours and teal is everyone else. Teal is never an action and never the brand. It never sits on Oxide, because at the same lightness the two only reach 1.1:1, and it's never the only difference, so it still works for people who are colour blind." },
          { kind: 'image', src: '/work/mesa-brand/data-teal.jpg', caption: 'One teal, for data only, from the guidelines' },
        ],
      },
      {
        title: 'Three typefaces with one job each, then two',
        nav: 'Type',
        blocks: [
          { kind: 'p', text: "The guidelines gave each face one job. ABC Areal speaks for the brand, Inter does the reading and the work, and Geist Mono carried every number that has to be exact." },
          { kind: 'image', src: '/work/mesa-brand/type-three.jpg', caption: 'Type, from the November guidelines' },
          { kind: 'p', text: "Then the type met the product. A screen full of mono numbers next to Inter looked wrong, and on 7 December I cut mono from Mesa entirely: \"the mono numbers are so ugly.\" Exact values now use Inter with even-width digits. Two faces, and no third." },
        ],
      },
      {
        title: 'I stopped polishing guidelines and put the brand to work',
        nav: 'Applying it',
        blocks: [
          { kind: 'p', text: "Halfway through the guidelines I caught myself: \"I'm looking at the application too much.\" So on 18 November I went straight to a wireframe of the landing page and started applying the brand where it would actually be tested." },
          { kind: 'image', src: '/work/mesa-brand/site-components.jpg', caption: 'Website components from the guidelines: the email field, buttons, icon tiles and tags, all in Oxide' },
          { kind: 'p', text: "The first public pieces went up the same week: the new mark on Mesa's LinkedIn page and a new account on X, with a cover built from the light layer." },
          { kind: 'image', src: '/work/mesa-brand/linkedin-cover.jpg', caption: "Mesa's LinkedIn cover. The photography is generated, then graded with grain." },
          { kind: 'p', text: "Light came first everywhere. The main interface and the landing page stay white, and Mesa's Dark is an option inside the product. Here is the brand as the product runs it today." },
          { kind: 'stage', demo: 'brand', caption: 'The brand in the product, light and dark. Copy a colour, or type in the box.' },
        ],
      },
      {
        title: 'The brand lost its warmth to the product, but kept its colour',
        nav: 'What changed',
        blocks: [
          { kind: 'p', text: "The product tested the brand harder than any review. The warm sand greys looked right in a deck and wrong on a screen full of cards. In early December I wrote: \"i lowkey hate this like sand color for cards and stuff feels tacky.\" On 8 December I swapped them for neutral greys." },
          { kind: 'p', text: "The contour lines came off the landing page on 7 December, and the terrain behind the pilot page went the same week. Oxide never moved." },
          { kind: 'stage', demo: 'palette', caption: "November is the landing page's own code before 8 December; 12 December is the design system's tokens" },
        ],
      },
      {
        title: 'Did it work?',
        blocks: [
          { kind: 'p', text: "The mark and Oxide went public on Mesa's LinkedIn on 18 November and on X the next day, and they haven't changed since. The same colours, written as tokens, now run the product and the landing page. Neither has launched yet, so there's no outside reaction to measure." },
          { kind: 'table', head: ['What', 'When'], rows: [
            ['Three directions shared', '12 November'],
            ['Brand review with the founders', '13 November'],
            ['Logo and Oxide locked', '18 November'],
            ['New mark live on LinkedIn', '18 November'],
            ['The mono typeface out', '7 December'],
            ['Sand out, neutral greys in', '8 December'],
          ] },
          { kind: 'todo', text: "Your start date. Slack shows 11 November, the offer letter is dated 4 November, and Mesa's 6 November site already lists you." },
          { kind: 'todo', text: "The founders' reactions, if they're OK being quoted. Collin wrote in #general on 19 November that the Oxide was growing on him and that it gave off \"ai lab vibes\"; Daniel called Oxide \"nice dirt\" on 18 November. Ask both before this goes to main." },
        ],
      },
      {
        title: "What I'd tell another designer",
        blocks: [
          { kind: 'todo', text: "Yours to write. A line from the 13 November review may be it, if it's yours (the meeting notes can't tell your voice from Collin's there): for tech logos, you need the story in place first, so when you make something abstract you can tie it back to the brand." },
          { kind: 'link', href: 'https://x.com/mesaenergyai', label: 'Follow Mesa on X' },
        ],
      },
    ],
  },
  // Mesa's own page: who Mesa is, what I do there, and its three stories (mesa-brand, mesa-product, mesa-system).
  // Every date below is from those pages.
  mesa: {
    locked: true,
    role: ['Founding Design Engineer', 'Mesa'],
    team: ['Collin, Founder', 'Daniel, Co-Founder & COO', 'Tabi, Co-Founder & CTO'],
    scope: ['Design engineering', 'Brand'],
    date: 'Nov 2026 → Present',
    type: 'Software for oil and gas land teams',
    hero: '',
    headline: "I made Mesa's brand, then shipped its front end, landing page and design system in code",
    highlights: [
      { value: '18 Nov', label: 'logo and Oxide locked, and live on LinkedIn the same day' },
      { value: '71', label: "of my commits in the app's main branch" },
      { value: '104', label: "of the landing page's 298 commits are mine" },
    ],
    overview: [
      "Land teams in oil and gas buy, hold and sell mineral rights on the strength of old paperwork: leases, deeds, division orders. Mesa answers questions about that paperwork and shows the page behind every answer. I joined in November 2026 as its first design hire.",
      "I'm its only designer, and I ship what I design. The work came in three waves, each one testing the last. The brand came first. Then I built the app's front end and the landing page in code, and they showed where the brand was wrong. Then I built the design system that keeps both from drifting, with tests that fail when new code breaks a rule. Each wave is its own case study below.",
    ],
    sections: [
      {
        title: 'The brand first, then everything in code',
        nav: 'Case studies',
        blocks: [
          { kind: 'studies', ids: ['mesa-brand', 'mesa-product', 'mesa-system'] },
        ],
      },
      {
        title: 'Three founders, one designer, and every call written down',
        nav: 'How I work',
        blocks: [
          { kind: 'list', items: [
            "I ask before I draw. The rebrand started with an intake form both founders filled in, and their answers pulled two ways, so the brand's voice had to hold both.",
            'I decide on real screens, then write it down the same night, with the date and whose call it was, where the AI tools will read it.',
            "I lose some calls. Collin talked me out of a catchier landing headline, and he was right.",
            "I credit what isn't mine. Collin built the first motion layer, came up with hover citations and started turning our AI instructions into tests. My work sits on top of all three.",
          ] },
        ],
      },
      {
        title: 'Five weeks, one timeline',
        nav: 'Timeline',
        blocks: [
          { kind: 'table', head: ['When', 'What happened'], rows: [
            ['12 Nov', 'Three brand directions shared with the founders'],
            ['18 Nov', 'Logo and Oxide locked, and the new mark live on LinkedIn'],
            ['19 Nov', "Mesa's first design system, written as one markdown file"],
            ['23 Nov', 'The team agrees the product has one job: answer, with the proof one click away'],
            ['4–8 Dec', "The landing page's nav menu and turning headline"],
            ['7 Dec', 'The mono typeface cut from the brand'],
            ['8 Dec', 'Cream and sand out, neutral greys in'],
            ['8–10 Dec', 'The cover, sidebar and chat-box menus in the app'],
            ['11 Dec', 'One evening turns the doc into a design system with tests'],
            ['13 Dec', 'The next big feature trips the guard, and the guard stays'],
          ] },
          { kind: 'link', href: 'https://x.com/mesaenergyai', label: 'Follow Mesa on X' },
        ],
      },
    ],
  },
  // Draft on the case-study-lab branch, one of Mesa's three stories (the page 'mesa' leads to them). Built from
  // ~/Portfolio/mesa-work-log/ (research/interactions.md, meetings.md, slack.md). Chris's words are quoted as typed;
  // teammates are paraphrased. Collin has to OK what can be shown: the product and the landing page haven't launched.
  'mesa-product': {
    locked: true,
    parent: 'mesa',
    siblings: ['mesa-brand', 'mesa-system'],
    role: ['Founding Design Engineer', 'Mesa'],
    team: ['Collin, Founder', 'Daniel, Co-Founder & COO', 'Tabi, Co-Founder & CTO'],
    scope: ['Front end, in code', 'Interaction design', 'Landing page, in code'],
    date: 'Nov 2026 → Present',
    type: 'Document software for oil and gas land teams',
    hero: '',
    coverDemo: 'answer',
    headline: "Land teams don't trust a number they can't trace, so I built every answer in Mesa to show its page",
    highlights: [
      { value: '1 click', label: 'from any claim in an answer to the page it came from' },
      { value: '6 calls', label: 'on one answer card, each changing one thing' },
      { value: '8', label: 'micro-interactions, each written down with its timing' },
      { value: '3 speeds', label: 'and one curve for every new move in the app' },
    ],
    overview: [
      "Mesa reads the leases, deeds and division orders that oil and gas land teams work from, and answers questions about them. I designed its front end and its landing page and shipped both in code: 71 of my commits are in the app's main branch, and 104 of the landing page's 298 are mine.",
      "I cared about two things most: whether people could trust an answer enough to act on it, and whether the app felt careful in the half second after every click. This is how I designed both, with the notes I typed while I did.",
    ],
    sections: [
      {
        title: 'The answer comes first, and the proof is one click behind it',
        nav: 'Proof first',
        blocks: [
          { kind: 'p', text: "Land work has real stakes. Misread one decimal on a royalty and someone loses money, so nobody trusts a number they can't trace. At our team meeting on 23 November we agreed the product had one job to nail: answer the question, and keep the document behind every claim one click away." },
          { kind: 'p', text: "The founders brought the core of it. Collin wanted the cited lines lit up in a panel beside the chat, and Daniel wanted the answer itself in bold on the first line. My part was how the proof sits around that: \"just need important information up front, then caret to show all the extra\". The proof folds under the answer, and it stays plain enough that, as I put it in that meeting, a 50-year-old can use this." },
          { kind: 'p', text: "Collin had heard that people using another product turned their source views off once they trusted it. I argued for the opposite at the start, because a new product hasn't earned that yet: \"maybe when we're first launching it though… it should just be open low key… the passive state is just open.\"" },
          { kind: 'p', text: "The next day we settled what a source opens. Collin's idea of showing a citation on hover was better than mine, and I said so: \"that's a very like smart solution for that\". My rule was that clicking it opens the whole document, not a snippet, \"cuz it's a source, not a like what it's reading\", and the same everywhere, \"just so it's like cohesive.\"" },
          { kind: 'p', text: "The demo at the top of this page is that answer, rebuilt from Mesa's own tokens and sample data. Each highlighted claim opens the lease at the page it came from, with the same words lit." },
          { kind: 'list', title: 'Two more rules I set while building it', items: [
            'A clickable card is one thing. Hover notes that popped up in different places came out, and the whole card became the action.',
            '"Page 1", never "p.1". No shorthand anywhere.',
          ] },
          { kind: 'p', text: "A new version took minutes, so most of my job was turning versions down. This is the same answer card through six calls, in the order I made them. Each one changes one thing." },
          { kind: 'stage', demo: 'process', caption: 'One card, six calls. The quotes are what I said at the time.' },
          { kind: 'todo', text: "What Collin is OK showing here. The product screens and the landing page are still unreleased. The recordings below show both, including the nav's full menu (Lead lists, Benchmarks, and the featured report card) and the hero film's first-day screens. Recorded on sample data, with teammates' names and photos hidden." },
        ],
      },
      {
        title: 'The small stuff is most of what people feel',
        nav: 'Interactions',
        blocks: [
          { kind: 'p', text: "Most of my prompts were about things a screenshot can't show: a press, a hover, a menu opening from where you clicked. I was blunt about them. \"the press is so ugly still i dont think there should be that flash of the oxide color at all.\" \"the hover thing for the cards are all diff spots looks super inconsistent.\" \"every clickable button needs to have like a consisten hover affect.\" \"the hover and selected on nav bar needs to be wayyyy more visible.\"" },
          { kind: 'p', text: "These are recorded from the app running on its sample data. Each one started as a note like those, usually typed while I was staring at the thing." },
          { kind: 'clips', items: [
            { src: '/work/mesa/ix-cover.mp4', size: [2100, 700], wide: true, focus: '0% 50%', title: 'The cover folds away.', text: "A space's cover photo belongs to its Home tab. On any other tab it slides up and folds, and the icon and name stay, so switching tabs never yanks the page down and back up. My note on the first version: \"when the banner collapses it should still have icon and title\".", credit: '8–9 Dec', notes: [
              { text: 'only Home gets the photo', to: [62, 22], at: 76 },
            ] },
            { src: '/work/mesa/ix-steps.mp4', size: [1380, 728], title: 'Three steps, each with a drawing.', text: 'The Oxide number follows the step under the pointer. A card drops with a small moving drawing, then its three points slide in one after another. Collin has edited it since.', credit: '24–25 Nov', notes: [
              { text: 'the number follows your pointer', to: [6, 8], at: 22 },
            ] },
            { src: '/work/mesa/ix-sidebar.mp4', size: [476, 820], title: 'Sidebar rows.', text: 'Padding eases open to make room for the ⋯ menu. A cut-off name fades out instead of ending in "…", and only names that really overflow fade. My note: "why is this fading when u can obviously see the letter".', credit: '9 Dec', notes: [
              { text: 'a fade, never “…”', to: [74, 10], at: 40 },
            ] },
            { src: '/work/mesa/ix-composer.mp4', size: [1800, 940], wide: true, focus: '100% 0%', crop: '1 / 1', title: 'Menus open where you clicked.', text: 'Every menu on the chat box drops below its button. Workflows shows three, then one row for the rest. What I wrote on the first version: "this should open from the bottom lol idk why its opening above it".', credit: '8–10 Dec', notes: [
              { text: 'always below its button', to: [82, 20], at: 73 },
            ] },
          ] },
        ],
      },
      {
        title: 'Every move uses one curve at three speeds',
        nav: 'Motion',
        blocks: [
          { kind: 'p', text: "Collin built the app's first motion layer in late November: the press, the menu pop, the panel slide, the toast. My part was making it one system: one curve, three speeds, a written table of what moves and how, and a check that fails anything off it. These are those moves at the values I wrote down." },
          { kind: 'stage', demo: 'micro', caption: 'The micro-interactions from the design document, each labelled with its spec' },
          { kind: 'code', file: 'apps/web/src/styles/tokens.css', code: `  /* Motion: one curve, three speeds (docs/design/MESA-DESIGN.md §7, Chris 2026-12-11). Exits run at three quarters
     of the entry time. In class names: duration-120 / duration-200 / duration-320 with ease-mesa. */
  --mesa-ease: cubic-bezier(0.15, 0.35, 0.05, 1);
  --mesa-t-fast: 120ms;  /* hover, press, colour, small toggles */
  --mesa-t-base: 200ms;  /* menus, popovers, chips, list items arriving */
  --mesa-t-slow: 320ms;  /* panels, sheets, pages */`, caption: 'Fast for hover and press, base for menus, slow for panels. Exits fade, at three quarters of the time. Anything else fails the design check (the design system story covers it).' },
        ],
      },
      {
        title: "Nobody can ask anything until their documents are in",
        nav: 'Uploads',
        blocks: [
          { kind: 'p', text: "Uploads got the same care as the answer. Drop files anywhere in the window, watch a progress bar you can actually see, pause the reading and pick it back up. When a file fails, you hear about it in the chat, where you're already looking, not in a card off to the side." },
          { kind: 'p', text: "Collin built the plumbing on 10 December: stopping, cancelling and resuming the reading. Two hours later I asked for it to work as \"more of a pause and start\", with cancel kept apart, and the controls went in that afternoon. The same day I pared back what shows when there's nothing to show: \"there shouldnt be a caret if there are no files under it\", and the pointer under the chat box \"should only appear on start with no documents\"." },
          { kind: 'stage', demo: 'upload', caption: 'Uploading, pausing and a failed file, on sample documents' },
        ],
      },
      {
        title: 'The landing page shows the product instead of describing it',
        nav: 'Landing page',
        blocks: [
          { kind: 'p', text: "I built the landing page in its own codebase, and I held it to a higher bar than the audience probably would: \"i dont think oil and gas people gaf but i want to make it look nice for our sake... show off our site without being embarassed\". My first version put the founders near the top, \"so people see it's made by humans\"." },
          { kind: 'p', text: "Then an advisor saw the product on 3 December. His advice, roughly: show the problem before the demo, and tie each part of the product to the problem it solves. The next day I reworked the page around what Mesa actually does, \"trying to show some more of the features like collaboration aspect, importing\": a grid of capabilities, numbered steps, and a tab that shows the inbox at work. Later, each feature card opened onto the real thing: \"when clicking into cards the page should show the actual software animation not the simpflifed verison\"." },
          { kind: 'clips', items: [
            { src: '/work/mesa/ix-hero.mp4', size: [1720, 852], wide: true, title: 'The hero film is the live app.', text: "On the landing page this isn't a video: it's the product's own screens on someone's first day, played in chapters by one clock. Collin started it. I made the pointer land before every click, and the loop dissolve from its last frame into its first.", credit: '8 Dec' },
            { src: '/work/mesa/ix-nav.mp4', size: [2268, 780], wide: true, focus: '0% 30%', title: 'The menu folds back into the bar.', text: "Move between Product, Use cases and Company and one panel changes in place. Leave and it plays its drop in reverse, folding up into the nav instead of blinking out. Then the headline's last word turns over, an idea I took from SpaceX's old landing page.", credit: '4–8 Dec', notes: [
              { text: 'leave, and it folds back up', to: [17.5, 6], at: 30 },
            ] },
          ] },
          { kind: 'p', text: "Not every call went my way. On 30 November I argued in our marketing channel that Mesa should be sold as software, not as AI, and that one stuck. A week later I wanted a catchier hero headline, and Collin made the case for a plain one that says what Mesa does today. He was right, and I said so." },
        ],
      },
      {
        title: 'Did it work?',
        blocks: [
          { kind: 'p', text: "Too early to say from the outside. Neither the app nor this landing page has launched, so no customer has used them yet. What I can show is what made it into the product. The clean-up from 8 and 9 December (the grey ground, one page header, the cover that folds, the sidebar rows, the menus) reached the app's main branch on 9 December. The upload controls and the design system followed on 14 December." },
          { kind: 'p', text: "On 14 December Collin called the app basically done apart from small things like settings. The same day I wrote down what I still wanted from it: \"i wanna dial in some interactions and the software until its all good, ik the logo needs to be done, and the landing page showing the features better\"." },
          { kind: 'p', text: "What isn't done: in a few places, mostly the inbox, you can open a document and still not see its scan, which breaks the whole promise of proof one click away. Collin's original motion still runs at timings outside the three speeds. The design check lets those stay until someone moves them, and stops any new ones." },
          { kind: 'table', head: ['What', 'Count'], rows: [
            ["My commits in the app's main branch", '71'],
            ["My commits on the landing page's development branch", '104 of 298'],
          ] },
        ],
      },
      {
        title: "What I'd tell another designer",
        blocks: [
          { kind: 'todo', text: "Yours to write, in your own words. Things you said that might start it: \"quality > quantity FOREVER\" (7 Dec), \"chat bots like ultimately always look the same no matter how hard you try\" (23 Nov), and that competitors build huge agent workflows with \"no human loop at all\" (5 Dec)." },
          { kind: 'link', href: 'https://x.com/mesaenergyai', label: 'Follow Mesa on X' },
        ],
      },
    ],
  },
  // Draft on the case-study-lab branch, one of Mesa's three stories (the page 'mesa' leads to them). Built from
  // ~/Portfolio/mesa-work-log/ (mesa-work-log.md, and research/design-system-local.md, design-system-sources.md: Slack,
  // sessions, commits, Figma). Chris's words are quoted as typed; teammates are paraphrased.
  'mesa-system': {
    locked: true,
    parent: 'mesa',
    siblings: ['mesa-brand', 'mesa-product'],
    role: ['Founding Design Engineer', 'Mesa'],
    team: ['Collin, Founder', 'Daniel, Co-Founder & COO', 'Tabi, Co-Founder & CTO'],
    scope: ['Design system', 'Design tokens', 'Tests for design rules', 'Figma library'],
    date: 'Nov → Dec 2026',
    type: 'Document software for oil and gas land teams',
    hero: '',
    coverDemo: 'guard',
    headline: "AI wrote most of Mesa's code, so I turned my taste into a design system that checks itself",
    highlights: [
      { value: '1 night', label: 'from one markdown file to a system with tests and tokens; Figma followed the next day' },
      { value: '10', label: 'design rules a test can fail' },
      { value: '1,897', label: 'existing rule breaks, frozen so the count only goes down' },
      { value: '51', label: 'colour tokens, light and dark, named the same in code and Figma' },
    ],
    overview: [
      "AI tools type most of Mesa's code, and I'm the one who decides how it should look and move. The demo above is where this story ends: one of Mesa's design rules, running on a line of code you can edit. With AI doing the typing, my taste only counted if it was written where the AI would read it, and checked where it couldn't be skipped.",
      "A month in, I put it in four words in our team chat: \"im just a taste.md\". This is how that one file became a design system with tests, over five weeks and one long evening.",
    ],
    sections: [
      {
        title: 'My taste lived in one markdown file, and for a while that worked',
        nav: 'Taste.md',
        blocks: [
          { kind: 'p', text: "On 19 November I wrote Mesa's first design system as a single markdown file: tokens, colour, type, corners, components, and the patterns that make an answer trustworthy, like a cited value with its source card. I wrote it for whoever built the landing page's product shots next, a person or an AI. Values the founders had signed off were marked agreed and the rest proposed, so anyone could build from it before every decision was made." },
          { kind: 'p', text: "Five rules sat at the top, among them \"White is the only ground.\" and \"Only Oxide acts.\" (Oxide is the brand red.)" },
          { kind: 'p', text: "Five days later Collin pointed his own AI at the file. The screen came back with the headline face the doc named, and his first thought was that the AI had picked a font at random. \"that design system doc doing work,\" I wrote back. \"im so suprised it never falls apart.\"" },
        ],
      },
      {
        title: 'Every rule changed at least once, and I wrote down why',
        nav: 'Rule history',
        blocks: [
          { kind: 'p', text: "Within three weeks I'd reversed most of my own first doc. The white ground went warm, then grey. Flat cards got a lift. Corners went up a step. The mono typeface went twice. Each step below is a real version, with the reason I gave at the time." },
          { kind: 'stage', demo: 'rules', caption: 'One sample screen, redrawn at each version of four rules', notes: [
            { text: 'pick a rule', to: '.rd-tabs button:nth-of-type(3)', at: 30 },
            { text: 'then step through the dates', to: '.rd-steps li:nth-child(1) .rd-date', x: 6, at: 66 },
          ] },
          { kind: 'p', text: "Some reversals stung. My first doc banned cool greys outright, because a grey like #F4F4F4 reads as blue next to Oxide. On 8 December we dropped the cream and sand, and I picked the grey the product sits on now: \"ECECED try this grey\". The rule was wrong, so it went, with a dated note saying so." },
          { kind: 'list', title: 'How a rule changes here', items: [
            'Make the call in the work, on a real screen, not in the doc.',
            "Write it down the same night. My standing instruction to the AI: \"when i keep design choices at the end of the night just put them in the design system doc\".",
            'Date it and say whose call it was, so nobody argues for a rule that has already been retired.',
          ] },
          { kind: 'p', text: "Other rules never needed a vote, because they're arithmetic. A rounded shape inside another takes the outer radius minus the gap between them, so both curves share a centre and the band between them stays even. I'd been trying to explain it for a week, then found it in a video: \"this was what i was trynna explain before with corner raidus\". It's now one formula in both repos." },
          { kind: 'stage', demo: 'corners', caption: 'A 10 px card with a control inside, drawn at four times size. The inner corner is worked out from the gap. Mesa has three corners: 3, 6 and 10 px.', notes: [
            { text: 'drag the gap', to: '.cn-slider', x: 80, side: 'bottom', at: 44 },
          ] },
          { kind: 'code', file: 'Mesa-Landing-Page/src/page/page.css', code: `/* Nested corners: a shape inside a rounded box takes the box's radius less the gap between their edges, so the two
   curves share one centre and the band between them stays the same width round the corner. Here that is
   10 - 1 (border) - 4 (padding) = 5 px. It is worked out from the same three numbers, so changing one keeps it true. */
.lp-access[data-big] .lp-access-box {
  --box-r: var(--r-k);
  --box-pad: 4px;
  --box-line: 1px;
  --box-inner-r: calc(var(--box-r) - var(--box-line) - var(--box-pad));
}
.lp-access[data-big] .lp-access-box > * {
  border-radius: var(--box-inner-r);
}`, caption: "The rule in the landing page's email field, worked out from the same three numbers" },
          { kind: 'p', text: "Meanwhile the file itself sat on a branch that was never merged. Its own commit message said \"Reference only; nothing reads it.\" It grew to 741 lines over 22 commits, and the new web app copied its first values from it, then drifted on its own." },
        ],
      },
      {
        title: 'The old rules kept coming back',
        nav: 'Drift',
        blocks: [
          { kind: 'p', text: "By December the design lived in five places: the unmerged doc, a 1,066-line product doc that still described the old frosted-glass look, the landing page's own doc, a personal skill file, a few old brand folders. Plus my head. AI tools read everything they can find, so I'd ask for a new screen and get a retired rule back. I said it in our tech channel on 4 December: \"i keep randomly pulling the old product too lmao\", \"and the old landing page\"." },
          { kind: 'list', title: 'Rules I had retired that came back', items: [
            'The mono typeface: gone from the doc on 24 November, still shipping in the web app until 8 December.',
            'Sand and cream: dropped on 8 December, still listed in the landing page doc three days later.',
            'A logo file that used the old sand colour as its white.',
          ] },
          { kind: 'p', text: "When I finally had an audit run, the numbers were worse than I thought: about 620 colours typed by hand, 244 one-off text sizes, 218 one-off corners, 182 cards built from scratch and 10 different animation timings. And the repo's instructions for AI pointed at a tokens file that didn't exist." },
          { kind: 'p', text: "On 11 December Collin said in Slack that one doc wasn't cutting it anymore, and asked for a proper design-system folder. I said I'd handle it. The question I took into that evening wasn't how to organise the files, though. It was the one I typed at 18:41: \"is one markdown strong enough?\"" },
        ],
      },
      {
        title: 'One evening, from a doc to a system',
        nav: 'The night',
        blocks: [
          { kind: 'p', text: "One markdown file wasn't enough. This is that session, replayed from the transcript and the commits it made. My lines are as I typed them, with the swearing swapped out in brackets. The AI ran the audit and wrote the code. The design calls were mine." },
          { kind: 'stage', demo: 'night', caption: '11 December, 18:25 to 20:31', notes: [
            { text: 'jump to any moment', to: '.nd-rail button:nth-child(7)', side: 'bottom', at: 30 },
          ] },
          { kind: 'p', text: "I told it to ask as many questions as it needed, with a boundary: \"I'm in charge of all the design\" and \"i dont want to destroy anything we have\"." },
          { kind: 'p', text: "I took seven of its recommendations and overruled one: icons stay as they are on each surface, because the landing page and the product had each earned their own." },
          { kind: 'p', text: "Then it misread me. It took \"don't destroy anything\" to mean \"delete nothing\", which would have left every old file in place for the next AI to find. I'd meant the opposite: leave the live product and landing page alone, and delete the old copies. Three minutes later the stale notes, old folders and my own outdated skill file were gone." },
          { kind: 'p', text: "I didn't invent rules-as-tests. A few days earlier Collin had started turning our AI instructions into checks, with a guard for UI code. I built the design half on his pattern, so the team would have one way of doing it, not two." },
        ],
      },
      {
        title: 'Now the rules are a test that can fail',
        nav: 'The guard',
        blocks: [
          { kind: 'p', text: "The system has four parts: one document that says the rules in plain words, one file that holds every value, a test that fails when new code breaks a rule, and a Figma file whose variables have the same names as the code." },
          { kind: 'image', src: '/work/mesa/figma-light-dark.jpg', caption: 'The tokens as Figma variables, light and dark, drawn from the same 51 colours', notes: [
            { text: 'code is the source, Figma follows', to: [24, 12.5], at: 22 },
            { text: 'same names, other mode', to: [55.5, 6.5], at: 76 },
          ] },
          { kind: 'image', src: '/work/mesa/figma-components.jpg', caption: 'The Figma components built on those variables: nine sets, 73 variants, on sample data' },
          { kind: 'p', text: "The guard has ten rules. Nine are patterns, and they're the ones running at the top of this page, copied from the test file: edit the line, or pick another. The tenth asks Tailwind's own compiler whether a class exists, so it needs the real build." },
          { kind: 'code', file: 'apps/web/tests/designGuard.test.ts', code: `  {
    id: "raw-colour",
    rule: "Writes a colour by hand (hex, rgb(), hsl()). Use a token from tokens.css.",
    find: (text) => all(text, /(?<![\\w&%-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\\w-])|\\b(?:rgba?|hsla?)\\(/g),
  },`, caption: 'One of the ten rules. Each is a plain sentence a person can read, and a pattern a test can run.' },
          { kind: 'p', text: "The hard part was the 1,897 breaks already in the code. Fixing them all meant restyling screens the founders were happy with, and I'd promised not to destroy anything. So the guard counts them per file, and a count can only go down. Old screens are left alone. New code follows the system." },
          { kind: 'stage', demo: 'ratchet', caption: 'The baseline as committed on 11 December. The update script refuses to raise a number; a real exception is my call.', notes: [
            { text: 'try the second one', to: '.rt-actions button:nth-of-type(2)', side: 'bottom', at: 38 },
          ] },
          { kind: 'p', text: "Right after that night I tried to break it. I asked for a throwaway page built only from the shared parts: \"can we test lik emake a random page and apply our design system\". It passed all 66 guard and contrast tests, and added nothing to the baseline. A second throwaway on the landing page, which has no guard yet, was checked against its doc instead." },
          { kind: 'p', text: "What mattered more was what they exposed: no shared table, summary card or page header yet, so those still get built by hand; one motion constant at 150 ms where the doc says 120; three different chip styles in the landing page's product drawings. Each is now written down as a decision for later." },
          { kind: 'p', text: "Back in late November, I hadn't known what a token was. I'd asked to be taught from whatever I built each day, and wrote my own definitions back to check them: \"A token is like how the code keeps track of consistent things like corner radius, color not like how a component is an entire card that has all of these things thats repeated.\" The night I wrote that, I also admitted \"i feel scared to be conssidered even a design engineer but lmao im legit doing it rn\". On 11 December, watching the guard catch seven out of seven planted mistakes, I asked: \"is this what design engineers are doing?\"" },
        ],
      },
      {
        title: 'Did it work?',
        blocks: [
          { kind: 'p', text: "Mostly. The system is in the team's main development branch. Mesa's company spec, which Collin keeps, lists the design system and its guard under my name, and tells every AI agent to run the guard before merging." },
          { kind: 'p', text: "The real test came two days later, when the next big feature, a map, tripped the guard on its style names. The fix was to teach the guard those names, not to switch it off, and no number in the baseline has gone up since." },
          { kind: 'p', text: "What isn't done: the check still runs by hand, not on every pull request, so on 14 December one hand-typed white slipped in. Running it on every pull request was the first thing I asked for, and it's still open." },
          { kind: 'table', head: ['What', 'Count'], rows: [
            ['Colour contrast pairs checked, light and dark', '54, three still short'],
            ['Sample screens under pixel and accessibility checks', '12'],
            ['Figma component variants', '73'],
          ] },
        ],
      },
      {
        title: "What I'd tell another designer",
        blocks: [
          { kind: 'p', text: "If AI is building your product, it will build from whatever it can find, including everything you already decided against. Deleting the old files was as much design work as making the new ones." },
          { kind: 'p', text: "Write the decision down the night you make it, with the date and the reason. Then put it somewhere a test can read it, because a doc only works when someone opens it." },
          { kind: 'p', text: "And take the AI's recommendations seriously, but not automatically. Of the eight it gave me that night, the one I overruled, keeping each surface's own icons, is the call I'd defend hardest." },
          { kind: 'todo', text: "These three paragraphs are drafted in your voice from what you said that night. Rewrite them in your own words before this ships." },
          { kind: 'link', href: 'https://x.com/mesaenergyai', label: 'Follow Mesa on X' },
        ],
      },
    ],
  },
  'fit-check': {
    role: ['Designer & Developer', 'Class project with BSN Sports'],
    team: ['Seulgi Kim', 'Dung Nguyen'],
    scope: ['Research', 'Usability testing', 'Working prototype'],
    date: 'Fall 2026',
    type: 'ATCM 4341 · UT Dallas',
    hero: `${F}result-coach.jpg`,
    headline: 'Helping BSN Sports get team uniform sizes right the first time',
    overview: [
      "Every custom team order runs through two people. The athlete gets a text asking for a size they can't try on, from a brand that fits differently, on a jersey that can't be returned. The coach collects 30 to 70 items and copies them into the vendor's template by hand.",
      "With BSN Sports, our team designed Fit Check: a mobile website that opens from a text, helps athletes pick a size they trust, and gives coaches one roster for the whole team order. No app, download, account or password.",
      "I built all of it in code: the working product, and the presentation site we gave the final pitch from.",
    ],
    sections: [
      {
        title: 'One order, six tools, and a coach holding it together',
        nav: 'Six tools',
        blocks: [
          { kind: 'p', text: "Today one team order is spread across a form, a group chat, a size chart or ChatGPT, a spreadsheet, the vendor's template and the vendor's portal. The coach is the only thing connecting them, and every handoff is a chance for an error." },
          { kind: 'image', src: `${F}six-tools.jpg`, caption: 'The six tools behind one team order today' },
        ],
      },
      {
        title: 'Both sides hit their low point at sizing',
        nav: 'Research',
        blocks: [
          { kind: 'p', text: "We interviewed club organizers (powerlifting, soccer), athletes (soccer, volleyball, lifting) and parents of youth athletes at UTD, then turned the interviews into empathy maps and two journey maps." },
          { kind: 'lead', text: "“You don't know if something runs smaller or bigger, especially if it's something that needs to be fitted.”" },
          { kind: 'p', text: "Athletes bottom out at figuring out their size: is this vendor's sizing the same as what I normally wear? Coaches bottom out at resolving that doubt, and they fall back on ChatGPT because nothing links a body to a vendor's sizes. One organizer told us, “If I was really not sure, I… would run through ChatGPT.” Athlete doubt turns into follow-up work for the coach." },
          { kind: 'image', src: `${F}journey.jpg`, caption: 'Our two journey maps: the athlete and the coach both dip at sizing' },
          { kind: 'image', src: `${F}research.jpg`, caption: 'What we heard, and what each finding asked of the design' },
          { kind: 'lead', text: 'How might we help players choose sizes with confidence, while giving organizers a reliable way to verify team orders?' },
        ],
      },
      {
        title: 'Our V2 did everything, so testing cut it down',
        nav: 'Four pivots',
        blocks: [
          { kind: 'p', text: "We went from sketches to lo-fi wireframes, two rounds of usability testing, and a hi-fi build. V2 covered everything: 22 screens, an 8-step order setup and 4 ways to check fit. It was too long, and testing changed the design four times." },
          { kind: 'image', src: `${F}rounds.jpg`, caption: 'Each round of testing changed the design' },
          { kind: 'image', src: `${F}v2.jpg`, caption: 'V2: 22 screens, an 8-step order setup and 4 ways to check fit' },
          {
            kind: 'table',
            head: ['Pivot', 'What testing showed', 'What we changed'],
            rows: [
              ['Camera → reference', 'Privacy, feasibility and accuracy doubts about body scanning', 'Start from a size and brand people already own'],
              ['Score → reasoning', "Anything under 100% felt inaccurate; a “72% match” hurt trust", 'A size and the reasons in plain words, no percentage'],
              ['Generic → tailored', "Nobody does lay-flat measurements, and most people aren't on a desktop", "Mobile-first questions tailored to the person, built on last season's data"],
              ['Desktop setup → needs a look', 'Uploading and managing a roster on desktop was too confusing', "A phone roster that leads with who needs a look"],
            ],
          },
          { kind: 'image', src: `${F}pivot-camera.jpg`, caption: 'The first pivot: from scanning your body to starting from a shirt you already own' },
        ],
      },
      {
        title: 'Five taps, a size, and the reason',
        nav: 'For athletes',
        blocks: [
          { kind: 'p', text: "It starts with a text from the coach, not an app download. The link opens one screen with five taps: usual size, brand, how tops fit, and height. Large, labeled buttons, nothing to type." },
          { kind: 'demo', which: 'athlete', caption: 'The text from the coach, five taps, and a size with the reason. Rebuilt from the product\u2019s code.' },
          { kind: 'p', text: "Instead of a match score, Fit Check gives a size and the reason in plain words. Between sizes, it sizes up, because custom jerseys can't be returned. A text back confirms it went through, and players under 13 get a shorter growth check built from last season's height." },
        ],
      },
      {
        title: 'Coaches only chase who needs it',
        nav: 'For coaches',
        blocks: [
          { kind: 'p', text: "Coaches import the roster from last season's BSN order, a photo of a roster, a spreadsheet, or by hand. Progress shows at a glance, and \u201cNotify\u201d texts only the players who are missing." },
          { kind: 'image', src: `${F}ui-coach.jpg`, caption: 'Add the roster, then see who is in, who is waiting, and who needs a look' },
          { kind: 'p', text: "\u201cNeeds a look\u201d flags answers that disagree with the size an athlete picked, so the coach can sort it out before the order locks. Status is never shown by color alone." },
          { kind: 'demo', which: 'coach', caption: 'Jordan asks for S, but the answers point to M, so the coach sees it before ordering.' },
        ],
      },
      {
        title: 'Each season builds on the last',
        nav: 'Next season',
        blocks: [
          { kind: 'p', text: 'Every player keeps a record: age, last size, height and last order. Each link then asks only what it needs.' },
          { kind: 'image', src: `${F}ui-seasons.jpg`, caption: 'A returning player, the parent of a 10-year-old, and a new player each get a different link' },
          {
            kind: 'table',
            head: ['Player', 'Their link asks', 'Taps'],
            rows: [
              ['Returning adult', '“Same as last year?”', '1'],
              ['Under 13', 'Growth check from last height', '4'],
              ['Growing teen', 'Growth and fit check', '5'],
              ['New player', 'Full fit check', '5'],
            ],
          },
        ],
      },
      {
        title: 'Did it work?',
        nav: 'Did it work?',
        blocks: [
          { kind: 'p', text: "It hasn't run a real team order yet. What we have is two rounds of usability testing, and the four pivots they forced. Next, we'd test a full team order from setup to delivery, measure exchanges and reorders against today's process, and bring in vendor size charts so the reasoning can name the brand's own cut." },
          { kind: 'p', text: 'Retail fit tools help one shopper at a time. Fit Check is built for the whole team.' },
          { kind: 'link', href: 'https://bsn-fit.vercel.app', label: 'See the presentation and prototype' },
        ],
      },
      {
        title: "What I'd tell another designer",
        nav: 'What I learned',
        blocks: [
          { kind: 'lead', text: "Don't skimp on research, even when the final UI is simple. Condensing the whole flow to five taps while keeping all the depth of the research is the hard part." },
        ],
      },
    ],
  },
  tactile: {
    role: ['Lead Designer'],
    team: ['Front-end & design teammate', '2 back-end engineers'],
    scope: ['Direction', 'Gesture system', 'MVP prototype'],
    date: 'Spring 2026',
    type: 'FigBuild 2026 · Figma plugin · Hackathon',
    hero: `${T}tactile-cover.webp`,
    headline: 'Build fast, fail faster, and still make something thoughtful',
    overview: [
      "At FigBuild, I had a rough version of Tactile running within hours, a Figma plugin you control with your hands, before the team had even agreed on the idea. Building that fast meant we failed fast too, and everything thoughtful about the final project came from having something real to argue about that early.",
    ],
    sections: [
      {
        title: 'Some people have taste but no tools',
        nav: 'Taste, no tools',
        blocks: [
          { kind: 'p', text: "Easy tools feel dumbed down; pro tools shut non-designers out. Tactile lets you describe a feeling, like warm or bold, and turns it into a real design." },
          { kind: 'image', src: `${T}slide-brief.webp`, caption: 'The brief: bridging the gap between ideas and execution' },
        ],
      },
      {
        title: 'Soul before features',
        nav: 'Soul before features',
        blocks: [
          { kind: 'p', text: "We studied the past submissions we loved and asked why they stuck. The best ones had a point of view, and that became the filter for every idea." },
          { kind: 'image', src: `${T}slide-ideation.webp` },
        ],
      },
      {
        title: 'Figma, code, break it, repeat',
        nav: 'Figma, code, repeat',
        blocks: [
          { kind: 'image', src: `${T}slide-prototyping-hd.webp` },
          { kind: 'p', text: "Rough Figma frames went straight into Claude and Cursor, and working code came back fast: anywhere from a few minutes to an hour per loop. We had something running from almost the first brainstorm." },
          { kind: 'p', text: "That mattered because the core of Tactile was computer vision, and there's no way to prototype a camera reading your hands in Figma. In the mockups, every gesture worked perfectly. In code, the model misfired and read gestures as the wrong ones. We fixed the recognition in Cursor, while the design work was the polish and the direction behind it." },
          { kind: 'p', text: "Having working code that early let us chase the details that would have been a pain to solve down the road: how gestures registered, and how people interact with a camera and their hands instead of a cursor." },
        ],
      },
      {
        title: 'Four rewrites of a hand',
        nav: 'Four rewrites of a hand',
        blocks: [
          { kind: 'image', src: `${T}slide-iteration-hd.webp` },
          { kind: 'p', text: "The gesture map was the hardest design problem in the project. Open palms collided with natural movement, and finger counting was too fiddly on camera. After four full rewrites we landed on distinct shapes that are easy to make and hard to trigger by accident. The question I kept asking the team: does this feel like Tactile, or does it feel like a tool?" },
          {
            kind: 'table',
            head: ['Gesture', 'What it does'],
            rows: [
              ['Point', 'Cursor mode: hover and select'],
              ['Pinch', 'Click or select'],
              ['Peace', 'Scroll in the style editor'],
              ['Thumbs up', 'Toggle the style editor (short hold)'],
              ['Open palm', 'Drag a frame when your hand is over it'],
              ['Rock / horns', 'Hold to delete a frame'],
              ['Two palms', 'Create and pull out a new frame'],
              ['Two peace signs', 'Resize by spreading your hands'],
            ],
          },
        ],
      },
      {
        title: 'The team clicked when we cut things',
        nav: 'What we cut',
        blocks: [
          { kind: 'p', text: "Because the rough MVP was up within the first hours, everyone had something real to build on and argue about, instead of debating ideas in the abstract. The team really clicked once we talked about the purpose and the impact we wanted, then cut everything that didn't serve it." },
          { kind: 'p', text: "The biggest cut was in our first concept, where every gesture created a different type of card or component. Instead of polishing how many kinds of UI you could make, we narrowed it down: your hands customize one basic card." },
        ],
      },
      {
        title: 'How it went',
        nav: 'How it went',
        blocks: [
          { kind: 'image', src: `${T}slide-outcome.webp` },
          { kind: 'p', text: "We didn't place. Tactile still drew 60 likes and 20 comments on Devpost, and I'd build it the same way again." },
          { kind: 'link', href: 'https://www.youtube.com/watch?v=ZS_jWvac8cY', label: 'Watch the demo' },
          { kind: 'link', href: 'https://devpost.com/software/tactile-tyoilq', label: 'See it on Devpost' },
        ],
      },
      {
        title: "What I'd tell another designer",
        nav: 'What I learned',
        blocks: [
          { kind: 'lead', text: "Some things can't be prototyped in Figma. Get to real code before you trust the mockup." },
        ],
      },
    ],
  },

}
