import { useState } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziBubble } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

const RECS_DATA = [
  {
    bucket: "immediate",
    label: "Immediate",
    color: "var(--eco)",
    icon: "spark",
    items: [
      {
        id: "thermostat",
        title: "Smart thermostat schedule",
        desc: "Programme overnight setback to 17°C and away mode — zero hardware cost.",
        cost: "€0", saving: "€186/yr", co2: "340 kg/yr", payback: "0 months",
        grant: null, tag: "Behaviour",
        action: "Set it up",
      },
      {
        id: "solar-shift",
        title: "Solar load shifting",
        desc: "Run heavy appliances (dishwasher, washer) during your 10–15:00 solar peak.",
        cost: "€0", saving: "€98/yr", co2: "110 kg/yr", payback: "Immediate",
        grant: null, tag: "Behaviour",
        action: "Schedule now",
      },
    ],
  },
  {
    bucket: "short",
    label: "Short-term",
    color: "var(--cyan)",
    icon: "clock",
    items: [
      {
        id: "glazing",
        title: "Secondary glazing — bay window",
        desc: "Magnetic secondary pane on the single-pane front bay. DIY-friendly, removable.",
        cost: "€480", saving: "€320/yr", co2: "580 kg/yr", payback: "18 months",
        grant: "€1,600 SEAI", tag: "Upgrade",
        action: "Get quotes",
      },
      {
        id: "radiator-valves",
        title: "TRV radiator valves",
        desc: "Replace all manual valves with thermostatic heads — dial each room individually.",
        cost: "€240", saving: "€140/yr", co2: "255 kg/yr", payback: "21 months",
        grant: null, tag: "Upgrade",
        action: "Buy kit",
      },
    ],
  },
  {
    bucket: "medium",
    label: "Medium-term",
    color: "var(--amber)",
    icon: "euro",
    items: [
      {
        id: "insulation",
        title: "External wall insulation",
        desc: "100mm EPS wrap on all four walls. Biggest single improvement available for this property.",
        cost: "€9,200", saving: "€540/yr", co2: "980 kg/yr", payback: "8.5 years",
        grant: "€8,000 SEAI Better Energy", tag: "Retrofit",
        action: "Book survey",
      },
      {
        id: "battery",
        title: "Home battery storage (10 kWh)",
        desc: "Powerwall-compatible unit. Stores excess solar, powers overnight — grid-island during outages.",
        cost: "€7,400", saving: "€460/yr", co2: "620 kg/yr", payback: "7.8 years",
        grant: "€3,000 SEAI micro-gen", tag: "Clean energy",
        action: "Get quotes",
      },
    ],
  },
  {
    bucket: "long",
    label: "Long-term",
    color: "var(--violet)",
    icon: "bolt",
    items: [
      {
        id: "heatpump",
        title: "Air-to-water heat pump",
        desc: "Replace gas boiler with ASHP. Coefficient of Performance 3.5 — runs on your own solar.",
        cost: "€12,000", saving: "€780/yr", co2: "1,420 kg/yr", payback: "9.2 years",
        grant: "€6,500 SEAI heat pump", tag: "Heating",
        action: "Start journey",
      },
      {
        id: "solar",
        title: "Solar PV expansion (6.6 kWp)",
        desc: "Add 6 panels to existing 3.3 kWp array. Doubles generation, enables full self-sufficiency in summer.",
        cost: "€5,800", saving: "€520/yr", co2: "800 kg/yr", payback: "6.4 years",
        grant: "€900 micro-gen", tag: "Clean energy",
        action: "Get quotes",
      },
    ],
  },
];

export default function RecsScreen({ onGo }) {
  const [bucket, setBucket] = useState("all");

  const shown = bucket === "all" ? RECS_DATA : RECS_DATA.filter((b) => b.bucket === bucket);

  return (
    <div className="screen" style={{ overflowY: "auto", background: "var(--bg-ambient)" }}>
      <Topbar current="recs" onGo={onGo} />

      <div style={{ padding: "28px 32px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 8 }}>AI-personalised for Niamh · D02 XY45</div>
            <div className="h2">Your sustainability roadmap</div>
          </div>
          <SuziBubble>
            I've ranked these by impact-per-euro for your specific home. Start with the free wins, then the window and insulation — together they cover 48% of your potential savings.
          </SuziBubble>
        </div>

        {/* Summary row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            { label: "Total potential saving", val: "€2,244", unit: "/year",       color: "var(--eco)",    delay: 0.05 },
            { label: "CO₂ reduction",          val: "4.9 t",  unit: "/year",       color: "var(--cyan)",   delay: 0.12 },
            { label: "Available grants",       val: "€20,000",unit: "combined",    color: "var(--amber)",  delay: 0.19 },
            { label: "Actions identified",     val: "8",      unit: "tailored to you", color: "var(--violet)", delay: 0.26 },
          ].map((s) => (
            <div key={s.label} className="card card-hover stagger-in" style={{ padding:"16px 18px", animationDelay:`${s.delay}s`, borderTop:`2px solid ${s.color}44` }}>
              <div style={{ fontSize:11, color:"var(--ink-3)", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:8 }}>{s.label}</div>
              <div style={{ fontFamily:"var(--serif)", fontSize:28, fontWeight:700, color:s.color, textShadow:`0 0 24px ${s.color}44` }}>
                {s.val}{" "}
                <span style={{ fontSize:13, fontWeight:500, color:"var(--ink-2)" }}>{s.unit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: 8 }}>
          {[{ id: "all", label: "All recommendations" }, ...RECS_DATA.map((b) => ({ id: b.bucket, label: b.label }))].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setBucket(tab.id)}
              className="btn"
              style={{
                fontSize: 12.5, padding: "6px 16px",
                background: bucket === tab.id ? "var(--eco-soft)" : "transparent",
                borderColor: bucket === tab.id ? "var(--eco)" : "var(--border)",
                color: bucket === tab.id ? "var(--eco)" : "var(--ink-2)",
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Cards grouped by bucket */}
        {shown.map((group) => (
          <div key={group.bucket}>
            <div className="section-title">
              <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: 50, background: group.color, display: "inline-block", boxShadow: `0 0 10px ${group.color}` }} />
                {group.label} actions
              </h3>
            </div>
            <div className="recs-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
              {group.items.map((rec, idx) => (
                <div key={rec.id} className="rec-card card-hover gradient-border stagger-in" style={{ borderLeft:`2.5px solid ${group.color}66`, animationDelay:`${0.1 + idx * 0.1}s` }}>
                  <span className="badge">{rec.tag}</span>

                  <div>
                    <div style={{ fontSize: 11, color: group.color, fontFamily: "var(--mono)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>{group.label}</div>
                    <h4>{rec.title}</h4>
                    <p style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.55, margin: "8px 0 0" }}>{rec.desc}</p>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                    {[
                      { k: "Cost", v: rec.cost },
                      { k: "Savings", v: rec.saving },
                      { k: "CO₂ cut", v: rec.co2 },
                      { k: "Payback", v: rec.payback },
                    ].map((kv) => (
                      <div key={kv.k} className="kv">
                        <span className="k">{kv.k}</span>
                        <span className="v" style={{ fontSize: 15 }}>{kv.v}</span>
                      </div>
                    ))}
                  </div>

                  {rec.grant && (
                    <div style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "8px 12px", borderRadius: 8,
                      background: "rgba(245,199,106,0.08)", border: "1px solid rgba(245,199,106,0.25)",
                    }}>
                      <span style={{ fontSize: 14 }}>🏛️</span>
                      <span style={{ fontSize: 12, color: "var(--amber)" }}>{rec.grant}</span>
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 10 }}>
                    <button className="btn btn-primary" style={{ fontSize: 12.5 }} onClick={() => onGo("marketplace")}>
                      {rec.action} <Ic.arrow style={{ width: 13 }} />
                    </button>
                    <button className="btn" style={{ fontSize: 12.5 }}>Save</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}
