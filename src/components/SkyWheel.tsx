import { useMemo } from 'react';
import { panchangFrom, siderealLongitude } from '../engine/astroEngine';
import { NAKSHATRAS, PLANET_IDS, PLANET_NAMES, SIGNS_SA } from '../engine/ashtakootData';

const C = 260;
/** Sidereal longitude to screen point: 0° Aries at 9 o'clock, increasing counter-clockwise. */
const at = (lon: number, r: number): [number, number] => {
  const a = ((180 + lon) * Math.PI) / 180;
  return [C + r * Math.cos(a), C - r * Math.sin(a)];
};

/** The zodiac as it stands right now, computed by the same engine as the birth charts. */
export default function SkyWheel() {
  const sky = useMemo(() => {
    const now = new Date();
    const planets = PLANET_IDS.map((id) => ({ id, lon: siderealLongitude(id, now) })).sort((a, b) => a.lon - b.lon);
    // Stagger close planets onto inner orbits so labels never collide.
    const placed: { lon: number; lane: number }[] = [];
    const laid = planets.map((p) => {
      let lane = 0;
      while (placed.some((q) => q.lane === lane && Math.abs(((p.lon - q.lon + 540) % 360) - 180) < 14)) lane++;
      placed.push({ lon: p.lon, lane });
      return { ...p, r: 170 - lane * 36 };
    });
    const moon = planets.find((p) => p.id === 'Mo')!.lon;
    const panchang = panchangFrom(planets.find((p) => p.id === 'Su')!.lon, moon);
    return { laid, panchang, moon, now };
  }, []);

  return (
    <figure className="m-0">
      <svg viewBox="0 0 520 520" className="w-full" role="img" aria-label={`Current sidereal sky. ${sky.laid.map((p) => `${PLANET_NAMES[p.id]} in ${SIGNS_SA[Math.floor(p.lon / 30)]}`).join(', ')}`}>
        <g fill="none" stroke="var(--color-gold)">
          {[252, 232, 192].map((r, i) => <circle key={r} className="draw" pathLength={1} cx={C} cy={C} r={r} strokeOpacity={i === 1 ? 0.45 : 0.22} style={{ animationDelay: `${i * 0.15}s` }} />)}
          <circle cx={C} cy={C} r={62} strokeOpacity=".16" strokeDasharray="2 5" />
        </g>
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--color-saffron)" stopOpacity="0" /><stop offset="1" stopColor="var(--color-saffron)" stopOpacity=".8" />
          </linearGradient>
        </defs>
        <g className="sweep loop"><path d={`M${C} ${C}H${C + 185}`} stroke="url(#beam)" strokeWidth="1.5" /></g>
        <g className="spin-slow" stroke="var(--color-gold)">
          {Array.from({ length: 180 }, (_, i) => {
            const [x1, y1] = at(i * 2, 252), [x2, y2] = at(i * 2, i % 5 === 0 ? 242 : 247);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity={i % 5 === 0 ? 0.55 : 0.22} />;
          })}
        </g>
        {Array.from({ length: 27 }, (_, i) => {
          const [x, y] = at(i * (360 / 27), 192), [x2, y2] = at(i * (360 / 27), 185);
          return <line key={i} x1={x} y1={y} x2={x2} y2={y2} stroke="var(--color-gold)" strokeOpacity=".5" />;
        })}
        {SIGNS_SA.map((name, i) => {
          const [x1, y1] = at(i * 30, 192), [x2, y2] = at(i * 30, 232);
          const [tx, ty] = at(i * 30 + 15, 212);
          let rotate = 90 - (180 + i * 30 + 15);
          rotate = ((rotate % 360) + 360) % 360;
          if (rotate > 90 && rotate < 270) rotate += 180;
          return (
            <g key={name}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-gold)" strokeOpacity=".3" />
              <text x={tx} y={ty} transform={`rotate(${rotate} ${tx} ${ty})`} textAnchor="middle" dominantBaseline="middle" fill="var(--color-muted)" fontSize="11.5">{name}</text>
            </g>
          );
        })}
        {sky.laid.map((p, i) => {
          const [x, y] = at(p.lon, p.r), [ex, ey] = at(p.lon, 192);
          const moon = p.id === 'Mo';
          return (
            <g key={p.id} className="pop" style={{ animationDelay: `${0.6 + i * 0.09}s` }}>
              <title>{`${PLANET_NAMES[p.id]}: ${SIGNS_SA[Math.floor(p.lon / 30)]} ${Math.floor(p.lon % 30)}°`}</title>
              <line x1={x} y1={y} x2={ex} y2={ey} stroke="var(--color-gold)" strokeOpacity=".22" />
              {moon && <circle className="ping-ring loop" cx={x} cy={y} r="15" fill="none" stroke="var(--color-saffron)" />}
              <circle cx={x} cy={y} r="15" fill={moon ? 'var(--color-gold)' : 'var(--color-raised)'} stroke="var(--color-gold)" strokeOpacity=".5" />
              <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="600" fill={moon ? 'var(--color-void)' : 'var(--color-ink)'}>{p.id}</text>
            </g>
          );
        })}
        <g textAnchor="middle">
          <text x={C} y={C - 12} fill="var(--color-muted)" fontSize="11">Moon today</text>
          <text x={C} y={C + 14} fill="var(--color-gold)" style={{ font: 'italic 500 22px var(--font-display)' }}>{SIGNS_SA[Math.floor(sky.moon / 30)]}</text>
        </g>
      </svg>
      <figcaption className="mt-2 text-center text-xs leading-relaxed text-muted">
        The sidereal sky now · {NAKSHATRAS[sky.panchang.nakshatra]} Nakshatra · {sky.panchang.tithi}
      </figcaption>
    </figure>
  );
}
