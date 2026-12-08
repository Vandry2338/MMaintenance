/**
 * Every word shown on the public website lives here, so the owner can edit it in one place.
 *
 * PLACEHOLDER WORDING. The owner approves the final copy (TASKS.md H4b).
 * Do not add prices, guarantee lengths, response times, ratings or endorsements here
 * until the owner has written them. Fields set to null show a "to be confirmed" note.
 */

export const site = {
  brand: "Estate Home Care",
  estate: "Midstream",
  contact: {
    whatsappNumber: null as string | null, // international format without +, e.g. "27820000000"
    email: null as string | null,
    hours: null as string | null,
  },
  nav: [
    { href: "/services", label: "Services" },
    { href: "/how-it-works", label: "How it works" },
    { href: "/membership", label: "Membership" },
    { href: "/families", label: "Families" },
    { href: "/contractors", label: "Contractors" },
    { href: "/contact", label: "Contact" },
  ],
  actions: {
    book: { href: "/services", label: "Book a service" },
    whatsapp: { label: "WhatsApp us" },
  },
  toBeConfirmed: "To be confirmed",
} as const;

export const home = {
  /**
   * The scroll film at the top of the home page (DESIGN.md section 1).
   * Scene 0 is the hook: it must sell on its own, before anyone scrolls.
   * Names, times and the example price in the overlays are illustrations, not claims.
   */
  film: {
    hook: {
      label: "Home maintenance · Midstream",
      headline: "Never chase a contractor again.",
      intro:
        "One WhatsApp. A vetted, insured pro, cleared at your gate. Paid up front, held until you sign off.",
      primary: { label: "WhatsApp a photo" },
      secondary: { href: "/services", label: "Book a service" },
      trust: ["Insured pros", "Gate-registered", "Held until sign-off"],
      image: {
        file: "film-1-hook.png",
        focus: "62% 50%",
        alt: "A woman in her kitchen at dawn, phone in hand, looking at water spreading across the floor",
      },
    },
    scenes: [
      {
        key: "message",
        word: "One message.",
        image: {
          file: "film-2-message.png",
          alt: "A hand photographing water dripping from a kitchen ceiling light into a glass bowl",
        },
      },
      {
        key: "cleared",
        word: "Cleared.",
        image: {
          file: "step-2-arrive.png",
          alt: "A technician lifting a toolbox from a bakkie in the driveway of a modern home",
        },
      },
      {
        key: "fixed",
        word: "Fixed.",
        image: {
          file: "services/plumbing-geysers.png",
          alt: "A plumber's hands replacing a valve on a geyser in a roof space",
        },
      },
      {
        key: "done",
        word: "Done.",
        image: {
          file: "film-5-done.png",
          focus: "45% 50%",
          alt: "The same woman later that morning, dry kitchen, coffee in hand, smiling at her phone",
        },
      },
    ],
    chat: {
      business: "Estate Home Care",
      status: "Replies on WhatsApp",
      photoAlt: "Photo of water dripping from a ceiling light",
      me: "Water coming through the kitchen light 😩",
      meTime: "06:12",
      them: "On it. Your plumber is insured and registered at your gate, and will be there at 07:30.",
      themTime: "06:14",
    },
    checks: {
      title: "Before we send anyone",
      items: [
        "Public liability insurance checked",
        "Trade registration on file",
        "Registered at your estate gate",
        "Arrives when booked",
      ],
    },
    fixed: "Before and after photos go on your home record.",
    job: {
      ref: "Example job",
      status: "Ready to sign off",
      title: "Geyser valve replaced",
      price: "R 1 450",
      note: "Paid at booking. Released to the contractor only when you sign off.",
      before: "Before",
      after: "After",
      action: "Sign off the work",
      footer: "Guaranteed, and saved to your home record.",
    },
  },
  story: {
    label: "01 / How it works",
    title: "Four steps, one person to call.",
    steps: [
      {
        title: "Report it on WhatsApp",
        body: "Send a photo and a line about the problem. That is all we need to start.",
        image: {
          file: "step-1-report.png",
          fallback: "film-2-message.png",
          alt: "Someone photographing a dripping kitchen tap with a phone",
        },
      },
      {
        title: "A cleared contractor arrives",
        body: "We only send contractors whose insurance, trade registration and estate access we have checked.",
        image: {
          file: "step-2-arrive.png",
          alt: "A technician lifting a toolbox from a bakkie in the driveway of a modern home",
        },
      },
      {
        title: "The work, recorded",
        body: "Before and after photos go on your home's record, so you always know what was done.",
        image: {
          file: "step-3-work.png",
          alt: "A technician testing a sliding-gate motor with a multimeter",
        },
      },
      {
        title: "Done, and guaranteed",
        body: "You sign off when you are happy. Only then is the contractor paid, and the work is guaranteed.",
        image: {
          file: "step-4-done.png",
          fallback: "film-5-done.png",
          alt: "A tidy kitchen with a new tap in late afternoon sun",
        },
      },
    ],
  },
  statement: "Your home, looked after.",
  promises: {
    label: "01 / Our promises",
    title: "What you can count on.",
    items: [
      {
        key: "gate",
        title: "Gate-ready",
        body: "Every contractor is checked and registered for your estate before they are sent.",
      },
      {
        key: "pay",
        title: "Pay when it's done",
        body: "You pay up front on a secure checkout. The contractor is paid only after you sign off.",
      },
      {
        key: "guarantee",
        title: "Guaranteed",
        body: "If the same fault comes back, the same contractor returns at no cost.",
      },
      {
        key: "record",
        title: "Your home record",
        body: "Every job, photo and guarantee date in one place, ready when you sell.",
      },
      {
        key: "whatsapp",
        title: "One WhatsApp",
        body: "One number for everything. No chasing, no call centre.",
      },
    ],
  },
  membershipTeaser: {
    label: "02 / Membership",
    title: "Looked after all year.",
    body: "A yearly plan with a home check and no booking fee on jobs.",
    link: { href: "/membership", label: "Compare plans" },
  },
} as const;

export const membership = {
  label: "Membership",
  title: "Plans for every kind of home.",
  intro:
    "Paid once a year, two months free compared with monthly. Every plan includes your home record and no booking fee on jobs.",
  plans: [
    {
      name: "Home Care",
      for: "Most households, and anyone who wants one accountable person for the house.",
      price: "R 1 990 a year" as string | null,
      handle: "home-care-membership",
      features: [
        "A yearly home check",
        "Your home record",
        "No booking fee on jobs",
        "Priority booking",
      ],
    },
    {
      name: "Family",
      for: "Homes with young children.",
      price: "R 3 490 a year" as string | null,
      handle: "family-membership",
      features: [
        "Everything in Home Care",
        "A yearly child-safe home check",
        "A family emergency plan",
        "Workshop seats, including Junior Fixers",
      ],
    },
    {
      name: "Premium",
      for: "Owners who travel, and larger homes with solar, a pool and air conditioning.",
      price: "R 5 990 a year" as string | null,
      handle: "premium-membership",
      features: [
        "Everything in Family",
        "Two home checks a year",
        "Two service plans included",
        "Holiday home watch",
      ],
    },
  ],
  cta: { href: "/services", label: "Book a service" },
} as const;

export const howItWorks = {
  label: "How it works",
  title: "From a WhatsApp to a finished job.",
  intro:
    "You deal with one person and one number. Behind that, every step is checked, recorded and paid for only when you are happy.",
  faq: [
    {
      q: "Who are the contractors?",
      a: "Local trade businesses we have checked: insurance, trade registration and estate access for every technician we send.",
    },
    {
      q: "When do I pay?",
      a: "You pay on a secure checkout when you book. The contractor is paid only after you sign off the work.",
    },
    {
      q: "What if something goes wrong later?",
      a: "Report it from your job link. If it is the same fault inside the guarantee period, the same contractor comes back at no cost.",
    },
    {
      q: "Do I need an account?",
      a: "No. Each job has its own private link where you add details, follow progress and sign off.",
    },
  ],
} as const;

export const contact = {
  label: "Contact",
  title: "Talk to us.",
  intro: "The quickest way is WhatsApp. Send a photo and a line about the problem.",
} as const;

export const footer = {
  note: "Home maintenance for estate residents.",
  disclaimer:
    "Photos show typical work and may differ from your job. Prices are in rand and confirmed at checkout. Information on this site is general guidance, not professional, legal or safety advice. Contractors are independent businesses that hold public liability insurance. Our terms limit our liability as far as the law allows.",
  columns: [
    {
      title: "Residents",
      links: [
        { href: "/services", label: "All services" },
        { href: "/membership", label: "Membership" },
        { href: "/families", label: "Families and kids" },
        { href: "/workshops", label: "Workshops" },
        { href: "/my-home", label: "My home record" },
        { href: "/terms", label: "Terms" },
        { href: "/privacy", label: "Privacy" },
      ],
    },
    {
      title: "Partners",
      links: [
        { href: "/contractors", label: "Join as a contractor" },
        { href: "/contractors/agreement", label: "Contractor agreement" },
        { href: "/estates", label: "For estates and HOAs" },
        { href: "/how-it-works", label: "How it works" },
        { href: "/contact", label: "Contact" },
      ],
    },
    {
      title: "Sign in",
      links: [
        { href: "/sign-in?next=/contractor", label: "Contractor app" },
        { href: "/sign-in?next=/staff", label: "Staff console" },
      ],
    },
  ],
  links: [
    { href: "/how-it-works", label: "How it works" },
    { href: "/membership", label: "Membership" },
    { href: "/contact", label: "Contact" },
    { href: "/sign-in", label: "Staff and contractor sign-in" },
  ],
} as const;

export const services = {
  label: "Services",
  title: "Everything your home needs.",
  intro:
    "Fixed prices you see before you book. Pay on a secure checkout and a cleared, insured contractor is booked for you. Bigger jobs are quoted in writing.",
  empty: "No services are listed yet. Please WhatsApp us and we will help.",
  unavailable: "Services cannot be loaded right now. Please try again shortly.",
  book: "Book this service",
  bookingFeeNote: "Plus a R 99 booking fee. Members pay no booking fee.",
  quote: "Ask for a quote",
  join: "Join this plan",
  notForSale: "Not available to book right now",
  included: "What is included",
  afterBooking: "After you pay, you get a private link to add photos and a preferred time.",
  back: "All services",
} as const;

/**
 * Home page hero: the scroll film (Cinematic Scroll kit). Frames are built by
 * scripts/hero-frames/build.py from the film stills and the geyser clip; the beat timings follow
 * the scene spans in public/hero/manifest.json (hook, message, cleared, fixed, done).
 */
export const heroFilm = {
  title: "Never chase a contractor again.",
  description:
    "One WhatsApp. A vetted, insured pro, cleared at your gate. Fixed prices, paid up front and held until you sign off the work.",
  primary: "WhatsApp a photo",
  secondary: "Book a service",
  ticks: ["Insured pros", "Gate-registered", "Held until sign-off"],
  beats: [
    {
      title: "06:12. Water through the kitchen light.",
      description: "It never happens at a good time.",
      in: [0, 0],
      out: [0.11, 0.15],
    },
    {
      title: "One message.",
      description: "A photo on WhatsApp is all we need to start.",
      in: [0.17, 0.21],
      out: [0.3, 0.34],
    },
    {
      title: "Cleared at your gate.",
      description: "An insured, vetted pro, already registered with your estate.",
      in: [0.35, 0.39],
      out: [0.48, 0.52],
    },
    {
      title: "Fixed, at a fixed price.",
      description: "Before and after photos go on your home's record.",
      in: [0.54, 0.58],
      out: [0.77, 0.81],
    },
    {
      title: "Never chase a contractor again.",
      description:
        "Paid up front, held until you sign off, and guaranteed. One number for everything your home needs.",
      in: [0.84, 0.9],
    },
  ],
} as const;

