import { useMemo, useState } from 'react';
import KundliChartSVG, { type ChartStyle } from '../components/KundliChartSVG';
import { Segmented } from '../components/ChartSection';
import { dignity, formatDegree, lahiriAyanamsa } from '../engine/astroEngine';
import { NAKSHATRA_GANA, NAKSHATRA_NADI, NAKSHATRA_YONI, NAKSHATRAS, PLANET_IDS, PLANET_NAMES, SIGN_LORDS, SIGN_VARNA, SIGNS, SIGNS_SA, GANAS, NADIS, VARNAS, VASHYAS, YONIS, vashyaOf } from '../engine/ashtakootData';
import { dashaAt, dashaTable, pratyantars } from '../engine/dasha';
import { manglik } from '../engine/dosha';
import { BAV_IDS, VARGAS, ashtakavarga, houses, sadeSati, transits, vargaChart, vargaSign, yogas } from '../engine/janam';
import { ELEMENTS, NAK_DEITY, NAK_LORDS, NAK_SYLLABLES, NAK_SYMBOL, QUALITIES, REMEDY } from '../engine/janamData';
import type { PlanetId } from '../engine/types';
import type { Person } from '../report';

interface P { p: Person; now: Date }
const name = (id: PlanetId) => PLANET_NAMES[id].split(' ')[0];
const date = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const HOUSE_MEANING = ['Self, body, temperament', 'Wealth, speech, family', 'Courage, siblings, effort', 'Home, mother, comfort', 'Children, intellect, merit', 'Debts, enemies, health, service', 'Marriage, partnerships', 'Longevity, transformation, inheritance', 'Fortune, father, dharma', 'Career, status, action', 'Gains, networks, fulfilment', 'Expenses, foreign lands, liberation'];

function Table({ children, label }: { children: React.ReactNode; label: string }) {
  return <div className="reveal card scroll-x avoid-break overflow-x-auto p-1" tabIndex={0} role="region" aria-label={label}>{children}</div>;
}

export function Overview({ p }: P) {
  const { chart, input } = p, moon = chart.planets.Mo, nak = moon.nakshatra, asc = chart.asc;
  const local = new Date(Date.UTC(input.year, input.month - 1, input.day));
  const facts: [string, string][] = [
    ['Lagna (Ascendant)', `${SIGNS[asc.sign]} (${SIGNS_SA[asc.sign]}) ${formatDegree(asc.degree)}`], ['Lagna lord', `${name(SIGN_LORDS[asc.sign])} in house ${chart.planets[SIGN_LORDS[asc.sign]].house}`],
    ['Rashi (Moon sign)', `${SIGNS[moon.sign]} (${SIGNS_SA[moon.sign]})`], ['Rashi lord', name(SIGN_LORDS[moon.sign])],
    ['Janma Nakshatra', `${NAKSHATRAS[nak]}, pada ${moon.pada}`], ['Nakshatra lord', name(NAK_LORDS[nak % 9])],
    ['Nakshatra deity', NAK_DEITY[nak]], ['Nakshatra symbol', NAK_SYMBOL[nak]],
    ['Name syllables for this pada', NAK_SYLLABLES[nak].join(' · ')], ['Weekday of birth', WEEKDAYS[local.getUTCDay()]],
    ['Tithi', chart.panchang.tithi], ['Yoga', chart.panchang.yoga], ['Karana', chart.panchang.karana],
    ['Sun sign (sidereal)', SIGNS[chart.planets.Su.sign]], ['Moon sign element', ELEMENTS[moon.sign % 4]], ['Moon sign quality', QUALITIES[moon.sign % 3]],
    ['Varna', VARNAS[SIGN_VARNA[moon.sign]]], ['Vashya', VASHYAS[vashyaOf(moon.sign, moon.degree)]], ['Yoni', YONIS[NAKSHATRA_YONI[nak]]],
    ['Gana', GANAS[NAKSHATRA_GANA[nak]]], ['Nadi', NADIS[NAKSHATRA_NADI[nak]]], ['Manglik', manglik(chart).level],
    ['Ayanamsa (Lahiri)', formatDegree(lahiriAyanamsa(chart.utc))], ['Julian day', chart.julianDay.toFixed(5)],
  ];
  return (
    <section className="reveal card avoid-break p-5">
      <h3 className="h3">Birth summary for {input.name}</h3>
      <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {facts.map(([k, v]) => <div key={k} className="border-b border-hair pb-2"><dt className="text-xs font-bold text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      <p className="mt-3 text-xs text-muted">Whole-sign houses, Lahiri ayanamsa, mean lunar node. Tithi, Yoga and Karana are from the birth moment; Vara is the calendar weekday, not sunrise based.</p>
    </section>
  );
}

export function Planets({ p, print }: P & { print?: boolean }) {
  const { chart } = p;
  const rows = [chart.asc, ...PLANET_IDS.map((id) => chart.planets[id])];
  const d9 = vargaChart(chart, 9);
  return (
    <Table label="Planetary positions">
      <table className="data">
        <thead><tr><th>Point</th><th>Sign</th><th>Degree</th><th>Nakshatra · pada</th><th>Star lord</th><th>House</th><th>Status</th><th>D9 sign</th></tr></thead>
        <tbody>
          {rows.map((x) => {
            const n9 = x.id === 'Asc' ? d9.asc.sign : d9.planets[x.id as PlanetId].sign;
            const status = [x.id === 'Asc' ? '' : dignity(x), x.retro ? 'Retrograde' : '', n9 === x.sign ? 'Vargottama' : '', x.overridden ? 'Manual' : ''].filter((v) => v && v !== '—').join(', ') || '—';
            return <tr key={x.id}><td className="font-bold">{x.id === 'Asc' ? 'Lagna' : PLANET_NAMES[x.id as PlanetId]}</td><td>{SIGNS[x.sign]}</td><td className="nums">{formatDegree(x.degree)}</td><td>{NAKSHATRAS[x.nakshatra]} · {x.pada}</td><td>{name(NAK_LORDS[x.nakshatra % 9])}</td><td className="nums">{x.house}</td><td>{status}</td><td>{SIGNS[n9]}</td></tr>;
          })}
        </tbody>
      </table>
      {!print && <p className="px-3 py-2 text-xs text-muted">Vargottama means the same sign in D1 and D9, traditionally a strengthening.</p>}
    </Table>
  );
}

export function Charts({ p }: P) {
  const [style, setStyle] = useState<ChartStyle>('north');
  const [varga, setVarga] = useState(9);
  const meta = VARGAS.find((v) => v.n === varga)!;
  const chart = useMemo(() => vargaChart(p.chart, varga), [p.chart, varga]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <label className="label" htmlFor="varga">Divisional chart</label>
          <select id="varga" className="field !w-auto min-w-64" value={varga} onChange={(e) => setVarga(+e.target.value)}>
            {VARGAS.map((v) => <option key={v.n} value={v.n}>{v.name} · {v.area}</option>)}
          </select>
        </div>
        <Segmented label="Chart style" value={style} onChange={setStyle} options={[['north', 'North Indian'], ['south', 'South Indian']]} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <figure className="reveal spot card avoid-break m-0 p-4"><figcaption className="mb-3 font-bold">D1 Rashi · {p.input.name}</figcaption><KundliChartSVG key={`1${style}`} chart={p.chart} style={style} title="D1 Rashi" /></figure>
        <figure className="reveal spot card avoid-break m-0 p-4"><figcaption className="mb-3 font-bold">{meta.name} · {meta.area}</figcaption><KundliChartSVG key={`${varga}${style}`} chart={chart} style={style} title={meta.name} /></figure>
      </div>
      <p className="text-xs text-muted">Divisional charts use the Parashara rules. Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu, Asc Ascendant, (R) retrograde.</p>
      <h3 className="h3">Planetary positions</h3>
      <Planets p={p} now={p.chart.utc} />
    </div>
  );
}

export function Dasha({ p, now, print }: P & { print?: boolean }) {
  const { chart } = p;
  const table = useMemo(() => dashaTable(chart.planets.Mo.lon, chart.utc), [chart]);
  const cur = dashaAt(chart.planets.Mo.lon, chart.utc, now);
  const curMaha = table.periods.find((m) => m.start <= now && now < m.end);
  const curAntar = curMaha?.antars.find((a) => a.start <= now && now < a.end);
  const praty = curAntar ? pratyantars(curAntar) : [];
  return (
    <div className="space-y-5">
      <section className="reveal card avoid-break p-5">
        <h3 className="h3">Vimshottari Dasha</h3>
        <p className="mt-1 text-sm text-muted">Born in {name(table.first)} Mahadasha with {table.balanceYears.toFixed(2)} years of balance, from the Moon in {NAKSHATRAS[chart.planets.Mo.nakshatra]}.</p>
        {cur && curAntar && <p className="mt-3 font-bold text-gold">Now: {name(cur.maha)} Mahadasha, {name(cur.antar)} Antardasha (until {date(curAntar.end)}){praty.find((x) => x.start <= now && now < x.end) ? `, ${name(praty.find((x) => x.start <= now && now < x.end)!.lord)} Pratyantar` : ''}</p>}
      </section>
      {table.periods.map((m) => {
        const isCur = m === curMaha;
        const body = (
          <table className="data"><thead><tr><th>Antardasha</th><th>From</th><th>To</th></tr></thead>
            <tbody>{m.antars.map((a) => <tr key={a.lord} className={a === curAntar ? 'bg-raised font-bold' : ''}><td>{name(m.lord)} / {name(a.lord)}</td><td className="nums">{date(a.start)}</td><td className="nums">{date(a.end)}</td></tr>)}</tbody></table>
        );
        return print ? (
          <div key={m.lord} className="avoid-break"><p className="mt-2 font-bold">{name(m.lord)} Mahadasha · {m.years} years · {date(m.start)} to {date(m.end)}</p>{isCur && body}</div>
        ) : (
          <details key={m.lord} open={isCur} className="reveal card avoid-break p-2">
            <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 px-3 font-bold"><span>{name(m.lord)} Mahadasha {isCur && <span className="text-xs text-gold">running now</span>}</span><span className="nums text-sm font-semibold text-muted">{m.years} yrs · {date(m.start)} to {date(m.end)}</span></summary>
            <div className="scroll-x overflow-x-auto">{body}</div>
          </details>
        );
      })}
    </div>
  );
}

export function Houses({ p }: P) {
  const rows = houses(p.chart);
  return (
    <Table label="Bhava table">
      <table className="data">
        <thead><tr><th>House</th><th>Sign</th><th>Lord, placed in</th><th>Planets in house</th><th>Aspected by</th><th>Signifies</th></tr></thead>
        <tbody>{rows.map((h) => (
          <tr key={h.house}><td className="nums font-bold">{h.house}</td><td>{SIGNS[h.sign]}</td><td>{name(h.lord)} in {h.lordHouse}</td><td>{h.occupants.map(name).join(', ') || '—'}</td><td>{h.aspects.map(name).join(', ') || '—'}</td><td>{HOUSE_MEANING[h.house - 1]}</td></tr>
        ))}</tbody>
      </table>
      <p className="px-3 py-2 text-xs text-muted">Aspects: all planets aspect the 7th. Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th. Rahu and Ketu are shown with the 7th only; some traditions add more.</p>
    </Table>
  );
}

export function Yogas({ p }: P) {
  const list = yogas(p.chart), m = manglik(p.chart);
  const good = list.filter((y) => y.kind === 'yoga'), bad = list.filter((y) => y.kind === 'dosha');
  const card = (y: (typeof list)[number]) => (
    <article key={y.name + y.why} className="reveal spot card avoid-break p-4">
      <h4 className={`font-bold ${y.kind === 'yoga' ? 'text-good' : 'text-saffron'}`}>{y.name}</h4>
      <p className="mt-1 text-sm">{y.why}</p><p className="mt-1 text-sm text-muted">{y.meaning}</p>
    </article>
  );
  return (
    <div className="space-y-5">
      <section className="reveal card avoid-break p-5"><h3 className="h3">Manglik: {m.level}</h3>{m.cancellations.length ? m.cancellations.map((c) => <p key={c} className="mt-1 text-sm">{c}</p>) : <p className="mt-1 text-sm text-muted">No cancellation found.</p>}</section>
      <h3 className="h3">Yogas found ({good.length})</h3>
      <div className="grid gap-3 md:grid-cols-2">{good.length ? good.map(card) : <p className="text-sm text-muted">None of the combinations checked are present.</p>}</div>
      <h3 className="h3">Doshas found ({bad.length})</h3>
      <div className="grid gap-3 md:grid-cols-2">{bad.length ? bad.map(card) : <p className="text-sm text-muted">None of the doshas checked are present.</p>}</div>
      <p className="text-xs text-muted">Only classical definitions are tested: Gaja Kesari, Budhaditya, Chandra-Mangal, Pancha Mahapurusha, Sunapha, Anapha, Dhurdhura, Kemadruma, Amala, Yogakaraka, Raja, Dhana, Vipareeta Raja, Neecha Bhanga, Guru Chandal, Grahan, Angarak, Shrapit and Kaal Sarp. Schools differ on conditions and effects, so read these as pointers.</p>
    </div>
  );
}

export function Ashtakavarga({ p }: P) {
  const { bav, sav } = useMemo(() => ashtakavarga(p.chart), [p.chart]);
  const tone = (v: number, top: number) => ({ background: `color-mix(in srgb, var(--color-gold) ${Math.round((v / top) * 38)}%, transparent)` });
  return (
    <div className="space-y-5">
      <Table label="Sarvashtakavarga">
        <h3 className="h3 px-3 pt-3">Sarvashtakavarga (SAV)</h3>
        <table className="data">
          <thead><tr><th>Sign</th>{SIGNS.map((s, i) => <th key={s} className="nums text-center" title={s}>{s.slice(0, 3)}<span className="block text-[10px] font-normal">H{((i - p.chart.asc.sign + 12) % 12) + 1}</span></th>)}<th>Total</th></tr></thead>
          <tbody>
            <tr><td className="font-bold">SAV points</td>{sav.map((v, i) => <td key={i} className="nums text-center font-bold" style={tone(v, 40)}>{v}</td>)}<td className="nums font-bold">{sav.reduce((a, b) => a + b, 0)}</td></tr>
            {BAV_IDS.map((id) => <tr key={id}><td>{name(id)} (BAV)</td>{bav[id].map((v, i) => <td key={i} className="nums text-center" style={tone(v, 8)}>{v}</td>)}<td className="nums">{bav[id].reduce((a, b) => a + b, 0)}</td></tr>)}
          </tbody>
        </table>
        <p className="px-3 py-2 text-xs text-muted">H1 to H12 are houses from the Lagna. The average SAV is about 28 per sign; signs above that are traditionally supportive for what their house signifies, and signs below it need more effort.</p>
      </Table>
    </div>
  );
}

export function Transits({ p, now: initial }: P) {
  const [day, setDay] = useState(() => initial.toISOString().slice(0, 10));
  const at = useMemo(() => { const d = new Date(`${day}T12:00:00Z`); return Number.isNaN(d.getTime()) ? initial : d; }, [day, initial]);
  const rows = useMemo(() => transits(p.chart, at), [p.chart, at]);
  const sati = sadeSati(p.chart, rows.find((r) => r.id === 'Sa')!.sign);
  return (
    <div className="space-y-5">
      <div className="no-print"><label className="label" htmlFor="tdate">Transit date</label><input id="tdate" type="date" className="field !w-auto" value={day} min="1900-01-01" max="2100-12-31" onChange={(e) => setDay(e.target.value)} /></div>
      <section className={`reveal card avoid-break p-5 ${sati.phase === 'none' ? '' : 'border-saffron'}`}><h3 className="h3">Sade Sati and Dhaiya</h3><p className="mt-1">{sati.text}</p></section>
      <Table label="Transit positions">
        <table className="data">
          <thead><tr><th>Graha</th><th>Sign</th><th>Degree</th><th>From Moon</th><th>From Lagna</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}><td className="font-bold">{PLANET_NAMES[r.id]}{r.retro && r.id !== 'Ra' && r.id !== 'Ke' ? ' (R)' : ''}</td><td>{SIGNS[r.sign]}</td><td className="nums">{formatDegree(r.degree)}</td><td className="nums">{r.fromMoon}</td><td className="nums">{r.fromLagna}</td></tr>)}</tbody>
        </table>
        <p className="px-3 py-2 text-xs text-muted">Positions for 12:00 UTC on the chosen date, sidereal (Lahiri). Houses are counted from the natal Moon and Lagna.</p>
      </Table>
    </div>
  );
}

export function Remedies({ p, now }: P) {
  const { chart } = p;
  const cur = dashaAt(chart.planets.Mo.lon, chart.utc, now);
  const rows: [string, PlanetId][] = [['Lagna lord', SIGN_LORDS[chart.asc.sign]], ['Moon sign lord', SIGN_LORDS[chart.planets.Mo.sign]]];
  if (cur) rows.push(['Running Mahadasha lord', cur.maha], ['Running Antardasha lord', cur.antar]);
  const seen = new Set<string>();
  return (
    <Table label="Traditional remedies">
      <table className="data">
        <thead><tr><th>For</th><th>Graha</th><th>Gemstone</th><th>Day</th><th>Colour</th><th>Beej mantra</th></tr></thead>
        <tbody>{rows.filter(([k, id]) => !seen.has(k + id) && seen.add(k + id)).map(([k, id]) => <tr key={k}><td className="font-bold">{k}</td><td>{name(id)}</td><td>{REMEDY[id].gem}</td><td>{REMEDY[id].day}</td><td>{REMEDY[id].colour}</td><td>{REMEDY[id].mantra}</td></tr>)}</tbody>
      </table>
      <p className="px-3 py-2 text-xs text-muted">Traditional associations only. A gemstone should be chosen with a qualified astrologer after looking at the whole chart, since the same planet can help one house and hurt another. None of this replaces medical or financial advice.</p>
    </Table>
  );
}

export { vargaSign };
