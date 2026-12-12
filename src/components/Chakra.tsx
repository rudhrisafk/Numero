interface Props { outer: string[]; inner: string[]; core: string; sub?: string; label: string }

const C = 260;
const pt = (deg: number, r: number): [number, number] => [C + r * Math.sin((deg * Math.PI) / 180), C - r * Math.cos((deg * Math.PI) / 180)];

/** A slowly turning chakra: outer ring and inner ring spin in opposite directions around a breathing core. */
export default function Chakra({ outer, inner, core, sub, label }: Props) {
  return (
    <svg viewBox="0 0 520 520" role="img" aria-label={label} className="chakra mx-auto block w-full">
      <defs>
        <radialGradient id="ck-core"><stop offset="0" stopColor="var(--color-gold)" stopOpacity=".95" /><stop offset="1" stopColor="var(--color-gold)" stopOpacity=".55" /></radialGradient>
      </defs>
      <circle cx={C} cy={C} r="252" className="ck-line ck-rim" />
      <g className="ck-spin-a">
        <circle cx={C} cy={C} r="238" className="ck-line" />
        <circle cx={C} cy={C} r="178" className="ck-line" />
        {Array.from({ length: 72 }, (_, i) => { const [x1, y1] = pt(i * 5, 238), [x2, y2] = pt(i * 5, i % 6 === 0 ? 228 : 233); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="ck-tick" />; })}
        {outer.map((t, i) => { const a = (360 / outer.length) * i, [x, y] = pt(a, 208); return <text key={t + i} x={x} y={y} className="ck-glyph" transform={`rotate(${a} ${x} ${y})`} textAnchor="middle" dominantBaseline="central">{t}</text>; })}
      </g>
      <g className="ck-spin-b">
        <circle cx={C} cy={C} r="140" className="ck-line ck-dash" />
        <circle cx={C} cy={C} r="96" className="ck-line" />
        {inner.map((t, i) => { const a = (360 / inner.length) * i, [x, y] = pt(a, 118); return (
          <g key={t + i}>
            <circle cx={x} cy={y} r="15" className="ck-bead" />
            <text x={x} y={y} className="ck-num" transform={`rotate(${-a} ${x} ${y})`} textAnchor="middle" dominantBaseline="central">{t}</text>
          </g>
        ); })}
      </g>
      <g className="ck-core">
        <circle cx={C} cy={C} r="62" className="ck-core-disc" />
        <text x={C} y={sub ? C - 6 : C} className="ck-core-text" textAnchor="middle" dominantBaseline="central">{core}</text>
        {sub && <text x={C} y={C + 26} className="ck-sub" textAnchor="middle">{sub}</text>}
      </g>
    </svg>
  );
}
