/* ============================================================================
   Suzi Collective — the simulation director.
   Presenter-driven acts (Space / → / ←), an auto-play fallback, free-look, and
   BER labels that track each home in 3-D. The whole hackathon demo lives here.
============================================================================ */
import { useState, useEffect, useRef, useCallback } from "react";
import CommunityCanvas from "./CommunityCanvas.jsx";
import { ACTS, HOMES } from "./acts.js";
import { berColor } from "./community3d.js";
import { ActRail, NarrativeCard, HudStrip, PresenterBar, FlowLegend, IntroTitle } from "./SimOverlays.jsx";
import { AIEngineBar } from "./AISDG.jsx";

const AUTOPLAY_MS = 9000;
const hex = (n) => "#" + n.toString(16).padStart(6, "0");

export default function SimulationApp() {
  const ctrlRef = useRef(null);
  const labelEls = useRef({});           // id -> DOM node (imperative, no re-render)
  const [act, setAct] = useState(0);
  const [ready, setReady] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [orbit, setOrbit] = useState(false);

  const total = ACTS.length;
  const current = ACTS[act];

  /* ---- engine wiring ---- */
  const onReady = useCallback((ctrl) => {
    ctrlRef.current = ctrl;
    ctrl.snapCamera("sky");
    ctrl.applyState(ACTS[0].state, 2.0);
    setReady(true);
  }, []);

  // Stream projected home positions → move labels imperatively each frame.
  const onProject = useCallback((positions) => {
    for (const p of positions) {
      const el = labelEls.current[p.id];
      if (!el) continue;
      el.style.transform = `translate(-50%,-50%) translate(${p.x}px, ${p.y}px)`;
      el.style.opacity = p.visible ? "1" : "0";
    }
  }, []);

  // Apply act state whenever the act changes (once engine is ready).
  // The Optimize act sweeps the upgrade across the street as a left→right wave.
  useEffect(() => {
    if (!ready || !ctrlRef.current) return;
    const stagger = current.id === "optimize" ? 260 : 0;
    ctrlRef.current.applyState(current.state, 1.2, stagger);
  }, [act, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- navigation ---- */
  const go = useCallback((i) => setAct(Math.max(0, Math.min(total - 1, i))), [total]);
  const next = useCallback(() => setAct((a) => Math.min(total - 1, a + 1)), [total]);
  const prev = useCallback(() => setAct((a) => Math.max(0, a - 1)), []);
  const restart = useCallback(() => { setAutoplay(false); setAct(0); }, []);

  const toggleOrbit = useCallback(() => {
    setOrbit((v) => {
      const nextV = !v;
      ctrlRef.current?.setOrbitEnabled(nextV);
      if (!nextV) ctrlRef.current?.applyState({ cam: current.state.cam }, 1.4); // re-lock to act camera
      return nextV;
    });
  }, [current]);

  /* ---- auto-play ---- */
  useEffect(() => {
    if (!autoplay) return;
    if (act >= total - 1) { setAutoplay(false); return; }
    const t = setTimeout(() => setAct((a) => Math.min(total - 1, a + 1)), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [autoplay, act, total]);

  /* ---- keyboard ---- */
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      else if (e.key.toLowerCase() === "a") setAutoplay((v) => !v);
      else if (e.key.toLowerCase() === "f") toggleOrbit();
      else if (e.key.toLowerCase() === "r") restart();
      else if (/^[1-9]$/.test(e.key)) { const i = +e.key - 1; if (i < total) go(i); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, toggleOrbit, restart, go, total]);

  /* Per-home label info for the CURRENT act (BER band + flags). */
  const homeInfo = HOMES.map((h) => {
    const st = current.state.homes[h.id];
    const band = (st?.ber || h.ber)[0];
    const flagged = h.energyPoor && act <= 1;
    return { id: h.id, no: h.no, ber: st?.ber || h.ber, band, flagged, energyPoor: h.energyPoor };
  });

  return (
    <div className="sim-root">
      {/* 3-D scene */}
      <CommunityCanvas homes={HOMES} onReady={onReady} onProject={onProject} />

      {/* Cinematic vignette + letterbox */}
      <div className="sim-vignette" />
      <div className="sim-bar top" style={{ opacity: orbit ? 0 : 1 }} />
      <div className="sim-bar bottom" style={{ opacity: orbit ? 0 : 1 }} />

      {/* Home BER labels — positioned imperatively via onProject.
          Hidden under the big title on the opening act for a clean hero. */}
      <div className="sim-labels" style={{ opacity: act === 0 ? 0 : 1, transition: "opacity 0.5s ease" }}>
        {homeInfo.map((h) => (
          <div key={h.id} ref={(el) => (labelEls.current[h.id] = el)} className="sim-label">
            <span className="sim-label-no">No.{h.no}</span>
            <span className="sim-label-ber" style={{ color: hex(berColor(h.band)), borderColor: hex(berColor(h.band)) }}>
              {h.ber}
            </span>
            {h.flagged && <span className="sim-label-flag" title="Energy-poor household">⚠</span>}
          </div>
        ))}
      </div>

      {/* Overlays (hidden in free-look for a clean orbit) */}
      {!orbit && (
        <>
          <div className="sim-brand">
            <span className="sim-brand-dot" />
            Suzi <em>Collective</em>
          </div>

          <IntroTitle show={act === 0} />
          {act !== 0 && <AIEngineBar act={current} />}
          <ActRail acts={ACTS} current={act} onGo={go} />
          <div className="sim-card-host"><NarrativeCard act={current} index={act} total={total} /></div>
          <HudStrip act={current} />
          <FlowLegend show={current.id === "vpp"} />
        </>
      )}

      <PresenterBar
        index={act} total={total} autoplay={autoplay} orbit={orbit}
        onPrev={prev} onNext={next} onToggleAuto={() => setAutoplay((v) => !v)}
        onToggleOrbit={toggleOrbit} onRestart={restart}
      />
    </div>
  );
}
