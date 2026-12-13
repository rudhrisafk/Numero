import { useState } from 'react';
import KundliChartSVG, { type ChartStyle } from './KundliChartSVG';
import { dignity, formatDegree, formatOffset } from '../engine/astroEngine';
import { NAKSHATRAS, PLANET_IDS, PLANET_NAMES, SIGNS, SIGNS_SA } from '../engine/ashtakootData';
import { vargaChart } from '../engine/janam';
import type { Person, Result } from '../report';

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="no-print inline-flex rounded-full border border-hair p-1">
      {options.map(([v, text]) => (
        <button key={v} aria-pressed={value === v} onClick={() => onChange(v)} className={`min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors ${value === v ? 'bg-gold text-void' : 'text-muted hover:text-ink'}`}>{text}</button>
      ))}
    </div>
  );
}

function PositionTable({ person }: { person: Person }) {
  const { chart } = person;
  const points = [chart.asc, ...PLANET_IDS.map((id) => chart.planets[id])];
  return (
    <div className="card scroll-x overflow-x-auto" tabIndex={0} role="region" aria-label={`Planetary positions for ${person.input.name}`}>
      <table className="data md:min-w-[640px] print:min-w-0">
        <thead><tr><th>Planet</th><th>Sign</th><th>Degree</th><th>Nakshatra &amp; Pada</th><th>House</th><th>Dignity / Status</th></tr></thead>
        <tbody>
          {points.map((p) => {
            const status = p.id === 'Asc' ? [] : [dignity(p), p.retro ? 'Retrograde' : ''].filter((s) => s && s !== '—');
            if (p.overridden) status.push('Manual');
            return (
              <tr key={p.id}>
                <td className="font-semibold">{p.id === 'Asc' ? 'Ascendant (Lagna)' : PLANET_NAMES[p.id]}</td>
                <td>{SIGNS[p.sign]} <span className="text-muted">({SIGNS_SA[p.sign]})</span></td>
                <td className="nums">{formatDegree(p.degree)}</td>
                <td>{NAKSHATRAS[p.nakshatra]} <span className="nums">· {p.pada}</span></td>
                <td className="nums">{p.house}</td>
                <td>{status.join(', ') || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function ChartSection({ result }: { result: Result }) {
  const [style, setStyle] = useState<ChartStyle>('north');
  const [who, setWho] = useState<'a' | 'b'>('a');
  const people = [['a', 'A', result.a], ['b', 'B', result.b]] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="h2">Kundli charts</h2>
        <Segmented label="Chart style" value={style} onChange={setStyle} options={[['north', 'North Indian'], ['south', 'South Indian']]} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2">
        {people.map(([key, letter, p]) => (
          <figure key={key} className="reveal spot card avoid-break m-0 p-4">
            <figcaption className="mb-3"><span className="h3">{p.input.name}</span><span className="block text-xs text-muted">Partner {letter} · {style === 'north' ? 'North Indian (houses fixed)' : 'South Indian (signs fixed)'}</span></figcaption>
            <KundliChartSVG key={style} chart={p.chart} style={style} title={p.input.name} />
            <p className="nums mt-3 text-xs leading-relaxed text-muted">
              JD {p.chart.julianDay.toFixed(5)} · LST {(p.chart.lst / 15).toFixed(3)} h · Ayanamsa {formatDegree(p.chart.ayanamsa)} · {formatOffset(p.chart.offset)}
            </p>
          </figure>
        ))}
      </div>
      <p className="text-xs text-muted">Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu, Asc Ascendant, (R) retrograde. Whole-sign houses; mean lunar node.</p>

      <h3 className="h3">Navamsa (D9) · the marriage chart</h3>
      <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2">
        {people.map(([key, letter, p]) => (
          <figure key={key} className="reveal spot card avoid-break m-0 p-4">
            <figcaption className="mb-3"><span className="h3">{p.input.name}</span><span className="block text-xs text-muted">Partner {letter} · Navamsa D9</span></figcaption>
            <KundliChartSVG key={`d9${style}`} chart={vargaChart(p.chart, 9)} style={style} title={`${p.input.name} Navamsa`} />
          </figure>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="h3">Planetary positions</h3>
        <Segmented label="Show positions for" value={who} onChange={setWho} options={[['a', 'Partner A'], ['b', 'Partner B']]} />
      </div>
      {people.map(([key, letter, p]) => (
        <div key={key} className={`panel ${who === key ? '' : 'screen-hidden'}`}>
          <p className="print-only mb-1 font-semibold">Partner {letter}: {p.input.name}</p>
          <PositionTable person={p} />
        </div>
      ))}
    </div>
  );
}
