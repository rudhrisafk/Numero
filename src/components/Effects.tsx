import { useMemo, type PointerEvent, type ReactNode } from 'react';
import { NAKSHATRAS } from '../engine/ashtakootData';
import { reducedMotion } from '../motion';

/** Drifting colour fields, twinkling stars and shooting stars behind the hero. */
export function HeroSky() {
  const stars = useMemo(() => Array.from({ length: 55 }, (_, i) => ({
    left: (i * 61.8) % 100, top: (i * 37.3 + (i % 7) * 9) % 100, size: 1 + (i % 3), delay: (i % 11) * 0.37,
  })), []);
  return (
    <div aria-hidden className="no-print pointer-events-none absolute inset-0 overflow-hidden">
      <span className="aurora aurora-a loop" />
      <span className="aurora aurora-b loop" />
      {stars.map((s, i) => <span key={i} className="twinkle loop" style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }} />)}
      <span className="shoot loop" style={{ top: '12%', left: '55%' }} />
      <span className="shoot loop" style={{ top: '38%', left: '18%', animationDelay: '4.5s' }} />
    </div>
  );
}

/** Headline that rises word by word. */
export function Words({ text, from = 0, className = '' }: { text: string; from?: number; className?: string }) {
  return (
    <span className="block">
      {text.split(' ').map((w, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden pb-[0.28em] -mb-[0.28em] px-[0.04em] -mx-[0.04em] align-bottom"><span className={`word ${className}`} style={{ animationDelay: `${(from + i) * 0.11}s` }}>{w}</span></span>{' '}
        </span>
      ))}
    </span>
  );
}

/** Leans gently toward the pointer. */
export function Tilt({ children }: { children: ReactNode }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  };
  return <div className="transition-transform duration-200 ease-out" onPointerMove={move} onPointerLeave={(e) => { e.currentTarget.style.transform = ''; }}>{children}</div>;
}

export function Marquee() {
  return (
    <div aria-hidden className="no-print marquee overflow-hidden border-y border-hair bg-surface py-3">
      <div className="marquee-track loop flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex">
            {NAKSHATRAS.map((n) => <span key={n} className="flex items-center gap-6 pr-6 font-display text-lg italic text-muted">{n}<span className="text-saffron">✦</span></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A single shower of marigold and rose petals when a report with 18+ gunas appears. */
export function Petals() {
  const petals = useMemo(() => Array.from({ length: 36 }, (_, i) => ({
    left: (i * 47.7) % 100, delay: (i % 12) * 0.14, duration: 2.8 + (i % 5) * 0.35, drift: ((i % 9) - 4) * 26, size: 8 + (i % 4) * 3,
    color: ['var(--color-gold)', 'var(--color-saffron)', '#F08CA4'][i % 3],
  })), []);
  return (
    <div aria-hidden className="petals no-print pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {petals.map((p, i) => (
        <span key={i} className="petal" style={{ left: `${p.left}%`, width: p.size, height: p.size * 1.4, background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`, ['--drift' as string]: `${p.drift}px` }} />
      ))}
    </div>
  );
}
