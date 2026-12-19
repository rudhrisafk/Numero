import { useMemo } from 'react';
import { PLANET_NAMES } from '../engine/ashtakootData';
import { bestPeriods, careerProfile, fmtRange, marriageProfile, TIMING_AGE, type Cond, type TimingWindow } from '../engine/timing';
import { AREAS } from '../engine/predict';
import type { Person } from '../report';

const short = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];
const SC = { Strong: 'text-good', Good: 'text-good', Possible: 'text-saffron' } as const;
const STATE = { past: 'Past', running: 'Running now', upcoming: 'Upcoming' } as const;
const NOTE = 'Traditional timing from the chart, dasha and Jupiter and Saturn transits. These are favourable windows, not guaranteed events, and any real decision should rest on your own circumstances.';

export function PeriodTable({ list }: { list: TimingWindow[] }) {
  if (!list.length) return <p className="mt-2 text-sm text-muted">No period in this age range has a strong link, so no window is highlighted.</p>;
  return (
    <div className="table-wrap mt-3"><table className="data">
      <thead><tr><th>Period</th><th>Age</th><th>Strength</th><th>Why</th></tr></thead>
      <tbody>{list.map((w) => (
        <tr key={w.start.getTime()}>
          <td className="whitespace-nowrap"><b>{fmtRange(w.start, w.end)}</b><span className="block text-xs text-muted">{STATE[w.state]} · {short(w.maha)} / {short(w.antar)}</span></td>
          <td className="nums whitespace-nowrap">{Math.round(w.ageStart)} to {Math.round(w.ageEnd)}</td>
          <td><b className={SC[w.strength]}>{w.strength}</b></td>
          <td className="text-sm">{w.reasons.join('. ')}. {w.transit}{w.bestMonths ? ` Best months: ${fmtRange(w.bestMonths.start, w.bestMonths.end)}.` : ''}</td>
        </tr>))}</tbody></table></div>
  );
}

function Conditions({ conds }: { conds: Cond[] }) {
  return (
    <div className="table-wrap mt-3"><table className="data">
      <thead><tr><th>Condition</th><th>Present?</th><th>Detail</th></tr></thead>
      <tbody>{conds.map((c) => <tr key={c.name}><td className="font-bold">{c.name}<span className="block text-xs font-semibold text-muted">{c.effect === 'support' ? 'Supports' : 'May delay'}</span></td><td><b className={c.met ? (c.effect === 'support' ? 'text-good' : 'text-saffron') : 'text-muted'}>{c.met ? 'Yes' : 'No'}</b></td><td className="text-sm">{c.detail}</td></tr>)}</tbody></table></div>
  );
}

export function Marriage({ p }: { p: Person }) {
  const m = useMemo(() => marriageProfile(p.chart, new Date()), [p.chart]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{NOTE}</p>
      <section className="reveal card avoid-break p-5"><h3 className="h3">Marriage promise: {m.tendency}</h3><p className="mt-2 text-sm">{m.text}</p></section>
      <section className="reveal card p-5"><h3 className="h3">Marriage yogas and conditions</h3><p className="mt-1 text-sm text-muted">Each condition is checked on the chart. “Present” means the condition is actually met.</p><Conditions conds={m.conds} /></section>
      <section className="reveal card avoid-break p-5"><h3 className="h3">Favourable periods for marriage</h3><p className="mt-1 text-sm text-muted">{m.ref}</p><PeriodTable list={m.periods} /></section>
    </div>
  );
}

export function Career({ p }: { p: Person }) {
  const c = useMemo(() => careerProfile(p.chart, new Date()), [p.chart]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{NOTE}</p>
      <section className="reveal card avoid-break p-5"><h3 className="h3">Career promise: {c.tendency}</h3><p className="mt-2 text-sm">{c.text}</p>
        <p className="mt-2 text-sm"><b>Fields the chart points to:</b> {c.fields.map((f) => `${short(f.id)} (${f.text})`).join('; ')}.</p></section>
      {c.peak && <section className="reveal card avoid-break p-5"><h3 className="h3">Likely career peak</h3>
        <p className="nums mt-1 text-2xl font-extrabold">{fmtRange(c.peak.start, c.peak.end)}</p>
        <p className="text-sm text-muted">Age {Math.round(c.peak.ageStart)} to {Math.round(c.peak.ageEnd)} · {short(c.peak.maha)} / {short(c.peak.antar)} · {c.peak.strength}</p>
        <p className="mt-2 text-sm">{c.peak.reasons.join('. ')}. {c.peak.transit}{c.peak.bestMonths ? ` Best months: ${fmtRange(c.peak.bestMonths.start, c.peak.bestMonths.end)}.` : ''}</p></section>}
      <section className="reveal card p-5"><h3 className="h3">Career yogas and conditions</h3><Conditions conds={c.conds} /></section>
      <section className="reveal card avoid-break p-5"><h3 className="h3">Growth periods</h3><p className="mt-1 text-sm text-muted">{c.ref}</p><PeriodTable list={c.periods} /></section>
    </div>
  );
}

/** Used inside each life-area card. */
export function AreaPeriods({ p, areaKey }: { p: Person; areaKey: string }) {
  const list = useMemo(() => {
    const a = AREAS.find((x) => x.key === areaKey)!, [fromAge, toAge] = TIMING_AGE[areaKey] ?? [18, 70];
    return bestPeriods(p.chart, { primary: a.houses[0], houses: a.houses, karakas: a.karakas, fromAge, toAge }, new Date(), 2);
  }, [p.chart, areaKey]);
  return <div className="mt-3"><b className="text-sm">Favourable periods</b><PeriodTable list={list} /></div>;
}
