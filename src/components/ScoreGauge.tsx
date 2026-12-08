import type { Tier } from '../engine/ashtakoot';
import { useCountUp } from '../motion';

export const TONE = { good: 'var(--color-good)', ok: 'var(--color-gold)', warn: 'var(--color-saffron)', bad: 'var(--color-bad)' };

/** A dial of 36 segments, one per Guna. */
export default function ScoreGauge({ score, tier }: { score: number; tier: Tier }) {
  const value = useCountUp(score);
  const shown = Math.round(value * 2) / 2;
  return (
    <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-80" role="img" aria-label={`Total score ${score} out of 36, ${tier.label}`}>
      {Array.from({ length: 36 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <g key={i} transform={`rotate(${i * 10 + 5} 150 150)`}>
            <rect x="146" y="8" width="8" height="30" rx="1.5" fill="var(--color-raised)" />
            <rect x="146" y={8 + 30 * (1 - fill)} width="8" height={30 * fill} rx="1.5" fill={TONE[tier.tone]} />
          </g>
        );
      })}
      <circle cx="150" cy="150" r="98" fill="none" stroke="var(--color-gold)" strokeOpacity=".25" />
      <circle cx="150" cy="150" r="90" fill="none" stroke="var(--color-gold)" strokeOpacity=".14" strokeDasharray="1 6" className="spin-slow" />
      <text x="150" y="166" textAnchor="middle" className="nums" fill="var(--color-ink)" style={{ font: '800 62px var(--font-display)', letterSpacing: '-0.05em' }}>{shown}</text>
      <text x="150" y="196" textAnchor="middle" className="nums" fill="var(--color-muted)" fontSize="13">of 36 gunas</text>
    </svg>
  );
}
