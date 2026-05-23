import { useState, useEffect } from "react";
import Ic from "../components/shared/Icons.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

// Container: height 360px, SVG viewBox="0 0 900 360"
// Node centers: Solar(450,58) Battery(450,200) Grid(108,200) Home(792,200) EV(450,320)
// Node radii:   Solar=48      Battery=64        Grid=48       Home=48       EV=29

const CIRCUITS = [
  { num: "01", label: "Medical fridge (insulin)",  watts: 85,  prio: "CRITICAL", tone: "rose"  },
  { num: "02", label: "Smoke + CO alarms",          watts: 12,  prio: "CRITICAL", tone: "rose"  },
  { num: "03", label: "Kitchen fridge / freezer",   watts: 180, prio: "HIGH",     tone: "amber" },
  { num: "04", label: "Heating circulation pump",   watts: 65,  prio: "HIGH",     tone: "amber" },
];

const FLOWS = [
  { label: "Solar generated",   value: "14.2 kWh", pct: 1.00, color: "var(--eco)"   },
  { label: "Battery cycled",    value: "8.4 kWh",  pct: 0.59, color: "var(--eco)"   },
  { label: "Sold back to grid", value: "3.1 kWh",  pct: 0.22, color: "var(--cyan)"  },
  { label: "Drawn from grid",   value: "2.8 kWh",  pct: 0.20, color: "var(--amber)" },
];

const BATT_PCT = [73, 71, 68, 64, 60, 55, 51, 47, 44, 42, 40, 38];

// Energy particle dots that animate along an SVG path
function FlowParticles({ pathD, color, dur, count = 3, opacity = 0.9 }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} r={i === 1 ? 4 : 3} fill={color} opacity={opacity}
          style={{ filter: `drop-shadow(0 0 5px ${color})` }}>
          <animateMotion
            dur={dur}
            begin={`${-(i / count) * parseFloat(dur)}s`}
            repeatCount="indefinite"
            path={pathD}
          />
        </circle>
      ))}
    </>
  );
}

function NodeRing({ value, unit, color, pct = 0.75, size = 100, live, delay = 0, pulse = false }) {
  const r = size / 2 - 9;
  const circ = 2 * Math.PI * r;
  const filled = circ * (live ? pct : 0);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      {pulse && (
        <div style={{
          position: "absolute", inset: -8, borderRadius: "50%",
          background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`,
          animation: "node-pulse 2.4s ease-out infinite",
          animationDelay: `${delay}s`,
        }} />
      )}
      <svg width={size} height={size} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="rgba(255,255,255,0.06)" strokeWidth={7} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={7}
          strokeDasharray={`${filled} ${circ}`}
          strokeLinecap="round"
          style={{
            transition: `stroke-dasharray 1.6s cubic-bezier(0.34,1.2,0.64,1)`,
            transitionDelay: `${delay}s`,
            filter: `drop-shadow(0 0 10px ${color}90)`,
          }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0, display: "flex",
        flexDirection: "column", alignItems: "center", justifyContent: "center",
        opacity: live ? 1 : 0, transition: `opacity 0.6s ease ${delay + 0.4}s`,
      }}>
        <div style={{
          fontFamily: "var(--serif)", fontSize: size > 110 ? 28 : 20,
          color, lineHeight: 1, letterSpacing: "-0.5px",
        }}>{value}</div>
        <div style={{
          fontSize: 9.5, color: "var(--ink-4)", fontFamily: "var(--mono)",
          marginTop: 3, letterSpacing: 0.5,
        }}>{unit}</div>
      </div>
    </div>
  );
}

function NodeLabel({ title, sub, live, delay = 0 }) {
  return (
    <div style={{
      textAlign: "center", marginTop: 7,
      opacity: live ? 1 : 0, transform: live ? "none" : "translateY(6px)",
      transition: `opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
    }}>
      <div style={{ fontSize: 9.5, color: "var(--ink-3)", fontFamily: "var(--mono)", letterSpacing: 1.4, textTransform: "uppercase" }}>{title}</div>
      {sub && <div style={{ fontSize: 10, color: "var(--ink-4)", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

export default function ResilienceScreen({ onGo }) {
  const [live, setLive] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLive(true), 200); return () => clearTimeout(t); }, []);

  return (
    <div className="screen" style={{ padding: "32px 40px 80px" }}>
      <Topbar current="resilience" onGo={onGo} />

      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "flex-start",
        marginTop: 28, flexWrap: "wrap", gap: 12,
        opacity: live ? 1 : 0, transform: live ? "none" : "translateY(10px)",
        transition: "opacity 0.5s ease, transform 0.5s ease",
      }}>
        <div>
          <div className="eyebrow">09 · Energy resilience</div>
          <h2 className="h2" style={{ marginTop: 8 }}>
            Your microgrid, <em style={{ color: "var(--eco)", fontStyle: "italic" }}>right now.</em>
          </h2>
        </div>
        <div style={{
          marginTop: 12, padding: "6px 14px", display: "flex", alignItems: "center", gap: 8,
          background: "rgba(93,242,164,0.08)", border: "1px solid rgba(93,242,164,0.3)",
          borderRadius: 999, fontSize: 11, fontFamily: "var(--mono)",
          letterSpacing: 1.2, color: "var(--eco)", whiteSpace: "nowrap",
        }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--eco)", display: "inline-block", animation: "live-blink 1.8s ease-in-out infinite" }} />
          GRID STABLE · ESB NETWORKS
        </div>
      </div>

      {/* ── Microgrid visualization ─────────────────────────────────────────── */}
      <div style={{
        marginTop: 26, position: "relative", height: 360,
        background: "linear-gradient(160deg, rgba(8,22,18,0.9) 0%, rgba(4,12,10,0.97) 100%)",
        border: "1px solid rgba(93,242,164,0.12)", borderRadius: 22, overflow: "hidden",
        opacity: live ? 1 : 0, transform: live ? "none" : "translateY(14px) scale(0.99)",
        transition: "opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s",
      }}>
        {/* Atmospheric background glow */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: "radial-gradient(ellipse 60% 50% at 50% 55%, rgba(93,242,164,0.05) 0%, transparent 70%)",
        }} />
        {/* Dot grid */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }} />

        {/* SVG energy flow lines + particles — viewBox 900×360, preserveAspectRatio=none */}
        <svg
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
          viewBox="0 0 900 360"
          preserveAspectRatio="none"
        >
          <defs>
            <filter id="glow-eco"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <filter id="glow-amb"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <filter id="glow-vio"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>

          {/* Static dashed connection lines */}
          {/* Solar → Battery */}
          <line x1="450" y1="106" x2="450" y2="136" stroke="rgba(93,242,164,0.25)" strokeWidth="2" strokeDasharray="5 4" />
          {/* Grid → Battery */}
          <line x1="156" y1="200" x2="386" y2="200" stroke="rgba(245,199,106,0.25)" strokeWidth="2" strokeDasharray="5 4" />
          {/* Battery → Home */}
          <line x1="514" y1="200" x2="744" y2="200" stroke="rgba(182,156,255,0.25)" strokeWidth="2" strokeDasharray="5 4" />
          {/* Battery → EV */}
          <line x1="450" y1="264" x2="450" y2="291" stroke="rgba(93,242,164,0.15)" strokeWidth="2" strokeDasharray="5 4" />

          {/* Animated energy flow particles */}
          {live && (
            <>
              <FlowParticles pathD="M 450 106 L 450 136" color="#5DF2A4" dur="1.4s" count={3} />
              <FlowParticles pathD="M 156 200 L 386 200" color="#F5C76A" dur="2s"   count={3} />
              <FlowParticles pathD="M 514 200 L 744 200" color="#B69CFF" dur="1.8s" count={3} />
              <FlowParticles pathD="M 450 264 L 450 291" color="#5DF2A4" dur="2.2s" count={2} opacity={0.45} />
            </>
          )}
        </svg>

        {/* Solar PV — top center: 50%, 58px from top */}
        <div style={{ position: "absolute", left: "50%", top: 58, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <NodeRing value="3.6" unit="kW" color="var(--eco)" pct={0.82} size={96} live={live} delay={0.3} pulse />
          <NodeLabel title="Solar PV" sub="6.4 kWp · S-facing" live={live} delay={0.6} />
        </div>

        {/* Battery — center: 50%, 200px */}
        <div style={{ position: "absolute", left: "50%", top: 200, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <NodeRing value="9.9" unit="kWh" color="var(--eco)" pct={0.73} size={128} live={live} delay={0.1} pulse />
          <NodeLabel title="Battery · 73%" live={live} delay={0.4} />
        </div>

        {/* ESB Grid — left: 12%, 200px */}
        <div style={{ position: "absolute", left: "12%", top: 200, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <NodeRing value="2.8" unit="kW" color="var(--amber)" pct={0.62} size={96} live={live} delay={0.5} />
          <NodeLabel title="ESB Grid" sub="250V · 50Hz" live={live} delay={0.8} />
        </div>

        {/* Home Load — right: 12% from right, 200px */}
        <div style={{ position: "absolute", right: "12%", top: 200, transform: "translate(50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <NodeRing value="1.9" unit="kW" color="#B69CFF" pct={0.45} size={96} live={live} delay={0.4} />
          <NodeLabel title="Home Load" sub="6 critical · 14 std" live={live} delay={0.7} />
        </div>

        {/* EV Charger — bottom center, 320px */}
        <div style={{ position: "absolute", left: "50%", top: 320, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14,
            background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
            display: "grid", placeItems: "center",
            opacity: live ? 1 : 0, transition: "opacity 0.5s ease 0.9s",
          }}>
            <Ic.bolt style={{ width: 20, height: 20, color: "var(--ink-3)" }} />
          </div>
          <div style={{ textAlign: "center", opacity: live ? 1 : 0, transition: "opacity 0.5s ease 1s" }}>
            <div style={{ fontSize: 9.5, color: "var(--ink-4)", fontFamily: "var(--mono)", letterSpacing: 1 }}>0 kW · CHARGER</div>
            <div style={{ fontSize: 9, color: "var(--ink-4)", fontFamily: "var(--mono)" }}>Powerwall 3 · 11.5 kWh</div>
          </div>
        </div>
      </div>

      {/* ── 3 bottom cards ─────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18, marginTop: 18 }}>

        {/* Critical Circuit Hierarchy */}
        <div className="card" style={{
          padding: 20,
          opacity: live ? 1 : 0, transform: live ? "none" : "translateY(12px)",
          transition: "opacity 0.55s ease 0.6s, transform 0.55s ease 0.6s",
        }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Critical circuit hierarchy</div>
          {CIRCUITS.map((c, i) => {
            const tc = c.tone === "rose" ? "var(--rose)" : "var(--amber)";
            return (
              <div key={c.num} style={{
                display: "grid", gridTemplateColumns: "18px 1fr auto auto",
                gap: 8, alignItems: "center",
                padding: "9px 0",
                borderBottom: i < CIRCUITS.length - 1 ? "1px solid var(--border)" : "none",
                opacity: live ? 1 : 0,
                transition: `opacity 0.4s ease ${0.75 + i * 0.1}s`,
              }}>
                <span style={{ fontFamily: "var(--mono)", fontSize: 9.5, color: "var(--ink-4)" }}>{c.num}</span>
                <span style={{ fontSize: 12.5, color: "var(--ink)" }}>{c.label}</span>
                <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: tc, whiteSpace: "nowrap" }}>{c.watts} W</span>
                <span style={{
                  fontSize: 9, fontFamily: "var(--mono)", color: tc,
                  background: `${tc}18`, border: `1px solid ${tc}35`,
                  padding: "2px 6px", borderRadius: 4, letterSpacing: 0.5,
                }}>{c.prio}</span>
              </div>
            );
          })}
        </div>

        {/* Reserve Forecast */}
        <div className="card" style={{
          padding: 20,
          opacity: live ? 1 : 0, transform: live ? "none" : "translateY(12px)",
          transition: "opacity 0.55s ease 0.75s, transform 0.55s ease 0.75s",
        }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Reserve forecast</div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 32, lineHeight: 1.1, marginBottom: 4 }}>14h 22m</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginBottom: 20 }}>of critical-load runtime</div>
          <div style={{ fontSize: 9.5, color: "var(--ink-4)", fontFamily: "var(--mono)", letterSpacing: 1, marginBottom: 8, textTransform: "uppercase" }}>Battery % · Next 12 hours</div>
          <svg viewBox="0 0 100 44" style={{ width: "100%", height: 44 }} preserveAspectRatio="none">
            <defs>
              <linearGradient id="bGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5DF2A4" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#5DF2A4" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path
              d={`M 0 ${44 - (BATT_PCT[0] / 100) * 40} ${BATT_PCT.map((v, i) => `L ${(i / (BATT_PCT.length - 1)) * 100} ${44 - (v / 100) * 40}`).join(" ")} L 100 44 L 0 44 Z`}
              fill="url(#bGrad)"
            />
            <polyline
              points={BATT_PCT.map((v, i) => `${(i / (BATT_PCT.length - 1)) * 100},${44 - (v / 100) * 40}`).join(" ")}
              fill="none" stroke="#5DF2A4" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"
            />
            {/* Animated scrub dot */}
            {live && (
              <circle cx={((BATT_PCT.length - 1) / (BATT_PCT.length - 1)) * 100} cy={44 - (BATT_PCT[BATT_PCT.length - 1] / 100) * 40} r="3" fill="#5DF2A4"
                style={{ filter: "drop-shadow(0 0 4px #5DF2A4)", animation: "live-blink 2s ease-in-out infinite" }} />
            )}
          </svg>
        </div>

        {/* Today's Flows */}
        <div className="card" style={{
          padding: 20,
          opacity: live ? 1 : 0, transform: live ? "none" : "translateY(12px)",
          transition: "opacity 0.55s ease 0.9s, transform 0.55s ease 0.9s",
        }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Today's flows</div>
          {FLOWS.map((f, i) => (
            <div key={f.label} style={{
              padding: "10px 0",
              borderBottom: i < FLOWS.length - 1 ? "1px solid var(--border)" : "none",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: f.color, flexShrink: 0, boxShadow: `0 0 6px ${f.color}` }} />
                  <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{f.label}</span>
                </div>
                <span style={{ fontFamily: "var(--mono)", fontSize: 13, color: f.color, fontWeight: 600 }}>{f.value}</span>
              </div>
              <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: 2,
                  background: f.color, boxShadow: `0 0 8px ${f.color}50`,
                  width: live ? `${f.pct * 100}%` : "0%",
                  transition: `width 1.2s cubic-bezier(0.34,1.1,0.64,1) ${1.1 + i * 0.15}s`,
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Animation keyframes */}
      <style>{`
        @keyframes node-pulse {
          0%   { transform: scale(1);    opacity: 0.6; }
          50%  { transform: scale(1.18); opacity: 0.15; }
          100% { transform: scale(1.4);  opacity: 0; }
        }
        @keyframes live-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
