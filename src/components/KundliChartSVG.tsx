import type { Chart } from '../engine/astroEngine';
import { PLANET_IDS, SIGNS } from '../engine/ashtakootData';

export type ChartStyle = 'north' | 'south';

/** House label centres for the North Indian diamond (house 1 on top, counter-clockwise). */
const NORTH: { c: [number, number]; n: [number, number]; cols: number }[] = [
  { c: [200, 95], n: [200, 178], cols: 3 }, { c: [100, 40], n: [100, 82], cols: 3 }, { c: [42, 100], n: [84, 104], cols: 1 },
  { c: [100, 200], n: [178, 204], cols: 3 }, { c: [42, 300], n: [84, 304], cols: 1 }, { c: [100, 360], n: [100, 326], cols: 3 },
  { c: [200, 305], n: [200, 230], cols: 3 }, { c: [300, 360], n: [300, 326], cols: 3 }, { c: [358, 300], n: [316, 304], cols: 1 },
  { c: [300, 200], n: [222, 204], cols: 3 }, { c: [358, 100], n: [316, 104], cols: 1 }, { c: [300, 40], n: [300, 82], cols: 3 },
];
/** Top-left cell of each sign (Aries..Pisces) in the 4x4 South Indian grid. */
const SOUTH: [number, number][] = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];

function labelsForSign(chart: Chart, sign: number): { text: string; asc: boolean }[] {
  const out = chart.asc.sign === sign ? [{ text: 'Asc', asc: true }] : [];
  for (const id of PLANET_IDS) {
    const p = chart.planets[id];
    if (p.sign === sign) out.push({ text: p.retro ? `${id}(R)` : id, asc: false });
  }
  return out;
}

function Stack({ items, x, y, cols, gap }: { items: { text: string; asc: boolean }[]; x: number; y: number; cols: number; gap: number }) {
  const rows = Math.ceil(items.length / cols);
  const line = cols === 1 && rows > 5 ? 11 : 16;
  return (
    <>
      {items.map((item, i) => {
        const row = Math.floor(i / cols);
        const inRow = Math.min(cols, items.length - row * cols);
        return (
          <text key={item.text} className="pop" style={{ animationDelay: `${0.5 + i * 0.08}s` }} x={x + ((i % cols) - (inRow - 1) / 2) * gap} y={y + (row - (rows - 1) / 2) * line}
            textAnchor="middle" dominantBaseline="middle" fontSize={line < 16 ? 10 : 13} fontWeight={600}
            fill={item.asc ? 'var(--color-saffron)' : 'var(--color-ink)'}>{item.text}</text>
        );
      })}
    </>
  );
}

export default function KundliChartSVG({ chart, style, title }: { chart: Chart; style: ChartStyle; title: string }) {
  const description = Array.from({ length: 12 }, (_, i) => {
    const sign = (chart.asc.sign + i) % 12;
    const items = labelsForSign(chart, sign).map((l) => l.text);
    return `House ${i + 1} ${SIGNS[sign]}: ${items.join(', ') || 'empty'}`;
  }).join('. ');

  return (
    <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-[460px]" role="img" aria-label={`${title}, ${style} Indian chart. ${description}`}>
      <g fill="none" stroke="var(--color-gold)" strokeWidth="1" strokeOpacity=".55">
        <rect className="draw" pathLength={1} x="1" y="1" width="398" height="398" />
        {style === 'north' ? (
          <path className="draw" pathLength={1} d="M1 1L399 399M399 1L1 399M200 1L399 200L200 399L1 200Z" />
        ) : (
          <path className="draw" pathLength={1} d="M100 1V399M300 1V399M1 100H399M1 300H399M200 1V100M200 300V399M1 200H100M300 200H399" />
        )}
      </g>
      {style === 'north'
        ? NORTH.map((h, i) => {
          const sign = (chart.asc.sign + i) % 12;
          return (
            <g key={i}>
              <title>{`House ${i + 1}: ${SIGNS[sign]}`}</title>
              <text x={h.n[0]} y={h.n[1]} textAnchor="middle" fontSize="11" fill="var(--color-gold)" className="nums">{sign + 1}</text>
              <Stack items={labelsForSign(chart, sign)} x={h.c[0]} y={h.c[1]} cols={h.cols} gap={36} />
            </g>
          );
        })
        : SOUTH.map(([cx, cy], sign) => {
          const x = cx * 100, y = cy * 100;
          const house = ((sign - chart.asc.sign + 12) % 12) + 1;
          return (
            <g key={sign}>
              <title>{`${SIGNS[sign]}: house ${house}`}</title>
              <text x={x + 6} y={y + 15} fontSize="11" fill="var(--color-gold)">{sign + 1} {SIGNS[sign].slice(0, 3)}</text>
              <text x={x + 94} y={y + 15} fontSize="10" textAnchor="end" fill="var(--color-muted)">H{house}</text>
              {house === 1 && <path d={`M${x + 1} ${y + 76}L${x + 24} ${y + 99}`} stroke="var(--color-saffron)" />}
              <Stack items={labelsForSign(chart, sign)} x={x + 50} y={y + 58} cols={2} gap={42} />
            </g>
          );
        })}
      {style === 'south' && (
        <g textAnchor="middle">
          <text x="200" y="194" fill="var(--color-gold)" style={{ font: '600 26px var(--font-display)' }}>Rashi (D1)</text>
          <text x="200" y="220" fill="var(--color-muted)" fontSize="12">{title.slice(0, 26)}</text>
        </g>
      )}
    </svg>
  );
}
