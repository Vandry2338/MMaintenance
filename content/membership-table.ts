/** The tier comparison, as given in the Services doc ("Membership plans"). */
export const tierColumns = ["Home Care", "Family", "Premium"] as const;

export const tierRows: { label: string; values: [string, string, string] }[] = [
  { label: "Price a year (two months free)", values: ["R 1 990", "R 3 490", "R 5 990"] },
  { label: "Annual home check", values: ["1", "1", "2"] },
  { label: "Home record", values: ["Yes", "Yes", "Yes"] },
  { label: "Service fee on jobs", values: ["None", "None", "None"] },
  { label: "Workmanship guarantee", values: ["6 months", "6 months", "12 months"] },
  { label: "Booking", values: ["Priority", "Priority", "Same day where possible"] },
  { label: "Child-safe home check", values: ["—", "Once a year", "Once a year"] },
  { label: "Family emergency plan", values: ["—", "Included", "Included"] },
  {
    label: "Workshop seats a year",
    values: ["2", "6, incl. one Junior Fixers", "Unlimited adult, two junior"],
  },
  { label: "Service plans included", values: ["—", "—", "Any two"] },
  { label: "Holiday home watch", values: ["—", "—", "Two weeks a year"] },
  { label: "Home manual", values: ["Paid extra", "Included", "Included"] },
];

export const membershipFaq = [
  {
    q: "Why yearly and not monthly?",
    a: "At launch membership is paid once a year on the secure checkout, which works out two months cheaper than monthly. Monthly billing comes later.",
  },
  {
    q: "What is the home check?",
    a: "A walk-through of the house with a written report: what is fine, what needs attention, and a fixed price for each fix. Nothing is sold on the day.",
  },
  {
    q: "What is the home record?",
    a: "Every job on your home, with dates, who did it, before and after photos and when the guarantee ends. It has its own private link and goes with the house if you sell.",
  },
  {
    q: "I rent out my home. Which plan?",
    a: "The landlord plan: your tenant reports faults, you approve and pay, and the home is inspected with photos when a tenant moves in and out.",
  },
];
