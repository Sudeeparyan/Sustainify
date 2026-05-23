import { useState, useEffect } from 'react';

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('sustainify-theme') !== 'light'; } catch { return true; }
  });

  useEffect(() => {
    function onTheme(e) {
      setDark(e.detail === 'dark');
    }
    window.addEventListener('themechange', onTheme);
    return () => window.removeEventListener('themechange', onTheme);
  }, []);

  function toggle() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('sustainify-theme', next); } catch {}
    window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
    setDark(!dark);
  }

  return (
    <button className="theme-toggle" onClick={toggle} title="Toggle theme" aria-label="Toggle theme">
      <div className="rays">
        {[0,1,2,3,4,5].map(i => <i key={i} />)}
      </div>
      <div className="stars">
        {[0,1,2].map(i => <i key={i} />)}
      </div>
      <div className="thumb" />
    </button>
  );
}
