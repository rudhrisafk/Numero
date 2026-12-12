import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { FEATURED, type City, type CityIndex } from '../engine/cities';
import { loadCities } from '../loadCities';

/** Searchable, keyboard-accessible worldwide city picker (combobox). */
export default function CitySelect({ value, onSelect, label }: { value: string; onSelect: (c: City) => void; label: string }) {
  const id = useId();
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<CityIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const open = query !== null;
  const box = useRef<HTMLDivElement>(null);
  const q = useDeferredValue((query ?? '').trim());

  useEffect(() => {
    if (open && !index) loadCities().then(setIndex, () => setFailed(true));
  }, [open, index]);

  const results = useMemo(() => (q ? index?.search(q) ?? [] : FEATURED), [q, index]);
  useEffect(() => setActive(0), [results]);
  // On phones the list can open below the visible area (or under the keyboard); bring the field to the top so the whole list shows.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      const list = box.current?.querySelector('.drop')?.getBoundingClientRect();
      const visible = (window.visualViewport?.height ?? window.innerHeight) - 72;
      if (list && list.bottom > visible) box.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 120);
    return () => clearTimeout(t);
  }, [open]);
  const choose = (c: City) => { onSelect(c); setQuery(null); };
  const status = !q ? '' : failed ? 'City list could not load. Enter coordinates below.' : !index ? 'Loading the world city list…'
    : !results.length ? 'No match. Try a nearby town, or enter latitude, longitude and offset below.' : '';

  return (
    <div ref={box} className="relative scroll-mt-24">
      <label className="label" htmlFor={id}>{label}</label>
      <Search aria-hidden className="pointer-events-none absolute left-3.5 top-[39px] size-4 text-gold" />
      <input
        id={id} className="field !pl-10" role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
        aria-activedescendant={open && results[active] ? `${id}-${active}` : undefined}
        autoComplete="off" placeholder="Search any city, town or village" value={query ?? value}
        onFocus={(e) => { e.target.select(); loadCities().then(setIndex, () => setFailed(true)); }}
        onClick={() => setQuery('')}
        onChange={(e) => setQuery(e.target.value)}
        onBlur={() => setQuery(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) { setQuery(''); return; }
            const next = Math.max(0, Math.min(results.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1)));
            setActive(next);
            document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' });
          } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            if (results[active]) choose(results[active]);
          } else if (e.key === 'Escape') setQuery(null);
        }}
      />
      {open && (
        <div className="drop absolute z-50 mt-1.5 w-full overflow-hidden rounded-xl border border-hair bg-surface shadow-2xl">
          <p aria-live="polite" className={status ? 'px-3 py-3 text-sm text-muted' : 'sr-only'}>{status || `${results.length} places listed`}</p>
          <ul id={`${id}-list`} role="listbox" className="max-h-[min(18rem,calc(100svh-20rem))] overflow-auto overscroll-contain">
            {results.map((c, i) => (
              <li
                key={`${i}-${c.lat}-${c.lon}`} id={`${id}-${i}`} role="option" aria-selected={i === active}
                className={`flex min-h-12 cursor-pointer items-center gap-3 px-3 py-1.5 ${i === active ? 'bg-raised' : ''}`}
                onMouseDown={(e) => { e.preventDefault(); choose(c); }} onMouseEnter={() => setActive(i)}
              >
                <MapPin aria-hidden className="size-4 shrink-0 text-gold" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{c.name}</span>
                  <span className="block truncate text-xs text-muted">{[c.region, c.country].filter(Boolean).join(', ')}</span>
                </span>
              </li>
            ))}
          </ul>
          {!q && <p className="border-t border-hair px-3 py-2 text-xs text-muted">Type to search worldwide. Add a state or country after a comma to narrow it, e.g. “Paris, Texas”.</p>}
        </div>
      )}
    </div>
  );
}
