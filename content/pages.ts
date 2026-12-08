/**
 * Wording for the home page sections below the film and for the partner pages.
 * Facts come from the Services doc and the Final Spec; nothing here promises a response time.
 */

export const homeSections = {
  start: {
    label: "02 / Start here",
    title: "Six ways to start.",
    intro: "Most households begin with one small job. These are the six we recommend first.",
  },
  repairs: {
    label: "03 / Repairs",
    title: "Twenty repairs. One price each.",
    intro:
      "The price you see is the price you pay. No call-out surprises, no extras added at the end. Bigger jobs are quoted in writing first.",
    link: { href: "/services#repairs", label: "See all repairs" },
  },
  membership: {
    label: "04 / Membership",
    title: "A home that is looked after, not just fixed.",
    body: "A yearly home check that tells you what needs doing before it breaks, a record of every job with photos, priority booking and no service fee.",
    link: { href: "/membership", label: "Compare the plans" },
  },
  families: {
    label: "05 / Families",
    title: "Checked against a list. Not just 'child-proof'.",
    body: "A 60-minute walk-through against a written checklist: pool barrier, sockets, cupboards, stairs, windows, furniture that can tip, hot water and gate beams. You get the list, the findings and a price for each fix.",
    link: { href: "/families", label: "Families and kids" },
  },
  seasons: {
    label: "06 / Packs",
    title: "One visit before the moment that matters.",
    intro: "Before the rains, before winter, while you're away, when you move in.",
  },
  learn: {
    label: "07 / Learn your home",
    title: "Know where the stopcock is before you need it.",
    body: "Your home manual shows where the water, power and gas shut-offs are, how to open the gate by hand in a power cut, and what is due for service when. Once a month we run a workshop at the clubhouse.",
    link: { href: "/workshops", label: "This year's workshops" },
  },
  projects: {
    label: "08 / Projects",
    title: "Build on, without the HOA headache.",
    body: "Our architects have designed a covered patio, a garden office and a solar carport that already fit the estate's design rules. Approved faster, priced with confidence, managed with staged payments.",
    link: { href: "/services#projects", label: "Projects with architects" },
  },
  doors: {
    label: "09 / Who it's for",
    title: "One platform, three doors.",
    items: [
      {
        title: "Residents",
        body: "Book a fixed-price job, follow it on your private link, sign off, and keep every job on your home record.",
        cta: { href: "/my-home", label: "Find my home record" },
        image: "home-exterior.png",
      },
      {
        title: "Contractors",
        body: "Steady estate work, cleared at the gate once, jobs on your phone, and a clear list of what you're owed.",
        cta: { href: "/contractors", label: "Join as a contractor" },
        image: "step-2-arrive.png",
      },
      {
        title: "Estates and HOAs",
        body: "Every contractor we send is insured, trade-registered and gate-registered at your estate, with a record of every visit.",
        cta: { href: "/estates", label: "For estates and HOAs" },
        image: "services/workshops.png",
      },
    ],
  },
  final: {
    title: "Something needs fixing?",
    body: "Send a photo on WhatsApp, or book a fixed-price job now.",
  },
} as const;

export const workshopCalendar = [
  { when: "January to February", topic: "Storm season: roofs, gutters and surge protection" },
  { when: "March to April", topic: "Before winter: geysers and damp" },
  { when: "May to June", topic: "Solar, inverters and batteries in winter" },
  { when: "July to August", topic: "Planning an alteration: architects and HOA approval" },
  { when: "September", topic: "Pools, irrigation and water saving" },
  { when: "October to November", topic: "Locking up for the holidays" },
] as const;

export const familiesPage = {
  label: "Families and kids",
  title: "A safer home for small people.",
  intro:
    "Checked against a written list, fitted properly and looked at again every year. We never call a home 'child-proof'; we show you what we checked and what we found.",
  checklistTitle: "What the child-safe check covers",
  checklist: [
    "Pool barrier, gate and net",
    "Plug sockets within reach",
    "Chemical and medicine cupboards",
    "Stairs and balconies",
    "Windows that open wide",
    "Furniture and TVs that can tip",
    "Hot-water temperature at the tap",
    "Gate and garage safety beams",
  ],
  safeguardsTitle: "For anything involving children",
  safeguards: [
    "Every adult who works with children is screened as the law requires.",
    "Two adults present at all times, with signed parental consent.",
    "Hand tools only: no power tools, ladders or live electrics.",
    "Event insurance in place and the venue approved by the HOA.",
  ],
} as const;

export const workshopsPage = {
  label: "Workshops",
  title: "Learn how your home works.",
  intro:
    "A 60 to 90 minute session at the clubhouse once a month. We explain and advise; we never teach anyone to do electrical or gas work themselves. Seats are free for members.",
} as const;

export const contractorsPage = {
  label: "For contractors",
  title: "Steady estate work. Paid when the job is signed off.",
  intro:
    "We bring you booked, paid-for jobs in Midstream. You do good work; the platform handles the customer, the gate and the paperwork.",
  why: [
    {
      title: "Jobs already paid for",
      body: "The resident pays on checkout before you're assigned. No chasing invoices.",
    },
    {
      title: "Cleared at the gate once",
      body: "We keep your insurance, trade registration and each technician's gate registration on file, with reminders before they expire.",
    },
    {
      title: "Everything on your phone",
      body: "Accept or decline, check in, take before and after photos and complete the job in the contractor app.",
    },
    {
      title: "A clear list of what you're owed",
      body: "When the resident signs off, the amount owed to you appears in your earnings, commission already shown.",
    },
  ],
  needTitle: "What you need to join",
  need: [
    "Public liability insurance",
    "Registration for your trade, where one applies",
    "Each technician registered at the estate gate",
    "Bank details for payment",
  ],
  formTitle: "Apply to join",
  formIntro: "Tell us about your business. We'll call you to check your documents.",
  thanks:
    "Thank you. Your application is in. We'll call you to check your insurance and registration documents.",
} as const;

export const estatesPage = {
  label: "For estates and HOAs",
  title: "Fewer strangers at the gate. A record of every visit.",
  intro:
    "Estate Home Care sends only contractors whose insurance, trade registration and gate registration at your estate we have checked, and keeps a record of every job.",
  points: [
    {
      title: "Checked before every assignment",
      body: "The platform refuses to assign a contractor whose insurance, trade registration or gate registration has expired, technician by technician.",
    },
    {
      title: "Working hours respected",
      body: "Jobs are booked only inside the estate's contractor working days and hours.",
    },
    {
      title: "A record of every job",
      body: "Who came, when, before and after photos and the resident's sign-off, kept on each home's record.",
    },
    {
      title: "Workshops for residents",
      body: "A monthly homeowner workshop at the clubhouse: storm readiness, solar, water saving and what needs HOA approval before building.",
    },
  ],
  cta: "Talk to us about your estate",
} as const;

export const myHomePage = {
  label: "My home",
  title: "Your home's record.",
  intro:
    "Every job, its photos, who did it and when the guarantee ends, in one place. There is no password: your record has its own private link.",
  steps: [
    "Your private home link is in the message we send after your first job is booked.",
    "Each job also has its own link, where you add photos, follow progress and sign off.",
    "Lost the link? WhatsApp us from the number you booked with and we'll send it again.",
  ],
} as const;
