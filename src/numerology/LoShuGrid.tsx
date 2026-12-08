import { LOSHU, PLANES, type Numerology } from './engine';

/** 3×3 Lo Shu square with lines through every complete plane. */
export default function LoShuGrid({ data }: { data: Numerology }) {
  const centre = (n: number): [number, number] => { const i = LOSHU.indexOf(n); return [50 + (i % 3) * 100, 50 + Math.floor(i / 3) * 100]; };
  const complete = PLANES.filter((p) => p.cells.every((c) => data.grid[c]));
  return (
    <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-[420px]" role="img"
      aria-label={`Lo Shu grid. ${LOSHU.map((n) => `${n}: ${data.grid[n] ? `${data.grid[n]} times` : 'missing'}`).join(', ')}`}>
      {LOSHU.map((n, i) => (
        <rect key={n} className="cell-flip" style={{ animationDelay: `${i * 0.09}s` }} x={(i % 3) * 100 + 4} y={Math.floor(i / 3) * 100 + 4} width="92" height="92" rx="16" fill={data.grid[n] ? 'var(--color-gold)' : 'var(--color-raised)'} />
      ))}
      {/* Lines sit above the tiles and below the digits so numbers stay readable. */}
      {complete.map((p, i) => {
        const [x1, y1] = centre(p.cells[0]), [x2, y2] = centre(p.cells[2]);
        return <line key={p.name} className="draw" pathLength={1} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-saffron)" strokeWidth="7" strokeLinecap="round" opacity=".7" style={{ animationDelay: `${1 + i * 0.25}s` }}><title>{p.name}</title></line>;
      })}
      {LOSHU.map((n, i) => {
        const x = (i % 3) * 100 + 50, y = Math.floor(i / 3) * 100 + 50, count = data.grid[n];
        const size = count > 4 ? 15 : count > 2 ? 22 : count ? 34 : 30;
        return (
          <g key={n} className="cell-flip" style={{ animationDelay: `${i * 0.09 + 0.1}s` }}>
            {count > 0 && <circle cx={x} cy={y} r="30" fill="var(--color-gold)" />}
            <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="middle" fill={count ? '#fff' : 'var(--color-muted)'} opacity={count ? 1 : 0.45} style={{ font: `800 ${size}px var(--font-display)` }}>{count ? String(n).repeat(count) : n}</text>
          </g>
        );
      })}
    </svg>
  );
}
