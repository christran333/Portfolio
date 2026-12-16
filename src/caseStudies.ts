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
const B = '/work/mesa-brand/'

export type Card = { title: string; body?: string; points?: string[] }

// A hand-drawn note (components/Annotated): marker handwriting in the margin above or below a picture, clip or live
// demo, with a pen arrow to the spot it's about. `to` is a point in % of the media, or a CSS selector inside a live
// demo; `at` places the handwriting along the margin (in %), otherwise it sits over the target
export type Note = { text: string; to: [number, number] | string; side?: 'top' | 'bottom'; at?: number; x?: number } // x: where across a selector's element to land (%, default the middle)

// One screen recording: an mp4 with a same-named .jpg poster beside it. size is the video's pixel size; wide takes the
// whole row (the others share one, sized so they match in height)
export type Clip = { src: string; size: [number, number]; title: string; text: string; credit?: string; wide?: boolean; focus?: string; crop?: string; notes?: Note[] } // focus: object-position for the phone crop of a wide clip; crop: its aspect there (default 4 / 3)

// One picture in a labelled set (components/Plates): `label` reads bright, `sub` after it in grey. pos: object-position
// when the set is cropped to one ratio
export type Plate = { src: string; label: string; sub?: string; pos?: string }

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
  | { kind: 'code'; file: string; code: string; lang?: string; caption?: string } // a real excerpt from a codebase, highlighted; `lang` when the code isn't the file's own language (a shader in a .tsx)
  | { kind: 'todo'; text: string } // a gap only Christopher can fill; shows as a dashed box so it can't ship unnoticed
  | { kind: 'clips'; items: Clip[] } // screen recordings of real interactions, two to a row unless wide (components/Clips)
  | { kind: 'studies'; ids: string[] } // cards that open other case studies (a company's own page lists its stories this way)
  | { kind: 'plates'; items: Plate[]; columns?: 2 | 3 | 4 | 5; ratio?: string; contain?: boolean; pair?: boolean; caption?: string } // a labelled set of pictures; ratio crops them all to one shape
  | { kind: 'compare'; before: string; after: string; labels: [string, string]; ratio?: string; caption?: string; notes?: Note[] } // two versions of one picture under a divider you drag
  | { kind: 'prompt'; tool: string; date: string; text: string; mark?: string[]; caption?: string } // a prompt exactly as sent to an image model; `mark` phrases read brighter

export type StageDemo = 'answer' | 'upload' | 'process' | 'hero' | 'guard' | 'corners' | 'motion' | 'micro' | 'night' | 'rules' | 'ratchet' | 'loop'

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
  // One of several stories about the same company: `group` is the company's name (the page's meta line starts with
  // it), and `siblings` are its other stories, shown as cards at the end ("More from Mesa")
  group?: string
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


  // Mesa's rebrand, one of its three stories (the others are the product, 'mesa-product', and its design system,
  // 'mesa-system').
  // Sourced from ~/Portfolio/mesa-work-log/research/ (local.md, meetings.md, slack.md, figma.md): Chris's own words are
  // quoted as said or typed; teammates are paraphrased. Every picture is a real file: slides exported from the
  // "Rebranding Mesa" Figma file, Chris's Midjourney runs (prompts read from the files' own metadata), the 18 November
  // landing mocks re-rendered from their HTML, and the landing page itself (dev, 11 December) captured running.
  'mesa-brand': {
    group: 'Mesa',
    siblings: ['mesa-product', 'mesa-system'],
    role: ['Founding Design Engineer', 'Mesa'],
    team: ['Collin, Founder', 'Daniel, Co-Founder & COO', 'Tabi, Co-Founder & CTO'],
    scope: ['Brand story and directions', 'Logo, color and type', 'Generated photography', 'Landing page, in code'],
    date: 'Nov → Dec 2026',
    type: 'Rebrand of a document software startup for oil and gas',
    hero: B + 'cover-sun.jpg',
    headline: 'Most AI brands sell magic. I built Mesa\'s brand around proof',
    highlights: [
      { value: '7 days', label: 'from the intake form to a locked logo and color' },
      { value: '3 → 2 → 1', label: 'moodboards, then directions, then one brand' },
      { value: '10', label: 'of my photographs in use, on the landing page or as the app’s cover photos' },
      { value: '#8F4139', label: 'Oxide, the one color that acts, in the app and on the landing page' },
    ],
    overview: [
      "I joined Mesa in November 2026 as its first designer. It had a placeholder brand in white and blue that the founders wanted to move on from, and a product built on a stock design system. A week later the logo and the color were locked.",
      "I ran it the way a studio would: the story first, then moodboards, then two directions, then the logo, color and type. I generated the photography myself. Then I built the landing page. The logo, the color, the type and the photographs in this story run in the landing page and the app today, 15 December, and every picture of them here comes from those two codebases.",
    ],
    sections: [
      {
        title: 'I wrote down what Mesa should feel like before I drew anything',
        nav: 'The story',
        blocks: [
          { kind: 'p', text: "This is the mark I inherited and the one that replaced it. The work between them started with a plan and a form." },
          { kind: 'plates', columns: 2, items: [
            { src: B + 'logo-before.jpg', label: 'Before.', sub: 'The mark and the blue I inherited' },
            { src: B + 'logo-after.jpg', label: 'After.', sub: 'One closed shape in Deep Oxide, with the wordmark in ABC Areal' },
          ] },
          { kind: 'p', text: "I planned ten days, modeled on Primary Studio's two-week brand sprint, and wrote three rules into the plan: \"Mood boards are basically design.\" \"Show up opinionated. Two distinct directions at the mood board stage, one answer at the brand stage.\" \"Decide live.\"" },
          { kind: 'p', text: "Then I wrote an intake form, eight questions on the business, the feel and the inspiration, and two of the founders filled it in. Their answers pulled two ways: one wanted Mesa to feel premium and state of the art, the other trustworthy, plain-spoken and calm. I wrote a voice that holds both." },
          { kind: 'gallery', columns: 2, images: [B + 'story-voice.jpg', B + 'story-mission.jpg'], caption: 'The voice and the mission, from the exploration deck I presented on 13 November' },
          { kind: 'p', text: "Transparent was the word that mattered. Land teams already have tools that take documents in and hand answers back with no way to check them. Presenting that deck on 13 November, I called it \"the winning pitch\": Mesa is \"completely transparent like you see everything.\"" },
          { kind: 'p', text: "The story came from the name. A mesa is flat on top and steep on its sides, and from the top you can see the whole landscape at once. I called it \"the commanding view\". For a land team the landscape is its leases, deeds and division orders, and the view is every number traced to the page it came from." },
          { kind: 'image', src: B + 'story-story.jpg', caption: 'The story slide. Its last paragraph became the brief for everything visual.' },
        ],
      },
      {
        title: 'I made three moodboards and cut the first one at the review',
        nav: 'Moodboards',
        blocks: [
          { kind: 'p', text: "I meant the rule about mood boards. Over two days I collected 37 references of desert, the West and light on Are.na, and nine more of topographic maps and survey drawings, then cut them into three boards." },
          { kind: 'p', text: "The first was the desert: red rock and a horizon. Presenting it, I said why it was out: \"it was like too like generic.\" It \"reminds me of like a biking company or like a camping\" brand, not software that reads leases. The other two became the directions." },
          { kind: 'image', src: B + 'moodboard-1.jpg', caption: 'Moodboard 1, the last hour of sun: low light, long shadows, flare and grain. These are references I collected, not my pictures.' },
          { kind: 'image', src: B + 'moodboard-2.jpg', caption: 'Moodboard 2, the survey: contour maps, plats, cross-sections and field drawings' },
        ],
      },
      {
        title: 'Both directions were running on a real page the day I wrote them',
        nav: 'Directions',
        blocks: [
          { kind: 'gallery', columns: 2, images: [B + 'direction-1.jpg', B + 'direction-2.jpg'], caption: 'The two directions as I wrote them up on 12 November' },
          { kind: 'p', text: "I didn't want anyone judging a direction from a slide, me included. The same day I asked for \"one super screen\" with \"sliders for everything\": a lab build of the landing page where every color and type value was a slider, with 18 font pickers and one preset per direction. By that evening both directions were running on the page, side by side. That lab build is the code the landing page grew out of." },
          { kind: 'plates', columns: 2, items: [
            { src: B + 'applied-terrain.jpg', label: 'Direction 1 on the page.', sub: 'Terrain and Horizon Light, with the sliders open' },
            { src: B + 'applied-survey.jpg', label: 'Direction 2 on the page.', sub: 'Survey & Topography, with a contour map I had made up' },
          ] },
          { kind: 'p', text: "Seeing it on the page is what made me doubt the survey direction. The contour map looked right and meant nothing, and I typed: \"does the topography actually relate to what were working on like does that really display whats going on?\" It didn't. By 18 November the brief was one brand: the light leads, and the survey drawing only supports it, in thin lines on product screens. A month of real screens later, almost none of the drawing is left (see what changed, below). One line from the survey slide did last, and the headline of this page comes from it:" },
          { kind: 'lead', text: "\"Most AI brands sell magic. Survey sells proof, with the visual language of the people who've always been trusted to measure land.\"" },
        ],
      },
      {
        title: 'I generated the photography and wrote the film into every prompt',
        nav: 'Photography',
        blocks: [
          { kind: 'p', text: "I made the photography myself. On 12 November I messaged Collin: \"i think im gonna cop basic model of gpt and midjourney so i can generate some cool assets\". The prompts that followed ask for film, not a style." },
          { kind: 'p', text: "I started with the light on its own, on pure black: a starburst, then white shafts, then amber. The third prompt is the second one with everything I didn't like about it written into the list of what to leave out. The guidelines' beam came out of these, and the landing page's beam is the same light, redrawn in code." },
          { kind: 'plates', columns: 3, ratio: '3 / 2', items: [
            { src: B + 'light-star.jpg', label: 'Starburst.', sub: '17 November, 3:14 pm' },
            { src: B + 'light-shafts.jpg', label: 'White shafts.', sub: '3:18 pm' },
            { src: B + 'light-amber.jpg', label: 'Amber, no white.', sub: '3:50 pm' },
          ] },
          { kind: 'prompt', tool: 'Midjourney', date: '17 November, 3:50 pm', text: 'broad soft shafts of deep amber orange light streaking diagonally across a pure black background, glowing saturated orange light source in the upper right corner bleeding out of frame, no white highlights, rich golden amber core, volumetric rays through haze, analog film light leak, isolated light effect, no subject, no landscape --no white, blown out highlights, lens flare ghosts, blue --ar 3:2 --raw --stylize 50 --v 8.2', mark: ['pure black background', 'no white highlights', 'isolated light effect, no subject, no landscape', 'white, blown out highlights, lens flare ghosts, blue'] },
          { kind: 'p', text: "Then the land. One prompt, written as a film photograph shot straight into the sun, run over five places. The camera, the film and the light stay the same. Only the land changes. The rim of a mesa, the third one, is now the first cover photo in the app." },
          { kind: 'plates', columns: 3, ratio: '16 / 9', items: [
            { src: B + 'film-3-mesa-rim.jpg', label: 'The rim of a mesa.', sub: '18 November, 2:24 pm. In the app as "Mesa at dusk".' },
            { src: B + 'film-4-top-of-mesa.jpg', label: 'From the top.', sub: '2:26 pm' },
            { src: B + 'film-1-west-texas.jpg', label: 'West Texas basin.', sub: '2:07 pm' },
            { src: B + 'film-2-oklahoma.jpg', label: 'Oklahoma prairie.', sub: '2:07 pm' },
            { src: B + 'film-5-bluff.jpg', label: 'A grassy bluff.', sub: '2:27 pm' },
          ] },
          { kind: 'prompt', tool: 'Midjourney', date: '18 November, 2:24 pm', text: 'experimental film photograph shot straight into the sun, enormous blown-out sunburst cresting the rim of a mesa, long streaking rays across the whole frame, prism light leaks and rainbow flare ghosts, overexposed glowing highlights, heavy halation, thick dust haze lit from behind, flat-topped red sandstone mesa rising above an empty scrub plain, golden hour, red oxide and dry amber tones, hazy peach sky, medium format film, Kodak Portra 800 pushed two stops, heavy grain, wide editorial landscape photograph --no people, buildings, text, blue sky --ar 16:9 --stylize 400 --v 8.2', mark: ['shot straight into the sun', 'cresting the rim of a mesa', 'flat-topped red sandstone mesa rising above an empty scrub plain', 'red oxide and dry amber tones', 'Kodak Portra 800 pushed two stops, heavy grain'] },
          { kind: 'p', text: "At the review that afternoon I said how little of it was the prompt: \"this is like not that much effort into prompts.\" The point of the prompt was the texture. Midjourney comes out smooth, and smooth is what gives it away: \"the grain is going to be important part to give like depth to everything.\" Later I put it to the team in one line: \"35mm gives it that texture rather than being super like ai (smooth) looking.\" So the film stock and the grain are written into every prompt, not added afterwards." },
        ],
      },
      {
        title: 'I drew five logos and we locked the tall block',
        nav: 'Logo',
        blocks: [
          { kind: 'p', text: "Before drawing, I collected every other company called Mesa I could find. Nearly all of them are a mountain, usually a wide one. At the first review I said why I wouldn't draw that: a mesa \"is like it's flat on the top, but it's steep\", and a trapezoid \"is like too wide\"." },
          { kind: 'p', text: "I drew five concepts in black: a mesa throwing off the sun's rays, a crown-like mark with a serif wordmark, a slanted block, an outline arch and a split sun-star." },
          { kind: 'plates', columns: 5, items: [
            { src: B + 'logo-1.jpg', label: 'A mesa throwing off rays.' },
            { src: B + 'logo-2.jpg', label: 'A crown, with a serif.' },
            { src: B + 'logo-3.jpg', label: 'A slanted block.' },
            { src: B + 'logo-4.jpg', label: 'An outline arch.' },
            { src: B + 'logo-5.jpg', label: 'A split sun-star.' },
          ], caption: 'The five concepts from the exploration deck' },
          { kind: 'p', text: "At our review on 18 November I said the sun \"reminds me too much of Claude\", and that the crown did too, because of its serif. The block was the one I liked most, and Collin had picked it too. I called it \"kind of taller, more sleek\": a mesa cut down to its flat top and its steep side. Daniel locked it that day." },
          { kind: 'p', text: "Then the proportions. I stretched the block wider and lower twice, then went back to the tall one, because a mesa is steeper than a trapezoid makes it look." },
          { kind: 'plates', columns: 3, items: [
            { src: B + 'logo-3-v2.jpg', label: 'Wider and lower.' },
            { src: B + 'logo-3-v3.jpg', label: 'Wider, with a thinner top.' },
            { src: B + 'logo-3-v4.jpg', label: 'Back to tall.', sub: 'The proportions I kept' },
          ] },
          { kind: 'p', text: "A locked mark still isn't a finished one. The first lockup, on 17 November, was built from separate pieces with a seam you could see where they met. I redrew it over the next three days, with a thicker right stem and then the overlaps cleaned out, until it was one closed path that holds at 16 and 32 pixels. My note when it finally worked: \"i think i fixed the random weird overlap shapes\". The latest revision went everywhere on 30 November, and on 14 December the logo was still on my list of things to finish." },
          { kind: 'plates', columns: 2, items: [
            { src: B + 'mark-final.jpg', label: 'The mark.', sub: 'One closed path. Deep Oxide in the landing page’s nav, Oxide in the app’s sidebar.' },
            { src: B + 'app-icon.jpg', label: 'The app icon.', sub: 'White on Oxide, from the app’s own `mesa-icon.svg`' },
          ] },
        ],
      },
      {
        title: "Only Oxide acts, and it's the color of the dirt",
        nav: 'Oxide',
        blocks: [
          { kind: 'p', text: "One founder's intake answer was clear: no more white and blue. On 13 November I asked in our design channel, \"what if it was white and something else\". That day the something else was amber and copper. Three days later it was what I called a weird crimson brown. By 18 November it was Oxide, #8F4139, with one rule over it: white comes first, \"white first is very important\", and Oxide is kept for the things that act." },
          { kind: 'p', text: "I named it for what it is, \"closer to brick or iron oxide than true crimson\", because an accurate name helps anyone reading the system, AI coding agents included. And I knew why it worked: \"it really fits well in like oil and gas because it reminds me of like the dirt.\"" },
          { kind: 'p', text: "In the app it's five values in `tokens.css`, and the landing page uses the same Oxide, hover and tint:" },
          { kind: 'code', file: 'apps/web/src/styles/tokens.css', code: `  /* Brand and active app state — Mesa Oxide (refined architectural rust-red on pure white) */
  --mesa-oxide: #8F4139;
  --mesa-oxide-hover: #76352F;
  --mesa-oxide-pressed: #5E2A25;
  --mesa-oxide-subtle: #F8EEEC;
  --mesa-on-oxide: #FFFFFF;`,  },
          { kind: 'p', text: "Oxide has come under pressure once. On 8 December, in a palette pass that swapped the sand greys for neutral ones, the app's Oxide was swapped for a crimson red at 3:54 pm. It was back at 4:13 pm." },
          { kind: 'p', text: "The words got their own call. On 27 November I asked for \"the text should be that accent color\", everywhere, so headings on the landing page are Deep Oxide, #2E1512, not black. The app went the other way: its text went to near-black with the neutral greys on 8 December." },
        ],
      },
      {
        title: 'Two typefaces made it to real screens, down from three',
        nav: 'Type',
        blocks: [
          { kind: 'p', text: "The guidelines gave each face one job. ABC Areal speaks for the brand, Inter does the reading and the work, and Geist Mono carried every number that has to be exact. Areal is a rebuild of Arial: plain and familiar, so it reads as confident without decoration. Most people will never notice it, and I said so when I showed it: \"if anyone ever like pays attention to the detail, they will appreciate that\"." },
          { kind: 'p', text: "Then the type met the product. I took mono out of the product's design doc on 24 November, and it was still on screens two weeks later. A screen full of mono numbers next to Inter looked wrong, and on 7 December I cut it for good, numbers included: \"the mono numbers are so ugly.\" Exact values now use Inter with even-width digits. A real monospace survives on the landing page only in a mock terminal log that isn't Mesa's software. Every headline in the pictures below is Areal, and everything else is Inter." },
        ],
      },
      {
        title: 'I stopped polishing guidelines and built the landing page',
        nav: 'Landing page',
        blocks: [
          { kind: 'p', text: "Halfway through presenting the guidelines I caught myself: \"I'm looking at the application too much.\" What I wanted was to \"hop into building out the landing page and then making those like assets and then putting it in there and seeing like what's missing\". The same day I mocked the page twice, in code." },
          { kind: 'plates', columns: 2, items: [
            { src: B + 'mock-v1.jpg', label: '18 November, 2:51 pm.', sub: 'A serif headline, pills and a wash of the beam' },
            { src: B + 'mock-v2.jpg', label: '5:02 pm.', sub: 'Areal, no pills, and the photograph with the product laid over it. The page still opens this way.' },
          ] },
          { kind: 'p', text: "The next two days went into wireframes of the whole page, which are in the product story. On 26 November Collin moved my lab build into the landing page's repository in place of the old site, and it's the page we've built on since. It hasn't launched. This is the newest version, from 11 December, recorded running." },
          { kind: 'link', href: '/work/mesa-product', label: 'The wireframes and the interactions are in the product story' },
          { kind: 'clips', items: [
            { src: B + 'lp-tour.mp4', size: [1440, 900], wide: true, crop: '1440 / 900', title: 'The landing page, top to bottom.', text: "The hero plays the real product over the view from the mesa. The feature cards and the conflict card each sit on one of my photographs, and the page closes on another. Three sections are left out of this recording.", credit: '11 Dec' },
          ] },
        ],
      },
      {
        title: 'Every photograph has a job on a real screen',
        nav: 'Photos in use',
        blocks: [
          { kind: 'p', text: "At the 18 November review I'd said the first pictures were \"a bit deserty, but the idea is like it can be over anything\". A week later I tested that on oil and gas country instead of desert. Each prompt asks for a pumpjack, a well site or a flare somewhere in the frame, small and far off, and ends with the same film look." },
          { kind: 'prompt', tool: 'Midjourney', date: '25 November, 9:27 pm', text: 'red dirt Oklahoma farmland with winter wheat fields, a pumpjack beside a gravel road, wide open sky with soft clouds, warm late afternoon glow, intentional camera motion blur, low sun backlighting, light leaks and soft halation, expired 35mm film, heavy grain, faded warm tones, dreamy and quiet, wide negative space --ar 16:9 --raw --v 8.2', mark: ['intentional camera motion blur, low sun backlighting, light leaks and soft halation, expired 35mm film, heavy grain, faded warm tones, dreamy and quiet, wide negative space'], caption: 'The bright half is word for word the same in every prompt of that run. The place in front of it is the part I rewrote.' },
          { kind: 'p', text: "On 4 December I shot the hero again, from the top edge of the mesa looking down, and asked for a \"faint grid of dirt lease roads and a few tiny distant pumpjacks on the plain\". It's the story slide as a photograph: the whole landscape at once, with the work in it." },
          { kind: 'plates', columns: 2, ratio: '16 / 10', items: [
            { src: B + 'film-hero-dec.jpg', label: 'The view from the top.', sub: '4 December' },
            { src: B + 'lp-hero.jpg', label: 'The landing page hero.', sub: 'Behind the product, on sample data', pos: '50% 0%' },
          ] },
          { kind: 'p', text: "These are the other five on the landing page. Each feature card sits on one, and its page keeps it." },
          { kind: 'plates', columns: 3, ratio: '16 / 9', items: [
            { src: B + 'use-oaks-sun.jpg', label: 'Sun through the oaks.', sub: 'The conflict card, Dashboards, and the space inside the hero' },
            { src: B + 'use-pumpjack-sunset.jpg', label: 'Pumpjack at sunset.', sub: 'The closing band, and Lead lists' },
            { src: B + 'use-pumpjack-road.jpg', label: 'Pumpjack by the road.', sub: 'Workflows' },
            { src: B + 'use-lease-road.jpg', label: 'Lease road.', sub: 'Threads' },
            { src: B + 'use-strata-wide.jpg', label: 'Strata.', sub: 'Search, and the report’s cover' },
          ] },
          { kind: 'plates', columns: 2, ratio: '2 / 1', items: [
            { src: B + 'lp-source.jpg', label: 'The conflict card', sub: 'over the oaks', pos: '100% 50%' },
            { src: B + 'lp-close.jpg', label: 'The close', sub: 'over the pumpjack at sunset' },
          ] },
          { kind: 'plates', columns: 3, items: [
            { src: B + 'lp-feature-workflows.jpg', label: 'Workflows' },
            { src: B + 'lp-feature-threads.jpg', label: 'Threads' },
            { src: B + 'lp-feature-search.jpg', label: 'Search' },
          ], caption: 'Each feature card opens a page of its own, with the real product on its photograph' },
          { kind: 'p', text: "The app uses them too. Every space in Mesa has a cover band across the top of its page, picked from six of these photographs, which the app calls the Mesa album. Collin wired the album in on 25 November. On 8 December I re-cut every crop for the short band: \"all the photos for covers should be cropped accordingly\". Three of the six appear only in the app." },
          { kind: 'image', src: B + 'app-covers.jpg', caption: 'A space in the app on sample data, with the cover picker open. The oaks are this space’s cover.' },
          { kind: 'plates', columns: 3, ratio: '16 / 9', items: [
            { src: B + 'use-pasture-sun.jpg', label: 'Pasture at sunset.', sub: 'North Texas, 25 November' },
            { src: B + 'use-pumpjack-dusk.jpg', label: 'Pumpjack at dusk.', sub: 'The Permian, 25 November' },
            { src: B + 'use-snow-dawn.jpg', label: 'Snow field at dawn.', sub: 'North Dakota, 25 November' },
          ] },
        ],
      },
      {
        title: 'The beam had to stop looking like a gradient',
        nav: 'The beam',
        blocks: [
          { kind: 'p', text: "The light was the hardest part of the brand to bring onto a page. Built from CSS gradients it had edges, and on 7 December I wrote: \"the beam is sooo clunky … way softer and smooth\". It became a small WebGL shader. The light falls off on a bell curve, so it has no edge anywhere. Slow streaks of haze run through it, a few specks of dust catch it, and film grain sits on top, which also hides the bands a dark gradient shows. Three more notes that day shaped it: \"it feels very direct but it should be bigger wider\", \"too many dots\", and \"give it that gradient though so its not just white\", which is why it runs from cream through terracotta to Oxide." },
          { kind: 'clips', items: [
            { src: B + 'beam-live.mp4', size: [1440, 720], wide: true, title: 'The beam where it ships.', text: "Behind the landing page's security section, on Deep Oxide, at 0.28 of full strength. It comes in from the corner and swings toward the pointer.", credit: '11 Dec', notes: [
              { text: 'it follows the pointer', to: [80, 33], at: 70 },
            ] },
          ] },
          { kind: 'p', text: "The middle of the shader, in `Beam.tsx`. My notes from that day are the comments, next to the line each one changed:" },
          { kind: 'code', file: 'Mesa-Landing-Page/src/page/Beam.tsx', lang: 'GLSL', code: `  // 1 + 2: a bell-curve cross-section, wide from the start and widening as it travels, dimming slowly. Wider and
  // softer-sided than it was (Chris, 2026-12-07: "it feels very direct but it should be bigger wider").
  float spread = 0.34 + max(along, 0.0) * 0.38;
  float cone = exp(-pow(across / spread, 2.0) * 1.3) * smoothstep(-0.1, 0.1, along);
  float fade = exp(-max(along, 0.0) * 0.32);

  // 3: slow haze streaks that fan out with the cone.
  float a = across / spread;
  float haze = 0.78 + 0.22 * noise(vec2(a * 2.6, along * 1.4 - u_time * 0.04));

  // A soft glow in the corner the light comes from.
  float glow = 0.3 * exp(-dot(r, r) * 3.0);

  // Cream near the corner, terracotta further out, Oxide where it fades; a touch lighter along the beam's middle.
  float t = smoothstep(0.0, 1.6, max(along, 0.0));
  vec3 cream = vec3(1.0, 0.9, 0.8), terracotta = vec3(0.84, 0.52, 0.38), oxide = vec3(0.56, 0.22, 0.17);
  vec3 tint = t < 0.5 ? mix(cream, terracotta, t * 2.0) : mix(terracotta, oxide, t * 2.0 - 1.0);` },
        ],
      },
      {
        title: 'On real screens the brand lost its warmth and kept its color',
        nav: 'What changed',
        blocks: [
          { kind: 'p', text: "The product tested the brand harder than any review. The warm sand greys looked right in a deck and wrong on a screen full of cards. On 4 December I wrote \"i lowkey hate this like sand color for cards and stuff feels tacky\", tried grey, and went back to a lighter sand the same day: \"just use the sand color bc it fits branding\". Four days later I cut it, \"since were killing the weird creme sand color\", and both the app and the landing page have sat on neutral greys since." },
          { kind: 'p', text: "The survey drawing lost the most. The contour lines came off the landing page on 7 December. The proof didn't leave with them. It moved into the product on the page: the hero plays the real app on sample data, and the conflict card puts a lease and a division order side by side with the two royalties that disagree marked." },
          { kind: 'table', head: ['In the guidelines', 'On real screens today', 'When'], rows: [
            ['Warm paper and sand greys', 'Neutral greys, in both', '4 to 8 December'],
            ['Contour lines across the white sections', 'Off the landing page', '7 December'],
            ['Geist Mono for exact numbers', 'Inter with even-width digits', '7 December'],
            ['A beam built from gradients', 'A shader, in one band', '7 December'],
            ['Deep Oxide text', 'Landing page: kept. App: near-black', '8 December'],
            ['White first, and only Oxide acts', 'Unchanged, in both', ''],
          ] },
        ],
      },
      {
        title: 'Did it work?',
        blocks: [
          { kind: 'p', text: "The new mark went up on Mesa's LinkedIn late on 18 November. The next morning I changed the rest of the page, and the X account opened the same day. The same mark, Oxide, type and photographs now run the app and the landing page. Neither has launched, so there's no outside reaction to measure." },
          { kind: 'p', text: "Inside the team, the reaction came first. At the 13 November review Daniel said the process had given the brand a depth it had been missing. On 18 November he locked the logo and said he'd never seen anyone use a color like Oxide. The next day, once the new mark was up in Slack, Collin said the rebrand had an AI-lab feel and that the Oxide was growing on him. That night I wrote: \"i finished branding basically quickest sprint ever and it feels very human.\"" },
          { kind: 'p', text: "I had planned ten days. This is how they went, and what the product changed afterwards." },
          { kind: 'table', head: ['What', 'When'], rows: [
            ['First day: the sprint plan and the intake form', '11 November'],
            ['Three moodboards and two directions, both on a real page', '12 November'],
            ['Brand review with the founders', '13 November'],
            ['The light, generated on black', '17 November'],
            ['The film series, the logo and Oxide locked, two landing mocks', '18 November'],
            ['New mark live on LinkedIn, then X', '18 and 19 November'],
            ['The photographs of oil and gas country; the album goes into the app', '25 November'],
            ['My lab build becomes the landing page', '26 November'],
            ['Latest logo revision', '30 November'],
            ['The hero photograph from the top of the mesa', '4 December'],
            ['The beam as a shader; mono and contour lines out', '7 December'],
            ['Sand out, neutral greys in; the cover crops', '8 December'],
          ] },
        ],
      },
      {
        title: "What I'd tell another designer",
        blocks: [
          { kind: 'p', text: "Put the story in place before you draw anything. A tech logo nearly always ends up abstract, and the story is what lets you tie an abstract shape back to the company. Mesa's mark holds up because the name already meant something: flat on top, with a view of everything." },
          { kind: 'p', text: "Judge a direction on the real page, not on a slide. The survey direction looked finished in the deck. On the landing page it took one honest question to see that the topography was decoration." },
          { kind: 'p', text: "If you generate your pictures, direct them like a shoot. Name the camera, the film, the place, and everything you don't want, and write the grain into the prompt. Then give each picture a job on a real screen, or leave it out." },
          { kind: 'p', text: "Pick a color that belongs to you, not to the category. Most software in this space is white and blue, and I wanted Mesa to look \"unlike all these white and blue and [boring] companies\". Oxide was the bet." },
          { kind: 'p', text: "Then protect it. When off-brand posts started going out in December, my answer was \"no [nonsense] esp if we want to sell this as the best\" and \"quality > quantity FOREVER\". A post graphic is brand work too: it \"cant come across as slop in any way\"." },
          { kind: 'link', href: 'https://www.linkedin.com/company/142963029/', label: 'Follow Mesa on LinkedIn' },
        ],
      },
    ],
  },
  // Mesa's design engineering story, one of its two (the other is the rebrand, 'mesa-brand').
  // Built from ~/Portfolio/mesa-work-log/ (research/interactions.md, design-system-local.md, design-system-sources.md,
  // meetings.md, slack.md). Chris's words are quoted as typed; teammates are paraphrased.
  'mesa-product': {
    group: 'Mesa',
    siblings: ['mesa-system', 'mesa-brand'],
    role: ['Founding Design Engineer', 'Mesa'],
    team: ['Collin, Founder', 'Daniel, Co-Founder & COO', 'Tabi, Co-Founder & CTO'],
    scope: ['Front end, in code', 'Landing page, in code', 'Design system', 'Interaction design'],
    date: 'Nov 2026 → Present',
    type: 'Document software for oil and gas land teams',
    hero: '',
    coverDemo: 'answer',
    headline: "I designed Mesa's product and shipped it in code, with the proof behind every answer one click away",
    highlights: [
      { value: '1 click', label: 'from any claim in an answer to the page it came from' },
      { value: '71', label: "of my commits in the app's main branch, and 104 on the landing page" },
      { value: '104', label: "of the landing page's 298 commits, also mine" },
    ],
    overview: [
      "Mesa reads the leases, deeds and division orders that oil and gas land teams work from, and answers questions about them. I designed its front end and its landing page and shipped both in code: 71 of my commits are in the app's main branch, and 104 of the landing page's 298 are mine.",
      "I cared about three things: whether people could trust an answer enough to act on it, whether the app felt careful in the half second after every click, and whether any of that would survive AI tools writing most of the code. This page is the first two. The third became a story of its own: the design system that keeps the product this way.",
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
            { src: '/work/mesa/ix-composer.mp4', size: [1800, 1160], wide: true, focus: '100% 0%', crop: '1 / 1', title: 'Menus open where you clicked.', text: 'Every menu on the chat box drops below its button. Workflows shows three, then one row for the rest. What I wrote on the first version: "this should open from the bottom lol idk why its opening above it".', credit: '8–10 Dec', notes: [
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
          { kind: 'stage', demo: 'micro', caption: 'The micro-interactions from the design document, each labeled with its spec' },
          { kind: 'p', text: "In `tokens.css` that's one curve and three times. Fast is for hover and press, base for menus, slow for panels, and exits run at three quarters of the time:" },
          { kind: 'code', file: 'apps/web/src/styles/tokens.css', code: `  /* Motion: one curve, three speeds (docs/design/MESA-DESIGN.md §7, Chris 2026-12-11). Exits run at three quarters
     of the entry time. In class names: duration-120 / duration-200 / duration-320 with ease-mesa. */
  --mesa-ease: cubic-bezier(0.15, 0.35, 0.05, 1);
  --mesa-t-fast: 120ms;  /* hover, press, colour, small toggles */
  --mesa-t-base: 200ms;  /* menus, popovers, chips, list items arriving */
  --mesa-t-slow: 320ms;  /* panels, sheets, pages */`, caption: 'Any other timing fails the design guard, which is part of the design system story.' },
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
          { kind: 'p', text: "I built the landing page in its own codebase, and I held it to a higher bar than the audience probably would: \"i dont think oil and gas people gaf but i want to make it look nice for our sake... show off our site without being embarassed\"." },
          { kind: 'p', text: "It started on 18 November as a mock, the product over a photograph of the land, which is in the rebrand story. That day and the next I wireframed the whole page in order, with three ways to open it and a note beside each one on its risk." },
          { kind: 'plates', columns: 2, ratio: '16 / 10', items: [
            { src: '/work/mesa/wire-hero-a.jpg', label: 'A. Product on the land.', sub: 'The wireframe I recommended, 19 November. Its risk: "needs one finished product screen."' },
            { src: '/work/mesa-brand/lp-hero.jpg', label: 'The hero today.', sub: 'The same idea, live on the landing page, on sample data', pos: '50% 0%' },
          ] },
          { kind: 'p', text: "The other two were B, people first, with a founder talking to camera and one product card, and C, a question box that types itself, whose risk I wrote as it \"looks like every AI product\"." },
          { kind: 'p', text: "A won, and the hero is still that idea: the real product over a photograph of the land. My first build also put the founders near the top, \"so people see it's made by humans\". Two notes from those wireframes outlasted every version since: \"No invented numbers.\" and \"Only claim what is true today. Anything unfinished stays off the page.\"" },
          { kind: 'p', text: "Then an advisor saw the product on 3 December. His advice, roughly: show the problem before the demo, and tie each part of the product to the problem it solves. The next day I reworked the page around what Mesa actually does, \"trying to show some more of the features like collaboration aspect, importing\": a grid of capabilities, numbered steps, and a tab that shows the inbox at work. Later, each feature card opened onto the real thing: \"when clicking into cards the page should show the actual software animation not the simpflifed verison\"." },
          { kind: 'clips', items: [
            { src: '/work/mesa/ix-hero.mp4', size: [1720, 852], wide: true, title: 'The hero film is the live app.', text: "On the landing page this isn't a video: it's the product's own screens on someone's first day, played in chapters by one clock. Collin started it. I made the pointer land before every click, and the loop dissolve from its last frame into its first.", credit: '8 Dec' },
            { src: '/work/mesa/ix-nav.mp4', size: [2268, 780], wide: true, focus: '0% 30%', title: 'The menu folds back into the bar.', text: "Move between Product, Use cases and Company and one panel changes in place. Leave and it plays its drop in reverse, folding up into the nav instead of blinking out. Then the headline's last word turns over, an idea I took from SpaceX's old landing page.", credit: '4–8 Dec', notes: [
              { text: 'leave, and it folds back up', to: [17.5, 6], at: 30 },
            ] },
          ] },
          { kind: 'link', href: '/work/mesa-brand', label: 'How the photographs and the light on that page were made' },
          { kind: 'p', text: "Not every call went my way. On 30 November I argued in our marketing channel that Mesa should be sold as software, not as AI, and that one stuck. A week later I wanted a catchier hero headline, and Collin made the case for a plain one that says what Mesa does today. He was right, and I said so." },
        ],
      },
      {
        title: 'A design system keeps it this way',
        nav: 'Design system',
        blocks: [
          { kind: 'p', text: "With AI writing most of the code, none of this would last on its own. So I built a design system that runs as a loop: I make a call on a real screen, an agent writes it into the system, one token carries it to every screen, and a test fails any new code that breaks a rule. The code that was already there is grandfathered, so its count of breaks can only go down." },
          { kind: 'compare', before: '/work/mesa/app-light.jpg', after: '/work/mesa/app-dark.jpg', labels: ['Light', 'Dark'], ratio: '2546 / 1520', caption: "The newest app, one inbox in both themes. Dark mode is one block in `tokens.css` that gives the same token names new values. Sample data." },
          { kind: 'link', href: '/work/mesa-system', label: 'Read the design system story' },
        ],
      },
      {
        title: 'Did it work?',
        blocks: [
          { kind: 'p', text: "Too early to say from the outside. Neither the app nor the landing page has launched, so no customer has used them yet. What I can show is what made it into the product. The clean-up from 8 and 9 December (the grey ground, one page header, the cover that folds, the sidebar rows, the menus) reached the app's main branch on 9 December. The upload controls and the design system followed on 14 December." },
          { kind: 'p', text: "On 14 December Collin called the app basically done apart from small things like settings. The same day I wrote down what I still wanted from it: \"i wanna dial in some interactions and the software until its all good, ik the logo needs to be done, and the landing page showing the features better\"." },
          { kind: 'p', text: "What isn't done: in a few places, mostly the inbox, you can open a document and still not see its scan, which breaks the whole promise of proof one click away." },
          { kind: 'table', head: ['What', 'Count'], rows: [
            ["My commits in the app's main branch", '71'],
            ["My commits on the landing page's development branch", '104 of 298'],
          ] },
        ],
      },
      {
        title: "What I'd tell another designer",
        blocks: [
          { kind: 'p', text: "Don't sell the AI. Land teams aren't buying a chatbot, they're buying something they can check. I said it in our marketing channel in November: \"they dont really sell it as ai they sell it as software\", because \"were dealing with not light paperwork / so like they really gotta trust and be able to see everything\"." },
          { kind: 'p', text: "Chat bots \"ultimately always look the same no matter how hard you try\", so don't spend your design on the chat. Spend it around the chat: the proof under every answer, the first three steps, the half second after a click." },
          { kind: 'p', text: "Keep a person in the loop. A lot of our competitors are setting up huge agent workflows, and as I put it on a call in December, \"there's no human loop at all\". Mesa's bet is the opposite: you see the page, you make the call." },
          { kind: 'link', href: 'https://www.linkedin.com/company/142963029/', label: 'Follow Mesa on LinkedIn' },
        ],
      },
    ],
  },
  // Mesa's design system, the third of its stories: the loop that keeps the rules current and the guard that holds them.
  // Built from ~/Portfolio/mesa-work-log/ (research/design-system-local.md, design-system-sources.md, slack.md) and
  // self-healing-design-system-brief.md, checked against the repo on 15 December. Chris's words are quoted as typed;
  // teammates are paraphrased.
  'mesa-system': {
    group: 'Mesa',
    siblings: ['mesa-product', 'mesa-brand'],
    role: ['Founding Design Engineer', 'Mesa'],
    team: ['Collin, Founder', 'Daniel, Co-Founder & COO', 'Tabi, Co-Founder & CTO'],
    scope: ['Design system', 'Design rules as tests', 'Instructions for AI agents'],
    date: 'Nov 2026 → Present',
    type: 'A design system for a codebase AI writes most of',
    hero: '',
    coverDemo: 'loop',
    headline: 'A design system that heals itself: I make the calls, agents write them in, and a test holds the line',
    overview: [
      "At Mesa the product changed every week, and AI tools wrote most of the code. A design system kept in one file couldn't keep up with either. It went stale, and the AI kept building from rules I'd already retired.",
      "So I built one that runs as a loop. I make a design call on a real screen. Once it's settled, I tell an agent to write it into the system. One token carries it to every screen, a test stops new code from breaking it, and the old code is grandfathered, so its count of breaks can only go down. When I walked someone through it in December, they had a name for it before I did: self-healing.",
    ],
    sections: [
      {
        title: 'My taste lived in one markdown file, and for a while that worked',
        nav: 'One doc',
        blocks: [
          { kind: 'p', text: "By the end of November, AI tools were typing most of Mesa's code, and I was the one deciding how it should look and move. My taste only counted if it was written where the AI would read it, and checked where it couldn't be skipped. When Collin joked in our tech channel that I was basically a subagent, I wrote back \"im just a taste.md\". It was a joke, and it was also the job." },
          { kind: 'p', text: "On 19 November I wrote Mesa's first design system as a single markdown file: tokens, color, type, corners, components, and the patterns that make an answer trustworthy, like a cited value with its source card. I wrote it for whoever built the landing page's product shots next, a person or an AI. Values the founders had signed off were marked agreed and the rest proposed, so anyone could build from it before every decision was made." },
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
          { kind: 'p', text: "Other rules never needed a vote, because they're arithmetic. A rounded shape inside another takes the outer radius minus the gap between them, so both curves share a center and the band between them stays even. I'd been trying to explain it for a week, then found it in a video: \"this was what i was trynna explain before with corner raidus\". It's now one formula in both repos." },
          { kind: 'stage', demo: 'corners', caption: 'A 10 px card with a control inside, drawn at four times size. The inner corner is worked out from the gap. Mesa has three corners: 3, 6 and 10 px.', notes: [
            { text: 'drag the gap', to: '.cn-slider', x: 80, side: 'bottom', at: 44 },
          ] },
          { kind: 'p', text: "On the landing page it's done in CSS, in the email field:" },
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
}` },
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
            'A logo file that used the old sand color as its white.',
          ] },
          { kind: 'p', text: "When I finally had an audit run, the numbers were worse than I thought: about 620 colors typed by hand, 244 one-off text sizes, 218 one-off corners, 182 cards built from scratch and 10 different animation timings. And the repo's instructions for AI pointed at a tokens file that didn't exist." },
          { kind: 'p', text: "On 11 December Collin said in Slack that one doc wasn't cutting it anymore, and asked for a proper design-system folder. I said I'd handle it. The question I took into that evening wasn't how to organise the files, though. It was the one I typed at 18:41: \"is one markdown strong enough?\"" },
        ],
      },
      {
        title: 'The fix was a loop, not a better file',
        nav: 'The loop',
        blocks: [
          { kind: 'p', text: "A doc only works when someone opens it at the right moment, and an AI doesn't know when that is. So I stopped treating the design system as a file and started treating it as a loop. The demo at the top of this page is that loop as it runs today, with one real call: the grey the whole app sits on. The values, files and counts in it are Mesa's own." },
          { kind: 'list', title: 'The loop, step by step', items: [
            'Decide on a real screen, not in the doc. On 8 December I looked at the app and typed "ECECED try this grey".',
            'Once it\u2019s settled, an agent writes it in: the value in `tokens.css`, the rule in the doc, with the date and whose call it was. My standing instruction since 23 November: "when i keep design choices at the end of the night just put them in the design system doc".',
            'The token carries it. The grey was one line in `tokens.css`, and on 14 December 34 places in 23 files read it.',
            'The guard stops new drift. New code that breaks a rule fails the test, whoever or whatever wrote it.',
            'Old code is grandfathered. Existing screens stay as they are until I decide to change one, and their count of breaks can only go down.',
          ] },
          { kind: 'p', text: "The agents do the carrying. The calls stay mine: an agent writes a rule in only when I say it's settled. This is how I put it to the team: \"liek when we make changes to software or landing page and its soldiified run the agent to update the design systen\". The doc says the same at the top of its open questions: \"Chris decides; nothing happens on its own.\"" },
          { kind: 'p', text: "Half of the loop is older than the system. Before there was a guard, it was just me and a doc: \"this is the final logo, and this should be on the design system markdown too on git\" on 21 November, \"this is the new mos tupdated logo update it everywhere it needs to in design system doc, product, and landing page\" on 30 November. What was missing was the half that holds the line when I'm not looking." },
        ],
      },
      {
        title: 'One evening, from a doc to a system',
        nav: 'The night',
        blocks: [
          { kind: 'p', text: "The loop needed something in the code to land in, and I built it in one evening. This is that session, replayed from the transcript and the commits it made. My lines are as I typed them, with the swearing swapped out in brackets. The AI ran the audit and wrote the code. The design calls were mine." },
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
        title: 'New code follows the rules. Old code is grandfathered.',
        nav: 'Grandfathering',
        blocks: [
          { kind: 'p', text: "The system is four things in the code: one document that says the rules in plain words, one file that holds every value, a test that fails when new code breaks a rule, and a list of the breaks that were already there. The repo's instructions for AI send every session to the document before any UI work, so nobody has to remember to open it." },
          { kind: 'p', text: "The guard has ten rules. Nine are patterns, and they're running below, copied from `designGuard.test.ts`: it types four lines a designer or an AI might write, and you can click in and write your own. The tenth asks Tailwind's own compiler whether a class exists, so it needs the real build." },
          { kind: 'stage', demo: 'guard', caption: "Nine of the guard's ten rules, live, as they're written in the test file", notes: [
            { text: 'click in and type your own', to: '.gd-input', x: 40, at: 62 },
          ] },
          { kind: 'p', text: "Each rule is a plain sentence a person can read and a pattern a test can run. The first one, from `designGuard.test.ts`:" },
          { kind: 'code', file: 'apps/web/tests/designGuard.test.ts', code: `  {
    id: "raw-colour",
    rule: "Writes a colour by hand (hex, rgb(), hsl()). Use a token from tokens.css.",
    find: (text) => all(text, /(?<![\\w&%-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\\w-])|\\b(?:rgba?|hsla?)\\(/g),
  },` },
          { kind: 'p', text: "The hard part was the 1,897 breaks already in the code. Fixing them all meant restyling screens the founders were happy with, and I'd promised not to destroy anything. So the guard counts them per file, and a count can only go down. Old screens are left alone. New code follows the system." },
          { kind: 'stage', demo: 'ratchet', caption: "`designGuard.baseline.json`, as committed on 11 December. The update only ever lowers a number. A real exception is raised by hand, and it's my call.", notes: [
            { text: 'try the second one', to: '.cs-tray button:nth-of-type(2)', side: 'bottom', at: 34 },
          ] },
          { kind: 'p', text: "The first real test of that came the same night. Collin's portfolio dashboard had landed hours before the guard, with its own chart colors and hand-typed text sizes, and the guard failed it. Restyling it would have changed how it looked, so I grandfathered it as it stood, in its own commit, and wrote down whether charts get their own palette as a decision for later." },
          { kind: 'p', text: "Right after that night I tried to break it. I asked for a throwaway page built only from the shared parts: \"can we test lik emake a random page and apply our design system\". It passed all 66 guard and contrast tests, and added nothing to the baseline. A second throwaway on the landing page, which has no guard yet, was checked against its doc instead." },
          { kind: 'p', text: "What mattered more was what they exposed: no shared table, summary card or page header yet, so those still get built by hand; one motion constant at 150 ms where the doc says 120; three different chip styles in the landing page's product drawings. Each is now written down as a decision for later." },
          { kind: 'p', text: "Back in late November, I hadn't known what a token was. I'd asked to be taught from whatever I built each day, and wrote my own definitions back to check them: \"A token is like how the code keeps track of consistent things like corner radius, color not like how a component is an entire card that has all of these things thats repeated.\" The night I wrote that, I also admitted \"i feel scared to be conssidered even a design engineer but lmao im legit doing it rn\". On 11 December, watching the guard catch seven out of seven planted mistakes, I asked: \"is this what design engineers are doing?\"" },
        ],
      },
      {
        title: 'Did it work?',
        blocks: [
          { kind: 'p', text: "So far, very well. Two days after that night, the next big feature, a map, tripped the guard on its style names. Collin taught the guard those names instead of switching it off, and no number in the baseline has gone up since." },
          { kind: 'p', text: "Since 15 December the guard runs on every pull request, the first thing I asked for in my handoff that night, and Collin wired it in. Mesa's company spec lists the design system and its guard under my name, and tells every AI agent to run the guard before merging." },
          { kind: 'p', text: "What it doesn't cover yet: the landing page has its own doc but no guard, and lowering the baseline is still a command someone runs after a clean-up, not something that happens by itself." },
          { kind: 'table', head: ['What', 'Count'], rows: [
            ['Design rules a test can fail', '10'],
            ['Old breaks grandfathered on 11 December', '1,897 across 108 files'],
            ['Color contrast pairs checked, light and dark', '54, three still short'],
            ['Sample screens under pixel and accessibility checks', '12'],
            ['Figma component variants, mirroring the code', '73'],
          ] },
        ],
      },
      {
        title: "What I'd tell another designer",
        blocks: [
          { kind: 'p', text: "If AI is building your product, design the system it follows, not just the screens. It will build from whatever it can find, including everything you already decided against, so deleting the old files is as much design work as making the new ones." },
          { kind: 'p', text: "Don't tear down to comply. Grandfather what's there, make the count only go down, and let new work follow the rules. Nobody had to restyle a screen the founders liked for this to work." },
          { kind: 'p', text: "Let agents carry a decision through 23 files, but decide yourself when an experiment becomes a rule. Mine write one in only when I say it's settled. Write each decision down with the date and the reason, then put it somewhere a test can read it, because a doc only works when someone opens it." },
          { kind: 'p', text: "And take the AI's recommendations seriously, but not automatically. Of the eight it gave me that night, the one I overruled, keeping each surface's own icons, is the call I'd defend hardest." },
          { kind: 'link', href: '/work/mesa-product', label: 'The product this system keeps consistent' },
          { kind: 'link', href: 'https://www.linkedin.com/company/142963029/', label: 'Follow Mesa on LinkedIn' },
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
