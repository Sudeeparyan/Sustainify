/* ============================================================================
   Overlay UI that floats above the 3-D community scene.
   The scene is always dark, so text here is always light (independent of the
   app's light/dark theme) — same approach as the original cinematic twin.
============================================================================ */
import { PulseOrb } from "../components/shared/PulseComponents.jsx";
import Ic from "../components/shared/Icons.jsx";
import { SDGRow } from "./AISDG.jsx";

/* --- Top-left: Story / Dashboard tab switcher ------------------------------
   The Dashboard is the §6 monitoring view (community orchestrator + per-home
   monitor). Kept next to the brand so it is always one click away. */
export function ViewTabs({ view, onView }) {
  return (
    <div className="sim-tabs" role="tablist" aria-label="View">
      <button
        role="tab" aria-selected={view === "story"}
        className={"sim-tab" + (view === "story" ? " active" : "")}
        onClick={() => onView("story")} title="The guided 3-D story (D toggles)">
        ▶ Story
      </button>
      <button
        role="tab" aria-selected={view === "dash"}
        className={"sim-tab" + (view === "dash" ? " active" : "")}
        onClick={() => onView("dash")} title="Live monitoring dashboard (D toggles)">
        ▦ Dashboard
      </button>
    </div>
  );
}

/* --- Left: act progress rail --------------------------------------------- */
export function ActRail({ acts, current, onGo }) {
  return (
    <div className="sim-actrail">
      {acts.map((a, i) => {
        const active = i === current, done = i < current;
        return (
          <div key={a.id} className="sim-act" onClick={() => onGo(i)}
            style={{ opacity: active ? 1 : done ? 0.72 : 0.4 }}>
            <div className="sim-act-dot" style={{
              width: active ? 16 : 8, height: active ? 16 : 8,
              background: active ? "var(--eco)" : done ? "var(--eco-deep)" : "rgba(255,255,255,0.25)",
              border: active ? "3px solid rgba(45,225,198,0.28)" : "none",
              boxShadow: active ? "0 0 16px rgba(45,225,198,0.6)" : "none",
            }} />
            <div className="sim-act-label" style={{ color: active ? "rgba(255,255,255,0.96)" : "rgba(255,255,255,0.55)" }}>
              <span style={{ color: "rgba(255,255,255,0.3)" }}>{a.num} · </span>{a.tag}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* --- Right: narrative card with GreenPulse -------------------------------- */
export function NarrativeCard({ act, index, total }) {
  return (
    <div key={act.id} className="sim-card fade-up">
      <div className="sim-card-head">
        <span className="eyebrow" style={{ color: "var(--eco)" }}>{act.eyebrow}</span>
        <span className="sim-card-count">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
      </div>

      <h2 className="sim-card-title">{act.title}</h2>
      <p className="sim-card-body">{act.body}</p>

      {act.metric && (
        <div className="sim-card-metric">
          <span className="sim-metric-k">{act.metric.k}</span>
          <span className="sim-metric-v" style={{ color: act.metric.color || "var(--eco)" }}>{act.metric.v}</span>
        </div>
      )}

      <div className="sim-card-agent">
        <div style={{ flexShrink: 0, marginTop: 1 }}><PulseOrb size="sm" /></div>
        <div>
          <div className="sim-agent-who">GreenPulse</div>
          <div className="sim-agent-msg">{act.agent}</div>
        </div>
      </div>

      <SDGRow actId={act.id} />
    </div>
  );
}

/* --- Bottom-left: live HUD tiles ----------------------------------------- */
export function HudStrip({ act }) {
  return (
    <div className="sim-hud">
      {act.hud.map((t, i) => (
        <div className="sim-hudtile fade-up" key={`${act.id}-${i}`} style={{ animationDelay: `${120 + i * 90}ms` }}>
          <div className="sim-hud-k">{t.k}</div>
          <div className="sim-hud-v">{t.v}</div>
        </div>
      ))}
    </div>
  );
}

/* --- VPP flow legend (shown live during the power-plant act) -------------- */
export function FlowLegend({ show }) {
  const items = [
    { c: "#2DE1C6", t: "Home → hub (export)" },
    { c: "#4D9EFF", t: "Hub → home (shared)" },
    { c: "#F5B942", t: "Hub → grid (sold)" },
  ];
  return (
    <div className="sim-legend" style={{ opacity: show ? 1 : 0, transform: show ? "translateY(0)" : "translateY(8px)" }}>
      {items.map((it) => (
        <div className="sim-legend-row" key={it.t}>
          <span className="sim-legend-dot" style={{ background: it.c, boxShadow: `0 0 10px ${it.c}` }} />
          {it.t}
        </div>
      ))}
    </div>
  );
}

/* --- Big intro title (act 1 only) — the front door of the guided demo ----- */
export function IntroTitle({ show, onStart, onLab }) {
  return (
    <div className="sim-title" style={{ opacity: show ? 1 : 0, pointerEvents: show ? "auto" : "none" }}>
      {/* keyed wrapper → the staggered reveal replays every time the title returns */}
      <div key={show ? "on" : "off"}>
        <div className="sim-title-eyebrow intro-reveal" style={{ animationDelay: "0.05s" }}>
          <span className="glow-dot" /> GreenPulse · Community energy twin
        </div>
        <h1 className="sim-title-h1 intro-reveal" style={{ animationDelay: "0.18s" }}>
          Decarbonise the <em>street</em>,<br />not just the house.
        </h1>
        <p className="sim-title-sub intro-reveal" style={{ animationDelay: "0.36s" }}>
          An AI that turns a whole neighbourhood into one clean power station — and shares the savings fairly.
        </p>
        <div className="sim-title-cta intro-reveal" style={{ animationDelay: "0.52s" }}>
          <button className="sim-pbtn primary" onClick={onStart}>▶ Start guided demo</button>
          <button className="sim-pbtn" onClick={onLab}>⌂ Try one house — Home Lab</button>
        </div>
        <div className="sim-title-hint intro-reveal" style={{ animationDelay: "0.7s" }}>
          Space / → to step through · click any house to simulate upgrades · D for the dashboard
        </div>
      </div>
    </div>
  );
}

/* --- Bottom-center: presenter controls ----------------------------------- */
export function PresenterBar({ index, total, autoplay, onPrev, onNext, onToggleAuto, onRestart, orbit, onToggleOrbit, onLab, onDash }) {
  return (
    <div className="sim-presenter">
      <button className="sim-pbtn" onClick={onPrev} disabled={index === 0} title="Previous (←)">
        <Ic.arrow style={{ width: 15, height: 15, transform: "rotate(180deg)" }} />
      </button>

      <div className="sim-pdots">
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className={"sim-pdot" + (i === index ? " on" : i < index ? " done" : "")} />
        ))}
      </div>

      <button className="sim-pbtn primary" onClick={onNext} disabled={index === total - 1} title="Next (→ / Space)">
        Next act <Ic.arrow style={{ width: 15, height: 15 }} />
      </button>

      <div className="sim-pdivider" />

      <button className={"sim-pbtn ghost" + (autoplay ? " active" : "")} onClick={onToggleAuto} title="Auto-play (A)">
        {autoplay ? "❚❚ Auto" : "▶ Auto"}
      </button>
      <button className="sim-pbtn ghost" onClick={onLab} title="Open the Home Lab — simulate one house">
        ⌂ Home Lab
      </button>
      <button className="sim-pbtn ghost" onClick={onDash} title="Live monitoring dashboard (D)">
        ▦ Dashboard
      </button>
      <button className={"sim-pbtn ghost" + (orbit ? " active" : "")} onClick={onToggleOrbit} title="Free-look (F)">
        <Ic.cube style={{ width: 14, height: 14 }} /> {orbit ? "Locked view" : "Free-look"}
      </button>
      <button className="sim-pbtn ghost" onClick={onRestart} title="Restart (R)">↻</button>

      <div className="sim-phint">Space / → advance · click a house to simulate</div>
    </div>
  );
}
