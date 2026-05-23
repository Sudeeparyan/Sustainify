import { useState, useEffect } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziBubble } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

function IrelandMap({ phase }) {
  const irelandPath = "M120 60 C140 45 175 50 200 60 C230 55 260 65 285 80 C310 95 320 130 315 165 C320 200 305 230 285 255 C300 280 295 320 270 345 C250 365 220 370 195 365 C170 380 140 380 115 370 C95 360 85 335 90 310 C75 290 70 260 80 235 C65 215 60 185 75 160 C70 130 90 95 105 80 C112 70 116 65 120 60 Z";
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg viewBox="0 0 400 400" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <radialGradient id="ireGrad" cx="55%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#1FB07A" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#0e3a2c" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#04130e" stopOpacity="0.8" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g stroke="rgba(255,255,255,0.04)" strokeWidth="0.5">
          {Array.from({ length: 20 }).map((_, i) => (
            <line key={"v" + i} x1={i * 20} y1="0" x2={i * 20} y2="400" />
          ))}
          {Array.from({ length: 20 }).map((_, i) => (
            <line key={"h" + i} x1="0" y1={i * 20} x2="400" y2={i * 20} />
          ))}
        </g>
        <g style={{
          transformOrigin: "210px 210px",
          transition: "transform 1.4s cubic-bezier(.65,.05,.36,1)",
          transform: phase === 1 ? "scale(2.2) translate(-30px, -10px)" : "scale(1)",
        }}>
          <path d={irelandPath} fill="url(#ireGrad)" stroke="rgba(93,242,164,0.4)" strokeWidth="1" />
          <g fill="none" stroke="rgba(93,242,164,0.15)" strokeWidth="0.6">
            <path d="M180 100 L210 140 L240 130 L260 160" />
            <path d="M100 180 L160 200 L200 220 L260 230" />
            <path d="M150 280 L210 300 L260 290" />
            <path d="M200 220 L210 280" />
          </g>
        </g>
        <g style={{ opacity: phase === 1 ? 1 : 0, transition: "opacity 0.6s 0.6s ease-out" }} transform="translate(190, 210)">
          <circle r="40" fill="rgba(93,242,164,0.08)">
            <animate attributeName="r" values="20;55;20" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0;0.4" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <circle r="24" fill="rgba(93,242,164,0.12)" />
          <circle r="8" fill="#5DF2A4" filter="url(#glow)" />
          <circle r="3" fill="#04130e" />
        </g>
        {phase === 0 && (
          <text x="50%" y="50%" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="rgba(236,244,239,0.6)">
            <tspan>SEARCHING SEAI · OS IRELAND · TAILTE ÉIREANN</tspan>
            <animate attributeName="opacity" values="0.4;1;0.4" dur="1.5s" repeatCount="indefinite" />
          </text>
        )}
      </svg>
    </div>
  );
}

function Pill({ ico, label, tone }) {
  const Icon = Ic[ico];
  const colors = tone === "eco" ? { bg: "var(--eco-soft)", c: "var(--eco)" } : { bg: "var(--surface-2)", c: "var(--ink-2)" };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      padding: "6px 11px", borderRadius: 999,
      fontSize: 12, background: colors.bg, color: colors.c,
      border: `1px solid ${tone === "eco" ? "rgba(93,242,164,0.3)" : "var(--border)"}`,
      fontFamily: "var(--mono)",
    }}>
      <Icon style={{ width: 12, height: 12 }} /> {label}
    </span>
  );
}

function Skel({ w = "60%", h = 14, mt = 0 }) {
  return (
    <div style={{
      width: w, height: h, marginTop: mt, borderRadius: 6,
      background: "linear-gradient(90deg, rgba(255,255,255,0.04), rgba(255,255,255,0.1), rgba(255,255,255,0.04))",
      backgroundSize: "200% 100%", animation: "shimmer 1.4s linear infinite",
    }} />
  );
}

function KV({ k, v, tone, mono }) {
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className="v" style={{
        fontSize: mono ? 14 : 18, fontFamily: mono ? "var(--mono)" : "var(--serif)",
        color: tone === "warn" ? "var(--amber)" : "var(--ink)",
      }}>{v}</span>
    </div>
  );
}

function PropertyCard({ phase }) {
  if (phase === 0) {
    return (
      <div className="card" style={{ marginTop: 12, padding: 24 }}>
        <Skel w="40%" /><Skel w="70%" mt={12} h={28} />
        <Skel w="50%" mt={20} /><Skel w="80%" mt={8} />
      </div>
    );
  }
  return (
    <div className="card fade-up" style={{ marginTop: 12, padding: 0, overflow: "hidden" }}>
      <div style={{ padding: 22, background: "linear-gradient(135deg, rgba(93,242,164,0.10), rgba(111,231,231,0.05))", borderBottom: "1px solid var(--border)" }}>
        <div className="eyebrow">22 Camden Row · Dublin 2</div>
        <div style={{ fontFamily: "var(--serif)", fontSize: 28, marginTop: 6, lineHeight: 1.05 }}>Mid-terrace, two-bed Victorian</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", padding: 22, gap: 18 }}>
        <KV k="Year built" v="1962" />
        <KV k="Floor area" v="78 m²" />
        <KV k="Heating fuel" v="Mains gas" />
        <KV k="Current BER" v="D2" tone="warn" />
        <KV k="MPRN" v="10 0023 4567 8" mono />
        <KV k="GPRN" v="9 9712 0034 5" mono />
      </div>
      <div style={{ padding: "0 22px 22px", display: "flex", gap: 10, fontSize: 12, color: "var(--ink-3)" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Ic.check style={{ width: 13, height: 13, color: "var(--eco)" }} /> SEAI verified
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Ic.check style={{ width: 13, height: 13, color: "var(--eco)" }} /> Aerial scan in progress
        </span>
      </div>
    </div>
  );
}

export default function EircodeScreen({ onGo, eircode }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setPhase(1), 1700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="screen" style={{ padding: "32px 40px 60px" }}>
      <Topbar current="eircode" onGo={onGo} />
      <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 28 }}>
        <div>
          <div className="eyebrow">02 · Geo-AI mapping</div>
          <h2 className="h2" style={{ marginTop: 8, maxWidth: 520 }}>
            Pulling the file on <em style={{ fontStyle: "italic", color: "var(--eco)" }}>{eircode || "D02 XY45"}</em>
            from SEAI, Tailte Éireann and OS Ireland.
          </h2>
          <div className="map-wrap fade-up" style={{ marginTop: 26, height: 460 }}>
            <IrelandMap phase={phase} />
            {phase === 1 && (
              <>
                <div style={{ position: "absolute", bottom: 22, left: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Pill ico="check" label="SEAI · BER record found" tone="eco" />
                  <Pill ico="check" label="ESB Networks · MPRN matched" tone="eco" />
                  <Pill ico="check" label="Gas Networks · GPRN matched" tone="eco" />
                </div>
                <div style={{ position: "absolute", top: 22, right: 22, fontFamily: "var(--mono)", fontSize: 11, color: "var(--ink-3)" }}>
                  53.3398°N · 6.2603°W
                </div>
              </>
            )}
          </div>
        </div>
        <div>
          <div className="eyebrow">Property profile</div>
          <PropertyCard phase={phase} />
          <div style={{ marginTop: 18 }}>
            <SuziBubble>
              {phase === 0 ? (
                <>One sec — checking SEAI, then the Land Registry, then the aerial scan from 2024…</>
              ) : (
                <>Got it. <strong>22 Camden Row</strong> — 1962 mid-terrace, <strong>D2 BER</strong>, gas heated. About three rooms above the cohort median for energy waste. Want the breakdown?</>
              )}
            </SuziBubble>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => onGo("landing")}>Wrong address</button>
              <button className="btn btn-primary" disabled={phase === 0}
                style={{ opacity: phase === 0 ? 0.5 : 1 }}
                onClick={() => onGo("consent")}>
                Continue to data permissions <Ic.arrow style={{ width: 14, height: 14 }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
