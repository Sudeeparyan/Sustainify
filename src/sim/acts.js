/* ============================================================================
   GreenPulse — the street, the homes, and the eight-act demo story.
   ----------------------------------------------------------------------------
   All numbers are deterministic and internally consistent so the pitch never
   contradicts itself. This file is pure data: the engine + director read it.
============================================================================ */

/* --- The street: 8 homes on Camden Row, Dublin 2 --------------------------
   `look` gives every home its own silhouette so the street reads as a real,
   lived-in row: variant (two-story / cottage / bungalow / modern), roof and
   door colours, and whether it has a chimney. The engine builds from this. */
export const HOMES = [
  { id: "18", no: "18", tenure: "Owner-occupier",   role: "owner",  ber: "D2", berAfter: "B2", solarHost: true,  energyPoor: false, heatLoss0: 0.70, tintL: 0.02,
    look: { variant: "twostory", wall: 0xc07a5b, trim: 0xf5efe0, roof: 0x39415c, door: 0x14B8A6, chimney: true, extras: ["dormer", "path", "hedge"] } },
  { id: "20", no: "20", tenure: "Private renter",   role: "renter", ber: "E1", berAfter: "C1", solarHost: false, energyPoor: true,  heatLoss0: 0.86, tintL: -0.03,
    look: { variant: "cottage", wall: 0xefe6d3, trim: 0x5a4a38, roof: 0x4a3b30, door: 0xD97706, chimney: true, extras: ["shutters", "path", "bush"] } },
  { id: "22", no: "22", tenure: "Owner · battery host", role: "host", ber: "D1", berAfter: "A3", solarHost: true, energyPoor: false, heatLoss0: 0.64, tintL: 0.0,
    look: { variant: "twostory", wall: 0xa9bfa2, trim: 0xf2f2ea, roof: 0x2f3a52, door: 0x8B5CF6, chimney: false, extras: ["porch", "path", "hedge"] } },
  { id: "24", no: "24", tenure: "Owner-occupier",   role: "owner",  ber: "C2", berAfter: "B1", solarHost: false, energyPoor: false, heatLoss0: 0.44, tintL: 0.03,
    look: { variant: "bungalow", wall: 0xe6d5a0, trim: 0xfbf6ea, roof: 0x3b4664, door: 0xE5604A, chimney: true, extras: ["garage", "path", "bush"] } },
  { id: "26", no: "26", tenure: "Pensioner, owner", role: "poor",   ber: "F",  berAfter: "C2", solarHost: false, energyPoor: true,  heatLoss0: 0.96, tintL: -0.04,
    look: { variant: "cottage", wall: 0xb7b1a2, trim: 0x6a6357, roof: 0x513f33, door: 0x8a97a0, chimney: true, extras: ["porch", "shutters", "path"] } },
  { id: "28", no: "28", tenure: "Council tenant",   role: "renter", ber: "D2", berAfter: "C1", solarHost: false, energyPoor: true,  heatLoss0: 0.76, tintL: -0.02,
    look: { variant: "standard", wall: 0x9fb2c4, trim: 0xf0f3f6, roof: 0x35415e, door: 0x22C55E, chimney: true, extras: ["bay", "path", "hedge"] } },
  { id: "30", no: "30", tenure: "Owner-occupier",   role: "owner",  ber: "B3", berAfter: "A2", solarHost: true,  energyPoor: false, heatLoss0: 0.34, tintL: 0.02,
    look: { variant: "modern", wall: 0xe9e7e1, trim: 0x2c3444, roof: 0x222b40, door: 0x0EA5E9, chimney: false, extras: ["slats", "canopy", "path"] } },
  { id: "32", no: "32", tenure: "Owner-occupier",   role: "owner",  ber: "D3", berAfter: "B2", solarHost: true,  energyPoor: false, heatLoss0: 0.60, tintL: 0.01,
    look: { variant: "twostory", wall: 0xd8a289, trim: 0xf7efe2, roof: 0x3a4258, door: 0xF59E0B, chimney: true, extras: ["bay", "path", "bush"] } },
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
      heat: h.heatLoss0, solar: 0, pump: 0, insul: 0, glow: 0, batt: 0, ev: 0,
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
      insul,               // glowing shell "seals the envelope" during the plan act
      glow,
      batt: 0, ev: 0,
      ber: h.berAfter,
      produce: vpp && PRODUCERS.includes(h.id) ? 1 : (vpp ? 0.15 : 0),
      consume: vpp && CONSUMERS.includes(h.id) ? 1 : (vpp ? 0.1 : 0),
      highlight: highlightIds.includes(h.id) ? 1 : 0,
    };
  }
  return m;
}

/* --- The eight acts -------------------------------------------------------- */
export const ACTS = [
  {
    id: "ingest",
    num: "01",
    tag: "Ingest",
    eyebrow: "01 · The digital twin",
    title: "GreenPulse maps the whole street",
    body: "This is Camden Row — eight homes, one shared grid connection. From each Eircode, BER cert and smart-meter feed, GreenPulse builds a live community digital twin. Not one house at a time. The whole street, at once.",
    agent: "I've pulled 8 BER certs, 8 MPRNs and a year of half-hourly meter data. Give me the street.",
    metric: { k: "Community twin", v: "8 homes · 1 grid" },
    hud: [
      { k: "Homes linked", v: "8 / 8" },
      { k: "Data points", v: "140k" },
      { k: "Tenure mix", v: "5 own · 3 rent" },
    ],
    state: { cam: "sky", sun: 0.1, vpp: 0, sell: 0, charge: 0.15, heatMaster: 0.0, scan: 1, homes: beforeHomes() },
  },
  {
    id: "diagnose",
    num: "02",
    tag: "Diagnose",
    eyebrow: "02 · The diagnosis",
    title: "Where the street bleeds heat — and who's left behind",
    body: "Top-down, the orange tells the story: every home is leaking paid-for heat. But the twin sees more than kilowatt-hours. Three homes are in energy poverty — a private renter, a council tenant and a pensioner — and none of them can retrofit alone.",
    agent: "No.26 is an F — coldest home on the row. Two of the worst three are renters. They need the street.",
    metric: { k: "Energy-poor homes", v: "3 of 8", color: "var(--rose)" },
    hud: [
      { k: "Street avg BER", v: "D (240 kWh/m²)" },
      { k: "Worst home", v: "No.26 · F" },
      { k: "Renters excluded", v: "solo retrofit ✕" },
    ],
    state: { cam: "aerial", sun: 0.12, vpp: 0, sell: 0, charge: 0.15, heatMaster: 1.0, scan: 0.2, homes: beforeHomes(["20", "26", "28"]) },
  },
  {
    id: "homelab",
    num: "03",
    tag: "Home Lab",
    eyebrow: "03 · The home lab — try it yourself",
    title: "Simulate one home before spending a cent",
    body: "Click any house to open its lab — we've opened No.26, the coldest on the row. Toggle a plug-in heater, insulation, a heat pump, solar, a battery or an EV charger, and GreenPulse re-runs the numbers live: bill, carbon, self-sufficiency, payback. Deterministic maths — the household sees the impact before buying anything.",
    agent: "This is No.26's twin. Try the plug-in heater first — then let me show you a smarter way to stay warm.",
    metric: { k: "What-if engine", v: "live · per device" },
    hud: [
      { k: "Mode", v: "device simulator" },
      { k: "Maths", v: "deterministic" },
      { k: "Commit required", v: "none" },
    ],
    state: { cam: "hero", sun: 0.18, vpp: 0.15, sell: 0, charge: 0.3, heatMaster: 0.5, scan: 0, homes: beforeHomes(["26"]) },
  },
  {
    id: "optimize",
    num: "04",
    tag: "Optimize",
    eyebrow: "04 · The collective plan",
    title: "One equity-weighted plan for the row",
    body: "GreenPulse doesn't maximise total CO₂ — it solves an equity-weighted optimum, prioritising the coldest, poorest homes first. A group-buy drops installer prices 22%. Whole-life carbon caps over-retrofit, so no home gets more concrete than the planet can afford.",
    agent: "Worst-first. I'm stacking €61k of SEAI grants and splitting the group-buy so No.26 pays least.",
    metric: { k: "Group-buy discount", v: "−22%", color: "var(--eco)" },
    hud: [
      { k: "Optimiser", v: "equity-weighted" },
      { k: "Grants stacked", v: "€61k SEAI" },
      { k: "Over-retrofit", v: "capped ✓" },
    ],
    state: { cam: "hero", sun: 0.2, vpp: 0.25, sell: 0, charge: 0.4, heatMaster: 0.12, scan: 0, homes: afterHomes({ vpp: false, glow: 0.15, insul: 0.55, highlightIds: ["20", "26", "28"] }) },
  },
  {
    id: "vpp",
    num: "05",
    tag: "VPP live",
    eyebrow: "05 · The virtual power plant",
    title: "One street becomes one power station",
    body: "Now watch it breathe. Rooftop solar pools into a shared community battery. Green flows are homes exporting; cyan flows are the energy-poor drawing clean power at cost. Surplus (amber) is sold back to the grid as flexibility — and the income is split across every household, renters included.",
    agent: "Live dispatch: the row is generating 41 kW, sharing 27 peer-to-peer, and selling 12 back to the grid.",
    metric: { k: "Shared peer-to-peer", v: "27 kW live", color: "var(--cyan)" },
    hud: [
      { k: "Generating", v: "41 kW" },
      { k: "P2P sharing", v: "27 kW" },
      { k: "Community battery", v: "85%" },
      { k: "Selling to grid", v: "12 kW" },
    ],
    state: { cam: "hub", sun: 0.35, vpp: 1.0, sell: 0.7, charge: 0.85, heatMaster: 0.0, scan: 0, homes: afterHomes({ vpp: true, glow: 0.25 }) },
  },
  {
    id: "outcome",
    num: "06",
    tag: "Outcome",
    eyebrow: "06 · The result",
    title: "A cleaner, cheaper, fairer street",
    body: "Same eight homes. New numbers: 34 tonnes of CO₂ gone every year, €14,200 saved across the row, 3 households lifted out of energy poverty — including the renters who could never have done this alone. Everyone builds an AI that says 'buy a heat pump.' GreenPulse turned a street into a power station, and made sure the family who rents got the savings too.",
    agent: "Want me to draft the SEAI applications and the energy-community agreement? About ninety seconds.",
    metric: { k: "Street CO₂ avoided", v: "34 t / yr", color: "var(--eco)" },
    hud: [
      { k: "Saved / year", v: "€14,200" },
      { k: "Lifted from poverty", v: "3 homes" },
      { k: "Renters included", v: "3" },
      { k: "Grid income", v: "€3,600/yr" },
    ],
    state: { cam: "dusk", sun: 0.95, vpp: 0.7, sell: 0.5, charge: 0.7, heatMaster: 0.0, scan: 0, homes: afterHomes({ vpp: true, glow: 1.0 }) },
  },
  {
    id: "govern",
    num: "07",
    tag: "Trust",
    eyebrow: "07 · Reliability & governance",
    title: "Wow is easy. Trust is the hard part.",
    body: "Before GreenPulse files a single form, here's why you can trust it. Every grant figure is retrieved and cited from the live SEAI schedule — never invented by the model. All money and kilowatt maths run on deterministic calculators, not the LLM, so the numbers are reproducible. A fairness audit proves no household ends up worse off. Smart-meter and Eircode data are personal, so they're processed on explicit household consent, data-minimised and pseudonymised. And nothing is submitted without a human in command.",
    agent: "I don't guess grant amounts — I cite them. I file nothing until a person signs. And if my inputs look wrong, I stop and ask.",
    metric: { k: "Actions filed without human sign-off", v: "0", color: "var(--cyan)" },
    hud: [
      { k: "Grant figures", v: "RAG-cited ✓" },
      { k: "€ / kWh maths", v: "deterministic" },
      { k: "Personal data", v: "GDPR · consent" },
      { k: "Fairness audit", v: "no home worse off" },
    ],
    state: { cam: "hero", sun: 0.4, vpp: 0.55, sell: 0.4, charge: 0.8, heatMaster: 0.0, scan: 0, homes: afterHomes({ vpp: true, glow: 0.4 }) },
  },
  {
    id: "horizon",
    num: "08",
    tag: "Horizon",
    eyebrow: "08 · Conclusion & what's next",
    title: "One street today. A national fabric tomorrow.",
    body: "GreenPulse is a conceptual prototype: the physics and finance are real and deterministic, but it isn't yet wired to live markets. Next: an SEAI-backed pilot with a real energy community, a live smart-meter and DSO-market connection, and an independent bias audit — then scale the same street-VPP pattern estate by estate. Its own carbon cost is tiny and measured — a few kWh of inference per street, repaid within days by the 34 tonnes it unlocks. The need is enormous: over 35 million people across the EU can't keep their homes warm, and most of them rent. This pattern ports to any street on any grid.",
    agent: "Give me one real street and a grid connection, and I'll show you the pilot. The rest is repetition.",
    metric: { k: "EU citizens in energy poverty", v: "35M+", color: "var(--rose)" },
    hud: [
      { k: "Today", v: "1 street · prototype" },
      { k: "Next", v: "energy-community pilot" },
      { k: "Then", v: "estate → town → grid" },
      { k: "GreenPulse's own carbon", v: "measured · offset in days" },
    ],
    state: { cam: "sweep", sun: 0.14, vpp: 0.8, sell: 0.6, charge: 0.85, heatMaster: 0.0, scan: 0, homes: afterHomes({ vpp: true, glow: 0.7 }) },
  },
];

/* Index of the interactive Home Lab act (the director auto-opens it there). */
export const LAB_ACT_INDEX = ACTS.findIndex((a) => a.id === "homelab");

/* ============================================================================
   AI SPINE — makes GreenPulse's *agentic* intelligence visible per act, mapped
   to the marking grid (multi-agent, RAG grounding, deterministic calculators,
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
  homelab: {
    status: "Simulating one household",
    reasoning: "Running the device simulator on the selected home — every toggle re-runs deterministic bill, carbon and payback maths, then I explain the trade-off…",
    tools: [{ k: "SIMULATE", v: "what-if engine" }, { k: "CALC", v: "deterministic €/kWh" }, { k: "HUMAN", v: "you decide" }],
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
  homelab:  [7, 13, 1],
  optimize: [7, 12, 10],
  vpp:      [7, 13, 11],
  outcome:  [13, 7, 1, 10, 11, 12],
  govern:   [16, 12, 7],
  horizon:  [9, 11, 13, 1],
};
