import { useState } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziBubble } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

function UnlockRow({ label, enabled }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "12px 14px", marginBottom: 8,
      background: enabled ? "var(--eco-soft)" : "var(--surface)",
      border: `1px solid ${enabled ? "rgba(93,242,164,0.25)" : "var(--border)"}`,
      borderRadius: 10, transition: "all 0.25s",
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: 5,
        background: enabled ? "var(--eco)" : "transparent",
        border: `1px solid ${enabled ? "var(--eco)" : "var(--border-strong)"}`,
        display: "grid", placeItems: "center", color: "#032018",
      }}>
        {enabled && <Ic.check style={{ width: 12, height: 12 }} />}
      </div>
      <span style={{ fontSize: 13.5, color: enabled ? "var(--ink)" : "var(--ink-3)" }}>{label}</span>
    </div>
  );
}

export default function ConsentScreen({ onGo }) {
  const [perms, setPerms] = useState({ seai: true, esb: true, gas: false, smart: false });

  const items = [
    { id: "seai", label: "SEAI data", desc: "BER ratings, property characteristics, retrofit history.", source: "Sustainable Energy Authority of Ireland", ico: "leaf" },
    { id: "esb",  label: "Electricity usage", desc: "30-minute interval data via your MPRN.", source: "ESB Networks", ico: "bolt" },
    { id: "gas",  label: "Gas usage", desc: "Daily consumption via your GPRN.", source: "Gas Networks Ireland", ico: "thermo" },
    { id: "smart",label: "Smart device feeds", desc: "Optional. Thermostat, solar inverter, EV charger.", source: "Apple Home · Google Home · Bord Gais", ico: "spark" },
  ];

  return (
    <div className="screen" style={{ padding: "32px 40px 60px" }}>
      <Topbar current="consent" onGo={onGo} />
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 36, marginTop: 28 }}>
        <div>
          <div className="eyebrow">03 · GDPR-compliant data permissions</div>
          <h2 className="h2" style={{ marginTop: 8, maxWidth: 480 }}>
            You decide what I get to see. <em style={{ color: "var(--eco)" }}>Revocable in one tap, any time.</em>
          </h2>
          <p style={{ marginTop: 14, maxWidth: 480, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.55 }}>
            Everything sits on AES-256 storage in Frankfurt. No US transfer, no model
            training outside the SEAI grant audit trail, no third-party share without an
            explicit token you issue yourself.
          </p>

          <div className="card" style={{ marginTop: 28, padding: 0 }}>
            {items.map((it, i) => {
              const Icon = Ic[it.ico];
              const on = perms[it.id];
              return (
                <div key={it.id} style={{
                  display: "flex", alignItems: "center", gap: 16,
                  padding: "18px 20px",
                  borderBottom: i < items.length - 1 ? "1px solid var(--border)" : "none",
                }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: on ? "var(--eco-soft)" : "var(--surface-2)",
                    border: `1px solid ${on ? "rgba(93,242,164,0.3)" : "var(--border)"}`,
                    display: "grid", placeItems: "center",
                    color: on ? "var(--eco)" : "var(--ink-3)",
                    transition: "all 0.2s",
                  }}>
                    <Icon style={{ width: 18, height: 18 }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{it.label}</div>
                    <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 2 }}>{it.desc}</div>
                    <div style={{ fontSize: 11, color: "var(--ink-4)", marginTop: 4, fontFamily: "var(--mono)", textTransform: "uppercase", letterSpacing: 1 }}>{it.source}</div>
                  </div>
                  <div className={"toggle" + (on ? " on" : "")} onClick={() => setPerms({ ...perms, [it.id]: !on })} />
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 20, display: "flex", gap: 12, alignItems: "center" }}>
            <Ic.shield style={{ width: 16, height: 16, color: "var(--eco)" }} />
            <span style={{ fontSize: 13, color: "var(--ink-3)" }}>
              Encrypted with AES-256. Hosted in Frankfurt (EU). Audit log available.
            </span>
          </div>
        </div>

        <div>
          <SuziBubble>
            With SEAI and electricity alone I can build the model. Add gas and I can
            trace where the heat actually goes — the front room, mostly. Smart-device
            feeds let me run scenarios as you toggle them.
          </SuziBubble>

          <div style={{ marginTop: 20 }}>
            <div className="eyebrow">What this unlocks</div>
            <UnlockRow label="3D digital twin of your home" enabled={perms.seai} />
            <UnlockRow label="Real-time energy spike alerts" enabled={perms.esb} />
            <UnlockRow label="Room-by-room heating analysis" enabled={perms.gas} />
            <UnlockRow label="Automated grant applications" enabled={perms.seai && perms.esb} />
            <UnlockRow label="Energy resilience module" enabled={perms.esb && perms.smart} />
          </div>

          <button className="btn btn-primary"
            style={{ marginTop: 26, padding: "14px 22px", fontSize: 14 }}
            onClick={() => onGo("twin")}>
            Generate my digital twin <Ic.arrow style={{ width: 15, height: 15 }} />
          </button>
        </div>
      </div>
    </div>
  );
}
