import { useState } from 'react';
import Ic from './Icons.jsx';

export const NAV = [
  { id: 'landing',     num: '01', label: 'Welcome',           ico: 'sun',      group: 'onboarding' },
  { id: 'eircode',     num: '02', label: 'Property',          ico: 'search',   group: 'onboarding' },
  { id: 'consent',     num: '03', label: 'Data permissions',  ico: 'shield',   group: 'onboarding' },
  { id: 'twin',        num: '04', label: '3D digital twin',   ico: 'cube',     group: 'explore' },
  { id: 'dashboard',   num: '05', label: 'Dashboard',         ico: 'bolt',     group: 'explore' },
  { id: 'ber',         num: '06', label: 'BER & advisory',    ico: 'leaf',     group: 'explore' },
  { id: 'logbook',     num: '6b', label: 'Property logbook',  ico: 'download', group: 'explore' },
  { id: 'focus',       num: '07', label: 'Score & focus',     ico: 'spark',    group: 'plan' },
  { id: 'recs',        num: '08', label: 'Recommendations',   ico: 'check',    group: 'plan' },
  { id: 'marketplace', num: '8b', label: 'Supplier market',   ico: 'store',    group: 'plan' },
  { id: 'resilience',  num: '09', label: 'Energy resilience', ico: 'bolt',     group: 'plan' },
  { id: 'partner',     num: '10', label: 'Utility partner',   ico: 'star',     group: 'account' },
  { id: 'profile',     num: '11', label: 'My profile',        ico: 'mic',      group: 'account' },
];

const SECTION_DESC = {
  'onboarding': 'Set up your home profile',
  'explore':    'Understand your home',
  'plan':       'Take targeted action',
  'account':    'Settings & partners',
};

export function Rail({ current, onGo }) {
  const groups = [
    { id: 'onboarding', label: 'Onboarding' },
    { id: 'explore',    label: 'Explore' },
    { id: 'plan',       label: 'Plan & act' },
    { id: 'account',    label: 'Account' },
  ];
  return (
    <nav className="rail">
      <div className="rail-brand">
        <div className="logo" />
        <div className="name">sustain<em>ify</em></div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {groups.map(g => {
          const items = NAV.filter(n => n.group === g.id);
          return (
            <div key={g.id} style={{ marginBottom: 4 }}>
              <div className="rail-section-head">
                <div className="rail-section-title">{g.label}</div>
                <div className="rail-section-desc">{SECTION_DESC[g.id]}</div>
              </div>
              <div className="rail-list">
                {items.map(n => {
                  const Icon = Ic[n.ico] || Ic.bolt;
                  return (
                    <div key={n.id} className={'rail-item' + (current === n.id ? ' active' : '')} onClick={() => onGo(n.id)} title={n.label}>
                      <Icon className="ico" />
                      <span className="lbl">{n.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="rail-user">
        <div className="av">N</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Niamh O'Connor</div>
          <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>D02 XY45 · Household</div>
        </div>
      </div>
    </nav>
  );
}

export function Topbar({ current, onGo }) {
  const idx = NAV.findIndex(n => n.id === current);
  const item = NAV[idx];
  const prev = NAV[idx - 1];
  const next = NAV[idx + 1];
  return (
    <div className="topbar">
      <div className="crumbs">
        <span style={{ color: 'var(--ink-3)' }}>Sustainify</span>
        <span className="sep">›</span>
        <span>{item ? item.label : current}</span>
      </div>
      <div className="topbar-right">
        {prev && <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => onGo(prev.id)}>← {prev.label}</button>}
        {next && <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => onGo(next.id)}>{next.label} →</button>}
      </div>
    </div>
  );
}

export function MobileHeader({ current }) {
  const item = NAV.find(n => n.id === current);
  return (
    <header className="m-header">
      <div className="m-brand">
        <div className="logo" />
        Sustain<em>ify</em>
      </div>
      <div className="m-step">{item ? item.num + ' · ' + item.label : ''}</div>
      <div className="m-iconbtn"><Ic.search style={{ width: 18, height: 18 }} /></div>
    </header>
  );
}

export function MobileBottomNav({ current, onGo }) {
  const [sheet, setSheet] = useState(false);
  const primary = NAV.slice(0, 4);
  return (
    <nav className="m-nav">
      {primary.map(n => {
        const Icon = Ic[n.ico] || Ic.bolt;
        return (
          <div key={n.id} className={'m-tab' + (current === n.id ? ' active' : '')} onClick={() => onGo(n.id)}>
            <Icon />
            <span>{n.label}</span>
          </div>
        );
      })}
      <div className={'m-tab' + (!primary.find(n => n.id === current) ? ' active' : '')} onClick={() => setSheet(s => !s)}>
        <Ic.spark style={{ width: 18, height: 18 }} />
        <span>More</span>
        {sheet && (
          <div className="m-more-sheet" onClick={e => e.stopPropagation()}>
            {NAV.slice(4).map(n => {
              const Icon = Ic[n.ico] || Ic.bolt;
              return (
                <div key={n.id} className={'m-row' + (current === n.id ? ' active' : '')} onClick={() => { onGo(n.id); setSheet(false); }}>
                  <span className="num">{n.num}</span>
                  <Icon />
                  {n.label}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}

export function PartnerLogoSVG({ partner = 'esb' }) {
  const map = { esb: 'EI', bord: 'BG', energ: 'EN' };
  return (
    <div style={{
      width: 36, height: 36, borderRadius: 8,
      background: 'var(--surface-2)', border: '1px solid var(--border)',
      display: 'grid', placeItems: 'center',
      fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--ink-2)', fontWeight: 600,
    }}>{map[partner] || 'EI'}</div>
  );
}
