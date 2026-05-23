import { useState } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziBubble } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

const LOGBOOK_ASSETS = [
  { id: "boiler", name: "Worcester Bosch Greenstar 30CDi", kind: "Gas combi boiler · 30 kW", installer: "McKenna Heating · Drimnagh", installed: "14 Jan 2018", serviced: "06 Nov 2025", nextService: "Mar 2026", warrantyEnds: "Jan 2028", status: "ok", health: 71, note: "Short-cycling on the upstairs zone — flagged at last service.", serial: "BO-7733-CDi · 95.4% AFUE", ico: "thermo" },
  { id: "loft", name: "Loft insulation · 150 mm fibreglass", kind: "Glasswool roll · Knauf Earthwool", installer: "Self-installed · grant-claimed", installed: "Mar 2014", serviced: "—", nextService: "—", warrantyEnds: "n/a", status: "ok", health: 86, note: "Coverage is decent; rafters in the south corner still cold to the touch.", serial: "U-value ≈ 0.20 W/m²K", ico: "leaf" },
  { id: "windows-back", name: "uPVC double-glazed windows · rear", kind: "Sliding sash · 4 panes", installer: "Munster Joinery (previous owner)", installed: "2009", serviced: "—", nextService: "—", warrantyEnds: "Expired", status: "ok", health: 64, note: "Argon-filled, U-value 1.4 — middle of the road.", serial: "MJ-09-DG · 1.4 W/m²K", ico: "cube" },
  { id: "windows-front", name: "Single-pane sash · front bay", kind: "Original timber · 6 panes", installer: "Original build · 1962", installed: "1962", serviced: "Painted 2022", nextService: "—", warrantyEnds: "n/a", status: "warn", health: 22, note: "Biggest single heat-loss point in the house. Draughty in a wind from the east.", serial: "Pre-1980 stock · ~5.0 W/m²K", ico: "cube" },
  { id: "cylinder", name: "Hot water cylinder · 180 L", kind: "Copper · 50 mm factory lagging", installer: "McKenna Heating", installed: "14 Jan 2018", serviced: "06 Nov 2025", nextService: "Mar 2026", warrantyEnds: "Jan 2026", status: "ok", health: 78, note: "Could take a lagging jacket for an extra 8 % standing-loss cut.", serial: "Mistral 180 · 1.4 kWh/24h loss", ico: "droplet" },
  { id: "shower", name: "Electric shower · Triton T90sr", kind: "9.5 kW · thermostatic", installer: "PJ Electric · Crumlin", installed: "12 Aug 2021", serviced: "—", nextService: "—", warrantyEnds: "Aug 2026", status: "ok", health: 88, note: "Heaviest single load in the house — runs at the worst time of day.", serial: "T90sr · A-rated", ico: "bolt" },
  { id: "alarms", name: "Smoke + CO alarms × 3", kind: "Hardwired · 10-yr Li battery backup", installer: "RGI re-cert · McKenna", installed: "21 Sep 2023", serviced: "06 Nov 2025", nextService: "Sep 2033", warrantyEnds: "Sep 2033", status: "ok", health: 96, note: "Tested at last boiler service — all three green.", serial: "Aico Ei3024 · 3 units", ico: "shield" },
];

const LOGBOOK_PLANNED = [
  { id: "solar", name: "Solar PV · 4.2 kWp starter", when: "Pencilled for Q3 2026", grant: "€1,800 SEAI" },
  { id: "ashp",  name: "Air-source heat pump", when: "Linked to 2027 boiler retirement", grant: "€6,500 SEAI" },
  { id: "ewi",   name: "External wall insulation", when: "Quoted · awaiting council notice", grant: "€8,000 SEAI" },
];

function KVMini({ k, v, tone }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: "var(--ink-4)", fontFamily: "var(--mono)", letterSpacing: 1, textTransform: "uppercase" }}>{k}</div>
      <div style={{ fontSize: 12.5, color: tone === "amber" ? "var(--amber)" : "var(--ink-2)", marginTop: 2 }}>{v}</div>
    </div>
  );
}

function AssetCard({ a }) {
  const Icon = Ic[a.ico] || Ic.cube;
  const warn = a.status === "warn";
  return (
    <div className="card-hover" style={{
      padding: 18,
      border: `1px solid ${warn ? "rgba(245,199,106,0.3)" : "var(--border)"}`,
      borderRadius: "var(--r)",
      background: warn ? "rgba(245,199,106,0.04)" : "var(--surface)",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: warn ? "rgba(245,199,106,0.1)" : "var(--surface-2)",
          border: `1px solid ${warn ? "rgba(245,199,106,0.3)" : "var(--border)"}`,
          display: "grid", placeItems: "center",
          color: warn ? "var(--amber)" : "var(--ink-2)", flexShrink: 0,
        }}>
          <Icon style={{ width: 18, height: 18 }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14.5, color: "var(--ink)", lineHeight: 1.3 }}>{a.name}</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3, fontFamily: "var(--mono)" }}>{a.kind}</div>
        </div>
        <span className="chip" style={{
          background: warn ? "rgba(245,199,106,0.1)" : "var(--eco-soft)",
          borderColor: warn ? "rgba(245,199,106,0.35)" : "rgba(93,242,164,0.25)",
          color: warn ? "var(--amber)" : "var(--eco)", fontSize: 10,
        }}>{warn ? "Attention" : "OK"}</span>
      </div>
      <div style={{ marginTop: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--mono)", letterSpacing: 1 }}>
          <span>HEALTH</span>
          <span style={{ color: warn ? "var(--amber)" : "var(--eco)" }}>{a.health}</span>
        </div>
        <div style={{ height: 4, background: "var(--surface-2)", borderRadius: 4, marginTop: 4, overflow: "hidden" }}>
          <div style={{ width: `${a.health}%`, height: "100%", background: warn ? "var(--amber)" : "var(--eco)", boxShadow: `0 0 8px ${warn ? "var(--amber)" : "var(--eco)"}` }} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14, fontSize: 12 }}>
        <KVMini k="Installed" v={a.installed} />
        <KVMini k="Last serviced" v={a.serviced} />
        <KVMini k="Next due" v={a.nextService} tone={a.nextService.includes("2026") ? "amber" : ""} />
        <KVMini k="Warranty" v={a.warrantyEnds} />
      </div>
      <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-2)", lineHeight: 1.5, fontStyle: "italic" }}>
        "{a.note}"
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
        <span style={{ fontFamily: "var(--mono)", fontSize: 10.5, color: "var(--ink-4)", letterSpacing: 1 }}>{a.serial}</span>
        <button className="btn btn-ghost" style={{ fontSize: 11.5, padding: "6px 10px" }}>
          Open log <Ic.arrow style={{ width: 11, height: 11 }} />
        </button>
      </div>
    </div>
  );
}

function LbStat({ k, v, sub, tone }) {
  const cmap = { ink: "var(--ink)", amber: "var(--amber)", cyan: "var(--cyan)", eco: "var(--eco)" };
  return (
    <div className="metric" style={{ padding: 18 }}>
      <div className="label">{k}</div>
      <div className="val" style={{ color: cmap[tone], fontSize: 32 }}>{v}</div>
      <div style={{ color: "var(--ink-3)", fontSize: 12, marginTop: 6 }}>{sub}</div>
    </div>
  );
}

function ServiceTimeline() {
  const events = [
    { d: "06 Nov 2025", t: "Boiler + cylinder annual service · McKenna", who: "Daragh McKenna · RGI 17-44991", flag: "Recommended power flush in next 12 months", tone: "amber" },
    { d: "21 Sep 2023", t: "Hardwired alarm recertification · 3 units replaced", who: "Aico Ei3024 · 10-yr Li", flag: null, tone: "eco" },
    { d: "14 Mar 2023", t: "BER assessment — D2", who: "SEAI assessor 105482917-A", flag: "Wall U-value 2.1 flagged as poorest contributor", tone: "amber" },
    { d: "12 Aug 2021", t: "Electric shower replaced · Triton T90sr", who: "PJ Electric · RECI 2941", flag: null, tone: "eco" },
    { d: "14 Jan 2018", t: "Boiler + cylinder install — €4,180", who: "McKenna · 5-yr workmanship cover", flag: null, tone: "cyan" },
    { d: "Mar 2014", t: "Loft topped to 150 mm fibreglass — €640 (€280 grant)", who: "Self · SEAI Better Energy grant", flag: null, tone: "cyan" },
  ];
  return (
    <div style={{ marginTop: 22, position: "relative" }}>
      <div style={{ position: "absolute", left: 15, top: 6, bottom: 6, width: 2, background: "linear-gradient(180deg, var(--eco), var(--cyan), var(--border))" }} />
      {events.map((e, i) => {
        const tones = { eco: "var(--eco)", cyan: "var(--cyan)", amber: "var(--amber)" };
        return (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "44px 1fr", gap: 8, marginBottom: 14 }}>
            <div style={{ position: "relative" }}>
              <div style={{ width: 14, height: 14, borderRadius: 999, background: tones[e.tone], boxShadow: `0 0 12px ${tones[e.tone]}`, marginLeft: 8, marginTop: 4, border: "3px solid var(--bg)" }} />
            </div>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                <div style={{ fontSize: 13.5, color: "var(--ink)" }}>{e.t}</div>
                <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--ink-3)", flexShrink: 0 }}>{e.d}</span>
              </div>
              <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 4, fontFamily: "var(--mono)" }}>{e.who}</div>
              {e.flag && (
                <div style={{ marginTop: 8, fontSize: 12, color: "var(--amber)", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 4, height: 4, borderRadius: 999, background: "var(--amber)" }} /> {e.flag}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DocList() {
  const docs = [
    { name: "BER advisory report · 14 Mar 2023", size: "1.4 MB · PDF", who: "SEAI assessor", tag: "BER" },
    { name: "Worcester Bosch installation cert · 2018", size: "320 KB · PDF", who: "McKenna Heating", tag: "Warranty" },
    { name: "Triton T90sr warranty · 12 Aug 2021", size: "180 KB · PDF", who: "Triton Showers", tag: "Warranty" },
    { name: "Aico Ei3024 certificate of compliance", size: "210 KB · PDF", who: "RGI 17-44991", tag: "Compliance" },
    { name: "Title deeds · 22 Camden Row", size: "4.2 MB · PDF", who: "Beauchamps Solicitors", tag: "Title" },
    { name: "Last 12 mo electricity bills (CSV)", size: "12 KB · CSV", who: "ESB Networks API", tag: "Energy" },
  ];
  return (
    <div className="card" style={{ marginTop: 22, padding: 0 }}>
      {docs.map((d, i) => (
        <div key={i} style={{
          display: "grid", gridTemplateColumns: "auto 1fr auto auto auto",
          gap: 16, alignItems: "center", padding: "14px 18px",
          borderBottom: i < docs.length - 1 ? "1px solid var(--border)" : "none",
        }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: "var(--surface-2)", border: "1px solid var(--border)", display: "grid", placeItems: "center", color: "var(--ink-3)" }}>
            <Ic.download style={{ width: 14, height: 14 }} />
          </div>
          <div>
            <div style={{ fontSize: 13.5, color: "var(--ink)" }}>{d.name}</div>
            <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3 }}>{d.who}</div>
          </div>
          <span style={{ fontFamily: "var(--mono)", fontSize: 10, letterSpacing: 1.2, color: "var(--cyan)", padding: "3px 8px", borderRadius: 999, background: "var(--cyan-soft)", border: "1px solid rgba(111,231,231,0.25)" }}>{d.tag}</span>
          <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--ink-3)" }}>{d.size}</span>
          <button className="btn btn-ghost" style={{ padding: "6px 10px", fontSize: 11.5 }}>Open</button>
        </div>
      ))}
    </div>
  );
}

function SharingPanel() {
  const tokens = [
    { who: "Activ8 Solar Energies", scope: "PV scoping · roof + usage data", expires: "07 Jun 2026", state: "active" },
    { who: "SEAI · grant application 105482-N", scope: "BER + property record", expires: "30 Sep 2026", state: "active" },
    { who: "Beauchamps (sale prep)", scope: "Full HPI passport", expires: "Expired 18 Mar 2026", state: "expired" },
  ];
  return (
    <div style={{ marginTop: 22 }}>
      <SuziBubble>
        Sharing tokens are scoped, time-boxed and revocable. The installer sees what
        they need to quote, not your bills or your address book. Tokens auto-expire —
        nothing dangles.
      </SuziBubble>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22 }}>
        <div className="eyebrow">Active sharing tokens · 2 live · 1 expired</div>
        <button className="btn btn-primary"><Ic.shield style={{ width: 13, height: 13 }} /> Issue new token</button>
      </div>
      <div className="card" style={{ padding: 0, marginTop: 14 }}>
        {tokens.map((t, i) => (
          <div key={i} style={{
            display: "grid", gridTemplateColumns: "1.4fr 1fr auto auto",
            gap: 16, alignItems: "center", padding: "16px 20px",
            borderBottom: i < tokens.length - 1 ? "1px solid var(--border)" : "none",
            opacity: t.state === "expired" ? 0.55 : 1,
          }}>
            <div>
              <div style={{ fontSize: 13.5, color: "var(--ink)" }}>{t.who}</div>
              <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 3 }}>{t.scope}</div>
            </div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 11.5, color: t.state === "expired" ? "var(--ink-4)" : "var(--ink-2)" }}>{t.expires}</div>
            <span className="chip" style={{
              background: t.state === "expired" ? "var(--surface-2)" : "var(--eco-soft)",
              color: t.state === "expired" ? "var(--ink-3)" : "var(--eco)",
              borderColor: t.state === "expired" ? "var(--border)" : "rgba(93,242,164,0.3)", fontSize: 10,
            }}>{t.state === "expired" ? "Expired" : "Active"}</span>
            <button className="btn btn-ghost" style={{ fontSize: 11.5, padding: "6px 10px" }}>
              {t.state === "expired" ? "Renew" : "Revoke"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LogbookScreen({ onGo }) {
  const [tab, setTab] = useState("assets");
  const [filter, setFilter] = useState("all");

  const filtered = LOGBOOK_ASSETS.filter(a => {
    if (filter === "all") return true;
    if (filter === "issues") return a.status !== "ok";
    if (filter === "due") return a.nextService && a.nextService !== "—" && a.nextService.includes("2026");
    return true;
  });

  return (
    <div className="screen" style={{ padding: "32px 40px 80px" }}>
      <Topbar current="logbook" onGo={onGo} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 28, gap: 24, flexWrap: "wrap" }}>
        <div>
          <div className="eyebrow">6b · Property logbook</div>
          <h2 className="h2" style={{ marginTop: 8 }}>
            Everything in 22 Camden Row, <em style={{ color: "var(--cyan)", fontStyle: "italic" }}>on one page.</em>
          </h2>
          <p style={{ marginTop: 12, maxWidth: 540, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.55 }}>
            The boiler, the loft, the bits the last owner left behind. Service receipts, warranty windows, who installed what.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button className="btn btn-ghost"><Ic.download style={{ width: 14, height: 14 }} /> HPI passport</button>
          <button className="btn btn-primary"><Ic.spark style={{ width: 14, height: 14 }} /> Add asset</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 26 }}>
        <LbStat k="Tracked assets" v={LOGBOOK_ASSETS.length} sub="7 active · 3 planned" tone="ink" />
        <LbStat k="Service due" v="2" sub="boiler · cylinder · Mar 2026" tone="amber" />
        <LbStat k="Warranties live" v="4 of 7" sub="2 expire in 2026" tone="cyan" />
        <LbStat k="Health composite" v="69 / 100" sub="dragged by the front sash" tone="eco" />
      </div>

      <div style={{ display: "flex", gap: 0, marginTop: 30, borderBottom: "1px solid var(--border)" }}>
        {[
          { id: "assets", label: "Active assets" },
          { id: "history", label: "Service history" },
          { id: "docs", label: "Documents" },
          { id: "share", label: "Sharing" },
          { id: "planned", label: "On the plan" },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "12px 18px", fontSize: 13.5,
            color: tab === t.id ? "var(--ink)" : "var(--ink-3)",
            borderBottom: tab === t.id ? "2px solid var(--eco)" : "2px solid transparent",
            marginBottom: -1,
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "assets" && (
        <>
          <div style={{ display: "flex", gap: 8, marginTop: 18, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--mono)", letterSpacing: 1.2, textTransform: "uppercase", marginRight: 4 }}>Filter</span>
            {[
              { id: "all", label: "All 7" },
              { id: "issues", label: "Wants attention · 1" },
              { id: "due", label: "Service due in 2026 · 2" },
            ].map(f => (
              <button key={f.id} onClick={() => setFilter(f.id)} className="chip" style={{
                cursor: "pointer",
                background: filter === f.id ? "var(--eco-soft)" : "var(--surface)",
                borderColor: filter === f.id ? "rgba(93,242,164,0.4)" : "var(--border-strong)",
                color: filter === f.id ? "var(--eco)" : "var(--ink-2)",
              }}>{f.label}</button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 18 }}>
            {filtered.map(a => <AssetCard key={a.id} a={a} />)}
          </div>
        </>
      )}
      {tab === "history" && <ServiceTimeline />}
      {tab === "docs" && <DocList />}
      {tab === "share" && <SharingPanel />}
      {tab === "planned" && (
        <div style={{ marginTop: 22 }}>
          <SuziBubble>Three upgrades are queued but not yet on the wall. Once they're in, I'll move them up here and start tracking warranties + service intervals.</SuziBubble>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginTop: 18 }}>
            {LOGBOOK_PLANNED.map(p => (
              <div key={p.id} className="card" style={{ padding: 18, border: "1px dashed rgba(111,231,231,0.3)", background: "rgba(111,231,231,0.04)" }}>
                <div className="eyebrow" style={{ color: "var(--cyan)" }}>Planned</div>
                <div style={{ fontFamily: "var(--serif)", fontSize: 19, marginTop: 8 }}>{p.name}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 6 }}>{p.when}</div>
                <div style={{ fontSize: 12.5, color: "var(--eco)", marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
                  <Ic.euro style={{ width: 12, height: 12 }} /> {p.grant} unlocked
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
