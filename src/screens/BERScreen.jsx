import { useState } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziBubble } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

const BER_SCALE = [
  { grade: "A1", color: "#00843D", range: "0–25" },
  { grade: "A2", color: "#00843D", range: "26–50" },
  { grade: "A3", color: "#00843D", range: "51–75" },
  { grade: "B1", color: "#4CAF50", range: "76–100" },
  { grade: "B2", color: "#8BC34A", range: "101–125" },
  { grade: "B3", color: "#CDDC39", range: "126–150" },
  { grade: "C1", color: "#FFF176", range: "151–175", current: true },
  { grade: "C2", color: "#FFD54F", range: "176–200" },
  { grade: "C3", color: "#FFB300", range: "201–225" },
  { grade: "D1", color: "#FF8F00", range: "226–260" },
  { grade: "D2", color: "#FF6D00", range: "261–300" },
  { grade: "E1", color: "#F4511E", range: "301–340" },
  { grade: "E2", color: "#E53935", range: "341–380" },
  { grade: "F",  color: "#D32F2F", range: "381–450" },
  { grade: "G",  color: "#B71C1C", range: "451+" },
];

export default function BERScreen({ onGo }) {
  const [activeIssue, setActiveIssue] = useState(0);

  const issues = [
    { ico: "🪟", title: "Single-pane bay window", impact: "High", saving: "€320/yr", action: "Secondary glazing or full replacement. SEAI grant up to €1,600 available." },
    { ico: "🌡️", title: "Gas combi boiler (2018)", impact: "Medium", saving: "€480/yr", action: "Heat pump upgrade: SEAI grant covers €4,500–€6,500. Payback 7–9 years." },
    { ico: "🏠", title: "Wall insulation (partial)", impact: "High", saving: "€540/yr", action: "External wall insulation: costs €8,000–€14,000. SEAI Better Energy grant up to €8,000." },
    { ico: "💨", title: "Air tightness below target", impact: "Medium", saving: "€180/yr", action: "Draught-proofing and door seals. DIY cost ~€150, no grant needed." },
  ];

  return (
    <div className="screen" style={{ overflowY: "auto", background: "var(--bg-ambient)" }}>
      <Topbar current="ber" onGo={onGo} />

      <div style={{ padding: "28px 32px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* BER cert top */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>

          {/* Left: rating + scale */}
          <div className="card" style={{ padding: 28 }}>
            <div className="eyebrow" style={{ marginBottom: 16 }}>Building Energy Rating · SEAI Certified</div>
            <div style={{ display: "flex", gap: 28, alignItems: "flex-start" }}>
              {/* Big grade badge */}
              <div style={{
                width: 110, height: 110, borderRadius: 20,
                background: "linear-gradient(135deg, #FFF176, #FFD54F)",
                display: "grid", placeItems: "center",
                boxShadow: "0 0 40px rgba(255,241,118,0.35)",
                flexShrink: 0,
              }}>
                <div style={{ fontFamily: "var(--serif)", fontSize: 44, fontWeight: 800, color: "#1a1200", lineHeight: 1 }}>C1</div>
              </div>
              <div>
                <div style={{ fontFamily: "var(--serif)", fontSize: 28, fontWeight: 700, marginBottom: 6 }}>162 kWh/m²/yr</div>
                <div style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
                  Your home uses <strong style={{ color: "var(--amber)" }}>23% more energy</strong> than the Irish average.<br />
                  CO₂ emissions: <strong>28.5 kgCO₂/m²/yr</strong> · Certificate valid until <strong>04/07/2035</strong>
                </div>
                <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
                  <button className="btn btn-primary" style={{ fontSize: 12.5 }} onClick={() => onGo("recs")}>
                    Get to A3 <Ic.arrow style={{ width: 13 }} />
                  </button>
                  <button className="btn" style={{ fontSize: 12.5 }}>
                    <Ic.download style={{ width: 13 }} /> Full report
                  </button>
                </div>
              </div>
            </div>

            {/* BER scale */}
            <div style={{ marginTop: 24 }}>
              <div style={{ fontSize: 11, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Energy rating scale</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {BER_SCALE.map((b) => (
                  <div key={b.grade} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "4px 10px",
                    borderRadius: 6,
                    background: b.current ? "rgba(255,241,118,0.12)" : "transparent",
                    border: b.current ? "1px solid rgba(255,241,118,0.4)" : "1px solid transparent",
                  }}>
                    <div style={{ width: 32, height: 20, borderRadius: 4, background: b.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: b.grade <= "B3" ? "#fff" : "#1a1a00" }}>{b.grade}</span>
                    </div>
                    <span style={{ fontSize: 11, color: b.current ? "var(--ink)" : "var(--ink-3)", fontFamily: "var(--mono)" }}>{b.range} kWh/m²/yr</span>
                    {b.current && <span style={{ marginLeft: "auto", fontSize: 10, color: "#FFF176", fontFamily: "var(--mono)", letterSpacing: 1 }}>YOUR HOME</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: upgrade pathway + Suzi */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card" style={{ padding: 22 }}>
              <div style={{ fontFamily: "var(--serif)", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Upgrade pathway</div>
              <div style={{ display: "flex", gap: 12, marginBottom: 18 }}>
                {[
                  { grade: "C1", color: "#FFF176", label: "Now" },
                  { grade: "B2", color: "#8BC34A", label: "Step 1" },
                  { grade: "A3", color: "#00843D", label: "Target" },
                ].map((step, i, arr) => (
                  <div key={step.grade} style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                    <div style={{ textAlign: "center", flex: 1 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: step.color, display: "grid", placeItems: "center", margin: "0 auto 4px" }}>
                        <span style={{ fontWeight: 800, fontSize: 16, color: step.grade <= "B3" ? "#fff" : "#1a1200" }}>{step.grade}</span>
                      </div>
                      <div style={{ fontSize: 10, color: "var(--ink-3)" }}>{step.label}</div>
                    </div>
                    {i < arr.length - 1 && <Ic.arrow style={{ width: 14, color: "var(--ink-4)", flexShrink: 0 }} />}
                  </div>
                ))}
              </div>
              <div style={{ padding: "12px 14px", borderRadius: 10, background: "rgba(0,132,61,0.08)", border: "1px solid rgba(0,132,61,0.25)" }}>
                <div style={{ fontSize: 12, color: "var(--eco)", fontWeight: 600, marginBottom: 4 }}>Potential if A3 achieved</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[["Energy bill", "−€1,540/yr"], ["CO₂ saved", "−3.8 t/yr"], ["SEAI grants", "up to €18,500"], ["Payback", "8–12 years"]].map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontSize: 10, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{k}</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <SuziBubble>
              Based on your BER C1 and 4,500 kWh usage, upgrading your front bay to secondary glazing + wall insulation is your fastest route to B2 — with €9,600 in combined grants available right now.
            </SuziBubble>
          </div>
        </div>

        {/* Issues breakdown */}
        <div>
          <div className="section-title"><h3>What's affecting your rating</h3></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
            {issues.map((issue, i) => (
              <div
                key={i}
                className="card card-hover"
                onClick={() => setActiveIssue(i)}
                style={{
                  padding: 20, cursor: "pointer",
                  borderColor: activeIssue === i ? "var(--eco)" : "var(--border)",
                  background: activeIssue === i ? "var(--eco-soft)" : "var(--surface)",
                }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>{issue.ico}</div>
                <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 6 }}>{issue.title}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{
                    fontSize: 10, padding: "2px 8px", borderRadius: 999, fontFamily: "var(--mono)",
                    background: issue.impact === "High" ? "rgba(255,139,116,0.15)" : "rgba(245,199,106,0.15)",
                    color: issue.impact === "High" ? "var(--rose)" : "var(--amber)",
                    border: `1px solid ${issue.impact === "High" ? "rgba(255,139,116,0.35)" : "rgba(245,199,106,0.35)"}`,
                  }}>{issue.impact} impact</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--eco)" }}>{issue.saving}</span>
                </div>
                {activeIssue === i && (
                  <p style={{ fontSize: 12, color: "var(--ink-2)", lineHeight: 1.55, margin: 0, borderTop: "1px solid var(--border)", paddingTop: 10, marginTop: 4 }}>{issue.action}</p>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
