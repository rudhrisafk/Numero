import { useId, useState } from 'react';
import { Search } from 'lucide-react';
import { CITIES, type City } from '../engine/cities';

/** Searchable, keyboard-accessible city picker (combobox). */
export default function CitySelect({ value, onSelect, label }: { value: string; onSelect: (c: City) => void; label: string }) {
  const id = useId();
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const open = query !== null;
  const q = (query ?? '').trim().toLowerCase();
  const results = CITIES.filter((c) => `${c.name}, ${c.country}`.toLowerCase().includes(q));
  const choose = (c: City) => { onSelect(c); setQuery(null); };

  return (
    <div className="relative">
      <label className="label" htmlFor={id}>{label}</label>
      <Search aria-hidden className="pointer-events-none absolute left-3 top-[34px] size-4 text-muted" />
      <input
        id={id} className="field !pl-9" role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
        aria-activedescendant={open && results[active] ? `${id}-${active}` : undefined}
        autoComplete="off" placeholder="Search city" value={query ?? value}
        onFocus={(e) => e.target.select()}
        onClick={() => { setQuery(''); setActive(0); }}
        onChange={(e) => { setQuery(e.target.value); setActive(0); }}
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
        <ul id={`${id}-list`} role="listbox" className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-hair bg-raised py-1 shadow-2xl">
          {results.map((c, i) => (
            <li
              key={`${c.name}-${c.country}`} id={`${id}-${i}`} role="option" aria-selected={i === active}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 text-sm ${i === active ? 'bg-surface text-gold' : ''}`}
              onMouseDown={(e) => { e.preventDefault(); choose(c); }} onMouseEnter={() => setActive(i)}
            >
              <span>{c.name}</span><span className="text-xs text-muted">{c.country}</span>
            </li>
          ))}
          {!results.length && <li className="px-3 py-3 text-sm text-muted">No match. Enter latitude, longitude and offset below.</li>}
        </ul>
      )}
    </div>
  );
}
