import { useMemo, useState } from 'react';
import { t } from '../i18n';
import { disableReminders, enableReminders } from '../notify';
import { NAKSHATRAS, PLANET_NAMES, SIGNS } from '../engine/ashtakootData';
import { formatDegree } from '../engine/astroEngine';
import { yogas } from '../engine/janam';
import { lifeAreas, outlook, planetReports, type TimeEvent } from '../engine/predict';
import type { Person } from '../report';
import { AreaPeriods } from './timingSections';

interface P { p: Person; now: Date }
const date = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const TONE = { good: 'text-good', mixed: 'text-saffron', caution: 'text-bad' } as const;
const TONE_LABEL = { good: 'Supportive', mixed: 'Mixed', caution: 'Cautionary' } as const;
const VERDICT = { Supportive: 'text-good', Mixed: 'text-saffron', 'Needs care': 'text-bad' } as const;
const NOTE = 'Read as traditional tendencies from the birth chart, dasha and transits, not as guaranteed events. Birth-chart promise and transit timing are shown separately.';

export function PlanetAnalysis({ p }: P) {
  const reports = useMemo(() => planetReports(p.chart), [p.chart]);
  return (
    <div className="space-y-4">
      {reports.map((r) => (
        <section key={r.id} className="reveal card avoid-break p-5">
          <h3 className="h3">{PLANET_NAMES[r.id]} <span className={`text-sm ${r.strength === 'Strong' ? 'text-good' : r.strength === 'Weak' ? 'text-bad' : 'text-saffron'}`}>{r.strength}</span></h3>
          <p className="nums mt-1 text-sm text-muted">{SIGNS[r.sign]} {formatDegree(r.degree)} · house {r.house} · {NAKSHATRAS[r.nakshatra]} pada {r.pada}{r.lordOf.length ? ` · lord of ${r.lordOf.join(', ')}` : ''}{r.dignity !== '—' ? ` · ${r.dignity}` : ''}{r.retro && r.id !== 'Ra' && r.id !== 'Ke' ? ' · retrograde' : ''}{r.combust ? ' · combust' : ''}</p>
          <p className="mt-2 text-sm">{r.reading}</p>
          <div className="mt-2 grid gap-3 text-sm md:grid-cols-2">
            <div><b className="text-good">Supports</b><ul className="list-disc pl-5 text-muted">{r.positives.length ? r.positives.map((x) => <li key={x}>{x}</li>) : <li>Nothing special</li>}</ul></div>
            <div><b className="text-bad">Challenges</b><ul className="list-disc pl-5 text-muted">{r.challenges.length ? r.challenges.map((x) => <li key={x}>{x}</li>) : <li>None found</li>}</ul></div>
          </div>
          {(r.conjunct.length > 0 || r.aspectedBy.length > 0) && <p className="mt-2 text-xs text-muted">{r.conjunct.length ? `Conjunct: ${r.conjunct.map((o) => PLANET_NAMES[o].split(' ')[0]).join(', ')}. ` : ''}{r.aspectedBy.length ? `Aspected by: ${r.aspectedBy.map((o) => PLANET_NAMES[o].split(' ')[0]).join(', ')}.` : ''}</p>}
        </section>
      ))}
    </div>
  );
}

function Reminders({ events, now }: { events: TimeEvent[]; now: Date }) {
  const [msg, setMsg] = useState('');
  const run = async (f: () => Promise<string>) => { try { setMsg(await f()); } catch { setMsg('Could not change reminders on this device.'); } };
  return (
    <section className="no-print card p-5">
      <h3 className="h3">{t('Reminders')}</h3>
      <p className="mt-1 text-sm text-muted">Get a notification at 9:00 AM the day before each dasha change and planet sign change in the next 3 years. Works in the Android app only.</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button className="btn btn-primary !w-auto" onClick={() => run(() => enableReminders(events, now))}>{t('Turn on reminders')}</button>
        <button className="btn !w-auto" onClick={() => run(disableReminders)}>{t('Turn off')}</button>
      </div>
      <p role="status" className="mt-2 text-sm">{msg}</p>
    </section>
  );
}

export function LifeAreas({ p, now }: P) {
  const areas = useMemo(() => { const reps = planetReports(p.chart); return lifeAreas(p.chart, now, reps, yogas(p.chart)); }, [p.chart, now]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{NOTE}</p>
      {areas.map((a) => (
        <section key={a.key} className="reveal card avoid-break p-5">
          <h3 className="h3">{a.title}: <span className={VERDICT[a.verdict]}>{a.verdict}</span></h3>
          <p className="mt-1 text-sm text-muted">Covers {a.covers}. Houses {a.houses.join(', ')}; karakas {a.karakas.map((k) => `${PLANET_NAMES[k.id].split(' ')[0]} (${k.strength.toLowerCase()})`).join(', ')}.</p>
          <div className="table-wrap mt-3"><table className="data"><thead><tr><th>House</th><th>Lord</th><th>Placed</th><th>Occupants</th></tr></thead>
            <tbody>{a.lords.map((l, i) => <tr key={l.house}><td className="font-bold">{l.house}</td><td>{PLANET_NAMES[l.lord].split(' ')[0]}</td><td>House {l.at}, {SIGNS[l.sign]}{l.dignity !== '—' ? ` (${l.dignity})` : ''}</td><td>{a.occupants[i].planets.map((x) => PLANET_NAMES[x].split(' ')[0]).join(', ') || 'None'}</td></tr>)}</tbody></table></div>
          <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
            <div><b className="text-good">Positive possibilities</b><ul className="list-disc pl-5 text-muted">{a.positives.length ? a.positives.map((x) => <li key={x}>{x}</li>) : <li>No special support found</li>}</ul></div>
            <div><b className="text-bad">Potential challenges</b><ul className="list-disc pl-5 text-muted">{a.challenges.length ? a.challenges.map((x) => <li key={x}>{x}</li>) : <li>None found</li>}</ul></div>
          </div>
          <ul className="mt-3 space-y-1 text-sm"><li><b>Dasha:</b> {a.dasha}</li><li><b>Transit:</b> {a.transit}</li>{a.vargaNote && <li><b>Divisional chart:</b> {a.vargaNote}</li>}<li><b>Guidance:</b> {a.guidance}</li><li><b>Remedy:</b> {a.remedy}</li></ul>
          <AreaPeriods p={p} areaKey={a.key} />
        </section>
      ))}
    </div>
  );
}

export function Outlook({ p, now }: P) {
  const o = useMemo(() => outlook(p.chart, now), [p.chart, now]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{NOTE}</p>
      <section className="reveal card avoid-break p-5"><h3 className="h3">{t('Running now')}</h3><p className="mt-1 text-sm">{o.running}</p></section>
      {o.windows.map((w) => (
        <section key={w.label} className="reveal card avoid-break p-5">
          <h3 className="h3">{w.label}</h3><p className="mt-1 text-sm text-muted">{w.summary}</p>
          {w.events.length > 0 && <div className="table-wrap mt-3"><table className="data"><thead><tr><th>Date</th><th>Change</th><th>What it means</th></tr></thead>
            <tbody>{w.events.map((e) => <tr key={e.title + e.at.getTime()}><td className="nums whitespace-nowrap">{date(e.at)}</td><td><b>{e.title}</b><span className={`block text-xs font-bold ${TONE[e.tone]}`}>{TONE_LABEL[e.tone]}</span></td><td>{e.text}</td></tr>)}</tbody></table></div>}
        </section>
      ))}
      <Reminders events={o.events} now={now} />
    </div>
  );
}
