// ─────────────────────────────────────────────────────────────────────────────
//  EVERYTHING YOU NEED TO EDIT IS IN THIS FILE.
//
//  Any text that starts with ✎ is a placeholder. The site shows it with a dashed
//  gold outline so you can spot it. Replace the whole string (including the ✎)
//  with your real details and the outline disappears.
// ─────────────────────────────────────────────────────────────────────────────

export const PROFILE = {
  name: "✎ Your Name",            // shown top-left, in the list view and on the laptop
  firstName: "✎ Your Name",       // used in "Hi, I'm ___."
  role: "Engineering with Business · City, University of London",
  eyebrow: "London · Engineering with Business",
  tagline:
    "Third-year engineering and business student. I've supervised a premium store in Kensington, managed a gym for three years and advised clients for a shipping office in Dubai. I also fight amateur MMA.",
  location: "London, UK",
  email: "✎ you@example.com",
  phone: "✎ Your number",
  linkedin: "",                   // optional: paste your full LinkedIn URL, or leave "" to hide it
  cv: "cv/CV.pdf",                // replace cv/CV.pdf with your final CV (keep the same file name)
  languages: "✎ Add languages",
  certifications: "✎ Add relevant certifications",
  fightPhoto: "",                 // optional: put a photo in photos/ and write e.g. "photos/fight.jpg"
};

export const SKILLS = [
  "Team leadership & supervision",
  "Customer relationship management",
  "Retail operations",
  "Client advisory",
  "Communication",
  "Problem-solving",
  "Business awareness",
  "Time management",
];

// Each station is one part of your CV and one corner of the room.
// Don't rename the keys (desk, study, ...) — they link the text to the 3D objects.
export const STATIONS = {
  desk: {
    nav: "Desk",
    eyebrow: "About · London",
    title: "About me",
    text: [
      "I'm a third-year Engineering with Business student at City, University of London, with hands-on experience across gym management, premium retail supervision and client advisory work in Dubai.",
      "I bring a blend of commercial awareness, customer service, team leadership and operational experience. As an amateur MMA fighter I know what commitment, resilience and discipline take.",
      "I'm looking for opportunities to apply technical and business knowledge in a dynamic professional environment.",
    ],
    stats: [
      { n: "3 yrs", l: "Gym management" },
      { n: "1.5 yrs", l: "Premium retail" },
      { n: "2", l: "Countries worked in" },
    ],
  },

  study: {
    nav: "Study",
    eyebrow: "Education · City, University of London",
    title: "BEng Engineering with Business",
    meta: ["City, University of London", "Third year", "✎ Expected graduation year"],
    text: [
      "An engineering degree with a business core: the technical side of how things are designed and built, alongside how organisations make money, manage projects and make decisions.",
    ],
    listTitle: "Modules & projects",
    list: ["✎ Add a module or project", "✎ Add a module or project", "✎ Add a module or project"],
  },

  dubai: {
    nav: "Dubai Desk",
    eyebrow: "Client advisory · Dubai, UAE",
    title: "Client Advisor",
    meta: ["Shipping office, Dubai, UAE", "✎ Add your dates"],
    bullets: [
      "Assisted clients with shipping-related enquiries and service information.",
      "Communicated with customers to understand their requirements and support the coordination of requests.",
      "Gained experience in client relations and service delivery within an international business setting.",
    ],
  },

  store: {
    nav: "Shop Floor",
    eyebrow: "Premium retail · Kensington",
    title: "Store Expert & Supervisor",
    meta: ["IQOS, Kensington, London", "1 year 6 months"],
    bullets: [
      "Provided tailored product guidance and a high standard of customer service in a premium retail environment.",
      "Supported daily store operations, customer enquiries and the delivery of a consistent in-store experience.",
      "Took on supervisory responsibilities, coordinating store activities and supporting colleagues.",
    ],
  },

  gym: {
    nav: "Gym",
    eyebrow: "Operations · 3 years",
    title: "Gym Manager",
    meta: ["✎ Gym name", "3 years"],
    bullets: [
      "Managed day-to-day gym operations, with a focus on customer experience and smooth service delivery.",
      "Handled member enquiries and kept the training environment organised and welcoming.",
      "Developed practical leadership, problem-solving and operational management skills.",
    ],
  },

  fight: {
    nav: "Fight Corner",
    eyebrow: "Mixed martial arts · Amateur",
    title: "Amateur MMA fighter",
    meta: ["✎ Club or gym you train at (optional)"],
    text: [
      "Competitive training and participation in mixed martial arts. It takes discipline, resilience and consistency, and it has taught me to perform under pressure.",
    ],
  },
};

// The order of the stations in the bottom bar and for the ← → keys.
export const ORDER = ["desk", "study", "dubai", "store", "gym", "fight"];

// "Start the tour": four highlights.
export const TOUR = [
  {
    station: "desk",
    title: "Start at the desk",
    text: "Third-year Engineering with Business at City, University of London. My CV is on the desk, and you can download it any time.",
  },
  {
    station: "store",
    title: "Run the shop floor",
    text: "I supervised a premium store in Kensington. Customers are walking in: hit Rush hour, then open a second till before the queue backs up.",
  },
  {
    station: "gym",
    title: "Somebody didn't rerack",
    text: "Three years managing a gym. Click two dumbbells to swap them and put the rack back in order, lightest to heaviest.",
  },
  {
    station: "fight",
    title: "Hit the bag",
    text: "Amateur MMA: discipline, resilience and performance under pressure. Click or tap the bag to throw strikes. A round lasts 30 seconds.",
  },
];

// The client role-play at the Dubai Desk. Three enquiries, one best reply each.
export const ENQUIRIES = [
  {
    from: "Client · importer",
    q: "My container was due yesterday and the tracking hasn't moved. What's going on?",
    options: [
      { t: "Delays happen this time of year. It should turn up soon.", ok: false },
      { t: "Let me check the vessel and the port now. I'll call you back within the hour with what happened and a new arrival date.", ok: true },
      { t: "You'll need to contact the shipping line about that.", ok: false },
    ],
    why: "Own the problem, give a concrete next step and a time. The client leaves the call knowing exactly when they'll hear back.",
  },
  {
    from: "Client · first-time exporter",
    q: "I'm sending machinery parts to the UK for the first time. What paperwork do I need?",
    options: [
      { t: "Just the invoice is fine.", ok: false },
      { t: "It depends, every shipment is different.", ok: false },
      { t: "I'll send you a checklist: commercial invoice, packing list and bill of lading, plus any certificates your goods need. Shall we go through it together?", ok: true },
    ],
    why: "Understand the requirement, then make it easy: a clear list, and an offer to walk through it so nothing gets held at customs.",
  },
  {
    from: "Client · repeat customer",
    q: "Your quote is higher than another company's. Can you do better?",
    options: [
      { t: "Let's compare like for like: transit time, insurance and what's included at each end. If you don't need something, I can take it out.", ok: true },
      { t: "Our prices are fixed, sorry.", ok: false },
      { t: "Then you should probably go with them.", ok: false },
    ],
    why: "Keep the relationship and the conversation open. Comparing what's actually included usually explains the gap, or finds a saving.",
  },
];
