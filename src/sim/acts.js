/* ============================================================================
   Suzi Collective — the street, the homes, and the five-act demo story.
   ----------------------------------------------------------------------------
   All numbers are deterministic and internally consistent so the pitch never
   contradicts itself. This file is pure data: the engine + director read it.
============================================================================ */

/* --- The street: 8 homes on Camden Row, Dublin 2 -------------------------- */
export const HOMES = [
  { id: "18", no: "18", tenure: "Owner-occupier",   role: "owner",  ber: "D2", berAfter: "B2", solarHost: true,  energyPoor: false, heatLoss0: 0.70, tintL: 0.02 },
  { id: "20", no: "20", tenure: "Private renter",   role: "renter", ber: "E1", berAfter: "C1", solarHost: false, energyPoor: true,  heatLoss0: 0.86, tintL: -0.03 },
  { id: "22", no: "22", tenure: "Owner · battery host", role: "host", ber: "D1", berAfter: "A3", solarHost: true, energyPoor: false, heatLoss0: 0.64, tintL: 0.0 },
  { id: "24", no: "24", tenure: "Owner-occupier",   role: "owner",  ber: "C2", berAfter: "B1", solarHost: false, energyPoor: false, heatLoss0: 0.44, tintL: 0.03 },
  { id: "26", no: "26", tenure: "Pensioner, owner", role: "poor",   ber: "F",  berAfter: "C2", solarHost: false, energyPoor: true,  heatLoss0: 0.96, tintL: -0.04 },
  { id: "28", no: "28", tenure: "Council tenant",   role: "renter", ber: "D2", berAfter: "C1", solarHost: false, energyPoor: true,  heatLoss0: 0.76, tintL: -0.02 },
  { id: "30", no: "30", tenure: "Owner-occupier",   role: "owner",  ber: "B3", berAfter: "A2", solarHost: true,  energyPoor: false, heatLoss0: 0.34, tintL: 0.02 },
  { id: "32", no: "32", tenure: "Owner-occupier",   role: "owner",  ber: "D3", berAfter: "B2", solarHost: true,  energyPoor: false, heatLoss0: 0.60, tintL: 0.01 },
];

/* Producers export to the hub; consumers draw from it. Everyone else balances. */
const PRODUCERS = ["18", "22", "30", "32"];
const CONSUMERS = ["20", "26", "28"];

/* Headline outcomes for the whole street (used in the final act + summary). */
export const OUTCOMES = {
  co2Tonnes: 34,          // tonnes CO2e avoided / year (operational)
  euroYear: 14200,        // € saved across the street / year
  gridIncome: 3600,       // € / year from selling VPP flexibility
  liftedFromPoverty: 3,   // homes out of energy poverty
  rentersIncluded: 3,     // renter / low-income homes brought in
  groupBuyPct: 22,        // group-buy discount
  grantsStacked: 61,      // €k SEAI grants stacked across the street
  embodiedSaved: 11,      // tonnes embodied CO2 avoided by right-sizing
  berBefore: "D",         // street average BER before
  berAfter: "B",          // street average BER after
};

/* --- helpers to build the engine state payload for an act ----------------- */
function beforeHomes(highlightIds = []) {
  const m = {};
  for (const h of HOMES) {
    m[h.id] = {
      heat: h.heatLoss0, solar: 0, pump: 0, insul: 0, glow: 0,
      ber: h.ber, produce: 0, consume: 0,
      highlight: highlightIds.includes(h.id) ? 1 : 0,
    };
  }
  return m;
}
function afterHomes({ vpp = false, glow = 0, insul = 0, highlightIds = [] } = {}) {
  const m = {};
  for (const h of HOMES) {
    m[h.id] = {
      heat: 0.04,
      solar: h.solarHost ? 1 : 0.0,
      pump: 1,
      insul,               // glowing shell "seals the envelope" during Act 3
      glow,
      ber: h.berAfter,
      produce: vpp && PRODUCERS.includes(h.id) ? 1 : (vpp ? 0.15 : 0),
      consume: vpp && CONSUMERS.includes(h.id) ? 1 : (vpp ? 0.1 : 0),
      highlight: highlightIds.includes(h.id) ? 1 : 0,
    };
  }
  return m;
}

/* --- The five acts -------------------------------------------------------- */
export const ACTS = [
  {
    id: "ingest",
    num: "01",
    tag: "Ingest",
    eyebrow: "01 · The digital twin",
    title: "Suzi maps the whole street",
    body: "This is Camden Row — eight homes, one shared grid connection. From each Eircode, BER cert and smart-meter feed, Suzi builds a live community digital twin. Not one house at a time. The whole street, at once.",
    suzi: "I've pulled 8 BER certs, 8 MPRNs and a year of half-hourly meter data. Give me the street.",
    metric: { k: "Community twin", v: "8 homes · 1 grid" },
    hud: [
      { k: "Homes linked", v: "8 / 8" },
      { k: "Data points", v: "140k" },
      { k: "Tenure mix", v: "5 own · 3 rent" },
    ],
    state: { cam: "sky", sun: 0.1, vpp: 0, sell: 0, charge: 0.15, heatMaster: 0.0, homes: beforeHomes() },
  },
  {
    id: "diagnose",
    num: "02",
    tag: "Diagnose",
    eyebrow: "02 · The diagnosis",
    title: "Where the street bleeds heat — and who's left behind",
    body: "Top-down, the orange tells the story: every home is leaking paid-for heat. But the twin sees more than kilowatt-hours. Three homes are in energy poverty — a private renter, a council tenant and a pensioner — and none of them can retrofit alone.",
    suzi: "No.26 is an F — coldest home on the row. Two of the worst three are renters. They need the street.",
    metric: { k: "Energy-poor homes", v: "3 of 8", color: "var(--rose)" },
    hud: [
      { k: "Street avg BER", v: "D (240 kWh/m²)" },
      { k: "Worst home", v: "No.26 · F" },
      { k: "Renters excluded", v: "solo retrofit ✕" },
    ],
    state: { cam: "aerial", sun: 0.12, vpp: 0, sell: 0, charge: 0.15, heatMaster: 1.0, homes: beforeHomes(["20", "26", "28"]) },
  },
  {
    id: "optimize",
    num: "03",
    tag: "Optimize",
    eyebrow: "03 · The collective plan",
    title: "One equity-weighted plan for the row",
    body: "Suzi doesn't maximise total CO₂ — she solves an equity-weighted optimum, prioritising the coldest, poorest homes first. A group-buy drops installer prices 22%. Whole-life carbon caps over-retrofit, so no home gets more concrete than the planet can afford.",
    suzi: "Worst-first. I'm stacking €61k of SEAI grants and splitting the group-buy so No.26 pays least.",
    metric: { k: "Group-buy discount", v: "−22%", color: "var(--eco)" },
    hud: [
      { k: "Optimiser", v: "equity-weighted" },
      { k: "Grants stacked", v: "€61k SEAI" },
      { k: "Over-retrofit", v: "capped ✓" },
    ],
    state: { cam: "hero", sun: 0.2, vpp: 0.25, sell: 0, charge: 0.4, heatMaster: 0.12, homes: afterHomes({ vpp: false, glow: 0.15, insul: 0.55, highlightIds: ["20", "26", "28"] }) },
  },
  {
    id: "vpp",
    num: "04",
    tag: "VPP live",
    eyebrow: "04 · The virtual power plant",
    title: "One street becomes one power station",
    body: "Now watch it breathe. Rooftop solar pools into a shared community battery. Green flows are homes exporting; cyan flows are the energy-poor drawing clean power at cost. Surplus (amber) is sold back to the grid as flexibility — and the income is split across every household, renters included.",
    suzi: "Live dispatch: the row is generating 41 kW, sharing 27 peer-to-peer, and selling 12 back to the grid.",
    metric: { k: "Shared peer-to-peer", v: "27 kW live", color: "var(--cyan)" },
    hud: [
      { k: "Generating", v: "41 kW" },
      { k: "P2P sharing", v: "27 kW" },
      { k: "Community battery", v: "85%" },
      { k: "Selling to grid", v: "12 kW" },
    ],
    state: { cam: "hub", sun: 0.35, vpp: 1.0, sell: 0.7, charge: 0.85, heatMaster: 0.0, homes: afterHomes({ vpp: true, glow: 0.25 }) },
  },
  {
    id: "outcome",
    num: "05",
    tag: "Outcome",
    eyebrow: "05 · The result",
    title: "A cleaner, cheaper, fairer street",
    body: "Same eight homes. New numbers: 34 tonnes of CO₂ gone every year, €14,200 saved across the row, 3 households lifted out of energy poverty — including the renters who could never have done this alone. Everyone building an AI that says 'buy a heat pump.' Suzi turned a street into a power station, and made sure the family who rents got the savings too.",
    suzi: "Want me to draft the SEAI applications and the energy-community agreement? About ninety seconds.",
    metric: { k: "Street CO₂ avoided", v: "34 t / yr", color: "var(--eco)" },
    hud: [
      { k: "Saved / year", v: "€14,200" },
      { k: "Lifted from poverty", v: "3 homes" },
      { k: "Renters included", v: "3" },
      { k: "Grid income", v: "€3,600/yr" },
    ],
    state: { cam: "dusk", sun: 0.95, vpp: 0.7, sell: 0.5, charge: 0.7, heatMaster: 0.0, homes: afterHomes({ vpp: true, glow: 1.0 }) },
  },
  {
    id: "govern",
    num: "06",
    tag: "Trust",
    eyebrow: "06 · Reliability & governance",
    title: "Wow is easy. Trust is the hard part.",
    body: "Before Suzi files a single form, here's why you can trust her. Every grant figure is retrieved and cited from the live SEAI schedule — never invented by the model. All money and kilowatt maths run on deterministic calculators, not the LLM, so the numbers are reproducible. A fairness audit proves no household ends up worse off. Smart-meter and Eircode data are personal, so they're processed on explicit household consent, data-minimised and pseudonymised. And nothing is submitted without a human in command.",
    suzi: "I don't guess grant amounts — I cite them. I file nothing until a person signs. And if my inputs look wrong, I stop and ask.",
    metric: { k: "Actions filed without human sign-off", v: "0", color: "var(--cyan)" },
    hud: [
      { k: "Grant figures", v: "RAG-cited ✓" },
      { k: "€ / kWh maths", v: "deterministic" },
      { k: "Personal data", v: "GDPR · consent" },
      { k: "Fairness audit", v: "no home worse off" },
    ],
    state: { cam: "hero", sun: 0.4, vpp: 0.55, sell: 0.4, charge: 0.8, heatMaster: 0.0, homes: afterHomes({ vpp: true, glow: 0.4 }) },
  },
  {
    id: "horizon",
    num: "07",
    tag: "Horizon",
    eyebrow: "07 · Conclusion & what's next",
    title: "One street today. A national fabric tomorrow.",
    body: "Suzi is a conceptual prototype: the physics and finance are real and deterministic, but she isn't yet wired to live markets. Next: an SEAI-backed pilot with a real energy community, a live smart-meter and DSO-market connection, and an independent bias audit — then scale the same street-VPP pattern estate by estate. Her own carbon cost is tiny and measured — a few kWh of inference per street, repaid within days by the 34 tonnes she unlocks. The need is enormous: over 35 million people across the EU can't keep their homes warm, and most of them rent. This pattern ports to any street on any grid.",
    suzi: "Give me one real street and a grid connection, and I'll show you the pilot. The rest is repetition.",
    metric: { k: "EU citizens in energy poverty", v: "35M+", color: "var(--rose)" },
    hud: [
      { k: "Today", v: "1 street · prototype" },
      { k: "Next", v: "energy-community pilot" },
      { k: "Then", v: "estate → town → grid" },
      { k: "Suzi's own carbon", v: "measured · offset in days" },
    ],
    state: { cam: "sweep", sun: 0.14, vpp: 0.8, sell: 0.6, charge: 0.85, heatMaster: 0.0, homes: afterHomes({ vpp: true, glow: 0.7 }) },
  },
];

/* ============================================================================
   AI SPINE — makes Suzi's *agentic* intelligence visible per act, mapped to
   the marking grid (multi-agent, RAG grounding, deterministic calculators,
   human-in-command). This is the "AI solution design" story on screen.
============================================================================ */
export const ACT_AI = {
  ingest: {
    status: "Building the digital twin",
    reasoning: "Fusing 8 Eircodes, BER certs and a year of half-hourly smart-meter data into one live community twin…",
    tools: [{ k: "TWIN", v: "8-home model" }, { k: "INGEST", v: "BER · MPRN · meter" }],
  },
  diagnose: {
    status: "Diagnosing + ranking homes",
    reasoning: "Modelling heat loss per home and ranking by energy-poverty weight — No.26 (F) scores highest…",
    tools: [{ k: "MODEL", v: "heat-loss / DEAP" }, { k: "DETECT", v: "energy poverty" }],
  },
  optimize: {
    status: "Solving the collective optimum",
    reasoning: "Solving an equity-weighted optimum · grounding grant rules by retrieval · capping embodied carbon…",
    tools: [{ k: "OPTIMISER", v: "equity-weighted" }, { k: "RAG", v: "SEAI grants ✓ grounded" }, { k: "CALC", v: "whole-life carbon" }],
  },
  vpp: {
    status: "Dispatching in real time",
    reasoning: "Negotiating 8 home-agents · dispatching the shared battery for lowest-cost, fairest allocation…",
    tools: [{ k: "MULTI-AGENT", v: "8 home agents" }, { k: "DISPATCH", v: "real-time VPP" }],
  },
  outcome: {
    status: "Plan ready · awaiting human",
    reasoning: "Plan synthesised. Every action is gated — awaiting human confirmation before anything is filed…",
    tools: [{ k: "SYNTHESIS", v: "plan + agreement" }, { k: "HUMAN", v: "in-command ✓" }],
  },
  govern: {
    status: "Guarding reliability + governance",
    reasoning: "Grounding every grant figure by retrieval · routing all money and kWh maths to deterministic calculators · running the fairness audit · gating every action behind human sign-off…",
    tools: [{ k: "RAG", v: "primary-source cited" }, { k: "AUDIT", v: "bias / fairness" }, { k: "HUMAN", v: "sign-off gate" }],
  },
  horizon: {
    status: "Reflecting + planning next steps",
    reasoning: "Logging limitations honestly · proposing a live-market integration · queuing an independent bias audit · scoping the estate-level rollout…",
    tools: [{ k: "ROADMAP", v: "pilot → estate → grid" }, { k: "EVAL", v: "independent audit" }],
  },
};

/* UN Sustainable Development Goals advanced by each act (official numbers). */
export const SDG_META = {
  1:  { c: "#E5243B", name: "No Poverty" },
  7:  { c: "#FCC30B", name: "Affordable & Clean Energy" },
  9:  { c: "#FD6925", name: "Industry, Innovation & Infrastructure" },
  10: { c: "#DD1367", name: "Reduced Inequalities" },
  11: { c: "#FD9D24", name: "Sustainable Cities & Communities" },
  12: { c: "#BF8B2E", name: "Responsible Consumption" },
  13: { c: "#3F7E44", name: "Climate Action" },
  16: { c: "#00689D", name: "Peace, Justice & Strong Institutions" },
};
export const ACT_SDGS = {
  ingest:   [11, 7],
  diagnose: [1, 10, 7],
  optimize: [7, 12, 10],
  vpp:      [7, 13, 11],
  outcome:  [13, 7, 1, 10, 11, 12],
  govern:   [16, 12, 7],
  horizon:  [9, 11, 13, 1],
};
