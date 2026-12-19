import { AlertCircle } from 'lucide-react';
import { t } from '../i18n';
import CitySelect from './CitySelect';
import { placeLabel } from '../engine/cities';
import ProfileBar from './ProfileBar';
import OverrideDrawer from './OverrideDrawer';
import { formatOffset, resolveOffset, validateInput } from '../engine/astroEngine';
import type { BirthInput } from '../engine/types';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const pad = (n: number) => String(n).padStart(2, '0');

interface Props { who: 'A' | 'B' | 'J'; value: BirthInput; onChange: (v: BirthInput) => void; showErrors: boolean }

export default function PersonForm({ who, value, onChange, showErrors }: Props) {
  const set = (patch: Partial<BirthInput>) => onChange({ ...value, ...patch });
  const errors = validateInput(value);
  const offset = !errors.date && !errors.tz ? resolveOffset(value) : NaN;
  const err = (key: string) => showErrors && errors[key] ? (
    <p role="alert" className="mt-1 flex gap-1.5 text-xs text-bad"><AlertCircle aria-hidden className="size-4 shrink-0" />{errors[key]}</p>
  ) : null;
  const id = (k: string) => `${who}-${k}`;

  const select = (label: string, current: number | string, options: [number | string, string][], apply: (v: string) => void, disabled = false) => (
    <select aria-label={label} className="field nums" value={current} disabled={disabled} onChange={(e) => apply(e.target.value)}>
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  );

  return (
    <section className="spot relative space-y-5 p-5 focus-within:z-30 sm:p-8" aria-labelledby={id('title')}>
      <header className="flex items-center gap-3 border-b border-hair pb-4">
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-lg font-bold text-void">{who}</span>
        <div>
        <h2 id={id('title')} className="h3">{who === 'J' ? t('Birth details') : `Person ${who}`}</h2>
        <p className="text-sm text-muted">{who === 'J' ? 'Used for every chart, dasha and transit' : who === 'A' ? 'Treated as the bride side in directional Kootas' : 'Treated as the groom side in directional Kootas'}</p>
        </div>
      </header>

      <ProfileBar kind="birth" idPrefix={id('prof')} value={value} nameOf={(v) => v.name} onLoad={(v) => onChange({ ...v, tag: value.tag })} />

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={id('name')}>{t('Full name')}</label>
          <input id={id('name')} className="field" value={value.name} maxLength={60} aria-invalid={showErrors && !!errors.name} onChange={(e) => set({ name: e.target.value })} />
          {err('name')}
        </div>
        <div>
          <label className="label" htmlFor={id('tag')}>{t('Role tag (optional)')}</label>
          <input id={id('tag')} className="field" value={value.tag} maxLength={30} onChange={(e) => set({ tag: e.target.value })} />
        </div>
      </div>

      <fieldset>
        <legend className="label">{t('Date of birth')}</legend>
        <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
          {select('Day', value.day, range(1, 31).map((d) => [d, String(d)]), (v) => set({ day: +v }))}
          {select('Month', value.month, MONTHS.map((m, i) => [i + 1, m]), (v) => set({ month: +v }))}
          {select('Year', value.year, range(1900, 2100).map((y) => [y, String(y)]), (v) => set({ year: +v }))}
        </div>
        {err('date')}
      </fieldset>

      <fieldset>
        <legend className="label">{t('Time of birth')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {select('Hour', value.unknownTime ? 12 : value.hour, range(1, 12).map((h) => [h, pad(h)]), (v) => set({ hour: +v }), value.unknownTime)}
          {select('Minute', value.unknownTime ? 0 : value.minute, range(0, 59).map((m) => [m, pad(m)]), (v) => set({ minute: +v }), value.unknownTime)}
          {select('AM or PM', value.unknownTime ? 'PM' : value.meridiem, [['AM', 'AM'], ['PM', 'PM']], (v) => set({ meridiem: v as 'AM' | 'PM' }), value.unknownTime)}
        </div>
        <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-gold" checked={value.unknownTime} onChange={(e) => set({ unknownTime: e.target.checked })} />
          Approximate / unknown time
        </label>
        {value.unknownTime && <p className="text-xs leading-relaxed text-saffron">Using 12:00 PM. Lagna changes about every 2 hours, so Lagna, houses and Lagna-based Manglik results are unreliable. The Moon can also change Nakshatra during the day.</p>}
      </fieldset>

      <CitySelect label="Place of birth" value={value.place} onSelect={(c) => set({ place: placeLabel(c), lat: c.lat.toFixed(4), lon: c.lon.toFixed(4), zone: c.zone, tzManual: false })} />

      <div className="grid grid-cols-3 gap-2">
        {(['lat', 'lon'] as const).map((k) => (
          <div key={k}>
            <label className="label" htmlFor={id(k)}>{k === 'lat' ? <>Lat<span className="max-[420px]:sr-only">itude</span> (+N)</> : <>Long<span className="max-[420px]:sr-only">itude</span> (+E)</>}</label>
            <input id={id(k)} className="field nums" inputMode="text" value={value[k]} aria-invalid={showErrors && !!errors[k]}
              onChange={(e) => set({ [k]: e.target.value, place: 'Custom location', ...(value.tzManual ? {} : { tzManual: true, tz: Number.isFinite(offset) ? String(offset) : value.tz }), zone: '' })} />
          </div>
        ))}
        <div>
          <label className="label" htmlFor={id('tz')}>UTC<span className="max-[420px]:sr-only"> offset</span> (h)</label>
          <input id={id('tz')} className="field nums" value={value.tzManual ? value.tz : Number.isFinite(offset) ? String(offset) : ''} aria-invalid={showErrors && !!errors.tz} onChange={(e) => set({ tz: e.target.value, tzManual: true })} />
        </div>
      </div>
      <div>
        {err('lat')}{err('lon')}{err('tz')}
        <p className="nums text-xs text-muted">{formatOffset(offset)} · {value.tzManual || !value.zone ? 'manual offset' : `${value.zone}, adjusted for the birth date`}</p>
        {value.tzManual && value.zone && <button type="button" className="min-h-11 text-xs font-semibold text-gold underline" onClick={() => set({ tzManual: false })}>Use the city’s historical offset</button>}
      </div>

      <OverrideDrawer who={who} input={value} onChange={(overrides) => set({ overrides })} />
    </section>
  );
}
