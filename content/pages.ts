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
    body: "A yearly home check that tells you what needs doing before it breaks, a record of every job with photos, priority booking and no booking fee.",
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
  // Cloudlight template cards on /families. The report is an example, labelled as one.
  cardsTitle: "Checked, fixed, and checked again.",
  cardsIntro:
    "A child-safe home isn't a product you buy once. It's a list, honest findings and a fixed price for each fix, then a fresh look every year as your children grow.",
  cards: [
    {
      chip: "Child-safe home check · 60 minutes",
      lead: "A written checklist.",
      body: "We walk the house and garden against the same list every time, so nothing depends on memory.",
    },
    {
      chip: "Example report",
      lead: "What we found, priced.",
      body: "You see what passed, what didn't, and a fixed price for each fix before anything is done.",
    },
    {
      chip: "Included in the Family plan",
      lead: "Looked at again every year.",
      body: "Children climb higher and reach further. The Family plan books the check again every year.",
    },
  ],
  report: [
    { item: "Pool gate closes and latches", ok: true },
    { item: "Sockets within reach in the lounge", ok: false },
    { item: "TV and bookcase not anchored", ok: false },
    { item: "Hot water at the tap", ok: true },
  ],
  reportFixHandle: "child-safe-fit-out",
  productsTitle: "For families",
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
    "A 60 to 90 minute session at the clubhouse once a month. We explain and advise; we never teach anyone to do electrical or gas work themselves. Members get seats included with their plan.",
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
  // The pinned phone walk-through (React Bits AI App template). Screen labels mirror the real
  // contractor app in app/contractor; the job and photos are illustrations.
  appTitle: "The whole job, in one app.",
  appIntro:
    "No paperwork, no calls to chase. Every job you take moves through the same four screens on your phone.",
  appSteps: [
    {
      title: "Accept the job",
      body: "New jobs arrive already paid for, with the trade, the scope and the resident's preferred time. The address is shown once you accept.",
      aside: "Paid on checkout before it reaches you",
      chip: "Offered to you",
    },
    {
      title: "Check in at the gate",
      body: "Your technician is already registered at the estate gate. On site, one tap checks in and tells the resident you're there.",
      aside: "Gate registration checked for this technician",
      chip: "Cleared at the gate",
    },
    {
      title: "Before and after photos",
      body: "Photos go straight onto the home's record. A job can't be marked complete without an after photo.",
      aside: "Saved to the home's record",
      chip: "After photo required",
    },
    {
      title: "Paid on sign-off",
      body: "When the resident signs off, the job appears in your earnings as owed to you: the job price less the commission you agreed.",
      aside: "Commission shown on every job",
      chip: "Owed to you",
    },
  ],
  appScreens: {
    trade: "Plumbing and geysers",
    when: "Tuesday, 10:00 to 12:00",
    estate: "Midstream Estate",
    addressHidden: "Shown once you accept",
    technician: "Your technician",
    jobHandle: "geyser-element-thermostat",
    earnings: [
      { handle: "geyser-element-thermostat", state: "Owed" },
      { handle: "gate-motor-service", state: "Owed" },
      { handle: "blocked-drain-cleared", state: "Paid" },
      { handle: "plug-point-repair", state: "Paid" },
    ],
  },
  whyTitle: "Why contractors join",
  needTitle: "What you need to join",
  need: [
    "Public liability insurance",
    "Registration for your trade, where one applies",
    "Each technician registered at the estate gate",
    "Bank details for payment",
  ],
  agreementLabel:
    "I accept the contractor agreement, including working with our residents only through Estate Home Care.",
  agreementLink: "Read the agreement",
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
  // Cloudlight template sections on /estates. Scene labels mirror the staff console.
  panelsTitle: "Checked at every step, not once.",
  panelsIntro:
    "The rules your estate sets are checked by the platform on every job, technician by technician. A staff member can't override them.",
  scenes: {
    assignTitle: "Assign job",
    assign: [
      { who: "Technician 1 · Plumbing", ok: true, note: "Eligible" },
      { who: "Technician 2 · Plumbing", ok: false, note: "Gate registration expired" },
      { who: "Technician 3 · Plumbing", ok: false, note: "Insurance expired" },
    ],
    hoursTitle: "Book a time",
    hours: [
      { slot: "Inside the estate's contractor hours", ok: true },
      { slot: "A day the estate doesn't allow", ok: false },
      { slot: "Later than contractor hours end", ok: false },
    ],
    recordTitle: "Home record",
    record: ["Contractor and technician", "Checked in at the gate", "Before and after photos", "Signed off by the resident"],
    workshopTitle: "Clubhouse workshops",
  },
  manifestoLabel: "Why estates work with us",
  manifesto:
    "Every contractor at your gate was checked against their papers on the day of the job. Every visit leaves a record: who came, when, the photos and the resident's sign-off. Fewer strangers at the gate, and a record anyone on the HOA can check.",
  ctaTitle: "Bring Estate Home Care to your estate.",
  ctaBody: "We start with a conversation with the HOA: your gate rules, your contractor hours and the workshops residents want.",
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
