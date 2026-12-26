import { useMemo, useState } from 'react';
import { t } from '../i18n';
import { NAKSHATRAS, PLANET_NAMES, SIGNS } from '../engine/ashtakootData';
import { formatDegree } from '../engine/astroEngine';
import {
  EVENTS, findMuhurat, fmtDayTime, fmtTime, gochar, localDateOf, offsetOn, panchangFor, varshaphal, vratDates, type EventKind, type LocalDate,
} from '../engine/panchang';
import type { Person } from '../report';

interface P { p: Person; now: Date }
const NOTE = 'Gochar and panchang are classical rule-based readings (transits counted from your birth Moon). They describe tendencies for the day, not guaranteed events.';
const short = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];
const iso = (d: LocalDate) => `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`;
const parse = (s: string): LocalDate | null => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };
const coords = (p: Person) => ({ lat: Number(p.input.lat) || 28.6139, lon: Number(p.input.lon) || 77.209 });
const VCLS = { Favourable: 'text-good', Mixed: 'text-saffron', 'Needs care': 'text-bad' } as const;

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-3 border-b border-hair py-2 text-sm"><span className="text-muted">{k}</span><span className="nums text-right font-semibold">{v}</span></div>;
}

export function Today({ p, now }: P) {
  const { lat, lon } = coords(p);
  const off0 = offsetOn(p.input, now.getFullYear(), now.getMonth() + 1, now.getDate());
  const today = localDateOf(now, off0);
  const [day, setDay] = useState<LocalDate>(today);
  const off = offsetOn(p.input, day.y, day.m, day.d);
  const pan = useMemo(() => panchangFor(day, lat, lon, off), [day, lat, lon, off]);
  const g = useMemo(() => gochar(p.chart.planets.Mo.sign, p.chart.planets.Mo.nakshatra, new Date((pan.sunrise.getTime() + pan.sunset.getTime()) / 2)), [pan, p.chart]);
  const w = (x: { start: Date; end: Date }) => `${fmtTime(x.start, off)} to ${fmtTime(x.end, off)}`;
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <label className="block text-sm font-bold" htmlFor="today-date">{t('Date')}</label>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input id="today-date" type="date" value={iso(day)} onChange={(e) => { const d = parse(e.target.value); if (d) setDay(d); }} className="field nums !w-auto" />
          <button className="btn !w-auto" onClick={() => setDay(today)}>Today</button>
        </div>
        <p className="mt-2 text-xs text-muted">Place: {p.input.place || 'birth place'} ({lat.toFixed(2)}, {lon.toFixed(2)}). Sunrise and sunset are for this place.{!pan.sunriseExact && ' Sunrise could not be computed here, 6:00 and 18:00 are assumed.'}</p>
      </div>

      <section className="card p-5">
        <h3 className="h3">Your day: <span className={VCLS[g.verdict]}>{g.verdict}</span> <span className="nums text-sm text-muted">({g.score}/100)</span></h3>
        <p className="mt-2 text-sm">{g.summary}</p>
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          <div><b className="text-good">{t('Supportive areas')}</b><ul className="list-disc pl-5 text-muted">{g.supports.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div><b className="text-bad">{t('Go carefully with')}</b><ul className="list-disc pl-5 text-muted">{g.cautions.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
        <p className="mt-3 text-xs text-muted">{NOTE}</p>
      </section>

      <section className="card p-5">
        <h3 className="h3">Panchang, {pan.vara} {day.d}/{day.m}/{day.y}</h3>
        <div className="mt-2 grid gap-x-6 md:grid-cols-2">
          <Row k="Tithi" v={`${pan.tithi.paksha} ${pan.tithi.name} till ${fmtDayTime(pan.tithi.end, off)}`} />
          <Row k="Nakshatra" v={`${pan.nakshatra.name} pada ${pan.nakshatra.pada} till ${fmtDayTime(pan.nakshatra.end, off)}`} />
          <Row k="Yoga" v={`${pan.yoga.name} till ${fmtDayTime(pan.yoga.end, off)}`} />
          <Row k="Karana" v={`${pan.karana.name} till ${fmtDayTime(pan.karana.end, off)}`} />
          <Row k="Moon sign" v={SIGNS[pan.moonSign]} />
          <Row k="Sun sign" v={SIGNS[pan.sunSign]} />
          <Row k="Sunrise" v={fmtTime(pan.sunrise, off)} />
          <Row k="Sunset" v={fmtTime(pan.sunset, off)} />
          <Row k="Rahu kaal" v={w(pan.rahu)} />
          <Row k="Yamaganda" v={w(pan.yamaganda)} />
          <Row k="Gulika kaal" v={w(pan.gulika)} />
          <Row k="Abhijit muhurat" v={pan.vara === 'Wednesday' ? `${w(pan.abhijit)} (usually not used on Wednesday)` : w(pan.abhijit)} />
        </div>
        <p className="mt-3 text-xs text-muted">Values are taken at sunrise, with end times computed from the Moon and Sun. Local customs differ (some traditions count the day from sunrise to sunrise), so confirm important dates with your local panchang.</p>
      </section>

      <section className="card p-5">
        <h3 className="h3">Gochar from your Moon ({SIGNS[p.chart.planets.Mo.sign]})</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {g.rows.map((r) => <li key={r.id} className="flex gap-2"><span className={`mt-0.5 inline-block size-2 shrink-0 rounded-full ${r.good ? 'bg-good' : 'bg-bad'}`} aria-hidden /><span><span className="sr-only">{r.good ? 'Supportive: ' : 'Less supportive: '}</span>{r.line}</span></li>)}
        </ul>
        <p className="mt-3 text-sm text-muted">Tara today: {g.tara.name} ({g.tara.good ? 'good' : 'not favourable'}) from birth star {NAKSHATRAS[p.chart.planets.Mo.nakshatra]}.</p>
      </section>
    </div>
  );
}

export function Muhurat({ p, now }: P) {
  const { lat, lon } = coords(p);
  const off0 = offsetOn(p.input, now.getFullYear(), now.getMonth() + 1, now.getDate());
  const today = localDateOf(now, off0);
  const [kind, setKind] = useState<EventKind>('marriage');
  const [from, setFrom] = useState<LocalDate>(today);
  const [span, setSpan] = useState(120);
  const [mine, setMine] = useState(true);
  const list = useMemo(() => findMuhurat(kind, from, span, lat, lon, (d) => offsetOn(p.input, d.y, d.m, d.d),
    mine ? { moonSign: p.chart.planets.Mo.sign, moonNak: p.chart.planets.Mo.nakshatra } : undefined).sort((a, b) => b.score - a.score).slice(0, 12).sort((a, b) => iso(a.date).localeCompare(iso(b.date))), [kind, from, span, mine, lat, lon, p]);
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div role="group" aria-label="Event" className="flex flex-wrap gap-2">
          {EVENTS.map((e) => <button key={e.id} aria-pressed={kind === e.id} onClick={() => setKind(e.id)} className={`min-h-11 rounded-full border px-4 text-sm font-bold ${kind === e.id ? 'border-gold bg-gold text-void' : 'border-hair bg-surface text-muted'}`}>{e.label}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div><label htmlFor="mu-from" className="block text-sm font-bold">From</label><input id="mu-from" type="date" className="field nums !w-auto" value={iso(from)} onChange={(e) => { const d = parse(e.target.value); if (d) setFrom(d); }} /></div>
          <div><label htmlFor="mu-span" className="block text-sm font-bold">Search</label>
            <select id="mu-span" className="field !w-auto" value={span} onChange={(e) => setSpan(Number(e.target.value))}><option value={60}>60 days</option><option value={120}>120 days</option><option value={240}>240 days</option></select></div>
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Match with my Moon (Chandra and Tara bala)</label>
        </div>
      </div>
      {list.length === 0 ? <p className="card p-5 text-sm text-muted">No strong dates found in this range. Try a longer search or turn off the personal match.</p> : list.map((m) => (
        <section key={iso(m.date)} className="card avoid-break p-5">
          <h3 className="h3">{m.pan.vara}, {m.date.d}/{m.date.m}/{m.date.y} <span className={`text-sm ${m.rating === 'Excellent' ? 'text-good' : 'text-saffron'}`}>{m.rating}</span></h3>
          <p className="nums mt-1 text-sm text-muted">{m.pan.tithi.paksha} {m.pan.tithi.name} · {m.pan.nakshatra.name} · {m.pan.yoga.name}</p>
          <ul className="mt-2 list-disc pl-5 text-sm">{m.good.map((x) => <li key={x}>{x}</li>)}</ul>
          {m.bad.length > 0 && <ul className="list-disc pl-5 text-sm text-muted">{m.bad.map((x) => <li key={x}>Note: {x}</li>)}</ul>}
          {m.personal && <p className="mt-1 text-sm text-muted">For you: {m.personal}</p>}
          <p className="mt-1 text-xs text-muted">Avoid Rahu kaal {fmtTime(m.pan.rahu.start, m.pan.offset)} to {fmtTime(m.pan.rahu.end, m.pan.offset)}. Abhijit {fmtTime(m.pan.abhijit.start, m.pan.offset)} to {fmtTime(m.pan.abhijit.end, m.pan.offset)}.</p>
        </section>
      ))}
      <p className="text-xs text-muted">Dates are scored from classical tithi, nakshatra, weekday, yoga and karana rules. Lagna timing, Chaturmas, Pitru Paksha, Adhik Maas, Guru/Shukra asta and local customs are not computed. For marriage and griha pravesh, please confirm the final date with a local pandit.</p>
    </div>
  );
}

export function Varsha({ p, now }: P) {
  const born = p.chart.utc.getUTCFullYear();
  const cur = Math.max(1, now.getFullYear() - born);
  const [age, setAge] = useState(cur);
  const v = useMemo(() => varshaphal(p.chart, p.input, age), [p, age]);
  const rows = Object.values(v.chart.planets);
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <label htmlFor="va-age" className="block text-sm font-bold">Age (completed years)</label>
        <div className="mt-2 flex items-center gap-2">
          <button className="btn !w-auto min-w-11" aria-label="Previous year" onClick={() => setAge((a) => Math.max(1, a - 1))}>-</button>
          <input id="va-age" type="number" min={1} max={100} className="field nums !w-24" value={age} onChange={(e) => setAge(Math.min(100, Math.max(1, Number(e.target.value) || 1)))} />
          <button className="btn !w-auto min-w-11" aria-label="Next year" onClick={() => setAge((a) => Math.min(100, a + 1))}>+</button>
        </div>
        <p className="mt-3 text-sm">Solar return: <b className="nums">{fmtDayTime(v.returnAt, v.offset)} {new Date(v.returnAt.getTime() + v.offset * 3600000).getUTCFullYear()}</b> ({v.weekday}). Year chart Lagna: <b>{SIGNS[v.chart.asc.sign]}</b>.</p>
      </div>
      <section className="card p-5">
        <h3 className="h3">{t('Year reading')}</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{v.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        <p className="mt-3 text-xs text-muted">Simplified Tajaka: Muntha (birth Lagna advanced one sign per year), year Lagna lord, Muntha lord and year Moon are read. The full Panchadhikari, Mudda dasha and Sahams are not included. The return is calculated for the birth place and the sidereal (Lahiri) Sun.</p>
      </section>
      <section className="card p-5">
        <h3 className="h3">Year chart positions</h3>
        <div className="mt-2 grid gap-x-6 md:grid-cols-2">
          <Row k="Lagna" v={`${SIGNS[v.chart.asc.sign]} ${formatDegree(v.chart.asc.degree)}`} />
          {rows.map((r) => <Row key={r.id} k={short(r.id as keyof typeof PLANET_NAMES)} v={`${SIGNS[r.sign]} ${formatDegree(r.degree)} · house ${r.house}${r.retro && r.id !== 'Ra' && r.id !== 'Ke' ? ' (R)' : ''}`} />)}
        </div>
      </section>
    </div>
  );
}
export function VratDates({ p, now }: P) {
  const { lat, lon } = coords(p);
  const off0 = offsetOn(p.input, now.getFullYear(), now.getMonth() + 1, now.getDate());
  const today = localDateOf(now, off0);
  const [span, setSpan] = useState(60);
  const [only, setOnly] = useState('all');
  const list = useMemo(() => vratDates(today, span, lat, lon, (d) => offsetOn(p.input, d.y, d.m, d.d)), [span, lat, lon, p, today.y, today.m, today.d]);
  const shown = list.filter((v) => only === 'all' || v.name.includes(only));
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-end gap-3 p-5">
        <div><label htmlFor="vr-span" className="block text-sm font-bold">Next</label>
          <select id="vr-span" className="field !w-auto" value={span} onChange={(e) => setSpan(Number(e.target.value))}><option value={30}>30 days</option><option value={60}>60 days</option><option value={120}>120 days</option><option value={365}>1 year</option></select></div>
        <div><label htmlFor="vr-only" className="block text-sm font-bold">Show</label>
          <select id="vr-only" className="field !w-auto" value={only} onChange={(e) => setOnly(e.target.value)}>{['all', 'Ekadashi', 'Purnima', 'Amavasya', 'Pradosh', 'Sankashti', 'Vinayaka', 'Sankranti'].map((x) => <option key={x} value={x}>{x === 'all' ? 'All' : x}</option>)}</select></div>
      </div>
      {shown.length === 0 ? <p className="card p-5 text-sm text-muted">Nothing in this range.</p> : (
        <ul className="space-y-2">{shown.map((v, i) => (
          <li key={`${iso(v.date)}${v.name}${i}`} className="card avoid-break p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2"><b>{v.name}</b><span className="nums text-sm text-muted">{v.vara}, {v.date.d}/{v.date.m}/{v.date.y}{v.at ? `, ${fmtTime(v.at, v.offset)}` : ''}</span></div>
            <p className="mt-1 text-sm text-muted">{v.note}</p>
          </li>))}</ul>
      )}
      <p className="text-xs text-muted">Dates use the tithi at sunrise (Pradosh: at sunset) for {p.input.place || 'your birth place'}. Different traditions and local panchangs can place a vrat one day apart, so confirm important fasts locally. Festivals that depend on the lunar month (Diwali, Holi, Navratri) are not listed.</p>
    </div>
  );
}
