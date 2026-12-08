import { Copy, Printer } from 'lucide-react';
import ScoreGauge, { TONE } from './ScoreGauge';
import { NAKSHATRAS, SIGNS } from '../engine/ashtakootData';
import { manglik } from '../engine/dosha';
import { birthLine, hasOverrides, synthesis, type Person, type Result } from '../report';

function Snapshot({ person, who }: { person: Person; who: 'A' | 'B' }) {
  const { chart, input } = person;
  const m = chart.planets.Mo;
  const rows: [string, string][] = [
    ['Rashi', SIGNS[m.sign]], ['Nakshatra', `${NAKSHATRAS[m.nakshatra]}, pada ${m.pada}`],
    ['Lagna', `${SIGNS[chart.asc.sign]}${input.unknownTime ? ' (uncertain)' : ''}`],
    ['Gana', chart.panchang.gana], ['Nadi', chart.panchang.nadi], ['Manglik', manglik(chart).level],
  ];
  return (
    <article className="card avoid-break p-4">
      <p className="text-xs font-semibold text-gold">Person {who}{input.tag && ` · ${input.tag}`}</p>
      <h3 className="h3 break-words">{input.name}</h3>
      <p className="nums mt-1 text-xs text-muted">{birthLine(person)}</p>
      {hasOverrides(person) && <p className="mt-1 text-xs text-saffron">Manual overrides applied</p>}
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        {rows.map(([k, v]) => <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
    </article>
  );
}

export default function Hero({ result, onCopy }: { result: Result; onCopy: () => void }) {
  const { match } = result;
  const s = synthesis(result);
  return (
    <div className="space-y-4">
      <section className="card avoid-break grid items-center gap-6 p-5 md:grid-cols-[260px_1fr] md:p-8" aria-label="Match verdict">
        <ScoreGauge score={match.total} tier={match.tier} />
        <div>
          <p className="inline-block rounded-full border px-3 py-1 text-sm font-semibold" style={{ color: TONE[match.tier.tone], borderColor: TONE[match.tier.tone] }}>
            {match.tier.tone === 'bad' ? match.tier.english : `${match.tier.label} · ${match.tier.english}`}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">{result.a.input.name} &amp; {result.b.input.name}</h2>
          <p className="mt-3 max-w-[68ch] leading-relaxed text-muted">{s.summary}</p>
          <div className="no-print mt-4 flex flex-wrap gap-2">
            <button className="btn" onClick={onCopy}><Copy aria-hidden className="size-4" />Copy Formatted Summary</button>
            <button className="btn btn-primary" onClick={() => window.print()}><Printer aria-hidden className="size-4" />Download / Print Report</button>
          </div>
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
        <Snapshot person={result.a} who="A" />
        <Snapshot person={result.b} who="B" />
      </div>
    </div>
  );
}
