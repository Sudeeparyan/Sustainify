# GreenPulse — System Requirements Document

**Tagline:** *GreenPulse: powering a greener community, one pulse at a time.*

**Project:** BIP Toulouse — AI and Sustainability (ICAM/NCI/Citi upStart)
**Prepared for:** Nordic AI team pitch — Citi upStart Global Finale, 3rd July 2026

---

## 1. Purpose of this Document

This document defines the functional requirements for GreenPulse, a multi-agent AI system that decarbonizes housing at community scale. It covers three layers:

1. How individual household agents connect to a central community orchestrator.
2. How the orchestrator interacts with the external energy market (DSO/TSO/aggregator).
3. What must be shown on the two user-facing dashboards (household level and community level), including the credit/subsidy priority logic.

This is a **conceptual system design** (no production deployment or model training required, per the BIP syllabus) — the goal is technical clarity, not working code.

---

## 2. System Overview

GreenPulse operates as a **hierarchical multi-agent system**:

```
Household Agents (many) ──► Community Orchestrator (one per street/community) ──► Grid Market (DSO/TSO/Aggregator)
        ▲                                │
        └──── coordination signals ◄─────┘
```

- **Household agents** are autonomous, local decision-makers acting on behalf of one home.
- **The orchestrator** aggregates data and flexibility across all households in a community, and is the single point of contact with the external energy market.
- **The grid market** is never spoken to directly by individual households — only the orchestrator trades on their behalf, in bulk.
- **Physical dispatch of electricity remains with the grid operator (DSO/TSO)** at all times. GreenPulse coordinates data, forecasts, and financial settlement — it does not physically route electricity between locations.

---

## 3. Local Agent ↔ Community Orchestrator Connection

### 3.1 Data flowing upward (Household Agent → Orchestrator)

Each household agent continuously reports to the orchestrator:

| Data | Description |
|---|---|
| Battery state-of-charge | Current stored energy available |
| Live generation | Real-time solar/renewable output |
| Live consumption | Real-time household load |
| Short-term forecast | Agent's own prediction of next-period generation/consumption |
| Stated priority | Household's preference: self-consume / sell surplus / reserve for outage |

### 3.2 Signals flowing downward (Orchestrator → Household Agent)

| Signal | Description |
|---|---|
| Market price signal | Current price being offered by the DSO/TSO/aggregator |
| Dispatch request | e.g. "discharge 1.5 kWh now" or "reduce load by X" |
| Community context | How much community surplus is already committed elsewhere |

### 3.3 Decision authority

- The orchestrator **proposes** actions based on community-wide optimization.
- The household agent **executes locally**, and — consistent with the human-in-the-loop principle applied throughout GreenPulse — **requires household confirmation** before any action with a financial or comfort impact is carried out.
- This preserves household autonomy even though coordination happens at the community level.

---

## 4. Orchestrator ↔ Grid Market Connection

- GreenPulse does **not** physically move electricity from one community to another. Electrons flow according to grid physics and are physically balanced by the Distribution System Operator (DSO).
- What GreenPulse aggregates and sells is **flexibility** — the combined capacity of many households' batteries/solar to discharge, charge, or reduce demand on request.
- This pooled flexibility is bid into an **existing regulated market**:
  - **DSO** — for local grid congestion management.
  - **TSO** — for national balancing markets.
  - Via **GreenPulse acting as (or partnering with) a licensed aggregator**, consistent with existing commercial models (e.g. Tesla Virtual Power Plants, Octopus Energy's Kraken platform, Piclo Flex).
- The grid operator handles **physical dispatch**. GreenPulse handles **data, coordination, forecasting, and financial settlement**.
- **Regulatory note:** aggregator licensing requirements vary by market/country and must be addressed per deployment region (e.g. EU Clean Energy Package "independent aggregator" provisions).

### 4.1 Revenue flow

```
Households (batteries/solar)
      ↓ pool flexibility
GreenPulse orchestrator/aggregator
      ↓ bids pooled flexibility into market
DSO / TSO balancing market
      ↓ pays market-clearing price for dispatched flexibility
GreenPulse
      ↓ retains platform margin, passes remainder back
Households receive: bill credit / cash payment / subsidy toward retrofit costs
```

---

## 5. Credit & Subsidy Priority Logic

When a household requires financial support to cover its grid energy purchase, GreenPulse applies credits in a **strict priority order** to prevent free-riding on the shared community pool and to keep the subsidy fund sustainable:

1. **Priority 1 — Self-supply first.** If the household has its own stored energy (battery) available, that is used before any external support is applied.
2. **Priority 2 — Sell own surplus.** If the household has genuine surplus beyond its own needs, this is sold into the market first, generating fresh credits.
3. **Priority 3 — Shared community credit pool.** Only after Priorities 1 and 2 are exhausted does the household draw subsidy from the shared credit pool — funded by aggregate community surplus sales into the market.

**Why this matters:**
- Prevents households that *could* self-supply from draining the shared pool.
- Rewards households that contribute storage or surplus back to the community.
- Gives the system a defensible fairness/governance answer for judges and regulators (avoids the "free-rider" critique).

---

## 6. Dashboard Requirements

### 6.1 Household (Local) Dashboard

| Feature | Description |
|---|---|
| Energy usage | Live + historical, broken down into: consumed, self-generated, drawn from grid |
| Energy sold | kWh and € credited; when sold and into which pool/market |
| Energy bought from grid | kWh and € spent |
| Subsidy/credits applied | Amount applied, **and which pool it came from** (own battery vs. shared community credits) — transparent to the household per the priority logic in Section 5 |
| Net savings summary | Bill cost before GreenPulse vs. after GreenPulse |
| **Predictions** | Agent's forecast of next-period usage/generation — the basis for upcoming automated actions, shown to the household in advance |
| **New device simulator** | Household can add a hypothetical device (e.g. EV charger, heat pump) with a power draw profile; the agent re-runs the forecast to show projected bill impact, change in self-sufficiency, and payback — before the household commits to purchase |

### 6.2 Community Orchestrator Dashboard

| Feature | Description |
|---|---|
| Aggregate community balance | Total generation vs. total consumption, real-time and forecasted |
| Market tracking | Live flexibility/balancing market prices, active bids, dispatch results |
| Surplus energy sold | Volume (kWh) and value (€) sold, and into which market |
| **Credit ledger** | Running balance of subsidy credits generated from surplus sales; how much has been distributed vs. what remains available |
| Per-household visibility (aggregated, privacy-preserving) | Orchestrator can see which households currently have spare stored capacity available for dispatch, without exposing granular personal data beyond what's needed for coordination |

---

## 7. Predictive Layer

- Each **household agent** forecasts its own near-term generation and consumption using weather data, historical usage patterns, and current tariff/market signals.
- The **orchestrator aggregates these individual forecasts** into a community-level forecast.
- This allows the orchestrator to **bid into the market proactively** (ahead of need) rather than reactively — improving market pricing outcomes and enabling better advance planning of credit allocation before a shortfall occurs.

---

## 8. Governance & Human-in-the-Loop (Cross-Cutting)

Consistent with the BIP AI and Sustainability marking criteria (Reliability & Governance Analysis, 20 marks):

- All financially or physically consequential actions require **explicit household confirmation** before execution.
- Full **audit logging** of orchestrator decisions, dispatch requests, and credit allocations.
- Governed under a **RAIMS-style responsible AI management framework**, GDPR, and EU AI Act transparency obligations for financially-consequential AI recommendations.
- **Deterministic calculators** are used for all financial and carbon figures — the generative/LLM layer explains and plans, but never performs the arithmetic itself, to reduce hallucination risk in high-stakes numbers.

---

## 9. Summary of Open Items for the Pitch Deck

- [ ] Architecture diagram: Household Agent ↔ Orchestrator ↔ Grid Market (three-layer + governance band)
- [ ] Household dashboard wireframe/mockup
- [ ] Community orchestrator dashboard wireframe/mockup
- [ ] Credit ledger / priority logic visual (flowchart of Section 5)
- [ ] Revenue flow diagram (Section 4.1)
- [ ] Scripted sample interaction (conceptual prototype requirement) showing device-simulator use case
