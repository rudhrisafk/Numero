import { ChevronDown } from 'lucide-react';
import type { Koota } from '../engine/ashtakoot';
import type { Result } from '../report';

const color = (k: Koota) => k.score === k.max ? 'var(--color-good)' : k.score >= k.max / 2 ? 'var(--color-gold)' : 'var(--color-saffron)';

export default function KootaSection({ result, open, onToggle }: { result: Result; open: string[]; onToggle: (key: string) => void }) {
  const { kootas, total } = result.match;
  const rows: [string, keyof Result['a']['chart']['panchang']][] = [['Tithi', 'tithi'], ['Yoga', 'yoga'], ['Karana', 'karana'], ['Varna', 'varna'], ['Vashya', 'vashya'], ['Yoni', 'yoni'], ['Gana', 'gana'], ['Nadi', 'nadi']];

  return (
    <div className="space-y-6">
      <h2 className="reveal h2">Ashtakoot 8-fold breakdown</h2>
      <div className="card overflow-hidden px-2 md:px-4 [&>article:last-child]:border-b-0">
        {kootas.map((k, i) => {
          const expanded = open.includes(k.key);
          return (
            <article key={k.key} id={`koota-${k.key}`} className="reveal spot avoid-break scroll-mt-24 border-b border-hair" style={{ transitionDelay: `${(i % 4) * 0.07}s` }}>
              <button className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 px-2 py-5 print:!py-2 text-left transition-colors hover:bg-raised/50 md:grid-cols-[1.3fr_1.4fr_9rem_5rem]" aria-expanded={expanded} aria-controls={`why-${k.key}`} onClick={() => onToggle(k.key)}>
                <span>
                  <span className="h3 block">{k.name}</span>
                  <span className="text-xs text-muted">{k.theme}</span>
                </span>
                <span className="order-3 col-span-2 grid grid-cols-2 gap-3 text-sm md:order-none md:col-span-1">
                  <span><span className="block text-xs text-muted">Partner A</span>{k.a}</span>
                  <span><span className="block text-xs text-muted">Partner B</span>{k.b}</span>
                </span>
                <span className="order-4 col-span-2 h-1 overflow-hidden rounded-full bg-raised md:order-none md:col-span-1" role="progressbar" aria-label={`${k.name} score`} aria-valuenow={k.score} aria-valuemin={0} aria-valuemax={k.max}>
                  <span className="grow-right block h-full rounded-full" style={{ width: `${(k.score / k.max) * 100}%`, background: color(k) }} />
                </span>
                <span className="order-2 flex items-center justify-end gap-2 md:order-none">
                  <span className="nums text-2xl font-bold" style={{ color: color(k) }}>{k.score}<span className="text-base text-muted">/{k.max}</span></span>
                  <ChevronDown aria-hidden className={`no-print size-4 text-muted transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
                </span>
              </button>
              <div id={`why-${k.key}`} className={`collapse-row ${expanded ? 'is-open' : ''}`}>
                <div>
                  <div className="max-w-[70ch] px-2 pb-5 text-sm leading-7 print:!pb-2 print:!leading-5">
                    <p className="text-muted">{k.why}</p>
                    {k.note && <p className="mt-2 text-saffron">{k.note}</p>}
                  </div>
                </div>
              </div>
              {k.note && !expanded && <p className="no-print px-2 pb-3 text-xs text-saffron">Includes a dosha note</p>}
            </article>
          );
        })}
      </div>

      <div className="reveal card scroll-x overflow-x-auto" tabIndex={0} role="region" aria-label="Koota comparison table">
        <table className="data sm:min-w-[560px] print:min-w-0">
          <thead><tr><th>Koota</th><th>Partner A</th><th>Partner B</th><th className="!text-right">Points</th></tr></thead>
          <tbody>
            {kootas.map((k) => <tr key={k.key}><td className="font-semibold">{k.name}</td><td>{k.a}</td><td>{k.b}</td><td className="nums text-right" style={{ color: color(k) }}>{k.score} / {k.max}</td></tr>)}
            <tr><td colSpan={3} className="font-semibold">Total</td><td className="nums text-right font-semibold text-gold">{total} / 36</td></tr>
          </tbody>
        </table>
      </div>

      <div className="reveal card avoid-break scroll-x overflow-x-auto">
        <h3 className="h3 px-3 pt-3">Birth Panchang</h3>
        <table className="data">
          <thead><tr><th>Element</th><th>Partner A</th><th>Partner B</th></tr></thead>
          <tbody>{rows.map(([label, key]) => <tr key={key}><td className="text-muted">{label}</td><td>{result.a.chart.panchang[key]}</td><td>{result.b.chart.panchang[key]}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
