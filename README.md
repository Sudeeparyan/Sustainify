# Sustainify — React SPA Documentation

> **AI-readable project guide.** Every file, every link, every data flow is described here so any AI assistant (or new contributor) can immediately understand what is happening, how it connects, and where to make changes.

---

## Table of Contents

1. [What This App Is](#1-what-this-app-is)
2. [Tech Stack & Dependencies](#2-tech-stack--dependencies)
3. [Full File Tree](#3-full-file-tree)
4. [Entry Points — How the App Boots](#4-entry-points--how-the-app-boots)
5. [App.jsx — The Central Hub](#5-appjsx--the-central-hub)
6. [Routing — How Screens Switch](#6-routing--how-screens-switch)
7. [State Management](#7-state-management)
8. [All 13 Screens](#8-all-13-screens)
9. [Shared Components](#9-shared-components)
10. [Styling System](#10-styling-system)
11. [Theme System (Dark / Light)](#11-theme-system-dark--light)
12. [3D House Model](#12-3d-house-model)
13. [Navigation Data (NAV Array)](#13-navigation-data-nav-array)
14. [Animations & Effects](#14-animations--effects)
15. [File Dependency Map](#15-file-dependency-map)
16. [Data Flow Diagram](#16-data-flow-diagram)
17. [Key Patterns Used](#17-key-patterns-used)
18. [Where to Add / Change Things](#18-where-to-add--change-things)

---

## 1. What This App Is

**Sustainify** is a single-page React web application for residential energy analysis, carbon tracking, and home improvement planning. It is built as a **demo/sales-grade SPA** (not a production backend-connected app).

**Fictional scenario:** Dublin homeowner *Niamh O'Connor* at *22 Camden Row, D02 XY45* receives a full energy audit — BER rating, recommendations, supplier marketplace, resilience planning, and a 3D digital twin of her home.

**Purpose:** Investor demo / product showcase. All data is hardcoded mock data. The UI is highly polished with animations, a design system, and responsive layout.

---

## 2. Tech Stack & Dependencies

| Package | Version | Role |
|---|---|---|
| `react` | ^19.2.6 | UI framework |
| `react-dom` | ^19.2.6 | DOM rendering |
| `three` | ^0.184.0 | 3D graphics for house model |
| `vite` | (latest) | Dev server + bundler |
| `eslint` | (latest) | Linting |

**No routing library** — manual state routing via `useState`.  
**No state library** — local state + custom hooks only.  
**No CSS modules or Tailwind** — global CSS tokens + inline styles.

---

## 3. Full File Tree

```
sustainify-react/
│
├── index.html                        ← HTML entry point, loads main.jsx
├── vite.config.js                    ← Vite + React plugin config
├── package.json                      ← Dependencies
├── eslint.config.js                  ← ESLint rules
├── .gitignore
│
└── src/
    ├── main.jsx                      ← React root mount + theme restore
    ├── App.jsx                       ← App shell: state, routing, layout
    ├── index.css                     ← Legacy global CSS (minimal)
    ├── App.css                       ← App-level layout rules
    │
    ├── styles/
    │   ├── global.css                ← Design tokens, component styles, animations
    │   └── mobile.css                ← Responsive breakpoint overrides
    │
    ├── components/
    │   ├── shared/
    │   │   ├── Navigation.jsx        ← NAV array + Rail + Topbar + Mobile nav
    │   │   ├── Icons.jsx             ← 30+ SVG icon components
    │   │   ├── ThemeToggle.jsx       ← Sun/moon animated toggle
    │   │   └── SuziComponents.jsx    ← Suzi orb, wave, bubble, CountUp, Spark
    │   │
    │   ├── tweaks/
    │   │   └── TweaksPanel.jsx       ← Dev/investor controls panel (draggable)
    │   │
    │   └── house3d/
    │       └── HouseModel.jsx        ← Three.js 3D scene builder
    │
    ├── screens/
    │   ├── LandingScreen.jsx         ← Screen 1: Welcome + Eircode input
    │   ├── EircodeScreen.jsx         ← Screen 2: Map animation + property lookup
    │   ├── ConsentScreen.jsx         ← Screen 3: GDPR permission toggles
    │   ├── TwinScreen.jsx            ← Screen 4: 3D house cinematic + scenarios
    │   ├── DashboardScreen.jsx       ← Screen 5: KPIs, nudges, energy summary
    │   ├── BERScreen.jsx             ← Screen 6: BER rating scale visualization
    │   ├── LogbookScreen.jsx         ← Screen 7: Asset registry (boiler, windows…)
    │   ├── FocusScreen.jsx           ← Screen 8: 6 focus areas with scoring
    │   ├── RecsScreen.jsx            ← Screen 9: 7 ranked recommendations + ROI
    │   ├── MarketplaceScreen.jsx     ← Screen 10: 47 supplier directory + quote drawer
    │   ├── ResilienceScreen.jsx      ← Screen 11: Storm/outage planning
    │   ├── PartnerScreen.jsx         ← Screen 12: Utility tariff comparison
    │   └── ProfileScreen.jsx         ← Screen 13: User account & settings
    │
    └── assets/
        ├── hero.png
        ├── react.svg
        └── vite.svg
```

---

## 4. Entry Points — How the App Boots

### `index.html`
- Plain HTML shell with a `<div id="root">`.
- Loads `src/main.jsx` as an ES module via Vite.
- No custom scripts; Vite handles all injection.

### `src/main.jsx`
```
index.html  →  main.jsx  →  App.jsx
```
**What it does (in order):**
1. Reads `localStorage.getItem('theme')` immediately (before first paint) to avoid a flash of wrong theme.
2. Sets `document.documentElement.dataset.theme` to `'dark'` or `'light'`.
3. Imports `./styles/global.css` and `./styles/mobile.css`.
4. Calls `ReactDOM.createRoot(document.getElementById('root')).render(<App />)`.

**Why theme is read here:** React state initializes after render, which causes a flicker. Reading from localStorage synchronously before mount prevents this.

---

## 5. App.jsx — The Central Hub

`App.jsx` is the **only stateful parent** in the application. Every screen and shared component is a direct or indirect child of this file.

### What App.jsx owns

| State variable | Type | Default | Purpose |
|---|---|---|---|
| `screen` | string | `'landing'` | Which of the 13 screens is visible |
| `eircode` | string | `'D02 XY45'` | Passed to EircodeScreen + elsewhere |
| `isMobile` | boolean | `window.innerWidth < 1100` | Toggles rail vs mobile nav |
| `t` (tweaks) | object | see below | Dev/demo control values |

### Tweaks object `t`

Managed by the custom `useTweaks` hook inside `TweaksPanel.jsx`. Synced into App via props.

| Key | Default | Effect |
|---|---|---|
| `accent` | `'#5DF2A4'` | Primary accent color injected as `--accent` CSS var |
| `partner` | `'Electric Ireland'` | Which partner brand shows on PartnerScreen |
| `showRail` | `true` | Whether the left navigation rail is visible |
| `demoMode` | `false` | Auto-advance screens every 8 seconds |
| `theme` | `'dark'` | Current theme; also stored in localStorage |

### Side effects in App.jsx

1. **Theme injection:** When `t.accent` changes, App writes `--accent`, `--accent-dim`, `--accent-fg` as inline CSS vars on `document.documentElement`.
2. **Keyboard navigation:** `ArrowRight` / `ArrowLeft` call `handleGo(nextScreen)` using the NAV array order.
3. **Demo mode:** `setInterval` every 8 seconds advances through NAV when `t.demoMode` is true.
4. **Resize listener:** Updates `isMobile` on `window.resize`.

### Layout structure rendered by App.jsx

```
<div id="app-shell">
  {!isMobile && <Rail />}          ← Left sidebar (desktop only)
  <main>
    {currentScreen}                ← One of the 13 screen components
  </main>
  {isMobile ? <MobileHeader /> + <MobileBottomNav /> : <Topbar />}
  <ThemeToggle />                  ← Fixed top-right
  <TweaksPanel />                  ← Fixed bottom-right (dev panel)
</div>
```

---

## 6. Routing — How Screens Switch

**There is no React Router.** Routing is a `switch` statement on `screen` state.

```javascript
// Inside App.jsx render
function currentScreen() {
  switch (screen) {
    case 'landing':     return <LandingScreen onGo={handleGo} />;
    case 'eircode':     return <EircodeScreen onGo={handleGo} eircode={eircode} />;
    case 'consent':     return <ConsentScreen onGo={handleGo} />;
    case 'twin':        return <TwinScreen    onGo={handleGo} />;
    case 'dashboard':   return <DashboardScreen onGo={handleGo} />;
    case 'ber':         return <BERScreen     onGo={handleGo} />;
    case 'logbook':     return <LogbookScreen onGo={handleGo} />;
    case 'focus':       return <FocusScreen   onGo={handleGo} />;
    case 'recs':        return <RecsScreen    onGo={handleGo} />;
    case 'marketplace': return <MarketplaceScreen onGo={handleGo} />;
    case 'resilience':  return <ResilienceScreen  onGo={handleGo} />;
    case 'partner':     return <PartnerScreen onGo={handleGo} partner={t.partner} />;
    case 'profile':     return <ProfileScreen onGo={handleGo} />;
  }
}
```

**`onGo(screenId)`** — every screen calls this prop to navigate. It calls `setScreen(screenId)` in App.jsx.

**NAV array order** determines arrow-key and demo-mode sequence. See [Section 13](#13-navigation-data-nav-array).

---

## 7. State Management

The app has **no global state library**. State is kept at three levels:

### Level 1 — App.jsx (global-ish)
- `screen`, `eircode`, `isMobile`, tweaks (`t`)
- Passed down as props

### Level 2 — Screen-level local state
Each screen manages its own UI state independently. Examples:
- `EircodeScreen` — `phase` (0 = loading, 1 = loaded)
- `TwinScreen` — `activeChapter`, `scenarios` toggles, `fxParams`
- `RecsScreen` — `sortBy`, `filterGrantOnly`, `filterDIY`
- `MarketplaceScreen` — `quoteDrawerOpen`, `selectedSupplier`, `activeCategory`

### Level 3 — Custom hooks
- **`useTweaks`** (in TweaksPanel.jsx) — wraps `useState` for the tweaks object
- **`useCount`** (in SuziComponents.jsx) — animates a number from 0 to target with easing

### Cross-component communication (non-prop)
- **`themechange` custom event** — dispatched when theme changes, listened to by `ThemeToggle.jsx`
- **`localStorage`** — persists `theme` key across sessions
- **`window.resize`** — listened to in App.jsx for `isMobile`

---

## 8. All 13 Screens

Each screen receives `onGo` (and sometimes other props from App.jsx). All hardcode their own mock data internally.

---

### Screen 1 — `LandingScreen.jsx`
**Route id:** `'landing'`  
**Purpose:** First impression — brand hero, Eircode input, Suzi AI intro.

**Key internals:**
- Shimmer background grid (CSS animation)
- `FloatingStat` — glass chip badges (CO₂ saved, grant available, bill saving)
- `SuziVoiceState` — cycles through 4 states: idle → listening → transcribing → speaking (local `useState` with `setInterval`)
- `ReactiveWave` — animated bar chart synchronized to voice state
- Eircode `<input>` controlled by `eircode` prop; calls `onGo('eircode')` on submit

**Props received:** `onGo`, `eircode`, `setEircode`  
**Navigates to:** `'eircode'`

---

### Screen 2 — `EircodeScreen.jsx`
**Route id:** `'eircode'`  
**Purpose:** Simulate property lookup with map animation and property card reveal.

**Key internals:**
- `IrelandMap` — SVG Ireland outline with animated location pin + zoom ripple
- `phase` state: `0` = skeleton loading, `1` = property details revealed
- `PropertyCard` — shows address, year built, floor area, fuel type, current BER (D2)
- Pills for SEAI verified, GPRN matched, MPRN matched
- `SuziBubble` explains the lookup result
- Next button is **disabled** while `phase === 0`

**Props received:** `onGo`, `eircode`  
**Navigates to:** `'consent'`

---

### Screen 3 — `ConsentScreen.jsx`
**Route id:** `'consent'`  
**Purpose:** GDPR-compliant permission toggles before data processing.

**Key internals:**
- 4 data sources: SEAI, ESB Networks, Gas Networks, Smart Devices
- Each toggle is an `UnlockRow` — shows what features unlock with each permission
- Copy: AES-256, no US data transfer, audit log
- All toggles on by default

**Props received:** `onGo`  
**Navigates to:** `'twin'`

---

### Screen 4 — `TwinScreen.jsx`
**Route id:** `'twin'`  
**Purpose:** 3D digital twin of the home with cinematic narrative chapters.

**Key internals:**
- `CHAPTERS` array — 6 cinematic sequences (intro, aerial, roof, walls, cutaway, dusk)
- `ChapterDot` nav — active / done / pending visual states
- `NarrativeCard` — scrollable chapter detail with metrics + Suzi commentary
- `HouseModel` component (Three.js) — receives scenario + FX props, re-renders the 3D scene
- `scenarios` state — toggles: `solar`, `insulation`, `heatPump`, `windows`, `EV`
- `fxParams` — `heatLoss`, `co2`, `energyFlow`, `solarRays`, `roofLift`

**Props received:** `onGo`  
**Navigates to:** `'dashboard'`

---

### Screen 5 — `DashboardScreen.jsx`
**Route id:** `'dashboard'`  
**Purpose:** Main dashboard with KPIs, nudges, and energy summary.

**Key internals:**
- Period selector: `7d`, `30d`, `3mo`, `12mo`
- `QUICK_METRICS` — 4-grid: BER rating, monthly bill, CO₂ footprint, service due date
- `MetricCard` — icon + tone color + `Spark` sparkline + value
- `NUDGES` — 3 actionable cards: tariff switch, shower timing, draught-proofing
- `NudgeCard` — icon + title + description + CTA button that calls `onGo`
- On mobile: nudges scroll horizontally

**Props received:** `onGo`  
**Navigates to:** varies per nudge CTA (e.g., `'partner'`, `'recs'`)

---

### Screen 6 — `BERScreen.jsx`
**Route id:** `'ber'`  
**Purpose:** Building Energy Rating scale visualization.

**Key internals:**
- `BerScale` — 15-band scale from A1 (best) to G (worst) with color progression
- Current band `D2` highlighted and enlarged
- Target band `B2` marked with an arrow
- Color spectrum: green (A) → yellow (C) → orange/red (D-G)
- Explains BER methodology in plain language

**Props received:** `onGo`  
**Navigates to:** `'logbook'`

---

### Screen 7 — `LogbookScreen.jsx`
**Route id:** `'logbook'`  
**Purpose:** Asset registry — all home systems with health scores and dates.

**Key internals:**
- `LOGBOOK_ASSETS` — 7 assets: boiler, loft insulation, front/back windows, hot water cylinder, shower, smoke alarms
- `AssetCard` — icon + health bar + installed/serviced/warranty dates + note
- Health scores range 22%–96%
- `LOGBOOK_PLANNED` — 3 future planned assets with associated grant info

**Props received:** `onGo`  
**Navigates to:** `'focus'`

---

### Screen 8 — `FocusScreen.jsx`
**Route id:** `'focus'`  
**Purpose:** 6 focus areas each with a composite energy performance score.

**Key internals:**
- `ScoreGauge` — circular SVG progress arc (75° sweep, rainbow gradient, animated needle)
- `FOCUS_AREAS` — heat, power, water, air, resilience, embodied carbon
- `FocusCard` — toggleable expand; shows underlying drivers for the score
- Tone-coded card backgrounds: eco (green), cyan, amber, violet, rose
- Percentile: 74th in D02, 52nd nationally

**Props received:** `onGo`  
**Navigates to:** `'recs'`

---

### Screen 9 — `RecsScreen.jsx`
**Route id:** `'recs'`  
**Purpose:** 7 ranked upgrade recommendations with full ROI breakdown.

**Key internals:**
- `RECS` — 7 items: heat pump, solar panels, insulation, windows, EV charger, battery, draught-proofing
- Each rec: cost, annual saving, grant amount, CO₂ avoided, payback years
- Sortable by: rank, payback, savings, CO₂
- Filterable by: grant-eligible only, DIY vs contractor
- Complexity levels: DIY, Online, Contractor
- Total impact row: sum of cost / saving / grant / CO₂

**Props received:** `onGo`  
**Navigates to:** `'marketplace'`

---

### Screen 10 — `MarketplaceScreen.jsx`
**Route id:** `'marketplace'`  
**Purpose:** Supplier directory for quotes on recommended upgrades.

**Key internals:**
- `SUPPLIERS` — 6 suppliers with ratings, review counts, response times, turnaround
- `SupplierLogo` — gradient-filled badge with initials
- `QuoteDrawer` — slide-in panel for requesting a quote from a specific supplier
- Category filter tabs: solar, heat pumps, insulation, windows, EV
- Trust signals: SEAI eligibility badge, Irish ownership flag, review counts

**Props received:** `onGo`  
**Navigates to:** `'resilience'`

---

### Screen 11 — `ResilienceScreen.jsx`
**Route id:** `'resilience'`  
**Purpose:** Storm and grid-outage planning with critical load management.

**Key internals:**
- `CRITICAL_LOADS` — 6 loads: insulin fridge (top priority), alarms, router, medical devices, etc.
- Runtime calc: `13.5 kWh battery ÷ total critical watts = hours of backup`
- Recent events log: storm alerts + grid outages with timestamps
- Resilience score: 55/100 (needs battery to improve)
- Medical-load prioritization narrative

**Props received:** `onGo`  
**Navigates to:** `'partner'`

---

### Screen 12 — `PartnerScreen.jsx`
**Route id:** `'partner'`  
**Purpose:** Utility co-brand tariff comparison and offers.

**Key internals:**
- `PARTNER_DATA` — 3 brands: Electric Ireland, Bord Gáis, Energia
- Active partner chosen by `t.partner` tweak (passed from App.jsx)
- `TariffCard` — unit rate, standing charge, grid carbon intensity, estimated saving vs current
- Offers per partner: solar export, EV smart charging, heat pump top-up bundles
- `PartnerLogoSVG` — renders the correct brand logo based on partner prop

**Props received:** `onGo`, `partner` (string from App.jsx tweaks)  
**Navigates to:** `'profile'`

---

### Screen 13 — `ProfileScreen.jsx`
**Route id:** `'profile'`  
**Purpose:** User account details and sign-in settings.

**Key internals:**
- `AccountTab` — two columns: contact + property info (left), sign-in + plan (right)
- `KV` component — key-value pair display with optional tone/mono styling
- `SignInRow` — status of: email, 2FA, Apple sign-in, passkey
- Plan tier: "Household · free for life"
- Edit / change buttons (non-functional in demo)

**Props received:** `onGo`  
**Navigates to:** `'landing'` (loops back)

---

## 9. Shared Components

### `Navigation.jsx`
**Exports:**
- `NAV` — the 13-screen definition array (used everywhere for ordering + labels)
- `Rail` — left sidebar (desktop). Shows logo, grouped nav items, active glow indicator, user profile avatar
- `Topbar` — breadcrumb + prev/next buttons (desktop)
- `MobileHeader` — brand logo + step counter + search icon (mobile top bar)
- `MobileBottomNav` — 5-tab bottom bar; overflow items open a slide-up "More" sheet
- `PartnerLogoSVG` — renders Electric Ireland / Bord Gáis / Energia SVG logos

**How Rail highlights the active screen:**
- Receives `activeScreen` prop from App.jsx
- Compares with each NAV item's `id`
- Applies `active` class + glow ring CSS

---

### `Icons.jsx`
**Pattern:** Factory function `mk(pathData, extraProps)` returns a React component.

```javascript
const mk = (d, extra = {}) => ({ size = 24, color = 'currentColor', ...props }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
       stroke={color} strokeWidth={1.6} {...extra} {...props}>
    <path d={d} />
  </svg>
);
```

**30+ icons included:** Home, Zap, Leaf, Droplet, Wind, Shield, Store, User, ChevronRight, ArrowLeft, Sun, Moon, Flame, Settings, etc.

**How to use:** `<Icons.Zap size={20} color="var(--eco)" />`

---

### `ThemeToggle.jsx`
**Position:** Fixed, top-right corner of the viewport.

**How it works:**
1. Reads initial state from `localStorage.getItem('theme')`
2. Listens for `'themechange'` custom event (dispatched by App.jsx when tweaks change theme)
3. On click: toggles `document.documentElement.dataset.theme`, saves to localStorage, dispatches `'themechange'`
4. Renders animated SVG: rays appear in light mode, stars appear in dark mode; thumb slides

---

### `SuziComponents.jsx`
**Exports:**

| Export | Description |
|---|---|
| `SuziOrb` | Animated radial gradient sphere with float + rotate keyframes |
| `SuziWave` | 6 vertical bars that animate height (used in voice state UI) |
| `SuziBubble` | Chat-style speech bubble with small orb + text label |
| `useCount(target, duration)` | Hook: animates number from 0 → target with easing |
| `CountUp` | Display component wrapping `useCount` |
| `Spark` | Minimal SVG sparkline (polyline) |

**SuziOrb visual:** Concentric radial gradients (cyan → green → dark), floating animation, subtle rotation. Represents the AI assistant.

---

### `TweaksPanel.jsx`
**Position:** Fixed, bottom-right corner. Draggable via mouse.

**Exports:**
- `useTweaks(defaults)` — custom hook, returns `[tweaks, setTweak]`
- `TweaksPanel` — the floating UI panel

**Internal sub-components:**
- `TweakRadio` — radio button group
- `TweakColor` — color swatch grid
- `TweakSelect` — dropdown select
- `TweakToggle` — on/off switch
- `TweakSection` — collapsible section header

**Palette options:**
| Label | Accent hex |
|---|---|
| Mint | `#5DF2A4` |
| Cyan | `#6FE7E7` |
| Amber | `#F5C76A` |
| Violet | `#B69CFF` |

---

### `HouseModel.jsx`
**Used by:** `TwinScreen.jsx` only.

**Three.js setup:**
- Scene with atmospheric fog
- Camera: 38° FOV, positioned at eye level, looking at `(0, 1.6, 0)`
- Renderer: SRGB color space, ACES Filmic tone mapping, PCF soft shadows, max DPR 2
- Lights: ambient, directional sun (with shadows), rim light, hemisphere fill
- Ground: circle geometry + grid helper + ring
- OrbitControls: disabled by default; min/max distance + polar angle constraints

**Props it receives from TwinScreen:**
- `scenarios` — which upgrades are active (solar, heatPump, etc.)
- `fxParams` — visual effects intensity (heatLoss glow, energyFlow lines, solarRays)
- `chapter` — which cinematic chapter is active (affects camera position)

---

## 10. Styling System

### No Tailwind, no CSS Modules

All styling is done through:
1. **Global CSS tokens** in `src/styles/global.css` (CSS custom properties)
2. **Inline `style={{}}` props** for dynamic, context-dependent values
3. **Scoped `<style>` tags** inside components (only TweaksPanel uses this)

### CSS Custom Properties (Design Tokens)

Defined on `:root` and overridden by `[data-theme="light"]`:

```css
/* Colors */
--bg          /* Page background */
--bg-2        /* Slightly elevated surface */
--bg-3        /* Card/modal surface */
--ink         /* Primary text */
--ink-2       /* Secondary text */
--ink-3       /* Muted text */
--eco         /* Green accent (mint by default) */
--cyan        /* Cyan accent */
--amber       /* Warning/attention */
--rose        /* Error/critical */
--violet      /* Purple accent */
--accent      /* Active accent (set dynamically by tweaks) */

/* Typography */
--ff-display  /* Inter Tight — headings */
--ff-sans     /* Inter — body */
--ff-mono     /* JetBrains Mono — data/code */

/* Radii */
--r-xs  /* 6px */   --r-sm  /* 10px */   --r-md  /* 14px */
--r-lg  /* 18px */  --r-xl  /* 24px */   --r-pill /* 999px */

/* Shadows */
--shadow-soft  --shadow-card  --shadow-elevation  --shadow-glow
```

### How to add a new component style
Add to `global.css`. Use tokens, not hardcoded values:
```css
.my-card {
  background: var(--bg-3);
  color: var(--ink);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-card);
}
```

---

## 11. Theme System (Dark / Light)

**Default:** Dark theme.

### How it flows end-to-end:

```
localStorage('theme')
    ↓ (read before React mounts)
main.jsx → document.documentElement.dataset.theme = 'dark'|'light'
    ↓ (CSS selects correct variable set)
global.css :root[data-theme="dark"] | :root[data-theme="light"]
    ↓ (user clicks ThemeToggle OR tweaks panel changes theme)
App.jsx dispatches 'themechange' event + writes localStorage
    ↓
ThemeToggle.jsx listens → re-renders sun/moon icon
```

### Dark theme colors (default)
- Background: `#07100d` (very dark green-black)
- Accent: `#6FE7E7` cyan / `#5DF2A4` mint
- Text: near-white with alpha variants

### Light theme colors
- Background: `#F6F2EA` (warm cream)
- Accent: `#0E7C5A` (mature emerald)
- Text: dark charcoal

---

## 12. 3D House Model

**File:** `src/components/house3d/HouseModel.jsx`  
**Used by:** `TwinScreen.jsx`  
**Library:** Three.js (`three@^0.184.0`)

### Three.js modules used
- `Scene`, `PerspectiveCamera`, `WebGLRenderer`
- `Mesh`, `SphereGeometry`, `CircleGeometry`, `RingGeometry`
- `MeshStandardMaterial`, `MeshBasicMaterial`
- `AmbientLight`, `DirectionalLight`, `HemisphereLight`
- `GridHelper`
- `OrbitControls` (from `three/examples/jsm/controls/OrbitControls`)

### Mount lifecycle
1. `useEffect` runs on mount → creates Scene, Camera, Renderer, attaches canvas to DOM ref
2. Loads house geometry (procedurally generated)
3. Applies scenario overlays (solar panels, heat pump unit) based on `scenarios` prop
4. Runs `requestAnimationFrame` render loop
5. `useEffect` cleanup → disposes renderer, cancels animation frame

---

## 13. Navigation Data (NAV Array)

Defined in `Navigation.jsx`. This is the **single source of truth** for screen ordering.

```javascript
const NAV = [
  { id: 'landing',     num: '00', label: 'Welcome',      ico: 'Home',     group: 'start' },
  { id: 'eircode',     num: '01', label: 'Your Property', ico: 'MapPin',   group: 'start' },
  { id: 'consent',     num: '02', label: 'Permissions',   ico: 'Shield',   group: 'start' },
  { id: 'twin',        num: '03', label: 'Digital Twin',  ico: 'Cube',     group: 'analyse' },
  { id: 'dashboard',   num: '04', label: 'Dashboard',     ico: 'Zap',      group: 'analyse' },
  { id: 'ber',         num: '05', label: 'BER Rating',    ico: 'Star',     group: 'analyse' },
  { id: 'logbook',     num: '06', label: 'Logbook',       ico: 'Clipboard',group: 'analyse' },
  { id: 'focus',       num: '07', label: 'Focus',         ico: 'Target',   group: 'act' },
  { id: 'recs',        num: '08', label: 'Upgrades',      ico: 'Wrench',   group: 'act' },
  { id: 'marketplace', num: '09', label: 'Marketplace',   ico: 'Store',    group: 'act' },
  { id: 'resilience',  num: '10', label: 'Resilience',    ico: 'Shield',   group: 'act' },
  { id: 'partner',     num: '11', label: 'Partner',       ico: 'Handshake',group: 'partner' },
  { id: 'profile',     num: '12', label: 'Profile',       ico: 'User',     group: 'account' },
];
```

**Groups** control how items are visually separated in the Rail sidebar.

**Arrow-key navigation** in App.jsx finds current screen index in this array and moves ±1.

---

## 14. Animations & Effects

All keyframe animations are defined in `src/styles/global.css`.

| Animation name | Used by | Effect |
|---|---|---|
| `suzi-float` | SuziOrb | Vertical bob + subtle scale oscillation |
| `suzi-spin` | SuziOrb | Slow full rotation |
| `suzi-pulse` | SuziOrb (idle state) | Expanding ring with opacity fade-out |
| `fade-in` | Most screens | Opacity 0 → 1 on mount |
| `fade-up` | Cards, content | Opacity 0 + translateY(8px) → visible |
| `wave` | SuziWave | Height oscillation on bars |
| `hp-pulse` | Hotspots | Radial ring expansion pulse |
| `shimmer` | Loading skeleton | Background gradient shift |
| `flow` | Energy flow lines | Stroke-dashoffset animation on SVG paths |

### Transition defaults
- Interactive elements: `transition: 0.2s ease-out`
- Cards on hover: `transform: translateY(-2px)` + shadow elevation
- Screen enter: `animation: fade-up 0.4s ease-out`

---

## 15. File Dependency Map

```
index.html
└── main.jsx
    ├── styles/global.css
    ├── styles/mobile.css
    └── App.jsx
        ├── components/shared/Navigation.jsx      (NAV, Rail, Topbar, MobileHeader, MobileBottomNav)
        │   └── components/shared/Icons.jsx
        ├── components/shared/ThemeToggle.jsx
        ├── components/tweaks/TweaksPanel.jsx     (useTweaks hook)
        │
        ├── screens/LandingScreen.jsx
        │   └── components/shared/SuziComponents.jsx  (SuziOrb, SuziWave, SuziBubble)
        │
        ├── screens/EircodeScreen.jsx
        │   └── components/shared/SuziComponents.jsx  (SuziBubble)
        │
        ├── screens/ConsentScreen.jsx
        │
        ├── screens/TwinScreen.jsx
        │   └── components/house3d/HouseModel.jsx    (Three.js scene)
        │
        ├── screens/DashboardScreen.jsx
        │   └── components/shared/SuziComponents.jsx  (Spark, CountUp)
        │
        ├── screens/BERScreen.jsx
        ├── screens/LogbookScreen.jsx
        │
        ├── screens/FocusScreen.jsx
        │   └── components/shared/Icons.jsx
        │
        ├── screens/RecsScreen.jsx
        │   └── components/shared/Icons.jsx
        │
        ├── screens/MarketplaceScreen.jsx
        │   └── components/shared/Icons.jsx
        │
        ├── screens/ResilienceScreen.jsx
        │   └── components/shared/Icons.jsx
        │
        ├── screens/PartnerScreen.jsx
        │   └── components/shared/Navigation.jsx  (PartnerLogoSVG)
        │
        └── screens/ProfileScreen.jsx
```

---

## 16. Data Flow Diagram

```
User types Eircode
    ↓
LandingScreen → calls onGo('eircode') + setEircode(value)
    ↓
App.jsx setScreen('eircode') + setEircode(value)
    ↓
EircodeScreen renders with eircode prop
    ↓ (after animation)
EircodeScreen calls onGo('consent')
    ↓
App.jsx setScreen('consent')
    ... (linear flow through screens)

Tweak changed (e.g., accent color)
    ↓
TweaksPanel.jsx setTweak('accent', '#F5C76A')
    ↓
App.jsx receives updated t.accent
    ↓
App.jsx writes --accent to document.documentElement.style
    ↓
All components using var(--accent) re-render with new color

Theme toggled
    ↓
ThemeToggle.jsx OR TweaksPanel.jsx
    ↓
document.documentElement.dataset.theme = 'light'|'dark'
localStorage.setItem('theme', ...)
window.dispatchEvent(new CustomEvent('themechange'))
    ↓
ThemeToggle.jsx listener → re-renders icon
global.css applies correct :root[data-theme] variable set
```

---

## 17. Key Patterns Used

### 1. Factory-function icon components
```javascript
// Icons.jsx
const mk = (d) => (props) => <svg ...><path d={d} /></svg>;
export const Zap = mk('M13 2L3 14h9l-1 8 10-12h-9l1-8z');
```
→ 30+ icons with zero duplication.

### 2. Phase-based reveal animation
```javascript
// EircodeScreen.jsx
const [phase, setPhase] = useState(0);
useEffect(() => { setTimeout(() => setPhase(1), 2200); }, []);
return phase === 0 ? <Skeleton /> : <PropertyCard />;
```
→ Simulates async loading without a real API.

### 3. Data-driven screens
Each screen has a constants array at the top:
```javascript
const RECS = [
  { id: 'heat-pump', label: 'Air Source Heat Pump', cost: 12000, saving: 840, ... },
  ...
];
```
→ To change content, edit the array; the UI renders automatically.

### 4. CSS token override for theming
```javascript
// App.jsx
document.documentElement.style.setProperty('--accent', t.accent);
```
→ One line changes all accent-colored elements across all 13 screens.

### 5. Custom event bus (lightweight)
```javascript
// Dispatcher (App.jsx)
window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));

// Listener (ThemeToggle.jsx)
window.addEventListener('themechange', handler);
```
→ Decouples components without a state library.

---

## 18. Where to Add / Change Things

| Task | File(s) to edit |
|---|---|
| Add a new screen | 1. Add entry to `NAV` in `Navigation.jsx` 2. Create `screens/NewScreen.jsx` 3. Add `case 'newscreen':` in `App.jsx` |
| Change mock data on a screen | Edit the constants array at the top of that screen file |
| Add a new icon | Add one line to `Icons.jsx` using `mk()` factory |
| Change colors / design tokens | `src/styles/global.css` → `:root` block |
| Change dark/light theme colors | `src/styles/global.css` → `:root[data-theme="dark"]` / `light` blocks |
| Add a mobile-specific style | `src/styles/mobile.css` |
| Add a new tweak control | `TweaksPanel.jsx` → add to `defaults` object + add `<TweakX>` in panel JSX |
| Change Suzi orb behavior | `SuziComponents.jsx` → `SuziOrb` component |
| Modify the 3D scene | `HouseModel.jsx` → Three.js setup |
| Change partner brands | `PartnerScreen.jsx` → `PARTNER_DATA` object |
| Add a new accent color palette | `TweaksPanel.jsx` → `PALETTES` array |

---

*Last updated: auto-generated from codebase analysis. Keep this document in sync when adding new screens or major components.*
