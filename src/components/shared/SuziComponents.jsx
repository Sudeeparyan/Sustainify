import { useState, useEffect, useRef } from 'react';

export function SuziOrb({ size = 'lg' }) {
  const sm = size === 'sm';
  if (sm) {
    return (
      <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9) 0%, transparent 30%), radial-gradient(circle at 70% 60%, #6FE7E7 0%, transparent 50%), radial-gradient(circle at 40% 80%, #5DF2A4 0%, transparent 55%), linear-gradient(135deg, #1FB07A, #0e3a2c)',
        boxShadow: '0 0 18px rgba(93,242,164,0.6)',
      }} />
    );
  }
  return (
    <div className="suzi">
      <div className="suzi-ring suzi-r1" />
      <div className="suzi-ring suzi-r2" />
      <div className="suzi-ring suzi-r3" />
      <div className="suzi-core" />
    </div>
  );
}

export function SuziWave() {
  return (
    <div className="suzi-wave">
      {[5, 10, 8, 14, 9, 12].map((h, i) => (
        <i key={i} style={{ height: h }} />
      ))}
    </div>
  );
}

export function SuziBubble({ children }) {
  return (
    <div className="suzi-bubble">
      <div style={{ flexShrink: 0 }}>
        <SuziOrb size="sm" />
      </div>
      <div>
        <div className="who">Suzi</div>
        <div className="msg">{children}</div>
      </div>
    </div>
  );
}

export function useCount(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return val;
}

export function CountUp({ value, prefix = '', suffix = '' }) {
  const n = useCount(typeof value === 'number' ? value : parseFloat(value) || 0);
  return <span>{prefix}{n}{suffix}</span>;
}

export function Spark({ data = [], color = 'var(--eco)', height = 60 }) {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 100;
  const h = height;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 4)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height }} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
