import { useState, useEffect } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziOrb } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

const MIC_LINES = [
  "Hi Niamh. Open with whatever's bothering you.",
  "Listening · 'the front room is freezing in November'",
  "Transcribing · cross-checking SEAI for D02 XY45…",
  "Speaking · it's the bay sash. €480 fixes 38 % of the loss.",
];
const MIC_STATES = ["idle", "listening", "transcribe", "speaking"];

/* ---- Aurora animated gradient background ---- */
function AuroraBg() {
  return (
    <div className="aurora-bg">
      <div className="aurora-blob aurora-blob-1" />
      <div className="aurora-blob aurora-blob-2" />
      <div className="aurora-blob aurora-blob-3" />
      <div className="aurora-blob aurora-blob-4" />
    </div>
  );
}

/* ---- Floating particle field ---- */
function Particles({ count = 22 }) {
  const colors = ["var(--eco)", "var(--cyan)", "var(--violet)", "var(--amber)"];
  const items = Array.from({ length: count }, (_, i) => ({
    id: i,
    left:  `${6 + (i * 4.3 + i * i * 0.12) % 88}%`,
    bottom:`${4 + (i * 6.7)  % 36}%`,
    size:  i % 4 === 0 ? 4 : i % 4 === 1 ? 2.5 : i % 4 === 2 ? 3.5 : 2,
    color: colors[i % colors.length],
    dur:   `${2.8 + (i * 0.55) % 3.5}s`,
    delay: `${(i * 0.28) % 3.2}s`,
    drift: `${-35 + (i * 13) % 70}px`,
  }));
  return (
    <div style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:1 }}>
      {items.map(p => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: p.left, bottom: p.bottom,
            width: p.size, height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
            "--dur": p.dur, "--delay": p.delay, "--drift": p.drift,
          }}
        />
      ))}
    </div>
  );
}

/* ---- Reactive audio wave ---- */
function ReactiveWave({ active, tone = "eco" }) {
  const colors = { eco:"var(--eco)", rose:"var(--rose)", cyan:"var(--cyan)" };
  const c = colors[tone] || colors.eco;
  const bars = [4, 9, 6, 14, 8, 12, 5, 11, 7, 13, 6, 10];
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:2, height:16 }}>
      {bars.map((h, i) => (
        <i key={i} style={{
          width:2, height: active ? h : 3,
          background:c, borderRadius:2, display:"inline-block",
          animation: active ? `wave 1.1s ease-in-out ${i * 0.07}s infinite` : "none",
          transition:"height 0.25s", opacity: active ? 1 : 0.4,
        }} />
      ))}
    </span>
  );
}

/* ---- Suzi voice state cycling pill ---- */
function SuziVoiceState() {
  const [stateIdx, setStateIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStateIdx(i => (i + 1) % MIC_STATES.length), 3200);
    return () => clearInterval(t);
  }, []);
  const state = MIC_STATES[stateIdx];
  const isListen    = state === "listening";
  const isSpeak     = state === "speaking";
  const isTranscribe= state === "transcribe";
  return (
    <div style={{
      position:"absolute", bottom:18, left:"50%", transform:"translateX(-50%)",
      display:"flex", flexDirection:"column", alignItems:"center", gap:12,
      width:"min(420px, 90%)",
    }}>
      <div style={{
        display:"inline-flex", alignItems:"center", gap:10,
        padding:"8px 16px 8px 10px", borderRadius:999,
        background:"var(--bg-translucent-strong)", backdropFilter:"blur(16px)",
        border:`1px solid ${isListen ? "rgba(255,139,116,0.5)" : "var(--border-strong)"}`,
        boxShadow: isListen
          ? "0 0 28px rgba(255,139,116,0.28), inset 0 1px 0 rgba(255,255,255,0.06)"
          : "inset 0 1px 0 rgba(255,255,255,0.04)",
        transition:"all 0.3s",
      }}>
        <div style={{
          width:28, height:28, borderRadius:999,
          display:"grid", placeItems:"center",
          background: isListen ? "var(--rose)" : isSpeak ? "var(--eco)" : "var(--surface-3)",
          color: isListen || isSpeak ? "#0a1612" : "var(--ink-2)",
          transition:"all 0.25s", position:"relative",
        }}>
          <Ic.mic style={{ width:13, height:13 }} />
          {isListen && (
            <span style={{
              position:"absolute", inset:-6, borderRadius:999,
              border:"1.5px solid var(--rose)",
              animation:"hp-pulse 1.4s ease-out infinite",
            }} />
          )}
        </div>
        <span style={{
          fontSize:10.5, fontFamily:"var(--mono)", letterSpacing:1.4,
          textTransform:"uppercase",
          color: isListen ? "var(--rose)" : isSpeak ? "var(--eco)" : isTranscribe ? "var(--cyan)" : "var(--ink-3)",
          minWidth:80,
        }}>
          {state === "idle" ? "Tap to speak" : state}
        </span>
        <ReactiveWave active={isListen || isSpeak} tone={isListen ? "rose" : isSpeak ? "eco" : "cyan"} />
      </div>

      <div key={stateIdx} style={{
        fontSize:12.5, color:"var(--ink-2)", fontFamily:"var(--mono)",
        textAlign:"center", lineHeight:1.4, maxWidth:360,
        opacity:0, animation:"fade-up 0.5s ease-out 0.05s both",
      }}>
        "{MIC_LINES[stateIdx]}"
      </div>
    </div>
  );
}

/* ---- Floating stat card ---- */
function FloatingStat({ top, bottom, left, right, k, v, delay = 0, accent }) {
  return (
    <div
      className="stat-card gradient-border"
      style={{
        position:"absolute", top, bottom, left, right,
        opacity:0,
        animation:`fade-in-blur 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s both`,
      }}
    >
      <div style={{
        fontSize:10, color:"var(--ink-3)", textTransform:"uppercase",
        letterSpacing:1.3, fontFamily:"var(--mono)", marginBottom:3,
      }}>{k}</div>
      <div style={{
        fontFamily:"var(--serif)", fontWeight:700, fontSize:22,
        color: accent || "var(--ink)",
        textShadow: accent ? `0 0 20px ${accent}55` : "none",
      }}>{v}</div>
    </div>
  );
}

/* ---- Trust badge row item ---- */
function TrustBadge({ icon, label }) {
  return (
    <span style={{
      display:"flex", alignItems:"center", gap:6,
      padding:"5px 10px", borderRadius:999,
      background:"var(--surface)", border:"1px solid var(--border)",
      fontSize:11.5, color:"var(--ink-3)",
      transition:"border-color .2s, color .2s",
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor="var(--eco)"; e.currentTarget.style.color="var(--ink)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.color="var(--ink-3)"; }}
    >
      {icon} {label}
    </span>
  );
}

export default function LandingScreen({ onGo, onEircode }) {
  const [eircode, setEircode] = useState("D02 XY45");

  return (
    <div className="screen" style={{ position:"relative", overflowX:"hidden" }}>

      {/* Aurora animated background */}
      <AuroraBg />

      {/* Scanline grid overlay */}
      <div className="shimmer-grid" style={{ zIndex:1 }} />

      {/* Floating particles */}
      <Particles count={24} />

      {/* Noise grain texture */}
      <div className="noise-overlay" style={{ position:"absolute", zIndex:2 }} />

      {/* Floating stat cards */}
      <div style={{ position:"absolute", inset:0, pointerEvents:"none", overflow:"hidden", zIndex:3 }}>
        <FloatingStat top="8%"  right="34%"  k="avg CO₂ · Irish home"   v="6.4 t/yr"  delay={0.5}  accent="var(--rose)" />
        <FloatingStat top="22%" right="5%"   k="SEAI heat-pump grant"   v="€6,500"    delay={0.75} accent="var(--eco)" />
        <FloatingStat bottom="22%" right="5%" k="avg energy bill cut"   v="−18 %"     delay={1.0}  accent="var(--cyan)" />
        <FloatingStat bottom="7%"  right="33%" k="households on Sustainify" v="1,283"  delay={1.25} accent="var(--violet)" />
      </div>

      {/* Hero grid */}
      <div style={{
        position:"relative", zIndex:4,
        minHeight:"100vh",
        display:"grid",
        gridTemplateColumns:"1.05fr 0.95fr",
        gap:40,
        padding:"72px 80px",
        alignItems:"center",
      }}>

        {/* ---- Left: copy + input ---- */}
        <div>
          {/* Live chip */}
          <div className="chip live fade-up" style={{ animationDelay:"0.05s" }}>
            <span className="dot" /> Hello again, Niamh · D02 XY45
          </div>

          {/* Headline */}
          <h1 className="display fade-up" style={{ marginTop:22, animationDelay:"0.12s" }}>
            Show me your home.<br />
            I'll show you where the{" "}
            <span className="gradient-text" style={{ fontWeight:700 }}>
              heat is leaking.
            </span>
          </h1>

          {/* Body copy */}
          <p className="fade-up" style={{
            marginTop:22, maxWidth:540,
            fontSize:17, lineHeight:1.65, color:"var(--ink-2)",
            animationDelay:"0.2s",
          }}>
            I'm <strong style={{ color:"var(--ink)", fontWeight:600 }}>Suzi</strong>.
            Give me your Eircode and a bit of consent, and I'll pull your
            BER, your last twelve months of electricity, your gas if you have it,
            and come back with a plan for the house you actually live in —
            not a generic one. Two minutes, give or take.
          </p>

          {/* Eircode input row */}
          <div
            className="card eircode-row fade-up"
            style={{
              marginTop:32, padding:8, paddingLeft:16,
              display:"flex", alignItems:"center", gap:12,
              maxWidth:520, animationDelay:"0.3s",
              borderColor:"var(--border-strong)", background:"var(--surface-2)",
              transition:"border-color .2s, box-shadow .2s",
            }}
          >
            <Ic.search style={{ width:18, height:18, color:"var(--ink-3)", flexShrink:0 }} />
            <input
              value={eircode}
              onChange={e => setEircode(e.target.value.toUpperCase())}
              placeholder="Eircode — D02 XY45"
              style={{
                flex:1, fontSize:16, padding:"12px 0",
                fontFamily:"var(--mono)", letterSpacing:"0.5px",
              }}
            />
            <span className="kbd" style={{ flexShrink:0 }}>⏎</span>
            <button
              className="btn btn-primary"
              onClick={() => { onEircode && onEircode(eircode); onGo("eircode"); }}
            >
              Start <Ic.arrow style={{ width:14, height:14 }} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="fade-up" style={{
            marginTop:20, display:"flex", flexWrap:"wrap", gap:8,
            animationDelay:"0.4s",
          }}>
            <TrustBadge icon={<Ic.shield style={{ width:12, height:12 }} />} label="AES-256 · Frankfurt" />
            <TrustBadge icon={<Ic.check  style={{ width:12, height:12 }} />} label="SEAI · ESB · GNI" />
            <TrustBadge icon={<Ic.clock  style={{ width:12, height:12 }} />} label="~90 seconds" />
          </div>

          {/* Stats row */}
          <div className="fade-up" style={{
            marginTop:36, display:"flex", gap:28,
            animationDelay:"0.55s",
          }}>
            {[
              { val:"94%",  label:"of users saw savings in year one" },
              { val:"€820", label:"average annual bill reduction" },
              { val:"2 min",label:"average onboarding time" },
            ].map(s => (
              <div key={s.val} style={{ display:"flex", flexDirection:"column", gap:3 }}>
                <span style={{
                  fontFamily:"var(--serif)", fontWeight:700, fontSize:26,
                  letterSpacing:"-0.025em",
                  background:"linear-gradient(90deg, var(--ink), var(--ink-2))",
                  WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
                  backgroundClip:"text",
                }}>{s.val}</span>
                <span style={{ fontSize:11.5, color:"var(--ink-3)", lineHeight:1.35, maxWidth:110 }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ---- Right: Suzi orb ---- */}
        <div style={{
          position:"relative", height:580,
          display:"grid", placeItems:"center",
        }}>
          {/* Multi-layer glow halos */}
          <div style={{
            position:"absolute", inset:"5% 8%",
            background:"radial-gradient(circle at 50% 48%, rgba(93,242,164,.20) 0%, rgba(111,231,231,.09) 40%, transparent 70%)",
            filter:"blur(28px)", pointerEvents:"none",
            animation:"breathe 6s ease-in-out infinite",
          }} />
          <div style={{
            position:"absolute", inset:"18% 20%",
            background:"radial-gradient(circle, rgba(182,156,255,.12), transparent 65%)",
            filter:"blur(20px)", pointerEvents:"none",
            animation:"breathe 8s ease-in-out 2s infinite reverse",
          }} />

          {/* Decorative orbit ring */}
          <div style={{
            position:"absolute",
            width:360, height:360,
            borderRadius:"50%",
            border:"1px solid rgba(93,242,164,.10)",
            animation:"suzi-pulse 5s ease-out 0s infinite",
            pointerEvents:"none",
          }} />
          <div style={{
            position:"absolute",
            width:460, height:460,
            borderRadius:"50%",
            border:"1px solid rgba(111,231,231,.06)",
            animation:"suzi-pulse 5s ease-out 1.2s infinite",
            pointerEvents:"none",
          }} />

          <SuziOrb />
          <SuziVoiceState />
        </div>
      </div>
    </div>
  );
}
