/* GreenPulse's identity orb — the only shared UI the simulation reuses. */
export function PulseOrb({ size = 'lg' }) {
  const sm = size === 'sm';
  if (sm) {
    return (
      <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.92) 0%, transparent 30%), radial-gradient(circle at 70% 60%, #4D9EFF 0%, transparent 50%), radial-gradient(circle at 40% 80%, #2DE1C6 0%, transparent 55%), radial-gradient(circle at 80% 20%, #A78BFA 0%, transparent 42%), linear-gradient(135deg, #14B8A6, #131a3a)',
        boxShadow: '0 0 18px rgba(45,225,198,0.6)',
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
