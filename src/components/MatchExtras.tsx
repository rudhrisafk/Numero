import { useState } from 'react';
import { Segmented } from './ChartSection';
import Radar from './Radar';
import { PLANET_NAMES, SIGNS, NAKSHATRAS, GANAS, NADIS, YONIS, NAKSHATRA_GANA, NAKSHATRA_NADI, NAKSHATRA_YONI } from '../engine/ashtakootData';
import { dashaAt } from '../engine/dasha';
import { manglik } from '../engine/dosha';
import { synthesis, firstName, type Result } from '../report';
import { Dasha, Overview, Remedies, Yogas } from '../janam/sections';

const name = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];
const date = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

export function MatchOverview({ result }: { result: Result }) {
  const { a, b, match, now } = result;
  const s = synthesis(result);
  const row = (label: string, f: (p: typeof a) => string): [string, string, string] => [label, f(a), f(b)];
  const rows = [
    row('Lagna', (p) => SIGNS[p.chart.asc.sign]),
    row('Rashi (Moon sign)', (p) => SIGNS[p.chart.planets.Mo.sign]),
    row('Nakshatra', (p) => `${NAKSHATRAS[p.chart.planets.Mo.nakshatra]} · pada ${p.chart.planets.Mo.pada}`),
    row('Gana', (p) => GANAS[NAKSHATRA_GANA[p.chart.planets.Mo.nakshatra]]),
    row('Nadi', (p) => NADIS[NAKSHATRA_NADI[p.chart.planets.Mo.nakshatra]]),
    row('Yoni', (p) => YONIS[NAKSHATRA_YONI[p.chart.planets.Mo.nakshatra]]),
    row('Manglik', (p) => manglik(p.chart).level),
    row('Running Dasha', (p) => { const d = dashaAt(p.chart.planets.Mo.lon, p.chart.utc, now); return d ? `${name(d.maha)} / ${name(d.antar)} (to ${date(d.antarEnd)})` : '—'; }),
  ];
  return (
    <div className="space-y-6">
      <h2 className="h2">Match overview</h2>
      <div className="reveal card avoid-break grid items-center gap-4 p-5 md:grid-cols-[minmax(0,360px)_1fr]">
        <Radar title="Koota score shape" items={match.kootas.map((k) => ({ label: k.name, value: k.score / k.max, note: `${k.score} of ${k.max}` }))} />
        <div>
          <h3 className="h3">{match.total} of 36 Gunas</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{s.summary}</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="reveal spot card p-4"><h3 className="h3 text-good">Strengths</h3>
          {s.strengths.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{s.strengths.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 text-sm text-muted">No Koota stands out as a clear strength.</p>}
        </section>
        <section className="reveal spot card p-4"><h3 className="h3 text-saffron">Give attention to</h3>
          {s.watch.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{s.watch.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 text-sm text-muted">No major watch-outs in these checks.</p>}
        </section>
      </div>
      <div className="reveal card scroll-x avoid-break overflow-x-auto p-1" tabIndex={0} role="region" aria-label="Side by side comparison">
        <table className="data sm:min-w-[560px]">
          <thead><tr><th>Side by side</th><th>{firstName(a)}</th><th>{firstName(b)}</th></tr></thead>
          <tbody>{rows.map(([k, x, y]) => <tr key={k}><td className="font-bold">{k}</td><td>{x}</td><td>{y}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function Who({ result, children }: { result: Result; children: (p: Result['a']) => React.ReactNode }) {
  const [who, setWho] = useState<'a' | 'b'>('a');
  const p = result[who];
  return (
    <div className="space-y-5">
      <Segmented label="Show for" value={who} onChange={setWho} options={[['a', firstName(result.a)], ['b', firstName(result.b)]]} />
      <div key={who} className="space-y-5">{children(p)}</div>
    </div>
  );
}

export function Horoscopes({ result }: { result: Result }) {
  return (
    <div className="space-y-5">
      <h2 className="h2">Individual horoscopes</h2>
      <Who result={result}>{(p) => (<><Overview p={p} now={result.now} /><Yogas p={p} now={result.now} /><h3 className="h3">Remedies</h3><Remedies p={p} now={result.now} /></>)}</Who>
    </div>
  );
}

export function DashaBoth({ result }: { result: Result }) {
  return (
    <div className="space-y-5">
      <h2 className="h2">Vimshottari Dasha</h2>
      <Who result={result}>{(p) => <Dasha p={p} now={result.now} />}</Who>
    </div>
  );
}
