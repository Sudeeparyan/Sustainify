import { useState } from "react";
import Ic from "../components/shared/Icons.jsx";
import { SuziBubble, SuziOrb } from "../components/shared/SuziComponents.jsx";
import { Topbar } from "../components/shared/Navigation.jsx";

const SUPPLIER_CATS = [
  { id: "all", label: "All suppliers", n: 47 },
  { id: "solar", label: "Solar PV", n: 11 },
  { id: "hp", label: "Heat pumps", n: 9 },
  { id: "ins", label: "Insulation", n: 14 },
  { id: "win", label: "Windows", n: 7 },
  { id: "ev", label: "EV chargers", n: 6 },
];

const SUPPLIERS = [
  { id: "activ8", name: "Activ8 Solar Energies", area: "Sligo · serves Leinster + Connacht", cat: "solar", rating: 4.7, reviews: 312, seai: true, irishOwned: true, response: "Avg quote · 36h", lead: "Install · 5–7 wks", jobs: 4180, since: "2007", specialty: "Full PV + battery commissioning · MCS-equiv certified", quote: "Suzi pre-shared your roof model + last 12 mo usage. They'll quote on that.", logo: { letters: "A8", c1: "#0E7A4F", c2: "#5DF2A4" } },
  { id: "mckenna", name: "McKenna Heating", area: "Drimnagh, D12", cat: "hp", rating: 4.9, reviews: 87, seai: true, irishOwned: true, response: "Avg quote · 18h", lead: "Install · 3 wks", jobs: 612, since: "1996", specialty: "Boiler service + heat pump retrofits · RGI 17-44991", quote: "Already in your logbook — they fitted the Worcester in 2018.", logo: { letters: "MK", c1: "#9c2a2a", c2: "#F5C76A" } },
  { id: "ecoext", name: "ECO External Insulation", area: "Cork · serves Munster", cat: "ins", rating: 4.6, reviews: 194, seai: true, irishOwned: true, response: "Avg quote · 4 days", lead: "Install · 8–10 wks", jobs: 2310, since: "2011", specialty: "K-Rend silicone finishes · One-Stop-Shop SEAI", quote: "Would need to handle the council notice for the Camden Row terrace.", logo: { letters: "EE", c1: "#1c3d2a", c2: "#9DE25E" } },
  { id: "munster", name: "Munster Joinery", area: "Ballydesmond, Cork", cat: "win", rating: 4.4, reviews: 1820, seai: false, irishOwned: true, response: "Avg quote · 2–5 days", lead: "Install · 6 wks", jobs: 28400, since: "1973", specialty: "Triple-glazed timber + uPVC, made in Ballydesmond", quote: "Replaced your back windows in 2009. Could match the spec on the front bay.", logo: { letters: "MJ", c1: "#1f4263", c2: "#6FE7E7" } },
  { id: "solas", name: "Solas Energy", area: "Limerick · serves Munster + Leinster", cat: "solar", rating: 4.5, reviews: 142, seai: true, irishOwned: true, response: "Avg quote · 48h", lead: "Install · 4–6 wks", jobs: 980, since: "2014", specialty: "Tesla Powerwall + Sigenergy · battery-first design", quote: "Specialise in retrofit PV + storage on terraces with party walls.", logo: { letters: "SO", c1: "#7d4a1c", c2: "#F5C76A" } },
  { id: "ecars", name: "ESB ecars", area: "Nationwide", cat: "ev", rating: 4.2, reviews: 540, seai: false, irishOwned: false, response: "Avg quote · same day", lead: "Install · 2 wks", jobs: 8700, since: "2017", specialty: "7 kW + 22 kW chargers · smart tariff integration", quote: "Bundle deal if your supply tariff is Electric Ireland EV.", logo: { letters: "ec", c1: "#073b6d", c2: "#9EE2FF" } },
];

function Stars({ n }) {
  const full = Math.floor(n);
  const half = n - full >= 0.4;
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[0, 1, 2, 3, 4].map(i => (
        <svg key={i} viewBox="0 0 24 24" width="11" height="11">
          <path d="M12 2 14.5 9 22 9 16 13.5 18.5 21 12 16.5 5.5 21 8 13.5 2 9 9.5 9z"
            fill={i < full || (i === full && half) ? "#F5C76A" : "var(--star-empty)"} />
        </svg>
      ))}
    </span>
  );
}

function SupplierLogo({ logo }) {
  return (
    <div style={{
      width: 50, height: 50, borderRadius: 12, flexShrink: 0,
      background: `linear-gradient(135deg, ${logo.c1}, ${logo.c2})`,
      display: "grid", placeItems: "center",
      fontFamily: "var(--serif)", fontSize: 21, color: "#0a1612",
      fontWeight: 600, letterSpacing: -0.5,
      boxShadow: `0 4px 18px ${logo.c2}22`,
    }}>
      {logo.letters}
    </div>
  );
}

function SmallStat({ k, v }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: "var(--ink-4)", fontFamily: "var(--mono)", letterSpacing: 1, textTransform: "uppercase" }}>{k}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginTop: 3 }}>{v}</div>
    </div>
  );
}

function QuoteDrawer({ s, onClose }) {
  const [sent, setSent] = useState(false);
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)", zIndex: 80 }} />
      <div style={{
        position: "fixed", top: 0, right: 0, bottom: 0,
        width: 480, maxWidth: "94vw", zIndex: 81,
        background: "var(--bg-1)", borderLeft: "1px solid var(--border-strong)",
        padding: 28, overflowY: "auto",
        animation: "slide-in-right 0.38s cubic-bezier(0.16,1,0.3,1) both",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="eyebrow">Request a quote</div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: "6px 8px" }}>
            <Ic.close style={{ width: 14, height: 14 }} />
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16 }}>
          <SupplierLogo logo={s.logo} />
          <div>
            <div style={{ fontFamily: "var(--serif)", fontSize: 22, lineHeight: 1.1 }}>{s.name}</div>
            <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 3 }}>{s.area}</div>
          </div>
        </div>
        {!sent ? (
          <>
            <div style={{ marginTop: 22, padding: 14, background: "var(--eco-soft)", border: "1px solid rgba(93,242,164,0.2)", borderRadius: 10, fontSize: 13, color: "var(--ink-2)", lineHeight: 1.5 }}>
              <strong style={{ color: "var(--eco)" }}>Suzi will share, on your behalf:</strong> property address, BER record, electricity + gas usage profile (12 mo), and the specific scope picked below.
            </div>
            <div style={{ marginTop: 24 }}>
              <div className="eyebrow">What's the job?</div>
              <textarea defaultValue="Looking for a like-for-like replacement of the front bay sash window — single-pane original. Heritage-style if possible (Camden Row is in a streetscape ACA). November target." style={{
                width: "100%", marginTop: 8, minHeight: 110,
                padding: 14, fontSize: 13.5, lineHeight: 1.55,
                background: "var(--surface)", border: "1px solid var(--border)",
                borderRadius: 10, color: "var(--ink)", resize: "vertical", fontFamily: "var(--sans)",
              }} />
            </div>
            <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { k: "Indicative budget", v: "€1,500 – €3,500" },
                { k: "Site visit window", v: "Mon–Thu, after 5pm" },
                { k: "Best contact", v: "niamh@…ie · 086 ***" },
                { k: "Decision by", v: "End of June 2026" },
              ].map(({ k, v }) => (
                <div key={k} style={{ padding: "10px 12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10 }}>
                  <div style={{ fontSize: 10, color: "var(--ink-4)", fontFamily: "var(--mono)", letterSpacing: 1, textTransform: "uppercase" }}>{k}</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginTop: 4 }}>{v}</div>
                </div>
              ))}
            </div>
            <button className="btn btn-primary" onClick={() => setSent(true)} style={{ marginTop: 22, width: "100%", justifyContent: "center", padding: "14px 18px" }}>
              Send brief to {s.name} <Ic.arrow style={{ width: 14, height: 14 }} />
            </button>
          </>
        ) : (
          <div style={{ marginTop: 30, padding: 30, textAlign: "center", background: "var(--eco-soft)", border: "1px solid rgba(93,242,164,0.3)", borderRadius: 16 }}>
            <div style={{ width: 64, height: 64, borderRadius: 999, background: "var(--eco)", margin: "0 auto", display: "grid", placeItems: "center", color: "#032018" }}>
              <Ic.check style={{ width: 32, height: 32 }} />
            </div>
            <div style={{ fontFamily: "var(--serif)", fontSize: 24, marginTop: 16 }}>Brief is on its way.</div>
            <div style={{ fontSize: 13.5, color: "var(--ink-2)", marginTop: 10, lineHeight: 1.55 }}>
              {s.name} usually responds within {s.response.replace("Avg quote · ", "")}.
            </div>
            <button className="btn btn-ghost" onClick={onClose} style={{ marginTop: 22 }}>Close</button>
          </div>
        )}
      </div>
    </>
  );
}

function SupplierCard({ s, onQuote }) {
  return (
    <div className="card-hover" style={{ padding: 20, border: "1px solid var(--border)", borderRadius: 16, background: "var(--surface)", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
        <SupplierLogo logo={s.logo} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--serif)", fontSize: 19, lineHeight: 1.1 }}>{s.name}</span>
            {s.seai && (
              <span className="chip" style={{ fontSize: 9.5, background: "var(--eco-soft)", borderColor: "rgba(93,242,164,0.3)", color: "var(--eco)" }}>● SEAI registered</span>
            )}
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 3 }}>{s.area} · est. {s.since}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
            <Stars n={s.rating} />
            <span style={{ fontFamily: "var(--mono)", fontSize: 11.5, color: "var(--ink-2)" }}>{s.rating.toFixed(1)}</span>
            <span style={{ fontSize: 11.5, color: "var(--ink-3)" }}>· {s.reviews.toLocaleString("en-IE")} reviews</span>
          </div>
        </div>
      </div>
      <div style={{ fontSize: 12.5, color: "var(--ink-2)", lineHeight: 1.5 }}>{s.specialty}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, paddingTop: 10, borderTop: "1px solid var(--border)" }}>
        <SmallStat k="Response" v={s.response} />
        <SmallStat k="Lead time" v={s.lead} />
        <SmallStat k="Jobs done" v={s.jobs.toLocaleString("en-IE")} />
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 4, padding: "10px 12px", background: "var(--surface-2)", borderRadius: 10, fontSize: 12, color: "var(--ink-2)" }}>
        <SuziOrb size="sm" />
        <span style={{ lineHeight: 1.4 }}>{s.quote}</span>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn btn-primary" onClick={onQuote} style={{ flex: 1, justifyContent: "center", fontSize: 12.5 }}>
          Request quote <Ic.arrow style={{ width: 12, height: 12 }} />
        </button>
        <button className="btn btn-ghost" style={{ fontSize: 12.5 }}>Profile</button>
      </div>
    </div>
  );
}

export default function MarketplaceScreen({ onGo }) {
  const [cat, setCat] = useState("all");
  const [quoteFor, setQuoteFor] = useState(null);
  const filtered = SUPPLIERS.filter(s => cat === "all" || s.cat === cat);

  return (
    <div className="screen" style={{ overflowY: "auto", background: "var(--bg-ambient)" }}>
      <Topbar current="marketplace" onGo={onGo} />
      <div style={{ padding: "28px 36px 80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}>
        <div>
          <div className="eyebrow">8b · Supplier market</div>
          <h2 className="h2" style={{ marginTop: 8 }}>
            Vetted installers, <em style={{ color: "var(--eco)", fontStyle: "italic" }}>not the SEO winners.</em>
          </h2>
          <p style={{ marginTop: 12, maxWidth: 540, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.55 }}>
            Every name here is SEAI-registered or RECI/RGI-certified, has done at least 30 verifiable jobs, and answers their phone.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <span style={{ fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--mono)" }}>SHOWING 47 OF 312</span>
          <button className="btn btn-ghost"><Ic.search style={{ width: 14, height: 14 }} /> Refine</button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 22, flexWrap: "wrap" }}>
        {SUPPLIER_CATS.map(c => (
          <button key={c.id} onClick={() => setCat(c.id)} style={{
            padding: "8px 14px", borderRadius: 999, fontSize: 12.5,
            fontFamily: "var(--mono)", letterSpacing: 0.5, cursor: "pointer",
            background: cat === c.id ? "var(--eco-soft)" : "var(--surface)",
            border: `1px solid ${cat === c.id ? "rgba(93,242,164,0.4)" : "var(--border-strong)"}`,
            color: cat === c.id ? "var(--eco)" : "var(--ink-2)",
          }}>
            {c.label} <span style={{ color: "var(--ink-4)", marginLeft: 4 }}>· {c.n}</span>
          </button>
        ))}
      </div>

      <div style={{ marginTop: 22 }}>
        <SuziBubble>
          For 22 Camden Row I'd shortlist <strong>Activ8</strong> (solar), <strong>McKenna</strong> (heat pump
          — they know the boiler) and <strong>ECO External</strong> (wall insulation, plus they
          handle the planning paperwork for the terrace). Want me to send all three the same brief?
        </SuziBubble>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 22 }}>
        {filtered.map(s => <SupplierCard key={s.id} s={s} onQuote={() => setQuoteFor(s)} />)}
      </div>

      {quoteFor && <QuoteDrawer s={quoteFor} onClose={() => setQuoteFor(null)} />}
      </div>
    </div>
  );
}
