/** Radar chart. Each value is 0..1. Labels carry the real numbers for screen readers. */
export default function Radar({ items, title }: { items: { label: string; value: number; note: string }[]; title: string }) {
  const n = items.length, R = 92, C = 130;
  const pt = (i: number, r: number) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r] as const; };
  const poly = items.map((it, i) => pt(i, R * Math.max(0.04, it.value)).join(',')).join(' ');
  return (
    <svg viewBox="-24 0 308 260" className="mx-auto w-full max-w-[360px]" role="img" aria-label={`${title}. ${items.map((i) => `${i.label} ${i.note}`).join(', ')}`}>
      {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} points={items.map((_, i) => pt(i, R * k).join(',')).join(' ')} fill="none" stroke="var(--color-hair)" />)}
      {items.map((_, i) => <line key={i} x1={C} y1={C} x2={pt(i, R)[0]} y2={pt(i, R)[1]} stroke="var(--color-hair)" />)}
      <polygon className="radar-shape" points={poly} fill="var(--color-gold)" fillOpacity=".22" stroke="var(--color-gold)" strokeWidth="2.5" strokeLinejoin="round" />
      {items.map((it, i) => {
        const [x, y] = pt(i, R * Math.max(0.04, it.value)), [lx, ly] = pt(i, R + 18);
        return (
          <g key={it.label}>
            <circle className="radar-dot" style={{ animationDelay: `${0.5 + i * 0.07}s` }} cx={x} cy={y} r="4" fill="var(--color-gold)" />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="var(--color-ink)" style={{ font: '700 10px var(--font-sans)' }}>{it.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
