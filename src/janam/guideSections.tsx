import { useMemo } from 'react';
import { PLANET_NAMES, SIGNS, NAKSHATRAS } from '../engine/ashtakootData';
import { formatDegree } from '../engine/astroEngine';
import { gemGuide, kpLords } from '../engine/kp';
import { lalKitab } from '../engine/lalkitab';
import type { Person } from '../report';

interface P { p: Person; now: Date }
const nm = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];
const TONE = { 'Life stone': 'text-good', Supportive: 'text-good', Optional: 'text-saffron', Avoid: 'text-bad' } as const;

export function Gems({ p }: P) {
  const g = useMemo(() => gemGuide(p.chart), [p.chart]);
  return (
    <div className="space-y-4">
      {g.rows.map((r) => (
        <section key={r.id} className="reveal card avoid-break p-5">
          <h3 className="h3">{nm(r.id)}: {r.gem} <span className={`text-sm ${TONE[r.verdict]}`}>{r.verdict}</span></h3>
          <p className="mt-1 text-sm">{r.why}</p>
          {r.verdict !== 'Avoid' ? (
            <p className="mt-2 text-sm text-muted">Cheaper alternative (uparatna): {r.upratna}.{r.metal && ` Commonly set in ${r.metal.toLowerCase()}, worn on the ${r.finger.toLowerCase()}.`} Start on a {r.day}.</p>
          ) : <p className="mt-2 text-sm text-muted">{r.caution}</p>}
        </section>
      ))}
      {g.clashes.length > 0 && <section className="card p-5"><h3 className="h3">Combination cautions</h3><ul className="mt-2 list-disc pl-5 text-sm">{g.clashes.map((c) => <li key={c}>{c}</li>)}</ul></section>}
      <p className="text-xs text-muted">This is a traditional house-lord guide, not a prescription. A real gemstone must be natural, untreated and suited to your whole chart and current dasha, so check with a qualified astrologer before buying. Gemstones do not replace medical, legal or financial decisions.</p>
    </div>
  );
}

export function KP({ p }: P) {
  const { chart } = p;
  const rows = useMemo(() => [['Lagna', chart.asc.lon] as [string, number], ...Object.values(chart.planets).map((x) => [nm(x.id as keyof typeof PLANET_NAMES), x.lon] as [string, number])]
    .map(([n, lon]) => ({ n, lon, ...kpLords(lon) })), [chart]);
  return (
    <div className="space-y-4">
      <div className="reveal card scroll-x avoid-break overflow-x-auto p-1" tabIndex={0} role="region" aria-label="KP sub lords">
        <table className="data">
          <thead><tr><th>Point</th><th>Position</th><th>Nakshatra</th><th>Sign lord</th><th>Star lord</th><th>Sub lord</th><th>Sub-sub</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.n}><td className="font-bold">{r.n}</td><td className="nums">{SIGNS[Math.floor(r.lon / 30)]} {formatDegree(r.lon % 30)}</td><td>{NAKSHATRAS[Math.floor(r.lon / (360 / 27))]}</td>
              <td>{nm(r.sign)}</td><td>{nm(r.star)}</td><td className="font-bold">{nm(r.sub)}</td><td>{nm(r.subsub)}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <p className="text-xs text-muted">The sub lord splits each nakshatra in Vimshottari proportions. KP practitioners normally use the Krishnamurti ayanamsa (about 6 arc-minutes from Lahiri) and Placidus cusps, while this app uses Lahiri and whole-sign houses, so a point near a sub boundary can differ from a KP software. Cuspal sub-lord judgement is not included.</p>
    </div>
  );
}

export function LalKitab({ p }: P) {
  const rows = useMemo(() => lalKitab(p.chart), [p.chart]);
  return (
    <div className="space-y-4">
      <div className="reveal card scroll-x avoid-break overflow-x-auto p-1" tabIndex={0} role="region" aria-label="Lal Kitab placements">
        <table className="data">
          <thead><tr><th>Graha</th><th>House</th><th>House owner (Malik)</th><th>Status</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}><td className="font-bold">{nm(r.id)}</td><td className="nums">{r.house}</td><td>{r.malik.map(nm).join(', ')}{r.own ? ' (itself)' : ''}</td><td>{r.status.join('; ')}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="text-xs text-muted">Only the fixed rules are shown: house owners, each planet’s permanent house (Pakka ghar) and its exalted and debilitated houses, taken from a published Lal Kitab lesson (onlinejyotish.com, Lesson 1). Houses are counted from your Lagna as in the rest of this app. Where that source lists a house as both Pakka ghar and debilitated (Rahu 12, Ketu 6), both are shown. Lal Kitab’s planet-in-house predictions, sleeping planets, debts (rin) and remedies (upay) are not included because no complete verified source was found, so nothing is invented. Consult a Lal Kitab specialist for those.</p>
    </div>
  );
}
