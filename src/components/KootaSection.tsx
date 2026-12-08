import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Koota } from '../engine/ashtakoot';
import type { Result } from '../report';

const color = (k: Koota) => k.score === k.max ? 'var(--color-good)' : k.score >= k.max / 2 ? 'var(--color-gold)' : 'var(--color-saffron)';

export default function KootaSection({ result }: { result: Result }) {
  const [open, setOpen] = useState<string[]>([]);
  const { kootas, total } = result.match;
  const toggle = (key: string) => setOpen((o) => o.includes(key) ? o.filter((x) => x !== key) : [...o, key]);
  const rows: [string, keyof Result['a']['chart']['panchang']][] = [['Tithi', 'tithi'], ['Yoga', 'yoga'], ['Karana', 'karana'], ['Varna', 'varna'], ['Vashya', 'vashya'], ['Yoni', 'yoni'], ['Gana', 'gana'], ['Nadi', 'nadi']];

  return (
    <div className="space-y-6">
      <h2 className="h2">Ashtakoot 8-fold breakdown</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {kootas.map((k) => {
          const expanded = open.includes(k.key);
          return (
            <article key={k.key} className="card avoid-break p-4">
              <button className="flex min-h-11 w-full cursor-pointer items-start justify-between gap-3 text-left" aria-expanded={expanded} aria-controls={`why-${k.key}`} onClick={() => toggle(k.key)}>
                <span><span className="h3 block">{k.name}</span><span className="text-xs text-muted">{k.theme}</span></span>
                <span className="flex items-center gap-2">
                  <span className="nums font-display text-2xl font-semibold" style={{ color: color(k) }}>{k.score}<span className="text-base text-muted"> / {k.max}</span></span>
                  <ChevronDown aria-hidden className={`no-print size-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </span>
              </button>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-raised" role="progressbar" aria-label={`${k.name} score`} aria-valuenow={k.score} aria-valuemin={0} aria-valuemax={k.max}>
                <div className="h-full rounded-full" style={{ width: `${(k.score / k.max) * 100}%`, background: color(k) }} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div><dt className="text-xs text-muted">Partner A</dt><dd>{k.a}</dd></div>
                <div><dt className="text-xs text-muted">Partner B</dt><dd>{k.b}</dd></div>
              </dl>
              <div id={`why-${k.key}`} className={`text-sm leading-relaxed ${expanded ? '' : 'screen-hidden'}`}>
                <p className="mt-3 border-t border-hair pt-3 text-muted">{k.why}</p>
                {k.note && <p className="mt-2 text-saffron">{k.note}</p>}
              </div>
              {k.note && !expanded && <p className="no-print mt-2 text-xs text-saffron">Dosha note inside</p>}
            </article>
          );
        })}
      </div>

      <div className="card scroll-x overflow-x-auto" tabIndex={0} role="region" aria-label="Koota comparison table">
        <table className="data min-w-[560px] print:min-w-0">
          <thead><tr><th>Koota</th><th>Partner A</th><th>Partner B</th><th className="!text-right">Points</th></tr></thead>
          <tbody>
            {kootas.map((k) => <tr key={k.key}><td className="font-semibold">{k.name}</td><td>{k.a}</td><td>{k.b}</td><td className="nums text-right" style={{ color: color(k) }}>{k.score} / {k.max}</td></tr>)}
            <tr><td colSpan={3} className="font-semibold">Total</td><td className="nums text-right font-semibold text-gold">{total} / 36</td></tr>
          </tbody>
        </table>
      </div>

      <div className="card avoid-break scroll-x overflow-x-auto">
        <h3 className="h3 px-3 pt-3">Birth Panchang</h3>
        <table className="data">
          <thead><tr><th>Element</th><th>Partner A</th><th>Partner B</th></tr></thead>
          <tbody>{rows.map(([label, key]) => <tr key={key}><td className="text-muted">{label}</td><td>{result.a.chart.panchang[key]}</td><td>{result.b.chart.panchang[key]}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
