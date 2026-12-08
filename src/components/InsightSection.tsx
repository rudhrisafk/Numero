import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatDegree } from '../engine/astroEngine';
import { PLANET_NAMES, SIGNS } from '../engine/ashtakootData';
import { dashaAt } from '../engine/dasha';
import { crossHarmony, manglik, manglikPair, seventhHouse } from '../engine/dosha';
import { guidance, openDosha, type Person, type Result } from '../report';

const name = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];
const date = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

function Flag({ good, children }: { good: boolean; children: React.ReactNode }) {
  const Icon = good ? CheckCircle2 : AlertTriangle;
  return <p className="flex gap-2 text-sm leading-relaxed"><Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${good ? 'text-good' : 'text-saffron'}`} /><span>{children}</span></p>;
}

function ManglikCard({ person, who }: { person: Person; who: string }) {
  const m = manglik(person.chart);
  const mars = person.chart.planets.Ma;
  return (
    <article className="reveal spot card avoid-break space-y-3 p-4">
      <h4 className="h3">{person.input.name} <span className="text-sm text-muted">({who})</span></h4>
      <p className={`font-semibold ${m.effective ? 'text-saffron' : 'text-good'}`}>{m.level}{m.level !== 'Non-Manglik' && !m.effective && ' · cancelled'}</p>
      <p className="nums text-sm text-muted">Mars in {SIGNS[mars.sign]} {formatDegree(mars.degree)}</p>
      <table className="data">
        <thead><tr><th>Counted from</th><th>Mars house</th><th>Dosha house?</th></tr></thead>
        <tbody>{m.refs.map((r) => <tr key={r.from}><td>{r.from}{r.from === 'Lagna' && person.input.unknownTime ? ' (uncertain)' : ''}</td><td className="nums">{r.house}</td><td>{r.active ? 'Yes' : 'No'}</td></tr>)}</tbody>
      </table>
      {m.level !== 'Non-Manglik' && (m.cancellations.length
        ? m.cancellations.map((c) => <Flag key={c} good>Cancellation: {c}</Flag>)
        : <Flag good={false}>No cancellation from own/exalted sign or Jupiter’s conjunction or aspect.</Flag>)}
    </article>
  );
}

function SynergyCard({ person, who, now }: { person: Person; who: string; now: Date }) {
  const h = seventhHouse(person.chart);
  const moon = person.chart.planets.Mo.lon;
  const periods = [['At birth', dashaAt(moon, person.chart.utc, person.chart.utc)], ['Today', dashaAt(moon, person.chart.utc, now)]] as const;
  return (
    <article className="reveal spot card avoid-break space-y-3 p-4">
      <h4 className="h3">{person.input.name} <span className="text-sm text-muted">({who})</span></h4>
      <table className="data">
        <thead><tr><th>Vimshottari</th><th>Maha / Antar</th><th>Antar ends</th></tr></thead>
        <tbody>
          {periods.map(([label, p]) => (
            <tr key={label}><td>{label}</td><td>{p ? `${name(p.maha)} / ${name(p.antar)}` : '—'}</td><td className="nums">{p ? date(p.antarEnd) : '—'}</td></tr>
          ))}
        </tbody>
      </table>
      {periods[1][1] && <p className="nums text-xs text-muted">{name(periods[1][1].maha)} Mahadasha: {date(periods[1][1].mahaStart)} to {date(periods[1][1].mahaEnd)}</p>}
      <p className="text-sm">7th house <strong>{SIGNS[h.sign]}</strong>, lord <strong>{name(h.lord)}</strong> in house {h.lordHouse}. Occupants: {h.occupants.map(name).join(', ') || 'none'}. Assessment: <strong className={h.rating === 'Needs care' ? 'text-saffron' : 'text-good'}>{h.rating}</strong>{person.input.unknownTime && ' (uncertain without birth time)'}</p>
      {h.supports.map((s) => <Flag key={s} good>{s}</Flag>)}
      {h.cautions.map((s) => <Flag key={s} good={false}>{s}</Flag>)}
    </article>
  );
}

export default function InsightSection({ result }: { result: Result }) {
  const { a, b, match, now } = result;
  const pair = manglikPair(manglik(a.chart), manglik(b.chart));
  const koota = (key: string) => match.kootas.find((k) => k.key === key)!;
  const status = { none: 'No dosha', cancelled: 'Dosha with exception', active: 'Dosha active' };

  return (
    <div className="space-y-6">
      <h2 className="h2">Dosha &amp; relationship insights</h2>

      <section className="space-y-3">
        <h3 className="h3">Manglik (Kuja) Dosha</h3>
        <div className="card p-4"><Flag good={pair.tone === 'good'}>{pair.verdict}</Flag>
          <p className="mt-2 text-xs leading-relaxed text-muted">Mars in house 1, 2, 4, 7, 8 or 12 from Lagna, Moon or Venus counts. High: two or more references, or house 7 or 8 from Lagna. Anshik: one reference. Cancellations checked: Mars in own or exalted sign, Jupiter conjunct or aspecting Mars, and both partners being Manglik. Traditions differ on these rules.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2"><ManglikCard person={a} who="A" /><ManglikCard person={b} who="B" /></div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {(['bhakoot', 'nadi'] as const).map((key) => {
          const k = koota(key), state = openDosha(result, key);
          return (
            <article key={key} className="reveal spot card avoid-break space-y-2 p-4">
              <h3 className="h3">{k.name}: <span className={state === 'active' ? 'text-saffron' : 'text-good'}>{status[state]}</span></h3>
              <p className="text-sm text-muted">{k.why}</p>
              {k.note && <p className="text-sm text-saffron">{k.note}</p>}
            </article>
          );
        })}
      </section>

      <section className="reveal spot card avoid-break space-y-3 p-4">
        <h3 className="h3">Mental &amp; emotional compatibility</h3>
        {['maitri', 'gana', 'yoni', 'tara'].map((key) => { const k = koota(key); return <Flag key={key} good={k.score >= k.max / 2}><strong>{k.name} {k.score}/{k.max}.</strong> {k.why}</Flag>; })}
        {([['Moon (emotions)', 'Mo'], ['Venus (affection)', 'Ve'], ['Jupiter (values)', 'Ju']] as const).map(([label, id]) => {
          const h = crossHarmony(a.chart.planets[id].sign, b.chart.planets[id].sign);
          return <Flag key={id} good={h.good}><strong>{label}:</strong> {SIGNS[a.chart.planets[id].sign]} and {SIGNS[b.chart.planets[id].sign]} form a {h.axis} relationship: {h.text}.</Flag>;
        })}
      </section>

      <section className="space-y-3">
        <h3 className="h3">Dasha &amp; 7th house</h3>
        <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2"><SynergyCard person={a} who="A" now={now} /><SynergyCard person={b} who="B" now={now} /></div>
      </section>

      <section className="reveal spot card avoid-break p-4">
        <h3 className="h3">Practical relationship guidance</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed">{guidance(result).map((g) => <li key={g}>{g}</li>)}</ul>
      </section>
    </div>
  );
}
