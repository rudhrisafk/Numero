import { ChevronDown } from 'lucide-react';
import { computeChart, formatDegree, validateInput, type Chart } from '../engine/astroEngine';
import { NAKSHATRAS, PLANET_IDS, PLANET_NAMES, SIGNS } from '../engine/ashtakootData';
import type { BirthInput, Overrides, PointId } from '../engine/types';

export default function OverrideDrawer({ input, onChange, who }: { input: BirthInput; onChange: (o: Overrides) => void; who: string }) {
  const o = input.overrides;
  const count = Object.keys(o.points).length + (o.moonNakshatra !== undefined ? 1 : 0) + (o.moonPada !== undefined ? 1 : 0);
  const valid = !Object.keys(validateInput({ ...input, name: 'x' })).length;
  const chart: Chart | null = valid ? computeChart(input) : null;

  const setPoint = (id: PointId, key: 'sign' | 'degree', value: number | undefined) => {
    const points = { ...o.points };
    const entry = { ...points[id], [key]: value };
    if (entry.sign === undefined && entry.degree === undefined) delete points[id];
    else points[id] = entry;
    onChange({ ...o, points });
  };
  const optional = (v: string) => (v === '' ? undefined : Number(v));
  const moonLocked = o.moonNakshatra !== undefined || o.moonPada !== undefined;

  return (
    <details className="group rounded-lg border border-hair">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3 text-sm font-semibold">
        <span>Janampatri overrides {count > 0 && <span className="ml-2 text-saffron">{count} active</span>}</span>
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-3 border-t border-hair p-3">
        <p className="text-xs leading-relaxed text-muted">Leave a field on “Auto” to use the calculated value. Setting Nakshatra or Pada fixes the Moon’s position, so it also decides the Rashi.</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label" htmlFor={`${who}-nak`}>Nakshatra</label>
            <select id={`${who}-nak`} className="field" value={o.moonNakshatra ?? ''} onChange={(e) => onChange({ ...o, moonNakshatra: optional(e.target.value) })}>
              <option value="">Auto{chart ? ` (${NAKSHATRAS[chart.planets.Mo.nakshatra]})` : ''}</option>
              {NAKSHATRAS.map((n, i) => <option key={n} value={i}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor={`${who}-pada`}>Pada</label>
            <select id={`${who}-pada`} className="field" value={o.moonPada ?? ''} onChange={(e) => onChange({ ...o, moonPada: optional(e.target.value) })}>
              <option value="">Auto{chart ? ` (${chart.planets.Mo.pada})` : ''}</option>
              {[1, 2, 3, 4].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        {(['Asc', ...PLANET_IDS] as PointId[]).map((id) => {
          const name = id === 'Asc' ? 'Ascendant (Lagna)' : id === 'Mo' ? 'Moon (Rashi)' : PLANET_NAMES[id];
          const p = chart && (id === 'Asc' ? chart.asc : chart.planets[id]);
          const locked = id === 'Mo' && moonLocked;
          return (
            <fieldset key={id} className="grid grid-cols-[1fr_6rem] gap-2" disabled={locked}>
              <legend className="label">{name} <span className="nums font-normal">{p ? `· now ${SIGNS[p.sign]} ${formatDegree(p.degree)}` : ''}</span></legend>
              <select aria-label={`${name} sign`} className="field" value={o.points[id]?.sign ?? ''} onChange={(e) => setPoint(id, 'sign', optional(e.target.value))}>
                <option value="">Auto sign</option>
                {SIGNS.map((s, i) => <option key={s} value={i}>{s}</option>)}
              </select>
              <input aria-label={`${name} degree (0 to 29.99)`} className="field nums" type="number" min={0} max={29.99} step={0.01} placeholder="Deg" value={o.points[id]?.degree ?? ''} onChange={(e) => setPoint(id, 'degree', e.target.value === '' ? undefined : Math.max(0, Math.min(29.99, Number(e.target.value) || 0)))} />
            </fieldset>
          );
        })}
        {count > 0 && <button type="button" className="btn" onClick={() => onChange({ points: {} })}>Clear overrides</button>}
      </div>
    </details>
  );
}
