/* ============================================================================
   The two "judged" layers, made visible:
   1. AIEngineBar — GreenPulse's agentic AI at work (live reasoning + tool-use),
      mapped to the AI-solution-design marking grid.
   2. SDGRow — the UN Sustainable Development Goals each act advances.
============================================================================ */
import { useState, useEffect } from "react";
import { PulseOrb } from "../components/shared/PulseComponents.jsx";
import { ACT_AI, ACT_SDGS, SDG_META } from "./acts.js";

/* Typewriter — makes the AI's reasoning read as if it is streaming live. */
export function useTypewriter(text, speed = 16) {
  const [out, setOut] = useState("");
  useEffect(() => {
    setOut("");
    let i = 0, raf, last = performance.now();
    const tick = (now) => {
      if (now - last >= speed) { i++; setOut(text.slice(0, i)); last = now; }
      if (i < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, speed]);
  return out;
}

/* Top-center: the agentic AI engine, streaming what GreenPulse is doing. */
export function AIEngineBar({ act }) {
  const ai = ACT_AI[act.id];
  const typed = useTypewriter(ai ? ai.reasoning : "", 15);
  if (!ai) return null;
  return (
    <div className="sim-ai fade-in" key={act.id}>
      <div className="sim-ai-head">
        <span className="sim-ai-orb"><PulseOrb size="sm" /></span>
        <span className="sim-ai-title">GREENPULSE · <em>AGENTIC AI</em></span>
        <span className="sim-ai-live"><span className="sim-ai-dot" />{ai.status}</span>
        <div className="sim-ai-tools">
          {ai.tools.map((t, i) => (
            <span className="sim-ai-chip" key={i}><b>{t.k}</b><span className="sim-ai-arrow">▸</span>{t.v}</span>
          ))}
        </div>
      </div>
      <div className="sim-ai-reason">
        <span className="sim-ai-caret">›</span>{typed}<span className="sim-ai-cursor" />
      </div>
    </div>
  );
}

/* UN SDG tiles for the current act (used inside the narrative card). */
export function SDGRow({ actId }) {
  const ids = ACT_SDGS[actId];
  if (!ids || !ids.length) return null;
  return (
    <div className="sim-sdg">
      <span className="sim-sdg-label">UN SDGs advanced</span>
      <div className="sim-sdg-tiles">
        {ids.map((n) => {
          const m = SDG_META[n];
          return (
            <span key={n} className="sim-sdg-tile" title={`SDG ${n} · ${m.name}`}
              style={{ background: m.c }}>{n}</span>
          );
        })}
      </div>
    </div>
  );
}
