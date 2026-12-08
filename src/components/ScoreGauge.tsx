import { useEffect, useState } from 'react';
import type { Tier } from '../engine/ashtakoot';

export const TONE = { good: 'var(--color-good)', ok: 'var(--color-gold)', warn: 'var(--color-saffron)', bad: 'var(--color-bad)' };

export default function ScoreGauge({ score, tier }: { score: number; tier: Tier }) {
  const [shown, setShown] = useState(0);
  useEffect(() => { const t = setTimeout(() => setShown(score), 60); return () => clearTimeout(t); }, [score]);
  const R = 92, C = 2 * Math.PI * R, ARC = 0.75;

  return (
    <svg viewBox="0 0 220 220" className="mx-auto w-full max-w-60" role="img" aria-label={`Total score ${score} out of 36, ${tier.label}`}>
      <g transform="rotate(135 110 110)" fill="none" strokeWidth="12" strokeLinecap="round">
        <circle cx="110" cy="110" r={R} stroke="var(--color-raised)" strokeDasharray={`${C * ARC} ${C}`} />
        <circle cx="110" cy="110" r={R} stroke={TONE[tier.tone]} strokeDasharray={`${C * ARC} ${C}`}
          strokeDashoffset={C * ARC * (1 - shown / 36)} opacity={shown ? 1 : 0}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.2,.7,.2,1)' }} />
      </g>
      <text x="110" y="116" textAnchor="middle" className="nums" fill="var(--color-ink)" style={{ font: '600 56px var(--font-display)' }}>{score}</text>
      <text x="110" y="142" textAnchor="middle" className="nums" fill="var(--color-muted)" fontSize="14">out of 36</text>
    </svg>
  );
}
