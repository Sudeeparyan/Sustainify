import { useState, useEffect } from 'react';
import { Rail, MobileHeader, MobileBottomNav, NAV } from './components/shared/Navigation.jsx';
import ThemeToggle from './components/shared/ThemeToggle.jsx';
import {
  useTweaks, TweaksPanel, TweakSection,
  TweakRadio, TweakColor, TweakSelect, TweakToggle,
} from './components/tweaks/TweaksPanel.jsx';

import LandingScreen     from './screens/LandingScreen.jsx';
import EircodeScreen     from './screens/EircodeScreen.jsx';
import ConsentScreen     from './screens/ConsentScreen.jsx';
import TwinScreen        from './screens/TwinScreen.jsx';
import DashboardScreen   from './screens/DashboardScreen.jsx';
import BERScreen         from './screens/BERScreen.jsx';
import LogbookScreen     from './screens/LogbookScreen.jsx';
import FocusScreen       from './screens/FocusScreen.jsx';
import RecsScreen        from './screens/RecsScreen.jsx';
import MarketplaceScreen from './screens/MarketplaceScreen.jsx';
import ResilienceScreen  from './screens/ResilienceScreen.jsx';
import PartnerScreen     from './screens/PartnerScreen.jsx';
import ProfileScreen     from './screens/ProfileScreen.jsx';

const PALETTES = {
  '#5DF2A4': { deep: '#1FB07A', soft: 'rgba(93,242,164,0.12)',  glow: 'rgba(93,242,164,0.35)' },
  '#6FE7E7': { deep: '#1FA3B0', soft: 'rgba(111,231,231,0.12)', glow: 'rgba(111,231,231,0.35)' },
  '#F5C76A': { deep: '#C7903A', soft: 'rgba(245,199,106,0.12)', glow: 'rgba(245,199,106,0.35)' },
  '#B69CFF': { deep: '#7B5BD1', soft: 'rgba(182,156,255,0.12)', glow: 'rgba(182,156,255,0.35)' },
};

const PARTNER_MAP = {
  'Electric Ireland': 'esb',
  'Bord Gáis':        'bord',
  'Energia':          'energ',
};

export default function App() {
  const [t, setTweak] = useTweaks({
    accent:   '#5DF2A4',
    partner:  'Electric Ireland',
    showRail: true,
    demoMode: false,
    theme:    'dark',
  });

  const [screen,   setScreen]   = useState('landing');
  const [eircode,  setEircode]  = useState('D02 XY45');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1100);

  // Restore theme from localStorage on first mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('sustainify-theme');
      if (stored === 'light' || stored === 'dark') setTweak('theme', stored);
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reflect theme tweak → <html> + storage + custom event
  useEffect(() => {
    if (!t.theme) return;
    document.documentElement.setAttribute('data-theme', t.theme);
    try { localStorage.setItem('sustainify-theme', t.theme); } catch {}
    window.dispatchEvent(new CustomEvent('themechange', { detail: t.theme }));
  }, [t.theme]);

  // Sync theme toggle button → tweak state
  useEffect(() => {
    function onTheme(e) {
      const next = e?.detail;
      if ((next === 'light' || next === 'dark') && next !== t.theme) setTweak('theme', next);
    }
    window.addEventListener('themechange', onTheme);
    return () => window.removeEventListener('themechange', onTheme);
  }, [t.theme]);

  // Apply accent color (dark mode only — light mode uses curated CSS tokens)
  useEffect(() => {
    const root = document.documentElement;
    if (t.theme === 'light') {
      ['--eco', '--eco-deep', '--eco-soft', '--border-glow'].forEach(k => root.style.removeProperty(k));
      return;
    }
    const accent = (t.accent || '#5DF2A4').toUpperCase();
    const p = PALETTES[accent] || PALETTES['#5DF2A4'];
    root.style.setProperty('--eco', accent);
    root.style.setProperty('--eco-deep', p.deep);
    root.style.setProperty('--eco-soft', p.soft);
    root.style.setProperty('--border-glow', p.glow);
  }, [t.accent, t.theme]);

  // Arrow-key navigation
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const i = NAV.findIndex(n => n.id === screen);
      if (e.key === 'ArrowRight') setScreen(NAV[Math.min(NAV.length - 1, i + 1)].id);
      else if (e.key === 'ArrowLeft') setScreen(NAV[Math.max(0, i - 1)].id);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen]);

  // Responsive mobile breakpoint
  useEffect(() => {
    function check() { setIsMobile(window.innerWidth < 1100); }
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Sync isMobile → body.is-mobile class (activates mobile.css overrides)
  useEffect(() => {
    document.body.classList.toggle('is-mobile', isMobile);
  }, [isMobile]);

  // Demo mode — auto-advance every 8 s
  useEffect(() => {
    if (!t.demoMode) return;
    const ids = NAV.map(n => n.id);
    const timer = setInterval(() => {
      setScreen(s => ids[(ids.indexOf(s) + 1) % ids.length]);
    }, 8000);
    return () => clearInterval(timer);
  }, [t.demoMode]);

  let view;
  switch (screen) {
    case 'landing':     view = <LandingScreen     onGo={setScreen} onEircode={setEircode} />; break;
    case 'eircode':     view = <EircodeScreen     onGo={setScreen} eircode={eircode} />;      break;
    case 'consent':     view = <ConsentScreen     onGo={setScreen} />;                         break;
    case 'twin':        view = <TwinScreen        onGo={setScreen} />;                         break;
    case 'dashboard':   view = <DashboardScreen   onGo={setScreen} />;                         break;
    case 'ber':         view = <BERScreen         onGo={setScreen} />;                         break;
    case 'logbook':     view = <LogbookScreen     onGo={setScreen} />;                         break;
    case 'focus':       view = <FocusScreen       onGo={setScreen} />;                         break;
    case 'recs':        view = <RecsScreen        onGo={setScreen} />;                         break;
    case 'marketplace': view = <MarketplaceScreen onGo={setScreen} />;                         break;
    case 'resilience':  view = <ResilienceScreen  onGo={setScreen} />;                         break;
    case 'partner':     view = <PartnerScreen     onGo={setScreen} partner={PARTNER_MAP[t.partner] || 'esb'} />; break;
    case 'profile':     view = <ProfileScreen     onGo={setScreen} />;                         break;
    default:            view = <LandingScreen     onGo={setScreen} onEircode={setEircode} />;
  }

  const navItem  = NAV.find(n => n.id === screen);
  const screenLabel = (navItem?.num || '00') + ' ' + (navItem?.label || '');

  return (
    <div className="app" style={{ gridTemplateColumns: (!isMobile && t.showRail) ? '240px 1fr' : '0 1fr' }}>
      {/* Global noise grain overlay — subtle tactile depth on every screen */}
      <div className="noise-overlay" />

      {!isMobile && t.showRail && <Rail current={screen} onGo={setScreen} />}

      {isMobile && <MobileHeader current={screen} />}

      <div className="main" data-screen-label={screenLabel}>
        {view}

        {t.demoMode && (
          <div style={{
            position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)',
            zIndex: 60, display: 'flex', alignItems: 'center', gap: 10,
            padding: '8px 16px',
            background: 'var(--bg-translucent-strong)',
            border: '1px solid var(--border-glow)',
            borderRadius: 999, fontSize: 11.5, fontFamily: 'var(--mono)',
            letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--eco)',
            boxShadow: 'var(--sh-soft), 0 0 20px rgba(93,242,164,0.15)',
            backdropFilter: 'blur(16px)',
          }}>
            <span className="glow-dot" />
            Demo mode · auto-advancing every 8s
          </div>
        )}
      </div>

      {isMobile && <MobileBottomNav current={screen} onGo={setScreen} />}

      <ThemeToggle />

      <TweaksPanel title="Tweaks">
        <TweakSection label="Appearance" />
        <TweakRadio   label="Theme"   value={t.theme}   onChange={v => setTweak('theme', v)}   options={['light', 'dark']} />
        <TweakSection label="Color" />
        <TweakColor   label="Accent"  value={t.accent}  onChange={v => setTweak('accent', v)}  options={['#5DF2A4', '#6FE7E7', '#F5C76A', '#B69CFF']} />
        <TweakSection label="Utility partner" />
        <TweakSelect  label="Co-brand" value={t.partner} onChange={v => setTweak('partner', v)} options={['Electric Ireland', 'Bord Gáis', 'Energia']} />
        <TweakSection label="Layout" />
        <TweakToggle  label="Side rail"          value={t.showRail} onChange={v => setTweak('showRail', v)} />
        <TweakSection label="Demo" />
        <TweakToggle  label="Investor demo mode" value={t.demoMode} onChange={v => setTweak('demoMode', v)} />
      </TweaksPanel>
    </div>
  );
}
