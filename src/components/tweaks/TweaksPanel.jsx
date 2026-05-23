import { useState, useEffect, useRef } from 'react';

const STYLE = `
.twk-panel {
  position: fixed; bottom: 24px; right: 24px; z-index: 999;
  width: 280px; max-height: 70vh;
  background: rgba(7,16,13,0.97);
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.6);
  font-family: var(--mono); font-size: 11.5px;
  overflow: hidden; display: flex; flex-direction: column;
  backdrop-filter: blur(20px);
}
:root[data-theme="light"] .twk-panel { background: rgba(251,248,242,0.97); border-color: rgba(45,35,20,0.18); }
.twk-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.07);
  cursor: grab; user-select: none;
}
:root[data-theme="light"] .twk-header { border-color: rgba(45,35,20,0.08); }
.twk-header span { font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: var(--ink-3); }
.twk-body { overflow-y: auto; padding: 10px 14px 14px; display: flex; flex-direction: column; gap: 6px; }
.twk-section { font-size: 9.5px; letter-spacing: 1.8px; text-transform: uppercase; color: var(--ink-4); margin: 10px 0 4px; }
.twk-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 0; }
.twk-label { color: var(--ink-2); font-size: 11.5px; }
.twk-toggle { width: 36px; height: 20px; border-radius: 999px; background: var(--surface-3); border: 1px solid var(--border); position: relative; cursor: pointer; transition: background 0.2s; flex-shrink: 0; }
.twk-toggle.on { background: var(--eco); border-color: transparent; }
.twk-toggle::after { content: ""; position: absolute; top: 1px; left: 1px; width: 16px; height: 16px; border-radius: 50%; background: var(--ink-3); transition: transform 0.2s; }
.twk-toggle.on::after { transform: translateX(16px); background: #032018; }
.twk-select { background: var(--surface-2); border: 1px solid var(--border); color: var(--ink); border-radius: 6px; padding: 3px 6px; font-family: var(--mono); font-size: 11px; cursor: pointer; }
.twk-color-swatch { width: 22px; height: 22px; border-radius: 50%; cursor: pointer; border: 2px solid rgba(255,255,255,0.15); transition: transform 0.15s; }
.twk-color-swatch:hover { transform: scale(1.15); }
.twk-color-swatch.active { border-color: white; box-shadow: 0 0 0 2px rgba(255,255,255,0.5); }
.twk-fab { width: 40px; height: 40px; border-radius: 12px; background: var(--eco-soft); border: 1px solid rgba(93,242,164,0.35); display: grid; place-items: center; cursor: pointer; color: var(--eco); font-size: 18px; position: fixed; bottom: 24px; right: 24px; z-index: 998; transition: background 0.2s; }
.twk-fab:hover { background: var(--eco-soft); border-color: var(--eco); }
`;

export function useTweaks(defaults) {
  const [vals, setVals] = useState(defaults);
  function set(k, v) { setVals(prev => ({ ...prev, [k]: v })); }
  return [vals, set];
}

export function TweaksPanel({ title = 'Tweaks', children }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: null, y: null });
  const dragRef = useRef(null);
  const panelRef = useRef(null);

  function startDrag(e) {
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = { ox: e.clientX - rect.left, oy: e.clientY - rect.top };
    window.addEventListener('mousemove', onDrag);
    window.addEventListener('mouseup', stopDrag);
  }
  function onDrag(e) {
    if (!dragRef.current) return;
    setPos({ x: e.clientX - dragRef.current.ox, y: e.clientY - dragRef.current.oy });
  }
  function stopDrag() {
    dragRef.current = null;
    window.removeEventListener('mousemove', onDrag);
    window.removeEventListener('mouseup', stopDrag);
  }

  const style = pos.x !== null
    ? { left: pos.x, top: pos.y, bottom: 'auto', right: 'auto' }
    : {};

  return (
    <>
      <style>{STYLE}</style>
      {!open && (
        <div className="twk-fab" onClick={() => setOpen(true)} title="Open tweaks">⚙</div>
      )}
      {open && (
        <div className="twk-panel" ref={panelRef} style={style}>
          <div className="twk-header" onMouseDown={startDrag}>
            <span>{title}</span>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--ink-3)', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>✕</button>
          </div>
          <div className="twk-body">{children}</div>
        </div>
      )}
    </>
  );
}

export function TweakSection({ label }) {
  return <div className="twk-section">{label}</div>;
}

export function TweakToggle({ label, value, onChange }) {
  return (
    <div className="twk-row">
      <span className="twk-label">{label}</span>
      <div className={'twk-toggle' + (value ? ' on' : '')} onClick={() => onChange(!value)} />
    </div>
  );
}

export function TweakRadio({ label, value, onChange, options }) {
  return (
    <div className="twk-row">
      <span className="twk-label">{label}</span>
      <select className="twk-select" value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

export function TweakSelect({ label, value, onChange, options }) {
  return (
    <div className="twk-row">
      <span className="twk-label">{label}</span>
      <select className="twk-select" value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

export function TweakColor({ label, value, onChange, options }) {
  return (
    <div className="twk-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
      <span className="twk-label">{label}</span>
      <div style={{ display: 'flex', gap: 8 }}>
        {options.map(c => (
          <div key={c} className={'twk-color-swatch' + (value === c ? ' active' : '')}
            style={{ background: c }} onClick={() => onChange(c)} />
        ))}
      </div>
    </div>
  );
}
