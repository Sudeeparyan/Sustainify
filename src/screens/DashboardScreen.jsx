import { useState } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziOrb, CountUp } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

const DASH_WEEKLY  = [42,38,51,45,60,48,43,55,40,58,52,44,49,61,39,56,47,53,41,63,50,46,57,36,64,48,55,42,59,52,45,38];
const DASH_MONTHLY = [312,298,341,285,374,320,295,388,310,342,375,285];

/* ---- Enhanced chart with animated gradient fill & glow polyline ---- */
function MiniLineChart({ data, height = 120, color = "var(--eco)" }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const w = 800, h = height * 4;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h * 0.85) - h * 0.05;
    return `${x},${y}`;
  }).join(" ");
  const gradId = `cg${Math.round(Math.random()*9999)}`;
  return (
    <div className="chart-glow">
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width:"100%", height }} preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} stopOpacity="0.30" />
            <stop offset="60%"  stopColor={color} stopOpacity="0.06" />
            <stop offset="100%" stopColor={color} stopOpacity="0.00" />
          </linearGradient>
        </defs>
        <polygon points={`0,${h} ${pts} ${w},${h}`} fill={`url(#${gradId})`} />
        <polyline
          points={pts}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Live dot on last point */}
        {(() => {
          const lastPt = pts.split(" ").pop().split(",");
          const [lx, ly] = lastPt;
          return (
            <>
              <circle cx={lx} cy={ly} r="10" fill={color} fillOpacity="0.25" />
              <circle cx={lx} cy={ly} r="5"  fill={color} />
            </>
          );
        })()}
      </svg>
    </div>
  );
}

/* ---- Animated benchmark bar (replaces static fill) ---- */
function BenchmarkBar({ value }) {
  return (
    <div className="progress-bar" style={{ height:8 }}>
      <div
        className="progress-fill"
        style={{ width:`${value}%` }}
      />
    </div>
  );
}

/* ---- KPI metric card with entrance animation ---- */
function MetricCard({ label, val, unit, delta, up, tint, delay = 0 }) {
  return (
    <div
      className={"metric stagger-in" + (tint ? " tint-eco" : "")}
      style={{ animationDelay:`${delay}s` }}
    >
      <div className="label">{label}</div>
      <div className="val" style={{ display:"flex", alignItems:"baseline", gap:6 }}>
        {val}
        <span style={{ fontSize:15, fontWeight:500, color:"var(--ink-2)" }}>{unit}</span>
      </div>
      <div className={"delta " + (up ? "up" : "dn")} style={{ display:"flex", alignItems:"center", gap:5 }}>
        {up
          ? <span style={{ fontSize:8 }}>▲</span>
          : <span style={{ fontSize:8 }}>▼</span>
        }
        {delta}
      </div>
    </div>
  );
}

/* ---- Insight row inside Suzi panel ---- */
function Insight({ ico, text, delay = 0 }) {
  return (
    <div
      className="stagger-in"
      style={{
        padding:"12px 14px",
        borderRadius:12,
        background:"var(--surface)",
        border:"1px solid var(--border)",
        display:"flex", gap:10, alignItems:"flex-start",
        animationDelay:`${delay}s`,
        transition:"background .2s, border-color .2s, transform .2s",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = "var(--surface-2)";
        e.currentTarget.style.borderColor = "var(--border-strong)";
        e.currentTarget.style.transform = "translateX(3px)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = "var(--surface)";
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.transform = "translateX(0)";
      }}
    >
      <span style={{ fontSize:17, flexShrink:0 }}>{ico}</span>
      <p style={{ fontSize:12.5, lineHeight:1.55, color:"var(--ink-2)", margin:0 }}>{text}</p>
    </div>
  );
}

const NUDGE_ICON_CLASS = {
  "var(--amber)":  "nudge-icon-amber",
  "var(--eco)":    "nudge-icon-eco",
  "var(--violet)": "nudge-icon-violet",
  "var(--cyan)":   "nudge-icon-cyan",
  "var(--rose)":   "nudge-icon-rose",
};

export default function DashboardScreen({ onGo }) {
  const [tab, setTab] = useState("week");
  const data = tab === "week" ? DASH_WEEKLY : DASH_MONTHLY;

  const nudges = [
    { ico:"thermo", color:"var(--amber)",  title:"Smart heating",    desc:"Drop overnight setpoint by 2°C — saves €14/month with zero comfort loss.", action:"Configure →" },
    { ico:"sun",    color:"var(--eco)",    title:"Solar window open", desc:"Peak generation expected 10:00–15:00 today. Run dishwasher & washer now.", action:"Set schedule →" },
    { ico:"bolt",   color:"var(--violet)", title:"Off-peak EV charging", desc:"Night rate kicks in at 23:00. Move your charge window to save €28/month.", action:"Adjust →" },
  ];

  return (
    <div className="screen" style={{ overflowY:"auto", background:"var(--bg-ambient)" }}>
      <Topbar current="dashboard" onGo={onGo} />

      <div style={{ padding:"28px 32px", display:"flex", flexDirection:"column", gap:24 }}>

        {/* ---- KPI row with staggered entrance ---- */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:16 }}>
          <MetricCard label="Carbon footprint"  val="4.2" unit="t CO₂/yr"  delta="−12% vs last yr"  up={true}  tint delay={0.05} />
          <MetricCard label="Energy efficiency"  val="C1"  unit="BER rating" delta="↑ improving"      up={true}  delay={0.12} />
          <MetricCard label="Potential savings"  val="€1,840" unit="per year" delta="3 actions ready"  up={true}  delay={0.19} />
          <MetricCard label="This month"         val="312" unit="kWh used"   delta="+8% vs last month" up={false} delay={0.26} />
        </div>

        {/* ---- Chart + Suzi panel ---- */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:16 }}>

          {/* Chart card */}
          <div className="card stagger-in" style={{ padding:24, animationDelay:"0.3s" }}>
            <div className="section-title">
              <h3>Energy consumption</h3>
              <div style={{ display:"flex", gap:6 }}>
                {["week","month"].map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className="btn"
                    style={{
                      padding:"4px 12px", fontSize:12,
                      background:   tab === t ? "var(--eco-soft)"  : "transparent",
                      borderColor:  tab === t ? "var(--eco)"        : "var(--border)",
                      color:        tab === t ? "var(--eco)"        : "var(--ink-2)",
                      transition:"background .18s, border-color .18s, color .18s",
                    }}
                  >
                    {t === "week" ? "7 days" : "12 months"}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display:"flex", alignItems:"baseline", gap:8, marginBottom:18 }}>
              <span style={{ fontFamily:"var(--serif)", fontSize:34, fontWeight:700, letterSpacing:"-0.025em" }}>
                <CountUp to={tab === "week" ? 183 : 3970} />
              </span>
              <span style={{ color:"var(--ink-3)", fontSize:14 }}>
                kWh · {tab === "week" ? "this week" : "this year"}
              </span>
              <span style={{
                marginLeft:"auto", fontSize:13, fontWeight:500,
                color:"var(--eco)", display:"flex", alignItems:"center", gap:4,
              }}>
                <span>↓</span> 14% vs same period
              </span>
            </div>

            <MiniLineChart data={data} height={120} />

            <div style={{
              display:"flex", justifyContent:"space-between", marginTop:10,
              color:"var(--ink-4)", fontSize:11, fontFamily:"var(--mono)",
            }}>
              {tab === "week"
                ? ["Mon","Tue","Wed","Thu","Fri","Sat","Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d,i) => <span key={i}>{d}</span>)
                : ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((d,i) => <span key={i}>{d}</span>)
              }
            </div>
          </div>

          {/* Suzi insights panel */}
          <div className="card stagger-in" style={{ padding:24, display:"flex", flexDirection:"column", gap:14, animationDelay:"0.36s" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <SuziOrb size="sm" />
              <div>
                <div style={{ fontSize:13, fontWeight:600 }}>Suzi's insights</div>
                <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:2 }}>
                  <span className="glow-dot" />
                  <span style={{ fontSize:11, color:"var(--ink-3)" }}>Updated 2 min ago</span>
                </div>
              </div>
            </div>

            <Insight ico="🌡️" text="Your heating is 23% above similar homes. Dropping to 19°C at night saves €186/year." delay={0.42} />
            <Insight ico="☀️" text="Solar export up 18% this month — battery under-utilised in the 14:00–17:00 window." delay={0.50} />
            <Insight ico="💡" text="You qualify for €3,500 in SEAI grants for heat pump installation based on your BER." delay={0.58} />

            <button
              className="btn btn-primary"
              onClick={() => onGo("recs")}
              style={{ width:"100%", justifyContent:"center", marginTop:"auto" }}
            >
              View all recommendations <Ic.arrow style={{ width:14, height:14 }} />
            </button>
          </div>
        </div>

        {/* ---- Quick action nudge cards ---- */}
        <div className="stagger-in" style={{ animationDelay:"0.4s" }}>
          <div className="section-title"><h3>Quick actions</h3></div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:14, marginTop:4 }}>
            {nudges.map((n, i) => {
              const Icon = Ic[n.ico] || Ic.bolt;
              const iconClass = NUDGE_ICON_CLASS[n.color] || "";
              return (
                <div
                  key={n.title}
                  className="card card-hover gradient-border stagger-in"
                  style={{
                    display:"flex", gap:14, padding:"20px 22px",
                    alignItems:"flex-start",
                    animationDelay:`${0.45 + i * 0.08}s`,
                    borderLeft:`2.5px solid ${n.color}55`,
                  }}
                >
                  <div
                    className={iconClass}
                    style={{
                      width:40, height:40, borderRadius:11,
                      background:"var(--surface-2)",
                      display:"grid", placeItems:"center",
                      flexShrink:0,
                      border:"1px solid var(--border)",
                      transition:"box-shadow .25s, border-color .25s",
                    }}
                  >
                    <Icon style={{ width:18, height:18, color:n.color }} />
                  </div>
                  <div>
                    <div style={{ fontWeight:600, fontSize:13.5, marginBottom:5 }}>{n.title}</div>
                    <div style={{ fontSize:12, color:"var(--ink-2)", lineHeight:1.55 }}>{n.desc}</div>
                    <div
                      style={{ fontSize:12, color:n.color, marginTop:9, cursor:"pointer", fontWeight:500, display:"flex", alignItems:"center", gap:4 }}
                      onClick={() => onGo("recs")}
                    >
                      {n.action}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ---- Benchmark card ---- */}
        <div className="card stagger-in" style={{ padding:26, animationDelay:"0.55s" }}>
          <div className="section-title"><h3>Your home vs. Dublin D02</h3></div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:24 }}>
            {[
              { label:"Carbon emissions",    yours:"4.2 t", avg:"6.4 t",    pct:65, color:"var(--eco)"    },
              { label:"Energy use intensity",yours:"148 kWh/m²", avg:"192 kWh/m²", pct:77, color:"var(--cyan)"   },
              { label:"Heating efficiency",  yours:"71%",   avg:"58%",      pct:82, color:"var(--violet)" },
            ].map((b, i) => (
              <div key={b.label} className="stagger-in" style={{ animationDelay:`${0.6 + i * 0.09}s` }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                  <span style={{ fontSize:11.5, color:"var(--ink-3)", textTransform:"uppercase", letterSpacing:"0.08em" }}>
                    {b.label}
                  </span>
                  <span style={{
                    fontSize:11, fontFamily:"var(--mono)", fontWeight:600,
                    color:b.color, background:`${b.color}18`, padding:"1px 7px",
                    borderRadius:999,
                  }}>
                    Top {100 - b.pct}%
                  </span>
                </div>
                <BenchmarkBar value={b.pct} />
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:8, fontSize:12 }}>
                  <span style={{ color:"var(--ink)", fontWeight:600 }}>You: {b.yours}</span>
                  <span style={{ color:"var(--ink-3)" }}>Avg: {b.avg}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
