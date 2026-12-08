/**
 * The whole offer, from "Services, Products and Sales Model: Estate Home Care (Midstream)".
 *
 * One list drives the website, the Shopify import file (docs/shopify-products.csv) and the
 * offline Shopify fixtures, so a product is added or re-priced in one place.
 *
 * PRICES: figures the Services doc gives are used as given. Figures it marks "to be priced"
 * (the 20 repair jobs, service plans and packs) are PROPOSALS set from typical Gauteng rates so
 * the site is complete; the owner sets the real ones from contractor rate cards before launch.
 */

export type Price =
  | { kind: "fixed"; cents: number; unit?: string }
  | { kind: "from"; cents: number; unit?: string }
  | { kind: "quote" }
  | { kind: "free" };

export type CategoryKey =
  | "repairs"
  | "plans"
  | "membership"
  | "family"
  | "resilience"
  | "lighting"
  | "outdoor"
  | "learn"
  | "packs"
  | "projects";

/** What the paid Shopify line becomes: a job, a membership, or a seat (no job). */
export type ProductKind = "service" | "membership" | "event" | "info";

export type Offer = {
  handle: string;
  title: string;
  category: CategoryKey;
  /** Shopify product type. For services it is the trade a contractor must hold. */
  trade: string;
  kind: ProductKind;
  summary: string;
  includes: string[];
  price: Price;
  /** File under public/media, as named in ASSETS.md. */
  image: string;
  /** Its own photo, once the file is in public/media (ASSETS.md); `image` shows until then. */
  photo?: string;
  /** Launch wave from the Services doc: 1 = first 90 days. */
  wave: 1 | 2 | 3;
  /** One of the six to sell first. */
  lead?: boolean;
  /** Booked without the booking fee: assessment visits (credited to the job) and low-ticket cleans. */
  noBookingFee?: true;
};

export const categories: Record<
  CategoryKey,
  { title: string; short: string; intro: string; image: string }
> = {
  repairs: {
    title: "Repairs at a fixed price",
    short: "Repairs",
    intro:
      "The twenty jobs every home needs sooner or later, each at one price you see before you book. Nothing added at the end.",
    image: "services/plumbing-geysers.png",
  },
  plans: {
    title: "Service plans",
    short: "Service plans",
    intro:
      "One item serviced on a schedule for a fixed yearly price. We remember when it is due, so you don't have to.",
    image: "services/gate-garage-motors.png",
  },
  membership: {
    title: "Membership",
    short: "Membership",
    intro: "A yearly home check, a record of everything done, priority booking and no booking fee.",
    image: "home-exterior.png",
  },
  family: {
    title: "Family and kids",
    short: "Family",
    intro:
      "Checked against a written list, fitted properly and looked at again every year. For homes with young children.",
    image: "services/child-safe.png",
  },
  learn: {
    title: "Learn your home",
    short: "Learn",
    intro:
      "A manual for your house, a monthly workshop at the clubhouse and safety training for the people who work in your home.",
    image: "services/workshops.png",
  },
  packs: {
    title: "Packs for the moments that matter",
    short: "Packs",
    intro:
      "Before the rains, before winter, before a holiday, a move or a sale: one visit that covers the list.",
    image: "services/holiday-watch.png",
  },
  lighting: {
    title: "Lighting",
    short: "Lighting",
    intro:
      "TV backlights, kitchen strips, garden and security lights, supplied and fitted with the cables hidden. Anything wired into the house comes with its electrical compliance certificate.",
    image: "services/electrical.png",
  },
  outdoor: {
    title: "Outside, garage and braai",
    short: "Outside",
    intro:
      "Garage doors that stick, bins that smell, a braai that has seen better days and a roof that needs a wash: fixed prices for the outside of the house.",
    image: "home-exterior.png",
  },
  resilience: {
    title: "Power, water and smart home",
    short: "Power and water",
    intro:
      "Backup water, backup power and smart-home kit, installed properly and looked after every year, so the house copes better when the power or water goes off.",
    image: "services/water.png",
  },
  projects: {
    title: "Projects with architects",
    short: "Projects",
    intro:
      "Alterations designed to fit the estate's rules, approved faster and managed for you with staged payments.",
    image: "services/standard-designs.png",
  },
};

export const categoryOrder: CategoryKey[] = [
  "repairs",
  "membership",
  "family",
  "lighting",
  "resilience",
  "outdoor",
  "plans",
  "packs",
  "learn",
  "projects",
];

const R = (rands: number) => rands * 100;

export const offers: Offer[] = [
  // ── Repairs: the 20 fixed-price jobs (prices PROPOSED) ────────────────────────────────
  {
    handle: "leaking-tap-repair",
    title: "Leaking tap or mixer fixed",
    category: "repairs",
    trade: "Plumbing and geysers",
    kind: "service",
    summary: "A dripping tap, shower mixer or outside tap repaired or its cartridge replaced.",
    includes: ["Call-out and first hour", "Washers, seals or cartridge", "Leak test after"],
    price: { kind: "fixed", cents: R(650) },
    image: "services/plumbing-geysers.png",
    wave: 1,
  },
  {
    handle: "blocked-drain-cleared",
    title: "Blocked drain cleared",
    category: "repairs",
    trade: "Plumbing and geysers",
    kind: "service",
    summary: "A blocked basin, shower, kitchen sink or outside gully cleared by rod or machine.",
    includes: ["Call-out", "Clearing one blockage", "Flow test and photo"],
    price: { kind: "fixed", cents: R(1150) },
    image: "services/plumbing-geysers.png",
    wave: 1,
  },
  {
    handle: "geyser-element-thermostat",
    title: "Geyser element and thermostat replaced",
    category: "repairs",
    trade: "Plumbing and geysers",
    kind: "service",
    summary: "No hot water? The element and thermostat replaced on a standard electric geyser.",
    includes: ["Element and thermostat", "Drain and refill", "Electrical safety test"],
    price: { kind: "fixed", cents: R(1950) },
    image: "services/plumbing-geysers.png",
    wave: 1,
  },
  {
    handle: "geyser-valve-replacement",
    title: "Geyser valve replaced",
    category: "repairs",
    trade: "Plumbing and geysers",
    kind: "service",
    summary: "A leaking pressure-control, safety or vacuum valve replaced on your geyser.",
    includes: ["One valve, supplied", "Pressure test", "Before and after photos"],
    price: { kind: "fixed", cents: R(1450) },
    image: "services/plumbing-geysers.png",
    wave: 1,
  },
  {
    handle: "toilet-cistern-repair",
    title: "Running toilet fixed",
    category: "repairs",
    trade: "Plumbing and geysers",
    kind: "service",
    summary: "A cistern that runs, leaks or won't flush repaired with new internal parts.",
    includes: ["Inlet and outlet valve", "Seals", "Leak test"],
    price: { kind: "fixed", cents: R(850) },
    image: "services/plumbing-geysers.png",
    wave: 1,
  },
  {
    handle: "plug-point-repair",
    title: "Plug point fixed or added",
    category: "repairs",
    trade: "Electrical",
    kind: "service",
    summary:
      "A dead or damaged plug point replaced, or one new point added on an existing circuit.",
    includes: ["One double plug point", "Circuit test", "Certificate note if needed"],
    price: { kind: "fixed", cents: R(950) },
    image: "services/electrical.png",
    wave: 1,
  },
  {
    handle: "tripping-fault-finding",
    title: "Tripping power found and fixed",
    category: "repairs",
    trade: "Electrical",
    kind: "service",
    summary:
      "The earth leakage keeps tripping. We find the fault and fix it if it takes under an hour.",
    includes: ["Call-out and first hour", "Insulation test", "Written finding"],
    price: { kind: "fixed", cents: R(950) },
    image: "services/electrical.png",
    wave: 1,
  },
  {
    handle: "electrical-coc",
    title: "Electrical certificate of compliance",
    category: "repairs",
    trade: "Compliance certificates",
    kind: "service",
    summary: "The certificate a sale or new work needs, by a registered electrician.",
    includes: [
      "Full installation test",
      "Certificate issued if compliant",
      "Priced list of fixes if not",
    ],
    price: { kind: "from", cents: R(2950) },
    image: "services/compliance-certificates.png",
    wave: 1,
  },
  {
    handle: "electric-fence-certificate",
    title: "Electric fence certificate",
    category: "repairs",
    trade: "Compliance certificates",
    kind: "service",
    summary: "The electric fence system certificate required on transfer.",
    includes: [
      "Energiser and earth test",
      "Warning signs check",
      "Certificate issued if compliant",
    ],
    price: { kind: "fixed", cents: R(1650) },
    image: "services/compliance-certificates.png",
    wave: 1,
  },
  {
    handle: "gas-certificate",
    title: "Gas certificate of conformity",
    category: "repairs",
    trade: "Compliance certificates",
    kind: "service",
    summary: "A gas installation checked and certified by a registered gas installer.",
    includes: [
      "Leak and pressure test",
      "Placement and ventilation check",
      "Certificate issued if compliant",
    ],
    price: { kind: "fixed", cents: R(1350) },
    image: "services/compliance-certificates.png",
    wave: 1,
  },
  {
    handle: "handyman-hour",
    title: "Handyman, by the hour",
    category: "repairs",
    trade: "Handyman",
    kind: "service",
    summary:
      "Doors that stick, shelves, curtain rails, mounting and the small list you've been saving.",
    includes: ["One hour on site", "Basic fixings", "Further hours at the same rate"],
    price: { kind: "fixed", cents: R(450), unit: "an hour" },
    image: "services/handyman.png",
    wave: 1,
  },
  {
    handle: "door-lock-replaced",
    title: "Door lock replaced",
    category: "repairs",
    trade: "Handyman",
    kind: "service",
    summary: "A worn or lost-key lock replaced with a new cylinder or lockset.",
    includes: ["Standard lock, supplied", "Two keys", "Fitted and tested"],
    price: { kind: "fixed", cents: R(850) },
    image: "services/handyman.png",
    wave: 1,
  },
  {
    handle: "gutter-clean-inspect",
    title: "Gutters cleaned and inspected",
    category: "repairs",
    trade: "Roof, gutters and waterproofing",
    kind: "service",
    summary:
      "Gutters and downpipes cleared on a single-storey home, with a photo report of the roof edge.",
    includes: ["Gutters and downpipes cleared", "Joints checked", "Photo report"],
    price: { kind: "fixed", cents: R(1450) },
    image: "services/roof-gutters.png",
    wave: 1,
  },
  {
    handle: "roof-leak-inspection",
    title: "Roof leak found",
    category: "repairs",
    trade: "Roof, gutters and waterproofing",
    kind: "service",
    summary: "Water coming in? We find where, patch it if small, and quote if not.",
    includes: ["Roof and ceiling inspection", "Small patch repair", "Photo report and quote"],
    price: { kind: "fixed", cents: R(950) },
    image: "services/roof-gutters.png",
    wave: 1,
  },
  {
    handle: "gate-motor-service",
    title: "Gate motor serviced",
    category: "repairs",
    trade: "Gate and garage motors",
    kind: "service",
    summary: "Your gate motor cleaned, adjusted and tested, with the safety beams checked.",
    includes: ["Motor and rack service", "Battery test", "Safety beams checked"],
    price: { kind: "fixed", cents: R(750) },
    image: "services/gate-garage-motors.png",
    wave: 1,
  },
  {
    handle: "gate-motor-battery",
    title: "Gate or garage motor battery replaced",
    category: "repairs",
    trade: "Gate and garage motors",
    kind: "service",
    summary: "Gate dead in a power cut? A new backup battery fitted and the charger tested.",
    includes: ["12V 7Ah battery, supplied", "Charger test", "Old battery taken away"],
    price: { kind: "fixed", cents: R(950) },
    image: "services/gate-garage-motors.png",
    wave: 1,
  },
  {
    handle: "pool-pump-filter-service",
    title: "Pool pump and filter serviced",
    category: "repairs",
    trade: "Pool equipment",
    kind: "service",
    summary:
      "Pump, filter and valves serviced before summer, with a written state of the equipment.",
    includes: ["Pump and basket service", "Filter backwash and check", "Leak check"],
    price: { kind: "fixed", cents: R(950) },
    image: "services/pool-equipment.png",
    wave: 1,
  },
  {
    handle: "solar-health-check",
    title: "Solar clean and check",
    category: "repairs",
    trade: "Solar, inverters and batteries",
    kind: "service",
    summary:
      "Panels washed with purified water, the inverter and battery readings checked, and a written report on what the system is producing.",
    includes: [
      "Up to 12 panels (R 40 for each extra panel)",
      "Inverter and battery readings",
      "Written output report",
    ],
    price: { kind: "fixed", cents: R(650), unit: "up to 12 panels" },
    image: "services/solar.png",
    wave: 1,
  },
  {
    handle: "aircon-service",
    title: "Air conditioner serviced",
    category: "repairs",
    trade: "Air conditioning",
    kind: "service",
    summary: "One split unit cleaned and serviced inside and out, with gas pressure checked.",
    includes: ["Filters and coils cleaned", "Drain cleared", "Gas pressure check"],
    price: { kind: "fixed", cents: R(850), unit: "a unit" },
    image: "services/air-conditioning.png",
    wave: 1,
  },
  {
    handle: "irrigation-repair",
    title: "Irrigation repaired",
    category: "repairs",
    trade: "Water",
    kind: "service",
    summary: "Broken sprinklers, leaking lines or a controller that won't run, found and fixed.",
    includes: ["Call-out and first hour", "Up to three sprinkler heads", "Zone test"],
    price: { kind: "fixed", cents: R(750) },
    image: "services/water.png",
    wave: 1,
  },
  {
    handle: "appliance-diagnosis",
    title: "Appliance fault diagnosis",
    category: "repairs",
    trade: "Appliances",
    kind: "service",
    summary:
      "Oven, dishwasher, washing machine or fridge: the fault found, then a fixed quote to repair.",
    includes: ["Diagnosis on site", "Written repair quote", "Fee credited if you go ahead"],
    price: { kind: "fixed", cents: R(550) },
    image: "services/appliances.png",
    wave: 1,
  },
  {
    handle: "painting-quote",
    title: "Painting, inside or out",
    category: "repairs",
    trade: "Painting",
    kind: "info",
    summary: "A room, a wall or the whole outside, measured and quoted in writing.",
    includes: ["Site visit and measure", "Written quote", "Colour and HOA check"],
    price: { kind: "quote" },
    image: "services/painting.png",
    wave: 1,
  },

  // ── Service plans (prices PROPOSED) ───────────────────────────────────────────────────
  {
    handle: "gutter-plan",
    title: "Gutter plan",
    category: "plans",
    trade: "Roof, gutters and waterproofing",
    kind: "service",
    summary: "Gutters cleaned and inspected twice a year, before and after the rains.",
    includes: ["Two visits a year", "Photo report each visit"],
    price: { kind: "fixed", cents: R(2490), unit: "a year" },
    image: "services/roof-gutters.png",
    wave: 2,
  },
  {
    handle: "gate-garage-plan",
    title: "Gate and garage plan",
    category: "plans",
    trade: "Gate and garage motors",
    kind: "service",
    summary: "Motors serviced, battery and safety beams checked once a year.",
    includes: ["One visit a year", "Gate and garage motor"],
    price: { kind: "fixed", cents: R(1190), unit: "a year" },
    image: "services/gate-garage-motors.png",
    wave: 2,
  },
  {
    handle: "pool-plan",
    title: "Pool equipment plan",
    category: "plans",
    trade: "Pool equipment",
    kind: "service",
    summary: "Pump and filter serviced once a year, before summer.",
    includes: ["One visit a year", "Written equipment report"],
    price: { kind: "fixed", cents: R(890), unit: "a year" },
    image: "services/pool-equipment.png",
    wave: 2,
  },
  {
    handle: "solar-plan",
    title: "Solar plan",
    category: "plans",
    trade: "Solar, inverters and batteries",
    kind: "service",
    summary: "Panels cleaned and inverter and battery health checked twice a year.",
    includes: ["Two visits a year", "Health report each visit"],
    price: { kind: "fixed", cents: R(2590), unit: "a year" },
    image: "services/solar.png",
    wave: 2,
  },
  {
    handle: "aircon-plan",
    title: "Air conditioning plan",
    category: "plans",
    trade: "Air conditioning",
    kind: "service",
    summary: "Each unit serviced once a year.",
    includes: ["One visit a year", "Per unit"],
    price: { kind: "fixed", cents: R(790), unit: "a unit a year" },
    image: "services/air-conditioning.png",
    wave: 2,
  },
  {
    handle: "geyser-plan",
    title: "Geyser plan",
    category: "plans",
    trade: "Plumbing and geysers",
    kind: "service",
    summary: "Valves, thermostat and drip tray checked once a year, before they fail.",
    includes: ["One visit a year", "Photo report"],
    price: { kind: "fixed", cents: R(890), unit: "a year" },
    image: "services/plumbing-geysers.png",
    wave: 2,
  },

  // ── Membership (prices from the Services doc, sold yearly at launch) ─────────────────
  {
    handle: "home-care-membership",
    title: "Home Care membership",
    category: "membership",
    trade: "Membership",
    kind: "membership",
    summary: "For most households: a yearly home check, your home record and no booking fee.",
    includes: [
      "One home check a year",
      "Home record",
      "No booking fee on jobs",
      "6-month workmanship guarantee",
      "Priority booking",
      "Two workshop seats",
    ],
    price: { kind: "fixed", cents: R(1990), unit: "a year" },
    image: "home-exterior.png",
    wave: 1,
    lead: true,
  },
  {
    handle: "family-membership",
    title: "Family membership",
    category: "membership",
    trade: "Membership",
    kind: "membership",
    summary: "For homes with children under about twelve: everything in Home Care, plus safety.",
    includes: [
      "Everything in Home Care",
      "Child-safe home check every year",
      "Family emergency plan",
      "Home manual",
      "Six workshop seats, one Junior Fixers seat",
    ],
    price: { kind: "fixed", cents: R(3490), unit: "a year" },
    image: "services/child-safe.png",
    wave: 2,
  },
  {
    handle: "premium-membership",
    title: "Premium membership",
    category: "membership",
    trade: "Membership",
    kind: "membership",
    summary: "For owners who travel and larger homes: looked after without you thinking about it.",
    includes: [
      "Two home checks a year",
      "Any two service plans",
      "Same-day booking where possible",
      "Two weeks of holiday home watch",
      "Home manual",
    ],
    price: { kind: "fixed", cents: R(5990), unit: "a year" },
    image: "services/holiday-watch.png",
    wave: 2,
  },
  {
    handle: "landlord-plan",
    title: "Landlord plan",
    category: "membership",
    trade: "Membership",
    kind: "membership",
    summary:
      "The tenant reports faults, you approve and pay, and the home is inspected with photos at every move.",
    includes: [
      "Tenant fault reporting",
      "Owner approves every job",
      "Move-in and move-out photo inspection",
    ],
    price: { kind: "fixed", cents: R(2490), unit: "a year per home" },
    image: "services/move-in.png",
    wave: 2,
  },

  // ── Family and kids ──────────────────────────────────────────────────────────────────
  {
    handle: "child-safe-home-check",
    title: "Child-safe home check",
    category: "family",
    trade: "Home checks",
    kind: "service",
    summary:
      "A 60-minute walk-through against a written checklist, ending in a report with priced fixes.",
    includes: [
      "Pool barrier and gate beams",
      "Sockets, cupboards and medicines",
      "Stairs, windows and furniture that can tip",
      "Hot-water temperature",
      "Written report with priced fixes",
    ],
    price: { kind: "fixed", cents: R(650) },
    image: "services/child-safe.png",
    wave: 1,
    lead: true,
  },
  {
    handle: "child-safe-fit-out",
    title: "Child-safe fit-out",
    category: "family",
    trade: "Family fit-out",
    kind: "service",
    summary: "Everything the check found, installed: locks, covers, gates, stops and anchors.",
    includes: [
      "Cupboard and drawer locks",
      "Socket covers",
      "Stair gates and window stops",
      "Furniture anchors",
    ],
    price: { kind: "from", cents: R(1950) },
    image: "services/child-safe.png",
    wave: 1,
  },
  {
    handle: "study-corner",
    title: "Back-to-school study corner",
    category: "family",
    trade: "Family fit-out",
    kind: "service",
    summary: "A homework space built in a day: desk, shelving, a good light and plug points.",
    includes: ["Desk and two shelves", "Task light", "Plug and charging point", "Built in one day"],
    price: { kind: "from", cents: R(6950) },
    image: "services/study-corner.png",
    wave: 1,
    lead: true,
  },
  {
    handle: "play-equipment-check",
    title: "Play equipment yearly check",
    category: "family",
    trade: "Family fit-out",
    kind: "service",
    summary:
      "Jungle gyms, swings and trampolines: bolts, anchors and surfaces checked and tightened.",
    includes: ["Bolts and anchors", "Chains, ropes and nets", "Ground surface", "Written result"],
    price: { kind: "fixed", cents: R(450) },
    image: "services/play-equipment.png",
    wave: 2,
  },
  {
    handle: "pool-safety-package",
    title: "Pool safety net or fence",
    category: "family",
    trade: "Pool equipment",
    kind: "info",
    summary:
      "A net or fence from a specialist supplier, installed, with a yearly check. No barrier replaces adult supervision at the pool.",
    includes: ["Measure and quote", "Specialist install", "Yearly check"],
    price: { kind: "quote" },
    image: "services/holiday-watch.png",
    wave: 2,
  },
  {
    handle: "nursery-set-up",
    title: "Nursery set-up",
    category: "family",
    trade: "Family fit-out",
    kind: "info",
    summary:
      "For expecting parents: blinds, mounting, an air-conditioner service and the child-safe fit-out in one visit.",
    includes: [
      "Blackout blinds",
      "Shelves and mounting",
      "Air-conditioner service",
      "Child-safe fit-out",
    ],
    price: { kind: "quote" },
    image: "services/child-safe.png",
    wave: 2,
  },
  {
    handle: "family-emergency-plan",
    title: "Family emergency plan",
    category: "family",
    trade: "Home checks",
    kind: "service",
    summary:
      "Shut-offs labelled, an emergency card for the fridge and a 20-minute walk-through with the family.",
    includes: ["Water, power and gas shut-offs labelled", "Emergency card", "Family walk-through"],
    price: { kind: "fixed", cents: R(450) },
    image: "services/home-manual.png",
    wave: 2,
  },
  {
    handle: "junior-fixers",
    title: "Junior Fixers holiday half-day",
    category: "family",
    trade: "Education",
    kind: "event",
    summary:
      "Children of 8 to 14 learn safe basics from vetted tradespeople: hand tools, how a tap works, what to do when the power trips.",
    includes: [
      "Hand tools only",
      "Two screened adults at all times",
      "Signed parental consent",
      "HOA-approved venue",
    ],
    price: { kind: "fixed", cents: R(450), unit: "a child" },
    image: "services/junior-fixers.png",
    wave: 2,
  },

  // ── Learn your home ──────────────────────────────────────────────────────────────────
  {
    handle: "home-manual",
    title: "Your home manual",
    category: "learn",
    trade: "Home checks",
    kind: "service",
    summary:
      "A short guide to your house: where the mains and shut-offs are, how to open the gate in a power cut, and what is due for service when.",
    includes: [
      "Water, power and gas shut-offs",
      "Gate and garage by hand",
      "Service calendar",
      "Printed and digital copy",
    ],
    price: { kind: "fixed", cents: R(950) },
    image: "services/home-manual.png",
    wave: 1,
    lead: true,
  },
  {
    handle: "homeowner-workshop",
    title: "Homeowner workshop seat",
    category: "learn",
    trade: "Education",
    kind: "event",
    summary:
      "A monthly 60 to 90 minute session at the clubhouse. Explains and advises; never teaches electrical or gas work.",
    includes: ["One seat", "Notes to take home", "Free seats for members"],
    price: { kind: "fixed", cents: R(150), unit: "a seat" },
    image: "services/workshops.png",
    wave: 1,
    lead: true,
  },
  {
    handle: "home-staff-safety-training",
    title: "Home staff safety training",
    category: "learn",
    trade: "Education",
    kind: "event",
    summary:
      "A half-day for domestic workers, au pairs and gardeners: shut-offs, gas safety, leaks, power trips and fire. Safety awareness, not accredited first aid.",
    includes: ["Half-day session", "Certificate of attendance"],
    price: { kind: "fixed", cents: R(350), unit: "a person" },
    image: "services/workshops.png",
    wave: 2,
  },
  {
    handle: "how-to-videos",
    title: "How-to video library",
    category: "learn",
    trade: "Education",
    kind: "info",
    summary:
      "60-second videos on WhatsApp: reset a tripped switch, open the gate by hand, turn off the water.",
    includes: ["Free starter videos", "Full library for members"],
    price: { kind: "free" },
    image: "services/workshops.png",
    wave: 1,
  },

  // ── Packs (prices PROPOSED unless the doc gives one) ─────────────────────────────────
  {
    handle: "storm-ready-pack",
    title: "Storm-ready pack",
    category: "packs",
    trade: "Roof, gutters and waterproofing",
    kind: "service",
    summary:
      "Before the rains: gutters cleaned, roof inspected, surge protection checked, photo report.",
    includes: ["Gutters cleaned", "Roof inspection", "Surge protection check", "Photo report"],
    price: { kind: "fixed", cents: R(2450) },
    image: "services/roof-gutters.png",
    wave: 2,
  },
  {
    handle: "winter-ready-pack",
    title: "Winter-ready pack",
    category: "packs",
    trade: "Plumbing and geysers",
    kind: "service",
    summary:
      "Geyser check, gas heater check by a registered installer, and a damp and draught check.",
    includes: ["Geyser valves and thermostat", "Gas heater check", "Damp and draught check"],
    price: { kind: "fixed", cents: R(1950) },
    image: "services/plumbing-geysers.png",
    wave: 2,
  },
  {
    handle: "holiday-home-watch",
    title: "Holiday home watch",
    category: "packs",
    trade: "Home checks",
    kind: "service",
    summary:
      "A weekly visit while you're away: walk-through, geyser, pool and alarm, with a photo report.",
    includes: ["Weekly walk-through", "Geyser, pool and alarm checked", "Photo report on WhatsApp"],
    price: { kind: "fixed", cents: R(450), unit: "a week" },
    image: "services/holiday-watch.png",
    wave: 2,
  },
  {
    handle: "move-in-pack",
    title: "Move-in pack",
    category: "packs",
    trade: "Home checks",
    kind: "service",
    summary:
      "For buyers: snag list, locks changed, safety check, your home manual and a welcome visit.",
    includes: [
      "Snag list",
      "Locks changed",
      "Safety check",
      "Home manual",
      "45-minute welcome visit",
    ],
    price: { kind: "fixed", cents: R(4950) },
    image: "services/move-in.png",
    wave: 2,
  },
  {
    handle: "pre-sale-pack",
    title: "Pre-sale pack",
    category: "packs",
    trade: "Compliance certificates",
    kind: "service",
    summary: "Every certificate a transfer needs, minor repairs, on a fixed turnaround.",
    includes: [
      "Electrical, fence and gas certificates",
      "Minor compliance repairs",
      "Fixed turnaround",
    ],
    price: { kind: "from", cents: R(5450) },
    image: "services/compliance-certificates.png",
    wave: 2,
  },
  {
    handle: "home-report",
    title: "Home report for buyers",
    category: "packs",
    trade: "Home checks",
    kind: "service",
    summary:
      "Your home record as a report for buyers: equipment, ages, certificates and work done.",
    includes: ["Equipment and ages", "Certificates on file", "Work history with photos"],
    price: { kind: "fixed", cents: R(450) },
    image: "services/home-manual.png",
    wave: 2,
  },
  {
    handle: "power-health-check",
    title: "Power health check",
    category: "resilience",
    trade: "Solar, inverters and batteries",
    kind: "service",
    summary:
      "Inverter and battery test, panel clean, and a review of what your system can carry when the grid is down and how to cut time-of-use costs.",
    includes: ["Battery capacity test", "Panel clean", "Load review"],
    price: { kind: "fixed", cents: R(1650) },
    image: "services/solar.png",
    wave: 2,
  },
  {
    handle: "tenant-changeover-pack",
    title: "Tenant changeover pack",
    category: "packs",
    trade: "Handyman",
    kind: "service",
    summary: "Between tenants: inspection with photos, repairs and paint touch-ups.",
    includes: ["Photo inspection", "Small repairs", "Paint touch-ups"],
    price: { kind: "from", cents: R(2950) },
    image: "services/painting.png",
    wave: 2,
  },
  {
    handle: "ageing-in-place-assessment",
    title: "Ageing-in-place assessment",
    category: "packs",
    trade: "Home checks",
    kind: "service",
    summary:
      "An assessment, then grab rails, ramps, non-slip surfaces, brighter lighting and lever taps by quote.",
    includes: ["Home assessment", "Written priced plan", "Fit-out by quote"],
    price: { kind: "fixed", cents: R(650) },
    image: "services/ageing-in-place.png",
    wave: 3,
  },
  {
    handle: "water-security-pack",
    title: "Water security pack",
    category: "packs",
    trade: "Water",
    kind: "info",
    summary:
      "Leak test at the meter, filters changed, and an HOA-approved rainwater tank and pump serviced.",
    includes: ["Meter leak test", "Filters changed", "Approved tank and pump serviced"],
    price: { kind: "quote" },
    image: "services/water.png",
    wave: 2,
  },

  // ── Projects with architects ─────────────────────────────────────────────────────────
  {
    handle: "design-consult",
    title: "Design consult with an architect",
    category: "projects",
    trade: "Projects",
    kind: "service",
    summary:
      "A one-hour visit with an architect to scope your idea and what the HOA will allow. Credited against the project.",
    includes: ["One hour on site", "HOA constraints explained", "Fee credited if you go ahead"],
    price: { kind: "fixed", cents: R(1500) },
    image: "services/design-consult.png",
    wave: 3,
  },
  {
    handle: "standard-designs",
    title: "Standard designs: patio, garden office, solar carport",
    category: "projects",
    trade: "Projects",
    kind: "info",
    summary:
      "Pre-designed alterations that already fit the estate's design rules, so approval is faster and the price is known.",
    includes: ["Covered patio", "Garden office", "Carport with solar"],
    price: { kind: "quote" },
    image: "services/standard-designs.png",
    wave: 3,
  },
  {
    handle: "managed-alteration",
    title: "Managed alteration",
    category: "projects",
    trade: "Projects",
    kind: "info",
    summary:
      "One contract, a project manager, staged payments tied to inspected milestones and weekly photo updates.",
    includes: ["Plans and HOA approval handled", "Staged payments", "Weekly photo updates"],
    price: { kind: "quote" },
    image: "services/standard-designs.png",
    wave: 3,
  },

  // ── Added 9 Dec 2026 from the business model review. PROPOSED prices, like the repairs above:
  // the owner confirms them from contractor rate cards before launch.
  {
    handle: "assessment-visit",
    title: "Assessment visit for a quote",
    category: "projects",
    trade: "Home checks",
    kind: "service",
    summary:
      "For work that can't be priced from a photo: a visit, measurements and a written fixed quote. The fee comes off the job if you go ahead.",
    includes: ["Visit and measurements", "Written fixed quote", "Fee credited to the job"],
    price: { kind: "fixed", cents: R(450) },
    image: "services/handyman.png",
    wave: 1,
    noBookingFee: true,
  },
  {
    handle: "family-command-centre",
    title: "Family command centre",
    category: "family",
    trade: "Family fit-out",
    kind: "service",
    summary:
      "One place for the family's week: a calendar screen or board mounted where everyone passes, set up with school, sport and chores.",
    includes: [
      "Mounting and hidden cables",
      "Set up with the family's calendars",
      "Charging shelf and school-bag hooks",
    ],
    price: { kind: "from", cents: R(1450) },
    image: "services/move-in.png",
    photo: "services/family-calendar.png",
    wave: 1,
  },
  {
    handle: "growing-up-room-refresh",
    title: "Growing-up room refresh",
    category: "family",
    trade: "Family fit-out",
    kind: "service",
    summary:
      "Once a year the room catches up with the child: furniture re-anchored, lighting, storage and blinds changed for their age.",
    includes: [
      "Furniture re-anchored to the wall",
      "Lighting and blinds for sleep and study",
      "Storage moved to their height",
    ],
    price: { kind: "from", cents: R(2450) },
    image: "services/study-corner.png",
    wave: 2,
  },
  {
    handle: "rainwater-harvesting",
    title: "Rainwater harvesting, HOA-approved",
    category: "resilience",
    trade: "Water",
    kind: "info",
    summary:
      "Midstream's rules allow rainwater tanks with the HOA's written approval, screened from view; storing municipal water is not allowed. We prepare the application and drawings, then install once it is approved.",
    includes: [
      "HOA application and drawings",
      "Tank screened and concealed",
      "Pump and float switch fitted",
    ],
    price: { kind: "quote" },
    image: "services/water.png",
    wave: 1,
  },
  {
    handle: "water-backup-service",
    title: "Rainwater tank service",
    category: "resilience",
    trade: "Water",
    kind: "service",
    summary: "Your approved tank, inlet, pump and filter looked after once a year.",
    includes: ["Tank and inlet cleaned", "Pump and pressure checked", "Filter changed"],
    price: { kind: "fixed", cents: R(950), unit: "a year" },
    image: "services/water.png",
    wave: 1,
  },
  {
    handle: "smart-home-setup",
    title: "Smart home set-up",
    category: "resilience",
    trade: "Handyman",
    kind: "service",
    summary:
      "Cameras, smart plugs and Wi-Fi that reaches every room, installed, connected and explained to the whole family.",
    includes: [
      "Wi-Fi coverage checked room by room",
      "Devices mounted and connected",
      "Shown how to use them",
    ],
    price: { kind: "from", cents: R(1450) },
    image: "services/handyman.png",
    wave: 2,
  },
  // ── Added 9 Dec 2026 from the Midstream market research (solar, garage doors, bins, braai,
  // water filtration, lighting, kids). PROPOSED prices from local competitor rates; owner confirms.
  {
    handle: "cinema-glow",
    title: "Cinema Glow TV backlight",
    category: "lighting",
    trade: "Handyman",
    kind: "service",
    summary:
      "A light strip behind the TV that follows the picture, sized to your screen, with every cable hidden and the app set up on your phone.",
    includes: [
      "Govee-type kit for 55 to 65 inch TVs",
      "Cables concealed",
      "App and voice assistant set up",
    ],
    price: { kind: "fixed", cents: R(2450) },
    image: "services/move-in.png",
    photo: "services/tv-backlight.png",
    wave: 1,
  },
  {
    handle: "cinema-glow-pro",
    title: "Cinema Glow Pro",
    category: "lighting",
    trade: "Handyman",
    kind: "service",
    summary:
      "The brighter, smoother backlight for large screens, with matching light bars beside the TV.",
    includes: [
      "Pro kit for 55 to 85 inch TVs",
      "Two light bars",
      "Cables concealed and app set up",
    ],
    price: { kind: "fixed", cents: R(3650) },
    image: "services/move-in.png",
    photo: "services/tv-backlight.png",
    wave: 1,
  },
  {
    handle: "cabinet-light-strip",
    title: "Under-cabinet and cove lighting",
    category: "lighting",
    trade: "Electrical",
    kind: "service",
    summary:
      "Warm LED strips under kitchen cabinets or in a ceiling cove, wired to a switch, with the compliance certificate.",
    includes: ["LED strip and driver", "Wired to a switch", "Electrical compliance certificate"],
    price: { kind: "from", cents: R(1800), unit: "a run" },
    image: "film-5-done.png",
    wave: 1,
  },
  {
    handle: "led-retrofit",
    title: "Six old lights swapped for LED",
    category: "lighting",
    trade: "Electrical",
    kind: "service",
    summary:
      "Fluorescent tubes and old downlights replaced with LED fittings, which use less electricity.",
    includes: ["Six LED fittings supplied", "Old fittings removed", "Extra fittings R 350 each"],
    price: { kind: "fixed", cents: R(2100), unit: "for six fittings" },
    image: "services/electrical.png",
    wave: 1,
  },
  {
    handle: "security-light",
    title: "Motion security light",
    category: "lighting",
    trade: "Electrical",
    kind: "service",
    summary:
      "A motion-sensor LED light at a gate, garage or dark corner, wired in with the compliance certificate.",
    includes: [
      "LED motion light supplied",
      "Wired and aimed away from neighbours (a deterrent, not an alarm system)",
      "Electrical compliance certificate",
    ],
    price: { kind: "fixed", cents: R(1450), unit: "a point" },
    image: "home-exterior.png",
    wave: 1,
  },
  {
    handle: "garden-glow",
    title: "Garden Glow lighting",
    category: "lighting",
    trade: "Electrical",
    kind: "service",
    summary:
      "Six path or garden lights that make the garden usable after dark, low-voltage or solar where possible and within the HOA's rules.",
    includes: [
      "Six garden or path lights",
      "Low-voltage or solar where possible",
      "Placed to avoid light spill onto neighbours",
    ],
    price: { kind: "from", cents: R(6500) },
    image: "services/standard-designs.png",
    photo: "services/garden-lights.png",
    wave: 2,
  },
  {
    handle: "homework-corner",
    title: "Homework Corner",
    category: "family",
    trade: "Family fit-out",
    kind: "service",
    summary:
      "A calm place for homework: an eye-care desk lamp, a small backup unit for the router during short outages, tidy cables and a shelf or pegboard.",
    includes: [
      "Eye-care LED desk lamp",
      "Router backup unit set up (short outages)",
      "Cables tidied, shelf or pegboard fitted",
    ],
    price: { kind: "fixed", cents: R(2950) },
    image: "services/study-corner.png",
    wave: 1,
  },
  {
    handle: "water-filter-under-sink",
    title: "Drinking water filter, under the sink",
    category: "resilience",
    trade: "Plumbing and geysers",
    kind: "service",
    summary:
      "Filtered drinking water from the kitchen tap. The filter reduces sediment, chlorine taste and odour; it does not make unsafe water safe to drink.",
    includes: ["Under-sink filter supplied", "Fitted and leak-tested", "First cartridges included"],
    price: { kind: "fixed", cents: R(3950) },
    image: "film-5-done.png",
    wave: 1,
  },
  {
    handle: "water-filter-whole-house",
    title: "Whole-house water filter",
    category: "resilience",
    trade: "Plumbing and geysers",
    kind: "service",
    summary:
      "A three-stage filter where the water enters the house, to catch sediment stirred up by outages and pressure changes before it reaches taps and appliances.",
    includes: [
      "Three-stage filter and bypass valve",
      "Fitted on the main line",
      "Housing screened where the HOA requires it",
    ],
    price: { kind: "fixed", cents: R(6950) },
    image: "services/plumbing-geysers.png",
    wave: 1,
  },
  {
    handle: "smart-geyser-controller",
    title: "Smart geyser controller",
    category: "resilience",
    trade: "Electrical",
    kind: "service",
    summary:
      "Heat the geyser when power is cheapest and control it from your phone. Worth most on time-of-use rates.",
    includes: [
      "Smart controller supplied",
      "Installed by a registered electrician",
      "Electrical compliance certificate",
    ],
    price: { kind: "from", cents: R(2950) },
    image: "services/plumbing-geysers.png",
    wave: 2,
  },
  {
    handle: "tank-clean",
    title: "Water tank clean",
    category: "resilience",
    trade: "Cleaning",
    kind: "service",
    summary:
      "An existing tank drained, scrubbed, disinfected and refilled, with the inlet screen cleaned.",
    includes: ["Drained and scrubbed", "Disinfected and rinsed", "Inlet screen cleaned"],
    price: { kind: "fixed", cents: R(850) },
    image: "services/water.png",
    wave: 2,
  },
  {
    handle: "generator-permit-service",
    title: "Generator service and MES permit",
    category: "resilience",
    trade: "Electrical",
    kind: "info",
    summary: "Your standby generator serviced, and the MES permit and inspection handled.",
    includes: ["Generator service", "MES permit paperwork", "Inspection arranged"],
    price: { kind: "quote" },
    image: "services/electrical.png",
    wave: 3,
  },
  {
    handle: "solar-install-partner",
    title: "Solar and battery installs",
    category: "resilience",
    trade: "Solar, inverters and batteries",
    kind: "info",
    summary:
      "New solar and battery systems through our MES-registered installation partner, with the HOA and MES approvals handled.",
    includes: [
      "HOA approval and MES registration",
      "Panels flush and colour-matched as the rules require",
      "Cleaning and checks by us afterwards",
    ],
    price: { kind: "quote" },
    image: "services/solar.png",
    wave: 2,
  },
  {
    handle: "garage-door-tune-up",
    title: "Garage door tune-up",
    category: "outdoor",
    trade: "Gate and garage motors",
    kind: "service",
    summary:
      "For a door that sticks, grinds or stops halfway: lubricated, tensioned, rollers checked and the safety reverse tested.",
    includes: ["Lubrication and tensioning", "Rollers and hinges checked", "Safety reverse test"],
    price: { kind: "fixed", cents: R(750) },
    image: "step-2-arrive.png",
    photo: "services/garage-door.png",
    wave: 1,
  },
  {
    handle: "garage-door-rollers",
    title: "Garage door rollers replaced",
    category: "outdoor",
    trade: "Gate and garage motors",
    kind: "service",
    summary: "Worn rollers replaced so the door runs smoothly and quietly again.",
    includes: ["Set of rollers supplied", "Fitted and aligned", "Door tuned after"],
    price: { kind: "fixed", cents: R(1250) },
    image: "step-2-arrive.png",
    photo: "services/garage-door.png",
    wave: 1,
  },
  {
    handle: "garage-door-springs",
    title: "Garage door springs replaced",
    category: "outdoor",
    trade: "Gate and garage motors",
    kind: "service",
    summary: "A broken or tired spring pair replaced and the door balanced.",
    includes: ["Spring pair supplied", "Fitted and tensioned", "Balance and safety test"],
    price: { kind: "fixed", cents: R(1950) },
    image: "step-2-arrive.png",
    photo: "services/garage-door.png",
    wave: 1,
  },
  {
    handle: "garage-motor-replace",
    title: "Garage motor supplied and fitted",
    category: "outdoor",
    trade: "Gate and garage motors",
    kind: "info",
    summary:
      "A new garage door motor, such as the Centurion models common in Midstream, supplied and fitted.",
    includes: ["Motor and remotes", "Fitted to your door", "Old motor removed"],
    price: { kind: "quote" },
    image: "services/gate-garage-motors.png",
    wave: 1,
  },
  {
    handle: "bin-sanitise",
    title: "Wheelie bin deep clean",
    category: "outdoor",
    trade: "Cleaning",
    kind: "service",
    summary:
      "Your bin washed, disinfected and deodorised on collection day, with our own water and the dirty water taken away.",
    includes: ["Washed with our own water", "Disinfected and deodorised", "Runoff captured"],
    price: { kind: "fixed", cents: R(150), unit: "a bin" },
    image: "home-exterior.png",
    photo: "services/bin-clean.png",
    wave: 1,
    noBookingFee: true,
  },
  {
    handle: "braai-revive",
    title: "Braai revive",
    category: "outdoor",
    trade: "Painting",
    kind: "service",
    summary:
      "A tired built-in braai cleaned back to the brick and steel, with two coats of heat-resistant paint and the grids cleaned.",
    includes: [
      "Degreased and wire-brushed",
      "Two coats of heat-resistant paint",
      "Grid and grate cleaned, curing instructions left with you",
    ],
    price: { kind: "fixed", cents: R(795) },
    image: "services/standard-designs.png",
    photo: "services/braai.png",
    wave: 1,
  },
  {
    handle: "braai-restore",
    title: "Braai restore",
    category: "outdoor",
    trade: "Painting",
    kind: "service",
    summary:
      "The full braai restoration: firebox re-cemented, chimney cap seen to, then cleaned and painted.",
    includes: ["Firebox re-cemented", "Chimney cap checked or replaced", "Cleaned and painted"],
    price: { kind: "from", cents: R(1450) },
    image: "services/standard-designs.png",
    photo: "services/braai.png",
    wave: 2,
  },
  {
    handle: "roof-clean",
    title: "Roof wash",
    category: "outdoor",
    trade: "Cleaning",
    kind: "service",
    summary:
      "Tiles washed of moss and grime, gutters cleared, and an eye kept open for cracked tiles.",
    includes: ["Roof washed", "Gutters cleared", "Cracked tiles reported with photos"],
    price: { kind: "from", cents: R(1450) },
    image: "services/roof-gutters.png",
    wave: 2,
  },
  {
    handle: "garage-door-plan",
    title: "Garage door plan",
    category: "plans",
    trade: "Gate and garage motors",
    kind: "service",
    summary: "Your garage doors tuned once a year, before they start sticking.",
    includes: ["One tune-up a year", "All doors at the home", "Photo report"],
    price: { kind: "fixed", cents: R(650), unit: "a year" },
    image: "step-2-arrive.png",
    photo: "services/garage-door.png",
    wave: 1,
  },
  {
    handle: "bin-plan",
    title: "Bin sanitising plan",
    category: "plans",
    trade: "Cleaning",
    kind: "service",
    summary: "One bin washed and disinfected every month on collection day.",
    includes: ["Twelve cleans a year", "One bin", "Extra bins R 80 a clean"],
    price: { kind: "fixed", cents: R(1440), unit: "a year" },
    image: "home-exterior.png",
    photo: "services/bin-clean.png",
    wave: 1,
  },
  {
    handle: "bin-plan-fortnightly",
    title: "Bin sanitising plan, fortnightly",
    category: "plans",
    trade: "Cleaning",
    kind: "service",
    summary:
      "One bin washed and disinfected every second collection day, to keep smells and flies down.",
    includes: ["Twenty-four cleans a year", "One bin", "Extra bins R 80 a clean"],
    price: { kind: "fixed", cents: R(2280), unit: "a year" },
    image: "home-exterior.png",
    photo: "services/bin-clean.png",
    wave: 1,
  },
  {
    handle: "filter-cartridge-plan",
    title: "Water filter plan",
    category: "plans",
    trade: "Plumbing and geysers",
    kind: "service",
    summary: "Filter cartridges changed every year before they clog, and the housing cleaned.",
    includes: ["Cartridges supplied and changed", "Housing cleaned", "Leak test"],
    price: { kind: "fixed", cents: R(1150), unit: "a year" },
    image: "services/water.png",
    wave: 1,
  },
  {
    handle: "solar-clean-plan",
    title: "Solar clean plan",
    category: "plans",
    trade: "Solar, inverters and batteries",
    kind: "service",
    summary: "Panels cleaned and the system checked twice a year, before summer and before winter.",
    includes: ["Two clean-and-checks a year", "Up to 12 panels", "Written output report"],
    price: { kind: "fixed", cents: R(1190), unit: "a year" },
    image: "services/solar.png",
    wave: 1,
  },
  {
    handle: "estate-ready-plan",
    title: "Estate Ready plan",
    category: "plans",
    trade: "Home checks",
    kind: "service",
    summary:
      "The outside of the house looked after all year: solar cleaned twice, the garage door tuned and a bin sanitised every second week.",
    includes: ["Two solar clean-and-checks", "Garage door tune-up", "Fortnightly bin sanitising"],
    price: { kind: "fixed", cents: R(3690), unit: "a year" },
    image: "home-exterior.png",
    wave: 1,
  },
  {
    handle: "retirement-handyman-plan",
    title: "Retirement village handyman plan",
    category: "plans",
    trade: "Handyman",
    kind: "info",
    summary:
      "For Retire@Midstream and other retirement villages: a vetted, gate-registered handyman on a set day each month.",
    includes: ["Set monthly visit", "Small jobs and checks", "Same person each time"],
    price: { kind: "quote" },
    image: "services/ageing-in-place.png",
    wave: 2,
  },
];

export function offerByHandle(handle: string): Offer | undefined {
  return offers.find((o) => o.handle === handle);
}

export function offersIn(category: CategoryKey): Offer[] {
  return offers.filter((o) => o.category === category);
}

/** Products that can be bought on the Shopify checkout. */
export function isBuyable(o: Offer): boolean {
  return (
    (o.kind === "service" || o.kind === "membership" || o.kind === "event") &&
    (o.price.kind === "fixed" || o.price.kind === "from")
  );
}

/**
 * The booking fee added to every job booked by a non-member (business model review, 9 Dec 2026).
 * Members pay none: a members-only Shopify discount takes it off at checkout. PROPOSED amount.
 * It is its own Shopify product tagged `fee`, so the paid-order webhook never makes a job from it.
 */
export const bookingFee = { handle: "booking-fee", title: "Booking fee", cents: R(99) } as const;

/** Jobs that carry the booking fee: bookable one-off services, not plans, packs of plans or seats. */
export function takesBookingFee(o: Offer): boolean {
  return o.kind === "service" && isBuyable(o) && o.category !== "plans" && !o.noBookingFee;
}

/** "R 1 450", "From R 1 950", "R 450 a week", "Quote", "Free". */
export function priceLabel(p: Price): string {
  if (p.kind === "quote") return "Quote";
  if (p.kind === "free") return "Free";
  const whole = String(Math.round(p.cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const base = `R ${whole}`;
  const withUnit = p.unit ? `${base} ${p.unit}` : base;
  return p.kind === "from" ? `From ${withUnit}` : withUnit;
}

/** The six to sell first, in the Services doc's order. */
export const leadHandles = [
  "gate-motor-service",
  "home-care-membership",
  "child-safe-home-check",
  "study-corner",
  "home-manual",
  "homeowner-workshop",
] as const;
