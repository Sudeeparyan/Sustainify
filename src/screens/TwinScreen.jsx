import { useState, useEffect, useRef } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziOrb } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";
import HouseModel from "../components/house3d/HouseModel.jsx";

const CHAPTERS = [
  {
    id: "intro", title: "Welcome home", eyebrow: "01 · Cinematic onboarding",
    body: "This is Niamh's home — 22 Camden Row, Dublin 2. A 1962 mid-terrace running on mains gas, leaking €782 every year through walls, sashes and an aging boiler. Suzi's about to show you what's actually possible.",
    cam: "intro_sky", sun: 0.0,
    scenarios: { solar: false, insulation: 0, heatPump: false, windows: false, ev: false },
    fx: { heatLoss: 0.0, co2: 1.0, energyFlow: 0, solarRays: 0, roofLift: 0 },
    metric: null,
  },
  {
    id: "aerial", title: "Where heat goes to die", eyebrow: "02 · The diagnosis",
    body: "Watch the orange particles rising. Every one of them is heat you've paid for — escaping through solid brick walls, single-pane sashes, and gaps around old timber doors. 240 kWh/m² per year. That's a D2 BER.",
    cam: "aerial", sun: 0.0,
    scenarios: { solar: false, insulation: 0, heatPump: false, windows: false, ev: false },
    fx: { heatLoss: 1.0, co2: 1.0, energyFlow: 0, solarRays: 0, roofLift: 0 },
    metric: { k: "Annual heat loss", v: "11,400 kWh", color: "var(--rose)" },
  },
  {
    id: "roof", title: "The roof becomes a battery", eyebrow: "03 · Solar generation",
    body: "Suzi sees 28 m² of usable south-facing roof. Sixteen panels at 6.4 kWp would generate 5,600 kWh a year — covering 62% of your electricity demand and feeding the rest into a 13.5 kWh Powerwall.",
    cam: "roof", sun: 0.15,
    scenarios: { solar: true, insulation: 0, heatPump: false, windows: false, ev: false },
    fx: { heatLoss: 1.0, co2: 0.7, energyFlow: 1.0, solarRays: 1.0, roofLift: 0 },
    metric: { k: "Solar yield", v: "5,600 kWh/yr", color: "var(--eco)" },
  },
  {
    id: "walls", title: "Seal the envelope", eyebrow: "04 · External insulation",
    body: "120mm of external wall insulation drops your U-value from 2.1 to 0.27. The orange storm stops. Suzi's modelling shows €480 saved per year, your house staying warm 9 hours longer after the heating shuts off.",
    cam: "wall", sun: 0.25,
    scenarios: { solar: true, insulation: 1, heatPump: false, windows: true, ev: false },
    fx: { heatLoss: 0.15, co2: 0.4, energyFlow: 1.0, solarRays: 1.0, roofLift: 0 },
    metric: { k: "U-value · walls", v: "2.1 → 0.27", color: "var(--cyan)" },
  },
  {
    id: "cutaway", title: "Heat without the gas", eyebrow: "05 · Inside the home",
    body: "Roof off. The kitchen, hallway and bedrooms warmed by an 8 kW air-source heat pump — three units of heat for every unit of electricity. €3,500 SEAI grant covers a third of it. Bye, gas boiler.",
    cam: "cutaway", sun: 0.35,
    scenarios: { solar: true, insulation: 1, heatPump: true, windows: true, ev: false },
    fx: { heatLoss: 0.05, co2: 0.18, energyFlow: 1.0, solarRays: 1.0, roofLift: 1.0 },
    metric: { k: "COP (efficiency)", v: "3.4×", color: "var(--cyan)" },
  },
  {
    id: "dusk", title: "B2 by 2026", eyebrow: "06 · The future home",
    body: "Same address. Same Niamh. New numbers: €1,962 saved every year, 4.4 tonnes of CO₂ avoided, BER moved from D2 to B2. Resale value up €18,400. And it took Suzi eleven minutes to plan.",
    cam: "dusk", sun: 0.95,
    scenarios: { solar: true, insulation: 1, heatPump: true, windows: true, ev: true, night: true },
    fx: { heatLoss: 0.0, co2: 0.0, energyFlow: 1.0, solarRays: 0.3, roofLift: 0 },
    metric: { k: "BER outcome", v: "D2 → B2", color: "var(--eco)" },
  },
];

const SUZI_LINES = {
  intro:   "I've already pulled your BER, MPRN and GPRN. Watch what happens next.",
  aerial:  "Your walls are the worst offender. Then your sashes. Then your boiler.",
  roof:    "Pre-approved with Activ8. Three certified installers within 4 km.",
  walls:   "Stacked SEAI grant: €8,000 off. Eligibility confirmed this morning.",
  cutaway: "Daikin Altherma 3 fits your hot water cylinder. I've already priced it.",
  dusk:    "Want me to draft the SEAI applications? It takes about ninety seconds.",
};

/* ── Chapter dot: always sits on the dark 3-D scene, so colours are
   always light regardless of app theme ── */
function ChapterDot({ active, done, num, label, onClick }) {
  return (
    <div onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 12,
      cursor: "pointer",
      opacity: active ? 1 : done ? 0.72 : 0.38,
      transition: "opacity 0.3s",
    }}>
      <div style={{
        width: active ? 18 : 8, height: active ? 18 : 8, borderRadius: "50%",
        background: active ? "var(--eco)" : done ? "var(--eco-deep)" : "rgba(255,255,255,0.22)",
        border: active ? "3px solid rgba(93,242,164,0.28)" : "none",
        boxShadow: active ? "0 0 18px rgba(93,242,164,0.65)" : "none",
        transition: "all 0.35s cubic-bezier(.65,.05,.36,1)", flexShrink: 0,
      }} />
      <div style={{
        fontFamily: "var(--mono)", fontSize: 10.5, letterSpacing: 1.2,
        textTransform: "uppercase",
        color: active ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.55)",
        whiteSpace: "nowrap", transition: "color 0.3s",
        textShadow: active ? "0 0 20px rgba(93,242,164,0.45)" : "none",
      }}>
        <span style={{ color: "rgba(255,255,255,0.28)" }}>{num} · </span>{label}
      </div>
    </div>
  );
}

/* ── Narrative card: uses --cinematic-card-bg so it adapts correctly
   in both light (white glass) and dark (deep green glass) mode ── */
function NarrativeCard({ chapter, index, total }) {
  return (
    <div
      key={chapter.id}
      className="fade-up"
      style={{
        padding: 26,
        background: "var(--cinematic-card-bg)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid var(--border-strong)",
        borderRadius: 20,
        boxShadow: "var(--cinematic-card-shadow)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <span className="eyebrow">{chapter.eyebrow}</span>
        <span style={{ fontSize: 10.5, color: "var(--ink-4)", fontFamily: "var(--mono)" }}>
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      <h3 style={{
        margin: 0,
        fontFamily: "var(--serif)", fontWeight: 700, fontSize: 28,
        lineHeight: 1.08, letterSpacing: "-0.025em",
        color: "var(--ink)",
      }}>
        {chapter.title}
      </h3>

      <p style={{ marginTop: 12, marginBottom: 0, fontSize: 13.5, lineHeight: 1.62, color: "var(--ink-2)" }}>
        {chapter.body}
      </p>

      {chapter.metric && (
        <div style={{
          marginTop: 18, padding: "12px 16px",
          background: "var(--surface-2)",
          border: "1px solid var(--border)", borderRadius: 12,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{ fontSize: 11, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: 1.2, fontFamily: "var(--mono)" }}>
            {chapter.metric.k}
          </span>
          <span style={{ fontFamily: "var(--serif)", fontWeight: 700, fontSize: 22, color: chapter.metric.color }}>
            {chapter.metric.v}
          </span>
        </div>
      )}

      <div style={{
        marginTop: 14, padding: "12px 14px",
        background: "var(--eco-soft)",
        border: "1px solid rgba(93,242,164,0.2)",
        borderRadius: 10, display: "flex", alignItems: "flex-start", gap: 10,
      }}>
        <div style={{ flexShrink: 0, marginTop: 2 }}><SuziOrb size="sm" /></div>
        <span style={{ fontSize: 12.5, color: "var(--ink-2)", lineHeight: 1.52 }}>
          {SUZI_LINES[chapter.id]}
        </span>
      </div>
    </div>
  );
}

/* ── HUD tile: always sits on the dark 3-D scene — force dark glass ── */
function HudTile({ k, v }) {
  return (
    <div style={{
      padding: "8px 12px",
      background: "rgba(0,0,0,0.62)",
      backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
      border: "1px solid rgba(255,255,255,0.10)",
      borderRadius: 8, fontFamily: "var(--mono)", fontSize: 10.5, lineHeight: 1.3, letterSpacing: 0.6,
    }}>
      <div style={{ color: "rgba(255,255,255,0.36)", textTransform: "uppercase", letterSpacing: 1.2, fontSize: 9 }}>{k}</div>
      <div style={{ color: "#5DF2A4", marginTop: 2, fontSize: 11 }}>{v}</div>
    </div>
  );
}

export default function TwinScreen({ onGo }) {
  const ctrlRef    = useRef(null);
  const scrollRef  = useRef(null);
  const [chapter,       setChapter]       = useState(0);
  const [scrubProgress, setScrubProgress] = useState(0);
  const [orbitMode,     setOrbitMode]     = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    });
    const t = setTimeout(() => {
      if (ctrlRef.current) {
        ctrlRef.current.tweenCamera(CHAPTERS[0].cam, 0.6);
        ctrlRef.current.setSunAngle(CHAPTERS[0].sun);
        applyChapter(0);
      }
    }, 400);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyChapter(i) {
    const c  = ctrlRef.current;
    if (!c) return;
    const ch = CHAPTERS[i];
    c.tweenCamera(ch.cam, 1.0);
    c.setSunAngle(ch.sun);
    c.setHeatLossScale(ch.fx.heatLoss);
    c.setCO2Scale(ch.fx.co2);
    c.setEnergyFlow(ch.fx.energyFlow);
    c.setSolarRays(ch.fx.solarRays);
    c.setRoofLift(ch.fx.roofLift);
    c.setInsulationOpacity(ch.scenarios.insulation || 0);
    c.solarGroup.visible = !!ch.scenarios.solar;
    c.solarGroup.children.forEach(p => {
      const target = c.solarGroup.visible ? 1 : 0;
      p.scale.set(target, target, target);
    });
    c.heatPumpGroup.visible = !!ch.scenarios.heatPump;
    c.evGroup.visible       = !!ch.scenarios.ev;
    c.setWindowsUpgraded(!!ch.scenarios.windows);
    c.setNightMode(!!ch.scenarios.night);
  }

  function onScroll() {
    const el  = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const p   = max <= 0 ? 0 : el.scrollTop / max;
    setScrubProgress(p);
    const idx = Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length + 0.001));
    if (idx !== chapter) { setChapter(idx); applyChapter(idx); }
  }

  function goToChapter(i) {
    const el  = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    el.scrollTo({ top: (i / (CHAPTERS.length - 1)) * max * 0.999, behavior: "smooth" });
  }

  function toggleOrbit() {
    setOrbitMode(v => {
      const next = !v;
      if (ctrlRef.current) ctrlRef.current.setOrbitEnabled(next);
      return next;
    });
  }

  const ch = CHAPTERS[chapter];

  return (
    <div className="screen" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Topbar current="twin" onGo={onGo} />

      {/* 3-D scene */}
      <div style={{ position: "absolute", top: 56, left: 0, right: 0, bottom: 0, overflow: "hidden", zIndex: 1 }}>
        <HouseModel cinematic scenarios={ch.scenarios} onReady={(c) => { ctrlRef.current = c; }} />
      </div>

      {/* Vignette + cinematic bars */}
      <div style={{ position: "absolute", top: 56, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 2 }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.52) 100%)" }} />
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 56,
          background: "linear-gradient(180deg, rgba(0,0,0,0.55), transparent)",
          opacity: orbitMode ? 0 : 1, transition: "opacity 0.4s",
        }} />
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: 110,
          background: "linear-gradient(0deg, rgba(0,0,0,0.6), transparent)",
          opacity: orbitMode ? 0 : 1, transition: "opacity 0.4s",
        }} />
      </div>

      {/* Scroll proxy */}
      {!orbitMode && (
        <div
          ref={scrollRef}
          onScroll={onScroll}
          style={{
            position: "absolute", top: 56, left: 0, right: 0, bottom: 0,
            overflowY: "scroll", overflowX: "hidden", zIndex: 3,
          }}
        >
          {CHAPTERS.map((c) => (
            <div key={c.id} style={{ height: "calc(100vh - 56px)", pointerEvents: "none" }} />
          ))}
          <div style={{ height: 80, pointerEvents: "none" }} />
        </div>
      )}

      {/* UI overlays — all text uses always-light colours since 3-D scene is always dark */}
      <div style={{ position: "absolute", top: 56, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 4 }}>

        {/* Chapter dots — left column */}
        {!orbitMode && (
          <div style={{
            position: "absolute", top: "50%", left: 28,
            transform: "translateY(-50%)",
            display: "flex", flexDirection: "column", gap: 20, pointerEvents: "auto",
          }}>
            {CHAPTERS.map((c, i) => (
              <ChapterDot
                key={c.id}
                active={i === chapter}
                done={i < chapter}
                num={String(i + 1).padStart(2, "0")}
                label={c.title}
                onClick={() => goToChapter(i)}
              />
            ))}
          </div>
        )}

        {/* Narrative card — top right */}
        {!orbitMode && (
          <div style={{ position: "absolute", top: 24, right: 28, width: 400, pointerEvents: "auto" }}>
            <NarrativeCard chapter={ch} index={chapter} total={CHAPTERS.length} />
          </div>
        )}

        {/* HUD strip — bottom left */}
        {!orbitMode && (
          <div style={{ position: "absolute", bottom: 28, left: 28, pointerEvents: "auto" }}>
            <div style={{ display: "flex", gap: 8 }}>
              <HudTile k="Cam"         v={ch.cam.toUpperCase()} />
              <HudTile k="Sun"         v={ch.sun < 0.5 ? "DAY" : ch.sun < 0.9 ? "DUSK" : "NIGHT"} />
              <HudTile k="Heat-loss"   v={ch.fx.heatLoss > 0.5 ? "ACTIVE" : ch.fx.heatLoss > 0.1 ? "REDUCED" : "OFF"} />
              <HudTile k="Solar gen"   v={ch.fx.energyFlow > 0.5 ? "STREAMING" : "OFFLINE"} />
              <HudTile k="CO₂ output"  v={`${(ch.fx.co2 * 100).toFixed(0)}%`} />
            </div>
          </div>
        )}

        {/* Free-look toggle — top, left of narrative card */}
        <div style={{
          position: "absolute", top: 24,
          right: orbitMode ? 28 : 444,
          display: "flex", gap: 10, pointerEvents: "auto",
          transition: "right 0.4s cubic-bezier(.65,.05,.36,1)",
        }}>
          {orbitMode && (
            <button className="btn btn-primary" onClick={() => onGo("recs")}>
              See plan <Ic.arrow style={{ width: 14, height: 14 }} />
            </button>
          )}
          <button
            className="btn"
            onClick={toggleOrbit}
            style={{
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
              color: "rgba(255,255,255,0.9)",
              borderColor: "rgba(255,255,255,0.18)",
              fontWeight: 500,
            }}
          >
            <Ic.cube style={{ width: 14, height: 14 }} />
            {orbitMode ? "Exit free-look" : "Free-look"}
          </button>
        </div>

        {/* Scroll progress — bottom right */}
        {!orbitMode && (
          <div style={{
            position: "absolute", bottom: 34, right: 28,
            display: "flex", flexDirection: "column", gap: 6,
            alignItems: "flex-end", pointerEvents: "auto",
          }}>
            <div style={{
              fontSize: 10.5,
              color: "rgba(255,255,255,0.48)",
              fontFamily: "var(--mono)", letterSpacing: 1.4, textTransform: "uppercase",
            }}>
              SCROLL · {(scrubProgress * 100).toFixed(0)}%
            </div>
            <div style={{ width: 260, height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
              <div style={{
                height: "100%", width: `${scrubProgress * 100}%`,
                background: "linear-gradient(90deg, var(--eco), var(--cyan))",
                boxShadow: "0 0 10px rgba(93,242,164,0.5)",
                transition: "width 0.2s",
              }} />
            </div>
          </div>
        )}

        {/* Scroll hint — chapter 0 only */}
        {chapter === 0 && !orbitMode && (
          <div style={{
            position: "absolute", bottom: 96, left: "50%", transform: "translateX(-50%)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            color: "rgba(255,255,255,0.60)",
            fontSize: 11.5, fontFamily: "var(--mono)",
            letterSpacing: 1.6, textTransform: "uppercase",
            animation: "scroll-hint 2.2s ease-in-out infinite",
          }}>
            <span>Scroll to begin the story</span>
            <Ic.arrowDown style={{ width: 14, height: 14 }} />
          </div>
        )}
      </div>

      <style>{`
        @keyframes scroll-hint {
          0%, 100% { transform: translateX(-50%) translateY(0);  opacity: 0.60; }
          50%       { transform: translateX(-50%) translateY(7px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
