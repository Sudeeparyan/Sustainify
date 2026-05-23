import Ic from "../components/shared/Icons.jsx";
import { Topbar, PartnerLogoSVG } from "../components/shared/Navigation.jsx";

const CHART_DATA = [22, 31, 28, 41, 37, 52, 49, 63, 58, 71, 68, 73];

function MiniLineChart({ data, height = 100, color = "var(--eco)" }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const w = 800;
  const h = height * 4;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h * 0.85) - h * 0.05;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id="partnerGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.20" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill="url(#partnerGrad)" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PartnerScreen({ onGo, partner = "esb" }) {
  const partnerName = partner === "esb" ? "ESB Networks" : partner === "bord" ? "Bord Gáis Energy" : "Energia";

  const kpis = [
    { label: "Active households",    val: "1,247",  delta: "+34 this week",     up: true,  color: "var(--eco)" },
    { label: "Engagement rate",       val: "73%",    delta: "+8% vs last month", up: true,  color: "var(--cyan)" },
    { label: "Avg. energy savings",   val: "18%",    delta: "per enrolled home", up: true,  color: "var(--eco)" },
    { label: "Service inquiries",     val: "+34%",   delta: "vs baseline",       up: true,  color: "var(--amber)" },
    { label: "Customer satisfaction", val: "92%",    delta: "NPS +41",           up: true,  color: "var(--violet)" },
  ];

  const actions = [
    { label: "BER assessments booked",      count: 234, icon: "leaf" },
    { label: "Insulation quotes requested",  count: 187, icon: "shield" },
    { label: "Heat pump inquiries",          count: 156, icon: "thermo" },
    { label: "Smart meter activations",      count: 98,  icon: "bolt" },
  ];

  return (
    <div className="screen" style={{ overflowY: "auto", background: "var(--bg-ambient)" }}>
      <Topbar current="partner" onGo={onGo} />

      <div style={{ padding: "28px 32px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <PartnerLogoSVG partner={partner} />
            <div>
              <div className="eyebrow" style={{ marginBottom: 4 }}>Partner dashboard</div>
              <div className="h2">{partnerName}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn" style={{ fontSize: 12.5 }}><Ic.download style={{ width: 13 }} /> Export report</button>
            <button className="btn btn-primary" style={{ fontSize: 12.5 }}>Contact Sustainify <Ic.arrow style={{ width: 13 }} /></button>
          </div>
        </div>

        {/* KPI cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }} className="partner-kpis">
          {kpis.map((k) => (
            <div key={k.label} className="card" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: 10.5, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>{k.label}</div>
              <div style={{ fontFamily: "var(--serif)", fontSize: 30, fontWeight: 700, color: k.color, lineHeight: 1, marginBottom: 6 }}>{k.val}</div>
              <div style={{ fontSize: 11, color: "var(--eco)", display: "flex", alignItems: "center", gap: 4 }}>
                {k.up ? "▲" : "▼"} {k.delta}
              </div>
            </div>
          ))}
        </div>

        {/* Chart + top actions */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
          <div className="card" style={{ padding: 24 }}>
            <div className="section-title"><h3>Household engagement over time</h3></div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 16 }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: 36, fontWeight: 700 }}>73%</span>
              <span style={{ color: "var(--ink-3)", fontSize: 14 }}>active engagement rate</span>
              <span style={{ marginLeft: "auto", color: "var(--eco)", fontSize: 13 }}>↑ 51pp improvement since launch</span>
            </div>
            <MiniLineChart data={CHART_DATA} height={100} color="var(--eco)" />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, color: "var(--ink-4)", fontSize: 11, fontFamily: "var(--mono)" }}>
              {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => <span key={i}>{m}</span>)}
            </div>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <div style={{ fontFamily: "var(--serif)", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Top customer actions</div>
            {actions.map((a, i) => {
              const Icon = Ic[a.icon] || Ic.bolt;
              const pct = Math.round((a.count / actions[0].count) * 100);
              return (
                <div key={a.label} style={{ marginBottom: i < actions.length - 1 ? 16 : 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Icon style={{ width: 14, color: "var(--eco)" }} />
                      <span style={{ fontSize: 12.5 }}>{a.label}</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 13, fontFamily: "var(--mono)" }}>{a.count}</span>
                  </div>
                  <div style={{ height: 4, borderRadius: 999, background: "var(--surface-3)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, borderRadius: 999, background: "var(--eco)" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Benefits / value delivered */}
        <div>
          <div className="section-title"><h3>Value delivered</h3></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
            {[
              { icon: "👥", title: "Customer engagement", desc: "73% of enrolled households actively use the platform weekly — 10× industry average." },
              { icon: "🎯", title: "Lead generation", desc: "234 warm leads for BER upgrades and 156 heat pump inquiries since Q1." },
              { icon: "🌍", title: "ESG impact reporting", desc: "18% average energy reduction across enrolled homes — 847 tonnes CO₂ collectively." },
              { icon: "💰", title: "Reduced CAC", desc: "Customer acquisition cost reduced by 62% vs. traditional marketing channels." },
            ].map((b) => (
              <div key={b.title} className="card card-hover" style={{ padding: "20px 22px" }}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>{b.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{b.title}</div>
                <p style={{ fontSize: 12.5, color: "var(--ink-2)", lineHeight: 1.55, margin: 0 }}>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
