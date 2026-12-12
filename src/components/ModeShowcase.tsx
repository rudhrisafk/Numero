import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useCountUp } from '../motion';
import { Tilt } from './Effects';

function Counter({ to, run }: { to: number; run: boolean }) {
  const value = useCountUp(run ? to : 0, 1800);
  return <>{Math.round(value).toLocaleString('en-IN')}</>;
}

interface Props { stats: [number, string][]; heading: string; tiles: [string, string, string, LucideIcon][] }

/** Same showcase block as Match mode: counting stats plus a grid of tilt tiles. */
export default function ModeShowcase({ stats, heading, tiles }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRun(true); io.disconnect(); } }, { threshold: 0.4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className="no-print mx-auto max-w-6xl px-4 pt-14">
      <div ref={ref} className="reveal card grid grid-cols-2 gap-y-6 p-6 md:grid-cols-4 md:p-8">
        {stats.map(([n, label]) => (
          <p key={label} className="stat min-w-0 text-center">
            <span className="stat-n nums gradient-text block whitespace-nowrap font-display font-extrabold"><Counter to={n} run={run} /></span>
            <span className="mt-1 block text-balance break-words text-sm font-semibold leading-snug text-muted">{label}</span>
          </p>
        ))}
      </div>
      <h2 className="reveal h2 mt-14">{heading}</h2>
      <ul className="mt-6 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
        {tiles.map(([name, badge, text, Icon], i) => (
          <li key={name} className="reveal" style={{ transitionDelay: `${(i % 4) * 0.09}s` }}>
            <Tilt>
              <div className="koota-tile card spot h-full p-4 md:p-5">
                <div className="flex items-start justify-between">
                  <span className="tile-icon flex size-11 items-center justify-center rounded-xl bg-raised text-gold"><Icon aria-hidden className="size-5" /></span>
                  <span className="nums font-display text-2xl font-extrabold text-gold">{badge}</span>
                </div>
                <h3 className="h3 mt-4">{name}</h3>
                <p className="text-sm text-muted">{text}</p>
                <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-raised"><span className="tile-bar block h-full rounded-full" style={{ width: `${40 + ((i * 17) % 55)}%` }} /></span>
              </div>
            </Tilt>
          </li>
        ))}
      </ul>
    </div>
  );
}
