/* ============================================================================
   GreenPulse — the simulation director.
   Presenter-driven acts (Space / → / ←), an auto-play guided demo, free-look,
   BER labels that track each home in 3-D, and the click-any-house Home Lab
   (the per-household device simulator). The whole demo lives here.
============================================================================ */
import { useState, useEffect, useRef, useCallback } from "react";
import CommunityCanvas from "./CommunityCanvas.jsx";
import { ACTS, HOMES, LAB_ACT_INDEX } from "./acts.js";
import { berColor } from "./community3d.js";
import { ActRail, NarrativeCard, HudStrip, PresenterBar, FlowLegend, IntroTitle, ViewTabs } from "./SimOverlays.jsx";
import { HomeLabPanel } from "./HomeLab.jsx";
import { AIEngineBar } from "./AISDG.jsx";
import Dashboard from "./Dashboard.jsx";

const AUTOPLAY_MS = 12000;
const hex = (n) => "#" + n.toString(16).padStart(6, "0");

export default function SimulationApp() {
  const ctrlRef = useRef(null);
  const labelEls = useRef({});           // id -> DOM node (imperative, no re-render)
  const [act, setAct] = useState(0);
  const [ready, setReady] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [orbit, setOrbit] = useState(false);
  const [labHome, setLabHome] = useState(null);   // home id → Home Lab open
  const [view, setView] = useState("story");      // "story" | "dash" — the monitoring tab

  const total = ACTS.length;
  const current = ACTS[act];

  /* ---- Home Lab ---- */
  const openLab = useCallback((id) => {
    setAutoplay(false);
    setView("story");
    setLabHome(id);
  }, []);
  const closeLab = useCallback(() => setLabHome(null), []);

  /* ---- Dashboard tab (the §6 monitoring view) ---- */
  const setViewSafe = useCallback((v) => {
    if (v === "dash") setAutoplay(false);
    setView(v);
  }, []);

  /* ---- engine wiring ---- */
  const onReady = useCallback((ctrl) => {
    ctrlRef.current = ctrl;
    ctrl.snapCamera("sky");
    ctrl.applyState(ACTS[0].state, 2.0);
    ctrl.onPick((id) => { if (id) openLab(id); });   // click any house → lab
    setReady(true);
  }, [openLab]);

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
  // Entering the Home Lab act auto-opens No.26 (the coldest home on the row);
  // leaving any act closes the lab so the tour stays clean.
  useEffect(() => {
    if (!ready || !ctrlRef.current) return;
    const stagger = current.id === "optimize" ? 260 : 0;
    ctrlRef.current.applyState(current.state, 1.2, stagger);
    setLabHome(current.id === "homelab" ? "26" : null);
  }, [act, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fly to the focused home when the lab opens; re-lock the act shot on close.
  useEffect(() => {
    if (!ready || !ctrlRef.current) return;
    if (labHome) ctrlRef.current.focusHome(labHome, 1.5);
    else ctrlRef.current.applyState(current.state, 1.2);
  }, [labHome, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Dashboard tab: drift to a calm aerial shot behind the panel; restore on exit.
  useEffect(() => {
    if (!ready || !ctrlRef.current) return;
    if (view === "dash") ctrlRef.current.tweenCamera("aerial", 0.8);
    else if (!labHome) ctrlRef.current.applyState(current.state, 1.2);
  }, [view, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // The lab panel streams the simulated device state into the 3-D scene.
  const onLabState = useCallback((homeState) => {
    if (!labHome) return;
    ctrlRef.current?.applyState(
      { vpp: 0.45, sell: 0.1, heatMaster: 0.7, homes: { [labHome]: homeState } },
      1.5
    );
  }, [labHome]);

  /* ---- navigation ---- */
  const go = useCallback((i) => setAct(Math.max(0, Math.min(total - 1, i))), [total]);
  const next = useCallback(() => setAct((a) => Math.min(total - 1, a + 1)), [total]);
  const prev = useCallback(() => setAct((a) => Math.max(0, a - 1)), []);
  const restart = useCallback(() => { setAutoplay(false); setAct(0); }, []);
  const startTour = useCallback(() => { setAutoplay(true); setAct(1); }, []);
  const gotoLab = useCallback(() => { setAutoplay(false); setAct(LAB_ACT_INDEX); }, []);

  const toggleOrbit = useCallback(() => {
    setOrbit((v) => {
      const nextV = !v;
      ctrlRef.current?.setOrbitEnabled(nextV);
      if (!nextV) ctrlRef.current?.applyState({ cam: current.state.cam }, 1.4); // re-lock to act camera
      return nextV;
    });
  }, [current]);

  /* ---- auto-play (the "anyone can follow it" guided demo) ---- */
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
      if (e.key.toLowerCase() === "d") { setViewSafe(view === "dash" ? "story" : "dash"); return; }
      if (view === "dash") {           // dashboard open → only Esc acts on the tour
        if (e.key === "Escape") setViewSafe("story");
        return;
      }
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      else if (e.key === "Escape") closeLab();
      else if (e.key.toLowerCase() === "a") setAutoplay((v) => !v);
      else if (e.key.toLowerCase() === "f") toggleOrbit();
      else if (e.key.toLowerCase() === "r") restart();
      else if (/^[1-9]$/.test(e.key)) { const i = +e.key - 1; if (i < total) go(i); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, toggleOrbit, restart, go, total, closeLab, view, setViewSafe]);

  /* Per-home label info for the CURRENT act (BER band + flags). */
  const homeInfo = HOMES.map((h) => {
    const st = current.state.homes[h.id];
    const band = (st?.ber || h.ber)[0];
    const flagged = h.energyPoor && act <= 1;
    return { id: h.id, no: h.no, ber: st?.ber || h.ber, band, flagged, energyPoor: h.energyPoor };
  });

  const labHomeCfg = labHome ? HOMES.find((h) => h.id === labHome) : null;

  return (
    <div className="sim-root">
      {/* 3-D scene */}
      <CommunityCanvas homes={HOMES} onReady={onReady} onProject={onProject} />

      {/* Cinematic vignette + letterbox */}
      <div className="sim-vignette" />
      <div className="sim-bar top" style={{ opacity: orbit ? 0 : 1 }} />
      <div className="sim-bar bottom" style={{ opacity: orbit ? 0 : 1 }} />

      {/* Home BER labels — positioned imperatively via onProject; clickable to
          open the Home Lab. Hidden under the big title on the opening act. */}
      <div className="sim-labels" style={{ opacity: act === 0 ? 0 : 1, pointerEvents: act === 0 ? "none" : "auto", transition: "opacity 0.5s ease" }}>
        {homeInfo.map((h) => (
          <div key={h.id} ref={(el) => (labelEls.current[h.id] = el)} className="sim-label"
            onClick={() => openLab(h.id)} title={`Simulate upgrades on No.${h.no}`}>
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
            Green<em>Pulse</em>
          </div>

          <ViewTabs view={view} onView={setViewSafe} />

          <IntroTitle show={act === 0 && !labHome && view === "story"} onStart={startTour} onLab={gotoLab} />
          {act !== 0 && view === "story" && <AIEngineBar act={current} />}
          {view === "story" && <ActRail acts={ACTS} current={act} onGo={go} />}

          {view === "story" && (labHomeCfg ? (
            <div className="sim-card-host">
              <HomeLabPanel
                home={labHomeCfg} onState={onLabState} onClose={closeLab}
                onPulse={() => ctrlRef.current?.pulseHome(labHome)}
              />
            </div>
          ) : (
            act !== 0 && (
              <div className="sim-card-host"><NarrativeCard act={current} index={act} total={total} /></div>
            )
          ))}

          {view === "story" && !labHome && <HudStrip act={current} />}
          <FlowLegend show={view === "story" && current.id === "vpp" && !labHome} />
        </>
      )}

      {view === "story" && (
        <PresenterBar
          index={act} total={total} autoplay={autoplay} orbit={orbit}
          onPrev={prev} onNext={next} onToggleAuto={() => setAutoplay((v) => !v)}
          onToggleOrbit={toggleOrbit} onRestart={restart} onLab={gotoLab}
          onDash={() => setViewSafe("dash")}
        />
      )}

      {view === "dash" && !orbit && (
        <Dashboard onOpenLab={openLab} onClose={() => setViewSafe("story")} />
      )}
    </div>
  );
}
