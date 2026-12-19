import { useMemo } from 'react';
import { matchReport } from '../engine/matchReport';
import { PLANET_NAMES } from '../engine/ashtakootData';
import type { Result } from '../report';

const TONE = { good: 'text-good', mixed: 'text-saffron', caution: 'text-bad' } as const;
const LABEL = { good: 'Supportive', mixed: 'Mixed', caution: 'Needs attention' } as const;
const short = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];

export function MatchReportBody({ result }: { result: Result }) {
  const m = useMemo(() => matchReport(result), [result]);
  return (
    <div className="space-y-5">
      <section className="reveal card avoid-break p-5"><h3 className="h3">Final interpretation</h3><p className="mt-2 text-sm leading-relaxed">{m.final}</p></section>
      <h3 className="h3">Compatibility dimensions</h3>
      {m.dims.map((d) => (
        <section key={d.title} className="reveal card avoid-break p-5">
          <h4 className="font-bold">{d.title}: <span className={TONE[d.tone]}>{LABEL[d.tone]}</span></h4>
          <p className="mt-1 text-sm text-muted">{d.text}</p>
          <ul className="mt-2 list-disc pl-5 text-sm">{d.basis.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      ))}
      <section className="reveal card avoid-break p-5">
        <h3 className="h3">Navamsha (D9) compatibility</h3><p className="mt-1 text-sm">{m.navVerdict}</p>
        <div className="table-wrap mt-3"><table className="data"><thead><tr><th>Placement</th><th>{m.A}</th><th>{m.B}</th><th>Relation</th></tr></thead>
          <tbody><tr><td className="font-bold">Navamsha Lagna</td><td colSpan={2}>—</td><td>{m.asc.axis}: {m.asc.text}</td></tr>{m.nav.map((n) => <tr key={n.id}><td className="font-bold">{short(n.id)}</td><td>{n.a}</td><td>{n.b}</td><td>{n.axis}: {n.text}</td></tr>)}</tbody></table></div>
      </section>
      <section className="reveal card avoid-break p-5">
        <h3 className="h3">Moon, Venus, Jupiter and 7th house</h3>
        <div className="table-wrap mt-3"><table className="data"><thead><tr><th>Planet</th><th>{m.A}</th><th>{m.B}</th><th>Relation</th></tr></thead>
          <tbody>{m.harm.map((h) => <tr key={h.id}><td className="font-bold">{short(h.id)}</td><td>{h.a}</td><td>{h.b}</td><td>{h.axis}: {h.text}</td></tr>)}</tbody></table></div>
        <ul className="mt-3 list-disc pl-5 text-sm">{m.h7.map((h, i) => <li key={i}><b>{i ? m.B : m.A}:</b> 7th house {h.rating}. {[...h.supports, ...h.cautions].join(' ')}</li>)}</ul>
        <p className="mt-2 text-xs text-muted">Venus and Jupiter: {m.venusJupiter.join(' | ')}</p>
      </section>
      <section className="reveal card avoid-break p-5">
        <h3 className="h3">Marriage timing for each person</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{m.timing.map((t) => <li key={t.name}><b>{t.name}:</b> marriage promise is “{t.tendency.toLowerCase()}”. {t.periods.length ? `Upcoming favourable periods: ${t.periods.join('; ')}.` : 'No upcoming favourable period was found in the usual age range.'}</li>)}</ul>
        <p className="mt-2 text-xs text-muted">From each person’s own chart (dasha plus Jupiter and Saturn). Windows that overlap are the most useful ones. See the Janam Marriage tab for the full conditions.</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="reveal card avoid-break p-5"><h3 className="h3 text-good">Strengths of the pairing</h3>{m.strengths.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{m.strengths.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 text-sm text-muted">No placement stands out as a clear strength.</p>}</section>
        <section className="reveal card avoid-break p-5"><h3 className="h3 text-saffron">Areas requiring attention</h3>{m.attention.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{m.attention.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 text-sm text-muted">Nothing needs special attention.</p>}</section>
      </div>
      <section className="reveal card avoid-break p-5">
        <h3 className="h3">Traditional remedies, linked to findings</h3>
        <div className="mt-2 space-y-3">{m.remedies.map((x) => (
          <div key={x.issue} className="avoid-break text-sm"><p className="font-bold">{x.issue}</p>
            <ul className="list-disc pl-5 text-muted"><li><b>Factor:</b> {x.factor}</li><li><b>Why:</b> {x.why}</li><li><b>Practice:</b> {x.practice}</li><li><b>Limits:</b> {x.precaution}</li></ul></div>))}</div>
        <p className="mt-3 text-xs text-muted">All remedies are optional traditions. No expensive gemstone or product is required.</p>
      </section>
    </div>
  );
}

export default function MatchReportView({ result }: { result: Result }) {
  return <div className="space-y-5"><h2 className="h2">Detailed compatibility report</h2><MatchReportBody result={result} /></div>;
}
