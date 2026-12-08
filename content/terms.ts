/**
 * Customer terms and the contractor agreement, in plain language (business model review,
 * 9 Dec 2026). Written to fit the Consumer Protection Act (s15 estimates, s17 cancellations,
 * s49 notice of risky terms, s57 repair warranty), ECTA s44 cooling-off and POPIA.
 *
 * DRAFT FOR ATTORNEY REVIEW: a South African attorney must check both before launch.
 * Amounts marked PROPOSED are the owner's to confirm.
 */

export type TermsSection = { title: string; body: string[] };

/** Shown beside the Book button. The resident ticks a box to agree before paying (CPA s49). */
export const checkoutTerms = {
  title: "Before you book",
  points: [
    "You pay the full price now. We hold it and pay the contractor only after you sign off.",
    "The price covers what is listed above. Anything extra is quoted, and you pay before the extra work starts.",
    "A R 99 booking fee is added to each job. Members pay no booking fee.",
    "Cancel more than 24 hours before the visit for a full refund. Later than that, we keep R 350 to cover the contractor's trip.",
    "By booking, you ask us to start within the 7-day cooling-off period for online purchases.",
    "Every job carries a 3-month workmanship guarantee, 6 months for members. Misuse and normal wear and tear are not covered.",
  ],
  agree: "I have read these points and the full terms, and I agree to them.",
  termsLink: "Read the full terms",
} as const;

/** The same box on a membership page. */
export const membershipCheckoutPoints = [
  "You pay for the year now, on the secure checkout.",
  "Cancel within 7 days of buying for a full refund, less any work already done under the membership.",
  "Members pay no booking fee on jobs and get a 6-month workmanship guarantee on every job.",
] as const;

export const customerTerms: { title: string; updated: string; intro: string; sections: TermsSection[] } = {
  title: "Terms for residents",
  updated: "9 December 2026",
  intro:
    "These are the terms for every job, membership and workshop you book with Estate Home Care. They are written to be read. If anything is unclear, WhatsApp us before you book.",
  sections: [
    {
      title: "Who you are dealing with",
      body: [
        "You buy every job from Estate Home Care. The contractor who does the work is our subcontractor, checked and paid by us. You never pay a contractor, and you never have to negotiate with one.",
      ],
    },
    {
      title: "Paying",
      body: [
        "You pay the full price on our secure checkout when you book. We hold the money and pay the contractor only after you sign off the work, or 48 hours after the work is marked complete if you have not told us about a problem.",
        "A booking fee of R 99 is added to each job. Members pay no booking fee.",
        "Bigger projects are paid in two parts: a 50% deposit to book, and the balance before the final day on site. Nothing is ever paid after the work.",
      ],
    },
    {
      title: "What the price covers",
      body: [
        "Each fixed price covers what is listed on the service page, including the call-out. That list is our written estimate, and we will not charge more than it without your agreement.",
        "If the contractor finds more work, we send you a quote. The extra work starts only after you approve and pay it. If you decline, the job ends with what was booked.",
      ],
    },
    {
      title: "Assessment visits",
      body: [
        "Some work cannot be priced from a photo. An assessment visit is a paid visit to measure and quote; we tell you the fee before you book. If you go ahead with the quoted work, the fee comes off the price.",
      ],
    },
    {
      title: "Cancelling",
      body: [
        "Cancel more than 24 hours before the visit and we refund you in full. Cancel within 24 hours, or if the contractor cannot get access on the day, we keep R 350 to cover the contractor's trip and refund the rest.",
        "We charge nothing if you cannot keep the booking because the person it was for has died or is in hospital.",
        "Online purchases have a 7-day cooling-off period. By booking a visit inside those 7 days, you ask us to start before it ends; you can still cancel under the rules above. A membership can be cancelled within 7 days of buying it for a full refund, less any work already done under it.",
      ],
    },
    {
      title: "Our guarantee",
      body: [
        "Every job carries a workmanship guarantee on the parts we fit and the labour: 3 months, or 6 months if you are a member when the job is signed off. If the same fault comes back in that time, the same contractor returns at no cost to you.",
        "The guarantee does not cover misuse, damage by others, or normal wear and tear.",
      ],
    },
    {
      title: "If something is wrong",
      body: [
        "Tell us before you sign off, with photos, on your job link. We hold the contractor's payment and decide within 2 working days: a free return visit, a part refund or a full refund.",
        "You deal only with us. Please don't settle problems directly with the contractor.",
      ],
    },
    {
      title: "Damage and responsibility",
      body: [
        "We are responsible for damage our contractors cause while working in your home, and for work that is not done properly. We are not responsible for faults that were already there and that you did not ask us to fix, or for damage caused after the job by misuse.",
        "Nothing in these terms takes away your rights under the Consumer Protection Act.",
      ],
    },
    {
      title: "Your information",
      body: [
        "We keep your name, contact details, address, access notes and job photos to run your jobs and your home record. Photos are stored privately and shown only to you, our staff and the contractor on that job. We never sell your information. Ask us at any time to see or delete what we hold.",
      ],
    },
    {
      title: "Contractors working directly",
      body: [
        "Our contractors agree not to take work directly from homes we introduce them to. If one offers, please tell us. A job done outside Estate Home Care has no guarantee, no home record and no one to sort out problems.",
      ],
    },
  ],
};

export const contractorAgreement: { title: string; updated: string; intro: string; sections: TermsSection[] } = {
  title: "Contractor agreement",
  updated: "9 December 2026",
  intro:
    "This is the agreement between Estate Home Care and every contractor business on the platform. You accept it when you apply, and again in the contractor app before your first job.",
  sections: [
    {
      title: "Your status",
      body: [
        "You work as an independent contractor business, not as our employee. You decide which jobs to accept. You are responsible for your own staff, tools, tax and insurance.",
      ],
    },
    {
      title: "What you keep current",
      body: [
        "Public liability insurance, registration for your trade where one applies, and a gate registration at the estate for each technician you send. The platform will not offer you a job, or let staff assign one, while any of these has expired.",
      ],
    },
    {
      title: "On every job",
      body: [
        "Accept or decline in the app, check in on arrival, take before photos, do the work listed and take after photos before marking it complete.",
        "Do only the work that was booked. If you find more, tell us in the app: we quote the resident, and the extra work starts only after they pay.",
        "Your technician wears an Estate Home Care ID. Leave no business cards, stickers or contact details at the home.",
      ],
    },
    {
      title: "The resident is our customer",
      body: [
        "All contact with the resident goes through Estate Home Care. You never discuss price, extras, payment or complaints with them. If a resident raises any of these, refer them to us.",
      ],
    },
    {
      title: "Getting paid",
      body: [
        "You are paid once a week for every job signed off that week: the job price less our commission, shown on each job in your earnings before you are paid. A guarantee return visit is not paid again.",
      ],
    },
    {
      title: "Problems and rework",
      body: [
        "When a resident reports a problem, your payment for that job is held and we ask for your side in the app. Staff decide within 2 working days. If the work was at fault, you return at no charge; if we refund the resident because of your work, the refund comes off your payment.",
        "Two upheld problems in three months lead to a review. Three lead to removal from the platform.",
      ],
    },
    {
      title: "Not working directly with our residents",
      body: [
        "For 12 months after your last job at a home we introduced you to, you will not do work for that home except through Estate Home Care, and you will not offer to.",
        "If you do, you will pay us the commission we would have earned on that work. This protects the cost of finding, checking and booking the work for you, and lasts no longer than needed for that.",
      ],
    },
    {
      title: "Residents' information",
      body: [
        "You may use what you see and hear in a home only to do the job. Do not keep, copy or share residents' details or photos outside the app.",
      ],
    },
    {
      title: "Ending the agreement",
      body: [
        "Either side can end this agreement with 14 days' notice. Jobs already accepted are finished and paid as normal. The section on not working directly with our residents continues for its 12 months.",
      ],
    },
  ],
};
