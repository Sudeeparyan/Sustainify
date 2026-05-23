import { useState, useMemo } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziBubble } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

const FOCUS_AREAS = [
  { id: "heat", title: "Heat & warmth", sub: "The front room, the November bill, draughts", score: 48, tone: "amber", ico: "thermo", drivers: ["Solid-brick wall · no insulation", "Single-pane front sash", "Boiler short-cycling"] },
  { id: "power", title: "Power & spend", sub: "Tariff, peak hours, the shower running at 7am", score: 71, tone: "eco", ico: "bolt", drivers: ["No time-of-use tariff yet", "Shower draws 9.5 kW at peak", "Standby load 0.31 kW idle"] },
  { id: "water", title: "Water & hot water", sub: "Cylinder losses, shower minutes, garden tap", score: 64, tone: "cyan", ico: "droplet", drivers: ["No lagging jacket on cylinder", "Shower averages 11 min", "No water meter installed"] },
  { id: "air", title: "Air & comfort", sub: "Mould risk, ventilation, the bedroom in winter", score: 58, tone: "violet", ico: "spark", drivers: ["No mechanical ventilation", "Damp patch · back bedroom corner", "CO₂ peaks of 1,400 ppm at night"] },
  { id: "resilience", title: "Energy resilience", sub: "Outages, the insulin fridge, storm season", score: 55, tone: "rose", ico: "shield", drivers: ["No battery storage", "Medical load not on a dedicated circuit", "Generator runtime unknown"] },
  { id: "embodied", title: "Embodied & purchasing", sub: "What you buy, who you buy from", score: 73, tone: "eco", ico: "store", drivers: ["Beef + dairy heavy diet", "1 long-haul flight in last 12 mo", "Car: 2019 Skoda, 14,200 km/yr"] },
];

function ScoreGauge({ score, mean }) {
  const R = 110;
  const C = 2 * Math.PI * R;
  const arc = 0.75 * C;
  const pct = score / 100;
  return (
    <div style={{
      padding: 22, border: "1px solid var(--border)", borderRadius: 20,
      background: "linear-gradient(135deg, rgba(93,242,164,0.06), rgba(111,231,231,0.02))",
      display: "flex", alignItems: "center", gap: 24,
    }}>
      <svg viewBox="0 0 260 260" style={{ width: 200, height: 200 }}>
        <defs>
          <linearGradient id="gaugeGrad" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#FF8B74" />
            <stop offset="50%" stopColor="#F5C76A" />
            <stop offset="100%" stopColor="#5DF2A4" />
          </linearGradient>
        </defs>
        <circle cx="130" cy="130" r={R} fill="none" stroke="var(--surface-3)" strokeWidth="14"
          strokeDasharray={`${arc} ${C}`} strokeLinecap="round" transform="rotate(135 130 130)" />
        <circle cx="130" cy="130" r={R} fill="none" stroke="url(#gaugeGrad)" strokeWidth="14"
          strokeDasharray={`${arc * pct} ${C}`} strokeLinecap="round" transform="rotate(135 130 130)"
          style={{ transition: "stroke-dasharray 1s ease-out", filter: "drop-shadow(0 0 8px rgba(93,242,164,0.4))" }} />
        <g transform={`rotate(${135 + 270 * (mean / 100)} 130 130)`}>
          <line x1="130" y1="20" x2="130" y2="32" stroke="var(--border-strong)" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <text x="130" y="138" textAnchor="middle" fontFamily="var(--serif)" fontSize="56" fill="var(--ink)" letterSpacing="-2">{score}</text>
        <text x="130" y="162" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--ink-4)" letterSpacing="1.5">/ 100</text>
      </svg>
      <div>
        <div className="eyebrow">Composite score</div>
        <div style={{ marginTop: 10, fontSize: 13.5, color: "var(--ink-2)", lineHeight: 1.55 }}>
          You're <strong style={{ color: "var(--eco)" }}>+12</strong> above the D2 cohort
          median, <strong style={{ color: "var(--amber)" }}>−9</strong> below the Dublin 2 street average.
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 14, fontSize: 11.5, color: "var(--ink-3)", fontFamily: "var(--mono)" }}>
          <span>74th pct · D02</span>
          <span style={{ color: "var(--ink-4)" }}>·</span>
          <span>52nd pct · Ireland</span>
        </div>
      </div>
    </div>
  );
}

function FocusCard({ a, picked, onToggle }) {
  const Icon = Ic[a.ico] || Ic.spark;
  const toneMap = {
    eco:    { c: "var(--eco)",    bg: "rgba(93,242,164,0.06)",  bd: "rgba(93,242,164,0.22)" },
    cyan:   { c: "var(--cyan)",   bg: "rgba(111,231,231,0.06)", bd: "rgba(111,231,231,0.22)" },
    amber:  { c: "var(--amber)",  bg: "rgba(245,199,106,0.06)", bd: "rgba(245,199,106,0.22)" },
    violet: { c: "var(--violet)", bg: "rgba(182,156,255,0.06)", bd: "rgba(182,156,255,0.22)" },
    rose:   { c: "var(--rose)",   bg: "rgba(255,139,116,0.06)", bd: "rgba(255,139,116,0.22)" },
  };
  const t = toneMap[a.tone] || toneMap.eco;
  return (
    <div onClick={onToggle} className="card-hover" style={{
      padding: 18, borderRadius: 14,
      background: picked ? t.bg : "var(--surface)",
      border: `1.5px solid ${picked ? t.c : "var(--border)"}`,
      cursor: "pointer", position: "relative",
      boxShadow: picked ? `0 0 28px ${t.c}20, inset 0 0 0 1px ${t.c}22` : "none",
      transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
    }}>
      <div style={{
        position: "absolute", top: 14, right: 14,
        width: 20, height: 20, borderRadius: 6,
        background: picked ? t.c : "transparent",
        border: `1.5px solid ${picked ? t.c : "var(--border-strong)"}`,
        display: "grid", placeItems: "center", color: "#032018",
        transition: "all 0.2s",
        boxShadow: picked ? `0 0 12px ${t.c}66` : "none",
      }}>
        {picked && <Ic.check style={{ width: 12, height: 12 }} />}
      </div>
      <div style={{
        width: 40, height: 40, borderRadius: 11,
        background: "var(--surface-2)", border: `1px solid ${t.bd}`,
        display: "grid", placeItems: "center", color: t.c,
        boxShadow: picked ? `0 0 16px ${t.c}33` : "none",
        transition: "box-shadow 0.25s",
      }}>
        <Icon style={{ width: 18, height: 18 }} />
      </div>
      <div style={{ fontFamily: "var(--serif)", fontSize: 20, marginTop: 14, lineHeight: 1.15 }}>{a.title}</div>
      <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 6, lineHeight: 1.5 }}>{a.sub}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontFamily: "var(--serif)", fontSize: 28, color: t.c, letterSpacing: -0.5 }}>{a.score}</span>
        <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--ink-4)" }}>/ 100</span>
      </div>
      <div style={{ marginTop: 10, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
        <div style={{ fontSize: 10.5, color: "var(--ink-4)", fontFamily: "var(--mono)", letterSpacing: 1.2, textTransform: "uppercase" }}>Drivers</div>
        <ul style={{ margin: "8px 0 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
          {a.drivers.map((d, i) => (
            <li key={i} style={{ fontSize: 12, color: "var(--ink-2)", display: "flex", gap: 8, lineHeight: 1.4 }}>
              <span style={{ color: t.c, flexShrink: 0 }}>·</span>{d}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function FocusScreen({ onGo }) {
  const [picked, setPicked] = useState({ heat: true, power: true });
  const [goal, setGoal] = useState("warm-by-nov");
  const pickedCount = Object.values(picked).filter(Boolean).length;
  const avgScore = useMemo(() => {
    const arr = FOCUS_AREAS.map(a => a.score);
    return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
  }, []);

  function toggle(id) { setPicked(p => ({ ...p, [id]: !p[id] })); }

  return (
    <div className="screen" style={{ overflowY: "auto", background: "var(--bg-ambient)" }}>
      <Topbar current="focus" onGo={onGo} />
      <div style={{ padding: "28px 36px 80px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 28, alignItems: "flex-start" }}>
        <div>
          <div className="eyebrow">07 · Score & focus</div>
          <h2 className="h2" style={{ marginTop: 8 }}>
            Your composite is <em style={{ color: "var(--eco)", fontStyle: "italic" }}>62 / 100.</em>
          </h2>
          <p style={{ marginTop: 12, maxWidth: 540, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.55 }}>
            Pick the bits of your home that bother you most — Suzi will weight the plan around those.
          </p>
        </div>
        <ScoreGauge score={62} mean={avgScore} />
      </div>

      <div style={{ marginTop: 34 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <h3 style={{ margin: 0, fontFamily: "var(--serif)", fontWeight: 400, fontSize: 22 }}>Six pillars · pick what matters</h3>
          <span style={{ fontSize: 11.5, color: "var(--ink-3)", fontFamily: "var(--mono)", letterSpacing: 1.2 }}>
            {pickedCount} picked · re-ranks the plan
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginTop: 16 }}>
          {FOCUS_AREAS.map((a, i) => (
            <div key={a.id} className="stagger-in" style={{ animationDelay: `${0.08 + i * 0.07}s` }}>
              <FocusCard a={a} picked={!!picked[a.id]} onToggle={() => toggle(a.id)} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 34 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontFamily: "var(--serif)", fontWeight: 400, fontSize: 22 }}>Set a goal Suzi can chase</h3>
          <span style={{ fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--mono)", letterSpacing: 1.2 }}>one at a time · changeable any time</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            { id: "warm-by-nov", t: "Warm front room by November", n: "Targets the worst-rated wall + sash window first." },
            { id: "under-1500",  t: "Annual energy bill under €1,500", n: "Tariff switch + shifting + insulation, in that order." },
            { id: "no-gas-2028", t: "Off gas by 2028", n: "Sequences boiler retirement, heat-pump grant, PV." },
            { id: "co2-half",    t: "Halve household CO₂ by 2030", n: "11-action programme, grant-stacked, 5.4 t cut." },
          ].map((g, i) => (
            <button
              key={g.id}
              onClick={() => setGoal(g.id)}
              className="stagger-in"
              style={{
                padding:18, borderRadius:14, textAlign:"left",
                background: goal === g.id ? "rgba(93,242,164,0.09)" : "var(--surface)",
                border: `1px solid ${goal === g.id ? "rgba(93,242,164,0.45)" : "var(--border)"}`,
                cursor:"pointer",
                transition:"all 0.25s cubic-bezier(0.16,1,0.3,1)",
                boxShadow: goal === g.id ? "0 0 24px rgba(93,242,164,0.12), inset 0 1px 0 rgba(255,255,255,0.05)" : "none",
                animationDelay: `${0.3 + i * 0.07}s`,
              }}
            >
              <div style={{
                display:"inline-flex", alignItems:"center", justifyContent:"center",
                width:18, height:18, borderRadius:999,
                background: goal === g.id ? "var(--eco)" : "transparent",
                border: `2px solid ${goal === g.id ? "var(--eco)" : "var(--border-strong)"}`,
                marginBottom:12,
                boxShadow: goal === g.id ? "0 0 12px var(--eco)" : "none",
                transition: "all 0.2s",
              }}>
                {goal === g.id && <span style={{ width:7, height:7, borderRadius:"50%", background:"var(--on-eco)" }} />}
              </div>
              <div style={{ fontFamily:"var(--serif)", fontSize:18, lineHeight:1.2 }}>{g.t}</div>
              <div style={{ fontSize:12, color:"var(--ink-3)", marginTop:8, lineHeight:1.5 }}>{g.n}</div>
            </button>
          ))}
        </div>
      </div>

      <SuziBubble style={{ marginTop: 22 }}>
        With heat and power picked and "warm by November" as the goal, your plan
        re-ranks: front sash secondary glazing first (€480, two weeks), then
        draught-proofing, then a smart thermostat. The heat pump moves out to 2027.
      </SuziBubble>

      <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
        <button className="btn btn-primary" onClick={() => onGo("recs")}>
          See the re-ranked plan <Ic.arrow style={{ width: 14, height: 14 }} />
        </button>
        <button className="btn btn-ghost" onClick={() => onGo("marketplace")}>Or jump to suppliers</button>
      </div>
      </div>
    </div>
  );
}
