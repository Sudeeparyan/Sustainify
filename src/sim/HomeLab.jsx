/* ============================================================================
   GreenPulse Home Lab — the per-house device simulator (requirements §6.1).
   ----------------------------------------------------------------------------
   Click a house → toggle hypothetical devices → a DETERMINISTIC calculator
   re-runs the bill / carbon / self-sufficiency / payback maths and GreenPulse
   explains the trade-off. The LLM layer never does the arithmetic (§8).
   "✨ Optimise" runs the agent live: it reasons step by step and flips the
   right devices on, one at a time — the AI-power showcase moment.
============================================================================ */
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { PulseOrb } from "../components/shared/PulseComponents.jsx";
import Ic from "../components/shared/Icons.jsx";
import { berColor } from "./community3d.js";
import { useTypewriter } from "./AISDG.jsx";

const hex = (n) => "#" + n.toString(16).padStart(6, "0");

/* --- deterministic constants (Ireland, demo-calibrated) -------------------- */
const PRICE = 0.34;        // € / kWh grid import
const EXPORT = 0.21;       // € / kWh Clean Export Guarantee
const CO2_KWH = 0.28;      // kg CO₂ / kWh grid electricity
const SOLAR_GEN = 3800;    // kWh / yr from a 4 kWp roof
const EV_KWH = 2500;       // kWh / yr to charge ~10,000 km
const EV_PETROL_EUR = 1650;// € / yr petrol displaced
const EV_PETROL_CO2 = 1.9; // t CO₂ / yr petrol displaced
const HEATER_KWH = 1600;   // kWh / yr for a 2 kW plug-in heater

/* Annual whole-home energy use (kWh/yr) by BER band. */
const BAND_USE = { A: 5200, B: 8200, C: 11500, D: 15000, E: 19000, F: 23500, G: 28000 };
const BANDS = "ABCDEFG";

export const DEVICES = [
  { id: "heater", name: "Plug-in heater", sub: "2 kW resistive", capex: 80, grant: 0, icon: "thermo" },
  { id: "insul", name: "Insulation", sub: "attic + walls", capex: 8000, grant: 3500, icon: "shield" },
  { id: "hp", name: "Heat pump", sub: "COP 3.2", capex: 14000, grant: 6500, icon: "droplet" },
  { id: "solar", name: "Solar PV", sub: "4 kWp roof", capex: 7000, grant: 1800, icon: "sun" },
  { id: "batt", name: "Battery", sub: "10 kWh", capex: 6000, grant: 0, icon: "battery" },
  { id: "ev", name: "EV charger", sub: "7 kW + night rate", capex: 1200, grant: 300, icon: "bolt" },
];

const fmt = (n) => "€" + Math.round(n).toLocaleString("en-IE");

/* --- the deterministic what-if calculator ---------------------------------- */
export function computeSim(home, tg) {
  const band = home.ber[0];
  const baseUse = BAND_USE[band] ?? BAND_USE.D;
  const heatShare = band <= "B" ? 0.5 : band === "C" ? 0.6 : 0.7;

  let heatDemand = baseUse * heatShare;
  const otherDemand = baseUse * (1 - heatShare);
  if (tg.insul) heatDemand *= 0.65;                       // −35% heat demand
  const heatElec = tg.hp ? heatDemand / 3.2 : heatDemand; // COP 3.2

  const demand = heatElec + otherDemand
    + (tg.heater ? HEATER_KWH : 0)
    + (tg.ev ? EV_KWH : 0);

  const gen = tg.solar ? SOLAR_GEN : 0;
  const selfShare = tg.batt ? 0.7 : 0.35;                 // battery lifts self-use
  const selfUse = Math.min(demand, gen * selfShare);
  const exported = gen - selfUse;
  const gridImport = demand - selfUse;

  const billBefore = baseUse * PRICE;
  const bill = gridImport * PRICE - exported * EXPORT;
  const savings = billBefore - bill + (tg.ev ? EV_PETROL_EUR : 0);

  const co2Before = (baseUse * CO2_KWH) / 1000 + (tg.ev ? EV_PETROL_CO2 : 0);
  const co2After = (gridImport * CO2_KWH) / 1000;

  const selfSuff = demand > 0 ? selfUse / demand : 0;

  const capex = DEVICES.reduce((s, d) => s + (tg[d.id] ? d.capex - d.grant : 0), 0);
  const grants = DEVICES.reduce((s, d) => s + (tg[d.id] ? d.grant : 0), 0);
  const payback = savings > 0 && capex > 0 ? capex / savings : null;

  const gain = (tg.insul ? 1 : 0) + (tg.hp ? 1 : 0) + (tg.solar ? 1 : 0);
  const bandAfter = BANDS[Math.max(0, BANDS.indexOf(band) - gain)];

  /* GreenPulse's advice — rule-based, so it reacts to what YOU toggled. */
  let advice;
  if (tg.heater && !tg.hp) {
    advice = `That plug-in heater is the most expensive heat there is — about ${fmt(HEATER_KWH * PRICE)}/yr for one room. A heat pump delivers the same warmth for a third of the running cost. Toggle it and compare.`;
  } else if (tg.hp && !tg.insul) {
    advice = `Insulate first — a heat pump in a leaky ${band}-rated shell works twice as hard. Add insulation and watch the bill and payback drop again.`;
  } else if (tg.solar && !tg.batt) {
    advice = `Good — but ~65% of that solar spills to the grid at €0.21. Add the battery and self-sufficiency jumps from ${Math.round(selfSuff * 100)}% to ~70% of what you generate.`;
  } else if (tg.ev) {
    advice = `Night-rate charging plus dropping petrol is worth ~${fmt(EV_PETROL_EUR)}/yr — the charge point pays for itself in months.`;
  } else if (gain > 0 && payback) {
    advice = `This package saves ${fmt(savings)}/yr and pays back in ~${payback.toFixed(1)} years. In the street plan (Act 04), the group-buy cuts that upfront cost by 22% — to ${fmt(capex * 0.78)}.`;
  } else {
    advice = "Toggle a device — or hit ✨ Optimise and watch me design the package myself. Deterministic calculators, not guesses.";
  }

  /* 3-D state for the engine, so the house physically changes as you toggle. */
  let heatVis = home.heatLoss0;
  if (tg.insul) heatVis *= 0.4;
  if (tg.hp) heatVis *= 0.75;
  if (tg.heater) heatVis = Math.min(1, heatVis + 0.25);
  const engineState = {
    heat: heatVis,
    solar: tg.solar ? 1 : 0,
    pump: tg.hp ? 1 : 0,
    insul: tg.insul ? 0.5 : 0,
    glow: tg.heater ? 0.9 : tg.hp ? 0.5 : 0.15,
    batt: tg.batt ? 1 : 0,
    ev: tg.ev ? 1 : 0,
    produce: tg.solar ? 0.9 : 0,
    consume: tg.ev ? 0.7 : tg.heater ? 0.5 : 0.12,
    ber: bandAfter,
    highlight: 1,
  };

  return {
    billBefore, bill, savings, co2Before, co2After, selfSuff,
    capex, grants, payback, band, bandAfter, gain, advice, engineState,
  };
}

/* --- the ✨ Optimise plan: what the agent does, step by step ---------------- */
function planSteps(tg) {
  const steps = [];
  if (tg.heater) steps.push({ msg: "Step 1 — removing the plug-in heater: worst €/kWh in the house.", patch: { heater: false } });
  if (!tg.insul) steps.push({ msg: "Envelope first — most heat escapes through the attic and walls. Insulating: −35% heat demand.", patch: { insul: true } });
  if (!tg.hp) steps.push({ msg: "Heating dominates this bill. Fitting a heat pump — 1 kWh in, 3.2 kWh of warmth out.", patch: { hp: true } });
  if (!tg.solar) steps.push({ msg: "The roof is unshaded — installing 4 kWp of solar, ≈3,800 kWh a year.", patch: { solar: true } });
  if (!tg.batt) steps.push({ msg: "Midday surplus was spilling to the grid — adding a 10 kWh battery to keep it.", patch: { batt: true } });
  return steps;
}

/* --- animated number: eases toward its target on every change --------------- */
function useAnimatedNumber(value, dur = 600) {
  const [disp, setDisp] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    const from = fromRef.current, to = value;
    if (from === to) return;
    let raf; const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - (1 - k) * (1 - k);
      const v = from + (to - from) * e;
      setDisp(v); fromRef.current = v;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, dur]);
  return disp;
}

function Num({ v, format }) {
  const d = useAnimatedNumber(v);
  return <>{format(d)}</>;
}

/* --- one before → after result row ----------------------------------------- */
function Row({ k, before, after, format, good }) {
  return (
    <div className="sim-lab-row">
      <span className="sim-lab-row-k">{k}</span>
      <span className="sim-lab-row-v">
        <span className="sim-lab-before">{format(before)}</span>
        <span className="sim-lab-arr">→</span>
        <b style={{ color: good ? "var(--eco)" : "var(--rose)" }}><Num v={after} format={format} /></b>
      </span>
    </div>
  );
}

/* --- the panel -------------------------------------------------------------- */
export function HomeLabPanel({ home, onState, onClose, onPulse }) {
  const [tg, setTg] = useState({});
  const [aiMsg, setAiMsg] = useState(null);   // non-null → agent is optimising
  const runRef = useRef(0);
  useEffect(() => { setTg({}); setAiMsg(null); runRef.current++; }, [home.id]);
  useEffect(() => () => { runRef.current++; }, []);

  const sim = useMemo(() => computeSim(home, tg), [home, tg]);

  /* What flipping each device would do to yearly savings, RIGHT NOW, given
     everything else already toggled — the "AI ran the maths for you" chips. */
  const deltas = useMemo(() => {
    const out = {};
    for (const d of DEVICES) {
      const alt = computeSim(home, { ...tg, [d.id]: !tg[d.id] });
      out[d.id] = alt.savings - sim.savings;
    }
    return out;
  }, [home, tg, sim.savings]);

  // Push the simulated device state into the 3-D scene.
  useEffect(() => { onState(sim.engineState); }, [sim, onState]);

  const busy = aiMsg !== null;
  const toggle = (id) => {
    if (busy) return;
    setTg((t) => ({ ...t, [id]: !t[id] }));
    onPulse?.();
  };

  /* ✨ Optimise — the agent flips the right devices on, one reasoned step
     at a time. Pure stagecraft over the same deterministic calculator. */
  const optimise = useCallback(async () => {
    const steps = planSteps(tg);
    const run = ++runRef.current;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    if (!steps.length) {
      setAiMsg("Already fully kitted out — the street plan (next act) takes it from here.");
      await sleep(2600);
      if (runRef.current === run) setAiMsg(null);
      return;
    }
    setAiMsg("Scanning the twin: envelope, roof aspect, tariff, meter history…");
    await sleep(1900);
    for (const step of steps) {
      if (runRef.current !== run) return;
      setAiMsg(step.msg);
      await sleep(650);
      if (runRef.current !== run) return;
      setTg((t) => ({ ...t, ...step.patch }));
      onPulse?.();
      await sleep(1500);
    }
    if (runRef.current === run) setAiMsg(null);
  }, [tg, onPulse]);

  const typedAi = useTypewriter(aiMsg || "", 14);
  const anyOn = DEVICES.some((d) => tg[d.id]);

  return (
    <div className="sim-card sim-lab fade-up" key={home.id}>
      <div className="sim-card-head">
        <span className="eyebrow" style={{ color: "var(--eco)" }}>Home Lab · what-if simulator</span>
        <button className="sim-lab-close" onClick={onClose} title="Back to the tour (Esc)">
          <Ic.close style={{ width: 14, height: 14 }} />
        </button>
      </div>

      <h2 className="sim-card-title" style={{ fontSize: 21 }}>
        No.{home.no}
        <span className="sim-lab-ber" style={{ color: hex(berColor(sim.band)), borderColor: hex(berColor(sim.band)) }}>{home.ber}</span>
        {sim.gain > 0 && (
          <span className="sim-lab-ber" style={{ color: hex(berColor(sim.bandAfter)), borderColor: hex(berColor(sim.bandAfter)) }}>
            → {sim.bandAfter}
          </span>
        )}
      </h2>
      <div className="sim-lab-tenure">{home.tenure}{home.energyPoor ? " · ⚠ energy-poor" : ""}</div>

      {/* BER band scale — the marker walks from the current band to the target */}
      <div className="sim-ber-scale" title="Building Energy Rating — A best, G worst">
        {BANDS.split("").map((b) => {
          const cur = b === sim.band;
          const tgt = sim.gain > 0 && b === sim.bandAfter;
          return (
            <span key={b}
              className={"sim-ber-cell" + (cur ? " cur" : "") + (tgt ? " tgt" : "")}
              style={{ background: hex(berColor(b)) }}>
              {b}
            </span>
          );
        })}
      </div>

      <div className="sim-lab-devices">
        {DEVICES.map((d) => {
          const I = Ic[d.icon];
          const on = !!tg[d.id];
          const dv = deltas[d.id];
          return (
            <button key={d.id} className={"sim-dev" + (on ? " on" : "")} onClick={() => toggle(d.id)} disabled={busy}>
              <I style={{ width: 16, height: 16 }} />
              <span className="sim-dev-name">{d.name}</span>
              <span className="sim-dev-sub">{d.sub}</span>
              <span className={"sim-dev-delta" + (on ? " added" : dv >= 1 ? " gain" : dv <= -1 ? " cost" : "")}>
                {on ? "✓ installed" : dv >= 1 ? `+${fmt(dv)}/yr` : dv <= -1 ? `−${fmt(-dv)}/yr` : "no change"}
              </span>
            </button>
          );
        })}
      </div>

      <button className={"sim-optimise" + (busy ? " running" : "")} onClick={optimise} disabled={busy}>
        {busy ? <span className="sim-opt-spinner" /> : "✨"} {busy ? "GreenPulse is optimising…" : "Ask GreenPulse to optimise this home"}
      </button>

      <div className="sim-lab-rows">
        <Row k="Energy bill / yr" before={sim.billBefore} after={sim.bill} format={fmt} good={sim.bill <= sim.billBefore} />
        <Row k="Carbon / yr" before={sim.co2Before} after={sim.co2After} format={(n) => `${n.toFixed(1)} t`} good={sim.co2After <= sim.co2Before} />
        <div className="sim-lab-row">
          <span className="sim-lab-row-k">Self-sufficiency</span>
          <span className="sim-lab-row-v"><b style={{ color: "var(--cyan)" }}><Num v={sim.selfSuff * 100} format={(n) => `${Math.round(n)}%`} /></b></span>
        </div>
        <div className="sim-lab-bar"><div className="sim-lab-bar-fill" style={{ width: `${Math.round(sim.selfSuff * 100)}%` }} /></div>
        {anyOn && (
          <>
            <div className="sim-lab-row">
              <span className="sim-lab-row-k">Upfront (after {fmt(sim.grants)} grants)</span>
              <span className="sim-lab-row-v"><b><Num v={sim.capex} format={fmt} /></b></span>
            </div>
            <div className="sim-lab-row">
              <span className="sim-lab-row-k">Payback</span>
              <span className="sim-lab-row-v">
                <b style={{ color: sim.payback && sim.payback <= 10 ? "var(--eco)" : "var(--rose)" }}>
                  {sim.payback ? <Num v={sim.payback} format={(n) => `~${n.toFixed(1)} yrs`} /> : "—"}
                </b>
              </span>
            </div>
          </>
        )}
      </div>

      <div className={"sim-card-agent" + (busy ? " thinking" : "")}>
        <div style={{ flexShrink: 0, marginTop: 1 }}><PulseOrb size="sm" /></div>
        <div>
          <div className="sim-agent-who">{busy ? "GreenPulse · optimising" : "GreenPulse"}</div>
          <div className="sim-agent-msg">
            {busy ? <>{typedAi}<span className="sim-ai-cursor" /></> : sim.advice}
          </div>
        </div>
      </div>

      <div className="sim-lab-hint">Click another house to switch · Esc to return to the tour</div>
    </div>
  );
}
