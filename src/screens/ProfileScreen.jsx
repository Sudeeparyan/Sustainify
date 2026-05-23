import { useState } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziBubble } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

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

function SignInRow({ ico, label, sub, tone }) {
  const Icon = Ic[ico];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: tone === "eco" ? "var(--eco-soft)" : "var(--surface-2)",
        border: `1px solid ${tone === "eco" ? "rgba(93,242,164,0.3)" : "var(--border)"}`,
        display: "grid", placeItems: "center",
        color: tone === "eco" ? "var(--eco)" : "var(--ink-3)", flexShrink: 0,
      }}>
        <Icon style={{ width: 14, height: 14 }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{label}</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  );
}

function AccountTab() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 22, marginTop: 24 }}>
      <div className="card" style={{ padding: 24 }}>
        <div className="eyebrow">Contact</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 16 }}>
          <KV k="First name" v="Niamh" />
          <KV k="Last name" v="O'Connor" />
          <KV k="Email" v="niamh.oconnor@…ie" mono />
          <KV k="Mobile" v="+353 86 *** 41 92" mono />
          <KV k="Date of birth" v="14 Sep 1988" />
          <KV k="Language" v="English (IE)" />
        </div>
        <div className="eyebrow" style={{ marginTop: 28 }}>Property</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 16 }}>
          <KV k="Address" v="22 Camden Row" />
          <KV k="Town" v="Dublin 2" />
          <KV k="Eircode" v="D02 XY45" mono />
          <KV k="Property type" v="Mid-terrace · 2-bed" />
          <KV k="Year built" v="1962" />
          <KV k="Tenure" v="Owner-occupier · since Apr 2017" />
        </div>
        <div style={{ marginTop: 22, display: "flex", gap: 10 }}>
          <button className="btn btn-primary" style={{ fontSize: 13 }}>Edit profile</button>
          <button className="btn btn-ghost" style={{ fontSize: 13 }}>Change Eircode</button>
        </div>
      </div>
      <div>
        <div className="card" style={{ padding: 22 }}>
          <div className="eyebrow">Sign-in</div>
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
            <SignInRow ico="check" label="Email · password" sub="Last changed 02 Sep 2025" tone="eco" />
            <SignInRow ico="shield" label="Two-factor · authenticator" sub="Connected · Google Authenticator" tone="eco" />
            <SignInRow ico="check" label="Apple sign-in" sub="niamh.oconnor@icloud.com" tone="eco" />
            <SignInRow ico="close" label="Passkey" sub="Not yet · recommended" tone="ink" />
          </div>
        </div>
        <div className="card" style={{ padding: 22, marginTop: 14 }}>
          <div className="eyebrow">Plan</div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 22, marginTop: 8 }}>
            Household · <em style={{ color: "var(--eco)", fontStyle: "italic" }}>free for life</em>
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 8, lineHeight: 1.5 }}>
            Sustainify charges suppliers a referral fee; you don't pay. Your data is never sold.
          </div>
          <button className="btn btn-ghost" style={{ marginTop: 16, fontSize: 12 }}>Read the small print</button>
        </div>
      </div>
    </div>
  );
}

function CriticalCard({ ico, label, v, tone }) {
  const tones = { rose: "var(--rose)", amber: "var(--amber)", cyan: "var(--cyan)" };
  const c = tones[tone];
  const Icon = Ic[ico];
  return (
    <div className="card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--surface-2)", border: `1px solid ${c}40`, display: "grid", placeItems: "center", color: c }}>
        <Icon style={{ width: 16, height: 16 }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{label}</div>
        <div style={{ fontSize: 11.5, color: c, marginTop: 3, fontFamily: "var(--mono)" }}>{v}</div>
      </div>
    </div>
  );
}

function HouseholdTab() {
  const members = [
    { name: "Niamh O'Connor", role: "Primary account holder", since: "Apr 2025", av: "N", c: "#F5C76A → #FF8B74", note: "Lives here full-time. Works hybrid 3 days a week." },
    { name: "Cian O'Connor", role: "Co-account · spouse", since: "May 2025", av: "C", c: "#6FE7E7 → #1FA3B0", note: "Co-pays bills. Wants the heat pump conversation." },
    { name: "Saoirse O'Connor", role: "Resident · age 9", since: "—", av: "S", c: "#B69CFF → #7B5BD1", note: "Type 1 diabetic — insulin fridge is on the critical-load list." },
    { name: "Murph", role: "Dog · whippet, 6 yrs", since: "—", av: "🐾", c: "#9DE25E → #2F8F6F", note: "Sleeps in the back hall. Not on the load list." },
  ];
  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontFamily: "var(--serif)", fontWeight: 400, fontSize: 20 }}>Who lives here</h3>
        <button className="btn btn-ghost" style={{ fontSize: 12 }}>+ Add member</button>
      </div>
      <div className="card" style={{ padding: 0 }}>
        {members.map((m, i) => (
          <div key={i} style={{
            display: "grid", gridTemplateColumns: "auto 1fr auto",
            gap: 16, alignItems: "center", padding: "18px 22px",
            borderBottom: i < members.length - 1 ? "1px solid var(--border)" : "none",
          }}>
            <div style={{
              width: 46, height: 46, borderRadius: 12,
              background: `linear-gradient(135deg, ${m.c.split(" → ")[0]}, ${m.c.split(" → ")[1]})`,
              display: "grid", placeItems: "center",
              fontFamily: "var(--serif)", fontSize: 20, color: "#0a1612",
            }}>{m.av}</div>
            <div>
              <div style={{ display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap" }}>
                <span style={{ fontSize: 14.5, color: "var(--ink)" }}>{m.name}</span>
                <span style={{ fontSize: 11.5, color: "var(--ink-3)", fontFamily: "var(--mono)" }}>{m.role}</span>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginTop: 4 }}>{m.note}</div>
            </div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 11.5, color: "var(--ink-3)" }}>{m.since}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 26 }}>
        <h3 style={{ margin: "0 0 14px", fontFamily: "var(--serif)", fontWeight: 400, fontSize: 20 }}>Critical resilience flags</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <CriticalCard ico="droplet" label="Insulin fridge (Saoirse)" v="On dedicated UPS · prio 01" tone="rose" />
          <CriticalCard ico="shield" label="Smoke + CO alarms × 3" v="Hardwired + Li backup · prio 02" tone="rose" />
          <CriticalCard ico="bolt" label="Niamh works from home" v="Wi-Fi + comms on backup · prio 05" tone="cyan" />
          <CriticalCard ico="thermo" label="Heating zone — back room" v="Saoirse's room · cold-snap priority" tone="amber" />
        </div>
      </div>
    </div>
  );
}

function PreferencesTab() {
  const [budget, setBudget] = useState(5000);
  const [prio, setPrio] = useState("savings");
  const [tone, setTone] = useState("dry");
  return (
    <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 22 }}>
      <div className="card" style={{ padding: 24 }}>
        <div className="eyebrow">How Suzi should rank things</div>
        <h3 style={{ margin: "8px 0 18px", fontFamily: "var(--serif)", fontWeight: 400, fontSize: 22 }}>What matters most, in plain English.</h3>
        <div style={{ display: "grid", gap: 12 }}>
          {[
            { id: "savings", t: "Cost savings", d: "Cheapest payback first. Boring but effective." },
            { id: "climate", t: "Climate impact", d: "Biggest CO₂ cut per euro spent. Suzi will push the heat pump." },
            { id: "comfort", t: "Comfort", d: "Warm front room, no draughts, no waking up cold." },
            { id: "grants",  t: "Maximise grants", d: "Sequences for the biggest stack of SEAI + LA money." },
          ].map(p => (
            <label key={p.id} style={{
              display: "flex", gap: 14, padding: 16, borderRadius: 12,
              background: prio === p.id ? "var(--eco-soft)" : "var(--surface)",
              border: `1px solid ${prio === p.id ? "rgba(93,242,164,0.4)" : "var(--border)"}`,
              cursor: "pointer",
            }}>
              <input type="radio" name="prio" checked={prio === p.id} onChange={() => setPrio(p.id)} style={{ marginTop: 4 }} />
              <div>
                <div style={{ fontSize: 14, color: "var(--ink)" }}>{p.t}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 4, lineHeight: 1.5 }}>{p.d}</div>
              </div>
            </label>
          ))}
        </div>
        <div style={{ marginTop: 28 }}>
          <div className="eyebrow">Budget ceiling for this year</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 8 }}>
            <span style={{ fontFamily: "var(--serif)", fontSize: 38, color: "var(--eco)" }}>€{budget.toLocaleString("en-IE")}</span>
            <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--ink-3)" }}>net of grants</span>
          </div>
          <input type="range" className="range" min="0" max="20000" step="250" value={budget} onChange={e => setBudget(+e.target.value)} style={{ marginTop: 14, width: "100%" }} />
        </div>
      </div>
      <div className="card" style={{ padding: 24 }}>
        <div className="eyebrow">Suzi's voice</div>
        <h3 style={{ margin: "8px 0 8px", fontFamily: "var(--serif)", fontWeight: 400, fontSize: 22 }}>How should she talk to you?</h3>
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { id: "warm", t: "Warm + supportive", e: `"Lovely work last week — the boiler's running 12 % calmer."` },
            { id: "dry",  t: "Dry + direct", e: `"Your shower is the most expensive 9 minutes of your day. Move it."` },
            { id: "tech", t: "Technical", e: `"Standby base load 0.31 kW · −18 % vs cohort. Recommend disable."` },
          ].map(opt => (
            <label key={opt.id} style={{
              display: "flex", gap: 12, padding: 14, borderRadius: 10,
              background: tone === opt.id ? "var(--surface-2)" : "transparent",
              border: `1px solid ${tone === opt.id ? "var(--border-strong)" : "var(--border)"}`,
              cursor: "pointer",
            }}>
              <input type="radio" name="tone" checked={tone === opt.id} onChange={() => setTone(opt.id)} style={{ marginTop: 4 }} />
              <div>
                <div style={{ fontSize: 13.5, color: "var(--ink)" }}>{opt.t}</div>
                <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 4, fontStyle: "italic" }}>{opt.e}</div>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function DataSourcesTab() {
  const sources = [
    { id: "seai", name: "SEAI · BER record", state: "linked", linked: "12 Aug 2025", scope: "BER rating, primary energy, CO₂ rating, assessor ID", ico: "leaf", tone: "eco" },
    { id: "esb",  name: "ESB Networks · MPRN", state: "linked", linked: "12 Aug 2025", scope: "Half-hourly electricity, 24 mo back, MPRN 10 0023 4567 8", ico: "bolt", tone: "eco" },
    { id: "apple",name: "Apple Home · sensors", state: "linked", linked: "03 Mar 2026", scope: "Room temp, humidity, CO₂ ppm from 4 HomePod minis", ico: "spark", tone: "eco" },
    { id: "gas",  name: "Gas Networks Ireland", state: "available", linked: "—", scope: "Daily gas usage by GPRN — would unlock room-by-room heat losses", ico: "thermo", tone: "amber" },
    { id: "rev",  name: "Revenue.ie · tax credits", state: "available", linked: "—", scope: "Home Renovation Incentive eligibility, retrofit relief tracking", ico: "euro", tone: "ink" },
    { id: "ev",   name: "Smart EV (planned)", state: "pending", linked: "—", scope: "Will activate when the Octavia goes — currently dormant", ico: "battery", tone: "ink" },
  ];
  const states = {
    linked:    { c: "var(--eco)",   bg: "var(--eco-soft)",  label: "Linked", btn: "Revoke" },
    available: { c: "var(--cyan)",  bg: "var(--cyan-soft)", label: "Available", btn: "Connect" },
    pending:   { c: "var(--ink-3)", bg: "var(--surface-2)", label: "Dormant", btn: "—" },
  };
  return (
    <div style={{ marginTop: 24 }}>
      <SuziBubble>Each source is granular — I can hold the SEAI link without holding your gas data, and you can revoke either in one tap. Currently <strong>3 of 6 are live</strong>.</SuziBubble>
      <div className="card" style={{ marginTop: 22, padding: 0 }}>
        {sources.map((s, i) => {
          const Icon = Ic[s.ico];
          const st = states[s.state];
          return (
            <div key={s.id} style={{
              display: "grid", gridTemplateColumns: "auto 1fr auto auto auto",
              gap: 16, alignItems: "center", padding: "18px 22px",
              borderBottom: i < sources.length - 1 ? "1px solid var(--border)" : "none",
            }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--border)", display: "grid", placeItems: "center", color: st.c }}>
                <Icon style={{ width: 17, height: 17 }} />
              </div>
              <div>
                <div style={{ fontSize: 14, color: "var(--ink)" }}>{s.name}</div>
                <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3 }}>{s.scope}</div>
              </div>
              <span className="chip" style={{ background: st.bg, color: st.c, borderColor: `${st.c}40`, fontSize: 10 }}>● {st.label}</span>
              <span style={{ fontFamily: "var(--mono)", fontSize: 11.5, color: "var(--ink-3)" }}>{s.linked}</span>
              <button className="btn btn-ghost" style={{ fontSize: 12, padding: "6px 12px" }} disabled={st.btn === "—"}>{st.btn}</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AuditTab() {
  const events = [
    { t: "14 May 2026 · 11:42", what: "Viewed BER advisory report", by: "Niamh O'Connor", ip: "Dublin · 86.43.*.*" },
    { t: "07 May 2026 · 19:08", what: "Issued sharing token", who: "Activ8 Solar Energies · scope: roof + usage", by: "Niamh O'Connor", ip: "Dublin · 86.43.*.*" },
    { t: "03 Mar 2026 · 21:14", what: "Connected data source", who: "Apple Home · 4 sensors", by: "Niamh O'Connor", ip: "Dublin · 86.43.*.*" },
    { t: "21 Feb 2026 · 08:22", what: "Suzi auto-action", who: "Pre-charged battery to 95% ahead of storm advisory", by: "Suzi agent · rule R-031", ip: "—" },
    { t: "12 Aug 2025 · 16:54", what: "Granted permission", who: "SEAI + ESB Networks (initial onboarding)", by: "Niamh O'Connor", ip: "Dublin · 86.43.*.*" },
    { t: "12 Aug 2025 · 16:48", what: "Account created", by: "Niamh O'Connor", ip: "Dublin · 86.43.*.*" },
  ];
  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontFamily: "var(--serif)", fontWeight: 400, fontSize: 20 }}>Audit log · last 90 days</h3>
        <button className="btn btn-ghost" style={{ fontSize: 12 }}><Ic.download style={{ width: 12, height: 12 }} /> Export CSV</button>
      </div>
      <div className="card" style={{ padding: 0 }}>
        {events.map((e, i) => (
          <div key={i} style={{
            display: "grid", gridTemplateColumns: "160px 1fr 1fr 130px",
            gap: 16, alignItems: "center", padding: "14px 18px",
            borderBottom: i < events.length - 1 ? "1px solid var(--border)" : "none", fontSize: 12.5,
          }}>
            <span style={{ fontFamily: "var(--mono)", color: "var(--ink-3)" }}>{e.t}</span>
            <div>
              <div style={{ color: "var(--ink)" }}>{e.what}</div>
              {e.who && <div style={{ color: "var(--ink-3)", fontSize: 11.5, marginTop: 3 }}>{e.who}</div>}
            </div>
            <span style={{ color: "var(--ink-2)" }}>{e.by}</span>
            <span style={{ fontFamily: "var(--mono)", color: "var(--ink-4)", fontSize: 11.5 }}>{e.ip}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function GdprTab() {
  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 22 }}>
        <div className="card" style={{ padding: 24 }}>
          <div className="eyebrow">Your rights, in plain English</div>
          <h3 style={{ margin: "8px 0 16px", fontFamily: "var(--serif)", fontWeight: 400, fontSize: 22 }}>You own everything in here.</h3>
          <p style={{ color: "var(--ink-2)", fontSize: 13.5, lineHeight: 1.55, margin: 0 }}>
            Under GDPR, you can ask for a copy of every byte we hold, correct anything that's wrong, ask us to stop using it, or wipe the lot. We respond in 72 hours, not 30 days.
          </p>
          <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              { ico: "download", t: "Export everything", sub: "ZIP · CSV + JSON · ~14 MB", tone: "cyan" },
              { ico: "check", t: "Correct a record", sub: "Mostly used for address fixes", tone: "eco" },
              { ico: "shield", t: "Pause processing", sub: "Stops Suzi · keeps data", tone: "amber" },
              { ico: "close", t: "Delete my account", sub: "14-day reversible window", tone: "rose" },
            ].map(({ ico, t, sub, tone }) => {
              const tones = { eco: "var(--eco)", cyan: "var(--cyan)", amber: "var(--amber)", rose: "var(--rose)" };
              const c = tones[tone];
              const Icon = Ic[ico];
              return (
                <button key={t} className="card-hover" style={{
                  padding: 16, textAlign: "left", borderRadius: 12,
                  background: "var(--surface)", border: `1px solid ${c}30`,
                  display: "flex", alignItems: "center", gap: 14, cursor: "pointer",
                }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: `${c}15`, border: `1px solid ${c}40`, display: "grid", placeItems: "center", color: c, flexShrink: 0 }}>
                    <Icon style={{ width: 16, height: 16 }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, color: "var(--ink)" }}>{t}</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3 }}>{sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <div className="card" style={{ padding: 22 }}>
            <div className="eyebrow">Where data lives</div>
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10, fontSize: 12.5 }}>
              {[
                { k: "Primary store", v: "Frankfurt · AWS eu-central-1" },
                { k: "Replicas", v: "Dublin · backup only · 7-day retention" },
                { k: "Encryption", v: "AES-256 at rest · TLS 1.3 in transit" },
                { k: "Sub-processors", v: "6 listed · all EU/EEA" },
                { k: "Outside EU", v: "Never. No US transfers." },
              ].map(({ k, v }) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ color: "var(--ink-3)" }}>{k}</span>
                  <span style={{ color: "var(--ink-2)", textAlign: "right" }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 22, padding: 20, borderRadius: 14, background: "rgba(255,139,116,0.05)", border: "1px solid rgba(255,139,116,0.2)" }}>
        <div className="eyebrow" style={{ color: "var(--rose)" }}>Data Protection Officer</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, flexWrap: "wrap", gap: 14 }}>
          <div>
            <div style={{ fontFamily: "var(--serif)", fontSize: 18 }}>Aoife Kelly · DPO</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 4 }}>dpo@sustainify.ie · responds within 1 working day</div>
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-3)", fontFamily: "var(--mono)" }}>DPC complaint route · www.dataprotection.ie</div>
        </div>
      </div>
    </div>
  );
}

export default function ProfileScreen({ onGo }) {
  const [tab, setTab] = useState("account");
  return (
    <div className="screen" style={{ padding: "32px 40px 80px" }}>
      <Topbar current="profile" onGo={onGo} />

      <div style={{ display: "flex", gap: 24, alignItems: "center", marginTop: 24, flexWrap: "wrap" }}>
        <div style={{
          width: 96, height: 96, borderRadius: 24,
          background: "linear-gradient(135deg, #F5C76A, #FF8B74)",
          display: "grid", placeItems: "center",
          fontFamily: "var(--serif)", fontSize: 44, color: "#2a1b08",
          boxShadow: "0 10px 36px rgba(245,199,106,0.3)",
        }}>N</div>
        <div style={{ flex: 1 }}>
          <div className="eyebrow">Member since 4 Apr 2025 · Plan · Household (free)</div>
          <h2 className="h2" style={{ marginTop: 6 }}>
            Niamh O'Connor — <em style={{ color: "var(--eco)", fontStyle: "italic" }}>22 Camden Row, D02 XY45</em>
          </h2>
          <div style={{ display: "flex", gap: 20, marginTop: 12, flexWrap: "wrap", fontSize: 13, color: "var(--ink-3)" }}>
            <span>● Score 62 · climbing</span>
            <span>● 11 actions queued</span>
            <span>● 3 data sources connected of 4</span>
          </div>
        </div>
        <button className="btn btn-ghost"><Ic.download style={{ width: 14, height: 14 }} /> Download my data</button>
      </div>

      <div style={{ display: "flex", gap: 0, marginTop: 32, borderBottom: "1px solid var(--border)" }}>
        {[
          { id: "account", label: "Account" },
          { id: "household", label: "Household" },
          { id: "preferences", label: "Suzi preferences" },
          { id: "data", label: "Connected data" },
          { id: "audit", label: "Audit log" },
          { id: "gdpr", label: "Privacy & GDPR" },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "12px 18px", fontSize: 13.5,
            color: tab === t.id ? "var(--ink)" : "var(--ink-3)",
            borderBottom: tab === t.id ? "2px solid var(--eco)" : "2px solid transparent",
            marginBottom: -1,
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "account"     && <AccountTab />}
      {tab === "household"   && <HouseholdTab />}
      {tab === "preferences" && <PreferencesTab />}
      {tab === "data"        && <DataSourcesTab />}
      {tab === "audit"       && <AuditTab />}
      {tab === "gdpr"        && <GdprTab />}
    </div>
  );
}
