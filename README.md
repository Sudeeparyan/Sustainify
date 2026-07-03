# GreenPulse — Community Energy Twin

> *GreenPulse: powering a greener community, one pulse at a time.*

A cinematic, interactive 3-D simulation of **street-scale decarbonisation**: eight homes on
Camden Row become one virtual power plant, and any single house can be simulated on its own
in the **Home Lab** device simulator. Built for the BIP Toulouse *AI and Sustainability*
pitch (Citi upStart Global Finale).

- **Requirements:** [GreenPulse_System_Requirements.md](GreenPulse_System_Requirements.md)
- **Pitch script / mark-scheme mapping:** [PRESENTATION.md](PRESENTATION.md)

---

## Run it

```bash
npm install
npm run dev      # → http://localhost:5173
npm run build    # production build to dist/
```

Best on a laptop/desktop (WebGL). The demo is designed to be **presented**: dark scene,
letterboxed, driven act by act.

## The demo flow (so anyone can follow it)

The app opens on a title screen with two buttons:

| Button | What it does |
|---|---|
| **▶ Start guided demo** | Auto-plays through all eight acts (~12 s each) — hands-free walkthrough |
| **⌂ Try one house — Home Lab** | Jumps straight to the interactive device simulator |

### The eight acts

| # | Act | What the audience sees |
|---|---|---|
| 01 | **Ingest** | The community digital twin assembles from BER certs + smart-meter data |
| 02 | **Diagnose** | Heat-loss view; 3 energy-poor homes flagged |
| 03 | **Home Lab** | Camera flies into No.26 — the **interactive device simulator** (below) |
| 04 | **Optimize** | Equity-weighted street plan; retrofit wave sweeps the row |
| 05 | **VPP live** | Solar → shared battery → peer-to-peer flows → grid sales |
| 06 | **Outcome** | 34 t CO₂/yr, €14,200/yr, 3 homes out of energy poverty |
| 07 | **Trust** | Governance: RAG-cited grants, deterministic maths, human sign-off |
| 08 | **Horizon** | Honest prototype status + pilot roadmap |

### Controls

| Key / action | Effect |
|---|---|
| `Space` / `→` | Next act |
| `←` | Previous act |
| `1`–`8` | Jump to act |
| `A` | Toggle auto-play |
| `F` | Free-look orbit (clean scene for Q&A) |
| `R` | Restart |
| `Esc` | Close the Home Lab |
| **Click any house** (3-D or its label) | Open the Home Lab on that house |

## The Home Lab (per-house simulator)

Implements the requirements' **"new device simulator"** (§6.1): pick a house, toggle
hypothetical devices, and a **deterministic calculator** (never the LLM — §8) re-runs the
numbers live:

- **Devices:** plug-in heater · insulation · heat pump (COP 3.2) · 4 kWp solar · 10 kWh battery · EV charger
- **Outputs:** energy bill €/yr (before → after), CO₂ t/yr, self-sufficiency %, upfront cost after SEAI grants, payback years, projected BER band
- **3-D feedback:** solar panels, heat pump, battery and EV post physically appear on the house; heat-loss particles react
- **Agent advice:** GreenPulse reacts to your choices (e.g. warns that a resistive heater is the most expensive heat there is, and suggests the heat pump instead)

## Code map

```
index.html                      title + fonts + mobile class toggles
src/main.jsx → src/App.jsx      boots the simulation
src/sim/
  acts.js                       ALL demo data: homes, acts, copy, AI spine, SDGs
  SimulationApp.jsx             the director: acts, keyboard, autoplay, Home Lab state
  community3d.js                Three.js engine: street, hub, VPP flows, picking, cameras
  CommunityCanvas.jsx           thin React wrapper around the engine
  HomeLab.jsx                   device simulator: deterministic calculator + panel UI
  SimOverlays.jsx               act rail, narrative card, HUD, intro, presenter bar
  AISDG.jsx                     agentic-AI status bar + UN SDG badges
  sim.css                       all overlay styling
src/components/shared/
  PulseComponents.jsx           the GreenPulse orb
  Icons.jsx                     SVG icon set
```

**To change the story**, edit [src/sim/acts.js](src/sim/acts.js) — copy, numbers and camera
moves are all data. **To change the what-if maths**, edit the constants at the top of
[src/sim/HomeLab.jsx](src/sim/HomeLab.jsx).
