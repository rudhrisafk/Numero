import ShareButton from './ShareButton';
import { t } from '../i18n';
import { Copy, Printer } from 'lucide-react';
import ScoreGauge, { TONE } from './ScoreGauge';
import Mandala from './Mandala';
import { NAKSHATRAS, SIGNS } from '../engine/ashtakootData';
import { manglik } from '../engine/dosha';
import { birthLine, hasOverrides, synthesis, type Person, type Result } from '../report';

/** 36 cells grouped by Koota, so each Koota's weight is visible at a glance. */
function Spectrum({ result, onPick }: { result: Result; onPick: (key: string) => void }) {
  let cell = 0;
  return (
    <section className="reveal card avoid-break p-5 md:p-6" aria-label="Points by Koota">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="h3">Where the points come from</h3>
        <p className="no-print text-xs text-muted">Select a Koota to see why</p>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-3 md:flex">
        {result.match.kootas.map((k) => (
          <button key={k.key} onClick={() => onPick(k.key)} className="group min-h-11 min-w-0 cursor-pointer text-left md:basis-0" style={{ flexGrow: k.max + 2.5 }} aria-label={`${k.name}: ${k.score} of ${k.max}. Show explanation`}>
            <span className="flex h-7 gap-[2px]">
              {Array.from({ length: k.max }, (_, i) => {
                const fill = Math.max(0, Math.min(1, k.score - i));
                return (
                  <span key={i} className="relative flex-1 overflow-hidden rounded-[2px] bg-raised">
                    <span className="grow-up absolute inset-x-0 bottom-0 bg-gold transition-colors group-hover:bg-ink" style={{ height: `${fill * 100}%`, animationDelay: `${0.2 + cell++ * 0.028}s` }} />
                  </span>
                );
              })}
            </span>
            <span className="mt-2 block truncate text-xs text-muted group-hover:text-ink">{k.name}</span>
            <span className="nums block text-sm font-semibold">{k.score}<span className="text-muted">/{k.max}</span></span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** Two circles that slide together until their overlap equals the share of 36 gunas matched. */
function Bond({ result }: { result: Result }) {
  const share = Math.max(0, Math.min(1, result.match.total / 36));
  const r = 44, gap = 2 * r * (1 - share) + 2; // centre distance: touching at 0, almost one circle at 36
  const ini = (n: string) => (n.trim()[0] ?? '?').toUpperCase();
  return (
    <svg viewBox="0 0 240 110" className="bond mx-auto mt-2 block w-full max-w-64" role="img" aria-label={`Overlap ${Math.round(share * 100)} percent`} style={{ ['--gap' as string]: `${gap / 2}px` }}>
      <g transform="translate(120 55)">
        <g className="bond-a"><circle r={r} fill="var(--color-gold)" fillOpacity=".22" stroke="var(--color-gold)" /><text x={-r * 0.45} y="6" textAnchor="middle" fill="var(--color-ink)" style={{ font: '700 18px var(--font-display)' }}>{ini(result.a.input.name)}</text></g>
        <g className="bond-b"><circle r={r} fill="var(--color-saffron)" fillOpacity=".22" stroke="var(--color-saffron)" /><text x={r * 0.45} y="6" textAnchor="middle" fill="var(--color-ink)" style={{ font: '700 18px var(--font-display)' }}>{ini(result.b.input.name)}</text></g>
      </g>
    </svg>
  );
}

function Snapshot({ result }: { result: Result }) {
  const people: [Person, 'A' | 'B'][] = [[result.a, 'A'], [result.b, 'B']];
  const rows: [string, (p: Person) => string][] = [
    ['Rashi', (p) => SIGNS[p.chart.planets.Mo.sign]],
    ['Nakshatra', (p) => `${NAKSHATRAS[p.chart.planets.Mo.nakshatra]}, pada ${p.chart.planets.Mo.pada}`],
    ['Lagna', (p) => `${SIGNS[p.chart.asc.sign]}${p.input.unknownTime ? ' (uncertain)' : ''}`],
    ['Gana', (p) => p.chart.panchang.gana], ['Nadi', (p) => p.chart.panchang.nadi], ['Manglik', (p) => manglik(p.chart).level],
  ];
  return (
    <section className="reveal card avoid-break px-4 py-4 md:px-6" aria-label="Partner snapshot">
      <table className="w-full table-fixed border-collapse text-sm">
        <thead>
          <tr className="align-top">
            <th className="w-[22%] md:w-[16%]"><span className="sr-only">Attribute</span></th>
            {people.map(([p, who]) => (
              <th key={who} className="px-2 pb-3 text-left font-normal">
                <span className="text-xs text-gold">Person {who}{p.input.tag && ` · ${p.input.tag}`}</span>
                <span className="h3 block break-words">{p.input.name}</span>
                <span className="nums mt-1 block text-xs leading-relaxed text-muted">{birthLine(p)}</span>
                {hasOverrides(p) && <span className="block text-xs text-saffron">Manual overrides applied</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, get]) => (
            <tr key={label} className="border-t border-hair transition-colors hover:bg-raised">
              <th scope="row" className="py-3 text-left text-xs print:!py-1 font-semibold text-muted">{label}</th>
              {people.map(([p, who]) => <td key={who} className="break-words px-2 py-3 font-semibold print:!py-1">{get(p)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function Hero({ result, onCopy, onPick, onPrint }: { onPrint: () => void;  result: Result; onCopy: () => void; onPick: (key: string) => void }) {
  const { match } = result;
  const s = synthesis(result);
  return (
    <div className="space-y-5 print:space-y-4">
      <section className="inverse card glow-border avoid-break relative grid items-center overflow-hidden p-6 md:p-10 print:p-0 print:border-0 gap-8 md:grid-cols-[320px_1fr] md:gap-14 print:grid-cols-[200px_1fr] print:gap-6" aria-label="Match verdict">
        <Mandala className="absolute -bottom-32 -right-28 size-[420px] text-gold opacity-20" />
        <div><ScoreGauge score={match.total} tier={match.tier} /><Bond result={result} /></div>
        <div className="relative">
          <p className="rise flex items-center gap-3 text-sm font-semibold" style={{ color: TONE[match.tier.tone] }}>
            <span aria-hidden className="h-px w-10 bg-current" />
            {match.tier.tone === 'bad' ? match.tier.english : `${match.tier.label} · ${match.tier.english}`}
          </p>
          <h2 className="rise mt-3 text-balance text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] sm:text-[2.75rem] print:!text-3xl" style={{ animationDelay: '.1s' }}>
            {result.a.input.name} <span className="amp text-gold">&amp;</span> {result.b.input.name}
          </h2>
          <p className="rise mt-5 max-w-[62ch] leading-7 text-muted print:!mt-2 print:!leading-5" style={{ animationDelay: '.2s' }}>{s.summary}</p>
          <div className="no-print mt-6 flex flex-wrap gap-3">
            <button className="btn btn-primary" onClick={onPrint}><Printer aria-hidden className="size-4" />{t('Download / Print Report')}</button>
            <button className="btn" onClick={onCopy}><Copy aria-hidden className="size-4" />{t('Copy Formatted Summary')}</button>
            <ShareButton file="kundli-milan-score.png" card={() => ({ eyebrow: 'Kundli Milan', title: `${result.a.input.name} & ${result.b.input.name}`, big: `${match.total}/36`, bigLabel: match.tier.english,
              lines: match.kootas.slice(0, 6).map((k) => [k.name, `${k.score}/${k.max}`] as [string, string]), footer: 'Ashtakoot Guna Milan · Kundli Milan app' })} />
          </div>
        </div>
      </section>
      <Spectrum result={result} onPick={onPick} />
      <Snapshot result={result} />
    </div>
  );
}
