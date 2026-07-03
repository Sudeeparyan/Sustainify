/* ============================================================================
   GreenPulse Dashboard — the monitoring tab (requirements §6).
   ----------------------------------------------------------------------------
   Community orchestrator view (aggregate balance, market, credit ledger) plus
   a per-household monitor with drill-down (usage mix, credits by priority,
   savings, next-period forecast). Every figure is deterministic: smooth
   day-curves advanced by a simulated clock — no randomness, no LLM maths.

   Chart series palette (validated for dark surface, CVD-safe, fixed order):
     generation/solar #0E9384 · consumption/shared #3B82F6 · market #B87907
     alert #D65D3E · battery/AI #8B5CF6 · neutral (grid import) #64748B
============================================================================ */
import { useState, useEffect, useMemo, useRef } from "react";
import { HOMES, OUTCOMES } from "./acts.js";
import { berColor } from "./community3d.js";
import Ic from "../components/shared/Icons.jsx";
import { PulseOrb } from "../components/shared/PulseComponents.jsx";

const C = { gen: "#0E9384", cons: "#3B82F6", mkt: "#B87907", alert: "#D65D3E", ai: "#8B5CF6", grid: "#64748B" };
const hex = (n) => "#" + n.toString(16).padStart(6, "0");
const fmtE = (n) => "€" + Math.round(n).toLocaleString("en-IE");

/* --- deterministic day curves (street totals) ------------------------------ */
const genCurve = (h) => Math.max(0, Math.sin(((h - 6.5) / 13) * Math.PI)) ** 1.6;          // daylight bell
const consCurve = (h) => 0.38 + 0.3 * Math.exp(-((h - 8) ** 2) / 4.5) + 0.55 * Math.exp(-((h - 18.5) ** 2) / 6);
const priceAt = (h) => 0.09 + 0.10 * Math.exp(-((h - 18.5) ** 2) / 5) + 0.03 * genCurve(h) * -0.4 + 0.028; // €/kWh flex
const socAt = (h) => Math.min(0.95, Math.max(0.12, 0.5 + 0.35 * Math.sin(((h - 9) / 24) * Math.PI * 2)));
const GEN_PEAK = 41, CONS_PEAK = 30; // kW — matches the VPP act copy

/* Producer roof share of street generation (sums to 1). */
const KWP_SHARE = { 18: 0.24, 22: 0.3, 30: 0.22, 32: 0.24 };
const BAND_USE = { A: 5200, B: 8200, C: 11500, D: 15000, E: 19000, F: 23500, G: 28000 };

/* Per-home deterministic figures. */
const LOAD_TOTAL = HOMES.reduce((s, h) => s + BAND_USE[h.berAfter[0]], 0);
const HEAT_TOTAL = HOMES.reduce((s, h) => s + h.heatLoss0, 0);
export function homeStats(home, hod) {
  const gen = (KWP_SHARE[home.id] || 0) * GEN_PEAK * genCurve(hod);
  const load = (BAND_USE[home.berAfter[0]] / LOAD_TOTAL) * CONS_PEAK * consCurve(hod);
  const net = gen - load;
  const savings = (home.heatLoss0 / HEAT_TOTAL) * OUTCOMES.euroYear;
  const status = net > 0.15 ? "export" : home.energyPoor ? "share" : "balanced";
  // Today's energy mix (kWh so far — simple deterministic split)
  const dayLoad = (BAND_USE[home.berAfter[0]] / 365) * (hod / 24) * 1.6;
  const solarPart = home.solarHost ? Math.min(dayLoad * 0.45, dayLoad) : 0;
  const sharedPart = home.energyPoor ? dayLoad * 0.4 : dayLoad * 0.18;
  const gridPart = Math.max(0, dayLoad - solarPart - sharedPart);
  return { gen, load, net, savings, status, mix: { solar: solarPart, shared: sharedPart, grid: gridPart, total: dayLoad } };
}

/* Simulated clock: a full day plays in ~12 minutes; starts mid-afternoon. */
function useSimClock() {
  const [hod, setHod] = useState(13.6);
  useEffect(() => {
    const iv = setInterval(() => setHod((h) => (h + 0.033) % 24), 1000);
    return () => clearInterval(iv);
  }, []);
  return hod;
}

/* ============================================================================
   Line chart (SVG) — ≤2 series, legend + end labels, crosshair tooltip.
============================================================================ */
function LineChart({ series, w = 420, h = 120, unit, yFmt = (v) => v.toFixed(0), nowX }) {
  const [hov, setHov] = useState(null);
  const ref = useRef(null);
  const pad = { l: 8, r: 46, t: 10, b: 18 };
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const maxY = Math.max(...series.flatMap((s) => s.pts.map((p) => p.y))) * 1.15 || 1;
  const X = (x) => pad.l + (x / 24) * iw;
  const Y = (y) => pad.t + ih - (y / maxY) * ih;
  const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(" ");

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const hx = ((e.clientX - r.left) / r.width) * w;
    const hod = Math.max(0, Math.min(24, ((hx - pad.l) / iw) * 24));
    const i = Math.round((hod / 24) * (series[0].pts.length - 1));
    setHov({ i, hod });
  };

  return (
    <div className="dash-chart" style={{ position: "relative" }}>
      <div className="dash-legend">
        {series.map((s) => (
          <span key={s.name} className="dash-legend-item">
            <span className="dash-dot" style={{ background: s.color }} />{s.name}
          </span>
        ))}
      </div>
      <svg ref={ref} viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", display: "block" }}
        onMouseMove={onMove} onMouseLeave={() => setHov(null)}>
        {[0.5, 1].map((f) => (
          <line key={f} x1={pad.l} x2={pad.l + iw} y1={Y(maxY * f / 1.15)} y2={Y(maxY * f / 1.15)} stroke="rgba(255,255,255,0.07)" />
        ))}
        <line x1={pad.l} x2={pad.l + iw} y1={pad.t + ih} y2={pad.t + ih} stroke="rgba(255,255,255,0.16)" />
        {[0, 6, 12, 18, 24].map((hr) => (
          <text key={hr} x={X(hr)} y={h - 4} textAnchor="middle" className="dash-tick">{String(hr).padStart(2, "0")}</text>
        ))}
        {nowX !== undefined && (
          <line x1={X(nowX)} x2={X(nowX)} y1={pad.t} y2={pad.t + ih} stroke="rgba(255,255,255,0.28)" strokeDasharray="3 3" />
        )}
        {series.map((s) => (
          <path key={s.name} d={path(s.pts)} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" />
        ))}
        {series.map((s) => {
          const last = s.pts[s.pts.length - 1];
          return (
            <g key={s.name + "-end"}>
              <circle cx={X(last.x)} cy={Y(last.y)} r="2.6" fill={s.color} />
              <text x={X(last.x) + 5} y={Y(last.y) + 3.5} className="dash-endlabel">{yFmt(last.y)}</text>
            </g>
          );
        })}
        {hov && (
          <line x1={X(hov.hod)} x2={X(hov.hod)} y1={pad.t} y2={pad.t + ih} stroke="rgba(255,255,255,0.4)" />
        )}
      </svg>
      {hov && (
        <div className="dash-tip" style={{ left: `${(X(hov.hod) / w) * 100}%` }}>
          <div className="dash-tip-h">{String(Math.floor(hov.hod)).padStart(2, "0")}:00</div>
          {series.map((s) => (
            <div key={s.name} className="dash-tip-row">
              <span className="dash-dot" style={{ background: s.color }} />
              {s.name}: <b>{yFmt(s.pts[Math.min(hov.i, s.pts.length - 1)].y)}{unit ? ` ${unit}` : ""}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* Stacked energy-mix bar with 2px surface gaps between segments. */
function MixBar({ mix }) {
  const segs = [
    { k: "Own solar", v: mix.solar, c: C.gen },
    { k: "Shared (hub)", v: mix.shared, c: C.cons },
    { k: "Grid", v: mix.grid, c: C.grid },
  ].filter((s) => s.v > 0.01);
  const total = Math.max(0.01, mix.total);
  return (
    <div>
      <div className="dash-mixbar">
        {segs.map((s) => (
          <div key={s.k} className="dash-mixseg" style={{ width: `${(s.v / total) * 100}%`, background: s.c }} title={`${s.k}: ${s.v.toFixed(1)} kWh`} />
        ))}
      </div>
      <div className="dash-mixlegend">
        {segs.map((s) => (
          <span key={s.k} className="dash-legend-item"><span className="dash-dot" style={{ background: s.c }} />{s.k} <b>{s.v.toFixed(1)} kWh</b></span>
        ))}
      </div>
    </div>
  );
}

/* KPI stat tile. */
function Kpi({ k, v, sub, color }) {
  return (
    <div className="dash-kpi">
      <div className="dash-kpi-k">{k}</div>
      <div className="dash-kpi-v" style={{ color: color || "#fff" }}>{v}</div>
      {sub && <div className="dash-kpi-sub">{sub}</div>}
    </div>
  );
}

const STATUS_META = {
  export: { label: "Exporting", color: C.gen, icon: "↑" },
  share: { label: "Sharing in", color: C.cons, icon: "↓" },
  balanced: { label: "Balanced", color: "#94A3B8", icon: "·" },
};

/* ============================================================================
   The dashboard overlay.
============================================================================ */
export default function Dashboard({ onOpenLab, onClose }) {
  const hod = useSimClock();
  const [sel, setSel] = useState("26");

  const now = useMemo(() => {
    const gen = GEN_PEAK * genCurve(hod);
    const cons = CONS_PEAK * consCurve(hod);
    const price = priceAt(hod);
    // cumulative sold + self-used today (96 samples, deterministic)
    let soldE = 0, selfKwh = 0;
    for (let i = 0; i < 96; i++) {
      const h = (i / 96) * 24;
      if (h > hod) break;
      const g = GEN_PEAK * genCurve(h) * 0.25, c = CONS_PEAK * consCurve(h) * 0.25;
      soldE += Math.max(0, g - c) * priceAt(h);
      selfKwh += Math.min(g, c);
    }
    return { gen, cons, price, soc: socAt(hod), soldE, co2: selfKwh * 0.28 };
  }, [hod]);

  const pts = useMemo(() => {
    const genPts = [], consPts = [], pricePts = [];
    for (let i = 0; i <= 48; i++) {
      const h = (i / 48) * 24;
      genPts.push({ x: h, y: GEN_PEAK * genCurve(h) });
      consPts.push({ x: h, y: CONS_PEAK * consCurve(h) });
      pricePts.push({ x: h, y: priceAt(h) * 100 });
    }
    return { genPts, consPts, pricePts };
  }, []);

  // Credit ledger (season to date) — §5 priority pool, funded by surplus sales.
  const ledger = { earned: 2140, distributed: 1480 };

  const selHome = HOMES.find((h) => h.id === sel);
  const selStats = selHome && homeStats(selHome, hod);
  const clock = `${String(Math.floor(hod)).padStart(2, "0")}:${String(Math.floor((hod % 1) * 60)).padStart(2, "0")}`;

  return (
    <div className="sim-dash">
      <div className="dash-inner">
        <div className="dash-head">
          <div>
            <div className="dash-title">Community Orchestrator — Camden Row</div>
            <div className="dash-sub">8 homes · 1 virtual power plant · every figure from deterministic calculators</div>
          </div>
          <div className="dash-headright">
            <div className="dash-live"><span className="sim-ai-dot" /> LIVE · {clock}</div>
            {onClose && (
              <button className="sim-lab-close" onClick={onClose} title="Back to the story (Esc)">
                <Ic.close style={{ width: 14, height: 14 }} />
              </button>
            )}
          </div>
        </div>

        {/* KPI row */}
        <div className="dash-kpis">
          <Kpi k="Generating now" v={`${now.gen.toFixed(1)} kW`} sub="rooftop solar, pooled" color="var(--eco)" />
          <Kpi k="Consuming now" v={`${now.cons.toFixed(1)} kW`} sub="all 8 households" color="var(--cyan)" />
          <Kpi k="Community battery" v={`${Math.round(now.soc * 100)}%`} sub="shared 40 kWh hub" />
          <Kpi k="Flex price" v={`${(now.price * 100).toFixed(1)} c/kWh`} sub="DSO balancing market" color="var(--amber, #F5B942)" />
          <Kpi k="Sold today" v={fmtE(now.soldE)} sub="surplus → grid" />
          <Kpi k="CO₂ avoided today" v={`${now.co2.toFixed(0)} kg`} sub="self-consumed clean power" color="var(--eco)" />
        </div>

        {/* Charts + ledger */}
        <div className="dash-grid">
          <div className="dash-card">
            <div className="dash-card-t">Community energy balance · 24 h</div>
            <div className="dash-card-s">When the teal line is above the blue one, the street has surplus to store or sell.</div>
            <LineChart
              series={[
                { name: "Generation", color: C.gen, pts: pts.genPts },
                { name: "Consumption", color: C.cons, pts: pts.consPts },
              ]}
              unit="kW" nowX={hod}
            />
          </div>
          <div className="dash-card">
            <div className="dash-card-t">Flexibility market · 24 h</div>
            <div className="dash-card-s">GreenPulse bids the street's stored surplus when the price peaks (evening).</div>
            <LineChart
              series={[{ name: "Price", color: C.mkt, pts: pts.pricePts }]}
              unit="c/kWh" yFmt={(v) => v.toFixed(1)} nowX={hod}
            />
            <div className="dash-bids">
              <span className="dash-bid"><b>Active bid</b> 12 kW · 18:00–20:00</span>
              <span className="dash-bid ok"><b>Last dispatch</b> 9.5 kWh · accepted ✓</span>
            </div>
          </div>
          <div className="dash-card">
            <div className="dash-card-t">Credit ledger</div>
            <div className="dash-card-s">Surplus sales fund a shared pool. Credits flow by priority: own battery → own surplus → community pool.</div>
            <div className="dash-ledger">
              <div className="dash-ledger-row"><span>Earned from surplus</span><b style={{ color: "var(--eco)" }}>{fmtE(ledger.earned)}</b></div>
              <div className="dash-ledger-row"><span>Distributed to households</span><b style={{ color: "var(--cyan)" }}>{fmtE(ledger.distributed)}</b></div>
              <div className="dash-ledger-row"><span>Available in pool</span><b>{fmtE(ledger.earned - ledger.distributed)}</b></div>
              <div className="sim-lab-bar" style={{ marginTop: 8 }}>
                <div className="sim-lab-bar-fill" style={{ width: `${(ledger.distributed / ledger.earned) * 100}%` }} />
              </div>
              <div className="dash-kpi-sub" style={{ marginTop: 6 }}>{Math.round((ledger.distributed / ledger.earned) * 100)}% of pool distributed · 3 energy-poor homes prioritised</div>
            </div>
          </div>
        </div>

        {/* Households monitor */}
        <div className="dash-card">
          <div className="dash-card-t">Households — live monitor</div>
          <div className="dash-card-s">Click a row for the household view. Privacy-preserving: the orchestrator sees only what coordination needs.</div>
          <table className="dash-table">
            <thead>
              <tr><th>Home</th><th>Tenure</th><th>BER</th><th>Solar</th><th>Load</th><th>Status</th><th>Savings/yr</th><th></th></tr>
            </thead>
            <tbody>
              {HOMES.map((h) => {
                const st = homeStats(h, hod);
                const meta = STATUS_META[st.status];
                return (
                  <tr key={h.id} className={sel === h.id ? "sel" : ""} onClick={() => setSel(h.id)}>
                    <td><b>No.{h.no}</b>{h.energyPoor && <span title="Energy-poor household" style={{ marginLeft: 5 }}>⚠</span>}</td>
                    <td className="dash-dim">{h.tenure}</td>
                    <td><span className="sim-lab-ber" style={{ marginLeft: 0, color: hex(berColor(h.berAfter[0])), borderColor: hex(berColor(h.berAfter[0])) }}>{h.berAfter}</span></td>
                    <td style={{ color: st.gen > 0.05 ? "var(--eco)" : "rgba(255,255,255,0.3)" }}>{st.gen > 0.05 ? `${st.gen.toFixed(1)} kW` : "—"}</td>
                    <td>{st.load.toFixed(1)} kW</td>
                    <td><span className="dash-status" style={{ color: meta.color, borderColor: meta.color }}>{meta.icon} {meta.label}</span></td>
                    <td style={{ color: "var(--eco)" }}>{fmtE(st.savings)}</td>
                    <td><button className="dash-labbtn" onClick={(e) => { e.stopPropagation(); onOpenLab(h.id); }}>Lab →</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Household drill-down */}
        {selHome && (
          <div className="dash-card dash-detail" key={selHome.id}>
            <div className="dash-card-t">
              Household view — No.{selHome.no} <span className="dash-dim" style={{ fontWeight: 400 }}>· {selHome.tenure}</span>
            </div>
            <div className="dash-detail-grid">
              <div>
                <div className="dash-card-s" style={{ marginBottom: 6 }}>Where today's energy came from</div>
                <MixBar mix={selStats.mix} />
                <div className="dash-card-s" style={{ margin: "14px 0 6px" }}>Credits applied — §5 priority order</div>
                <div className="dash-prio">
                  <span className={"dash-chip" + (selHome.solarHost ? " on" : "")}>P1 · own battery {selHome.solarHost ? "✓" : "—"}</span>
                  <span className={"dash-chip" + (selHome.solarHost ? " on" : "")}>P2 · sell surplus {selHome.solarHost ? "✓" : "—"}</span>
                  <span className={"dash-chip" + (selHome.energyPoor ? " on pool" : "")}>P3 · community pool {selHome.energyPoor ? `✓ ${fmtE(210)}` : "not needed"}</span>
                </div>
              </div>
              <div>
                <div className="dash-ledger-row"><span>Bill before GreenPulse</span><b>{fmtE(1450 + selHome.heatLoss0 * 1400)}</b></div>
                <div className="dash-ledger-row"><span>Bill after (incl. credits)</span><b style={{ color: "var(--eco)" }}>{fmtE(1450 + selHome.heatLoss0 * 1400 - selStats.savings)}</b></div>
                <div className="dash-ledger-row"><span>Net savings / yr</span><b style={{ color: "var(--eco)" }}>{fmtE(selStats.savings)}</b></div>
                <div className="dash-ledger-row"><span>Forecast next hour</span>
                  <b>{(KWP_SHARE[selHome.id] || 0) > 0 ? `☀ ${((KWP_SHARE[selHome.id] || 0) * GEN_PEAK * genCurve((hod + 1) % 24)).toFixed(1)} kW` : "☀ 0 kW"} · ⌂ {((BAND_USE[selHome.berAfter[0]] / LOAD_TOTAL) * CONS_PEAK * consCurve((hod + 1) % 24)).toFixed(1)} kW</b>
                </div>
                <div className="dash-agent">
                  <PulseOrb size="sm" />
                  <span>
                    {selHome.energyPoor
                      ? "This home draws shared clean power at cost and gets pool credits first — no action needed tonight."
                      : selHome.solarHost
                        ? "Exporting through the afternoon; I'll hold 30% battery back for the evening price peak."
                        : "Balanced today. I'll flag if tomorrow's forecast changes the plan."}
                  </span>
                </div>
                <button className="sim-pbtn" style={{ marginTop: 10 }} onClick={() => onOpenLab(selHome.id)}>
                  Simulate upgrades on this home <Ic.arrow style={{ width: 13, height: 13 }} />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="dash-foot">Conceptual prototype — deterministic demo data · GDPR: household detail visible only with consent · Esc or D returns to the story</div>
      </div>
    </div>
  );
}
