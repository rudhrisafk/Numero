import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Printer, RotateCcw, Sparkles, Users } from 'lucide-react';
import PersonForm from './components/PersonForm';
import Hero from './components/Hero';
import KootaSection from './components/KootaSection';
import ChartSection from './components/ChartSection';
import InsightSection from './components/InsightSection';
import { computeChart, formatDegree, lahiriAyanamsa, validateInput } from './engine/astroEngine';
import { match } from './engine/ashtakoot';
import { summaryText, type Result } from './report';
import { SAMPLE_A, SAMPLE_B, emptyPerson } from './sample';
import type { BirthInput } from './engine/types';

const TABS = [['koota', 'Ashtakoot'], ['charts', 'Kundli Charts'], ['insights', 'Dosha & Insights']] as const;
type Tab = (typeof TABS)[number][0];

function calculate(a: BirthInput, b: BirthInput): Result {
  const ca = computeChart(a), cb = computeChart(b);
  return { a: { input: a, chart: ca }, b: { input: b, chart: cb }, match: match(ca, cb), now: new Date() };
}

function Emblem() {
  return (
    <svg viewBox="0 0 48 48" className="size-11 shrink-0 text-gold" aria-hidden fill="none" stroke="currentColor">
      <circle cx="24" cy="24" r="22" strokeOpacity=".45" />
      <path d="M24 6L42 24L24 42L6 24Z M12 12L36 36 M36 12L12 36" strokeOpacity=".7" />
      <circle cx="24" cy="24" r="4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function App() {
  const [a, setA] = useState(() => emptyPerson('Bride / Partner 1'));
  const [b, setB] = useState(() => emptyPerson('Groom / Partner 2'));
  const [result, setResult] = useState<Result | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [tab, setTab] = useState<Tab>('koota');
  const [toast, setToast] = useState('');
  const [fallback, setFallback] = useState('');
  const resultsRef = useRef<HTMLDivElement>(null);
  const [scrollTick, setScrollTick] = useState(0);

  useEffect(() => { if (scrollTick) resultsRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [scrollTick]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3500); return () => clearTimeout(t); }, [toast]);

  const run = (x: BirthInput, y: BirthInput) => { setResult(calculate(x, y)); setFallback(''); setScrollTick((n) => n + 1); };

  // Any edit makes the shown report out of date, so clear it.
  const edit = (setter: (v: BirthInput) => void) => (v: BirthInput) => { setter(v); setResult(null); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowErrors(true);
    if (Object.keys(validateInput(a)).length || Object.keys(validateInput(b)).length) {
      setToast('Please fix the highlighted fields.');
      requestAnimationFrame(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus());
      return;
    }
    run(a, b);
  };

  const sample = () => { setToast(''); setA(SAMPLE_A); setB(SAMPLE_B); setShowErrors(false); setTab('koota'); run(SAMPLE_A, SAMPLE_B); };
  const reset = () => { setToast(''); setA(emptyPerson('Bride / Partner 1')); setB(emptyPerson('Groom / Partner 2')); setResult(null); setShowErrors(false); setFallback(''); window.scrollTo({ top: 0 }); };

  const copy = async () => {
    if (!result) return;
    const text = summaryText(result);
    try {
      await navigator.clipboard.writeText(text);
      setToast('Summary copied to clipboard.');
    } catch {
      setFallback(text);
      setToast('Clipboard is blocked. Copy the text shown below.');
    }
  };

  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-hair">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <Emblem />
            <div>
              <h1 className="font-display text-3xl font-semibold leading-none">Kundli Milan</h1>
              <p className="mt-1 text-xs text-muted">Vedic matching · Ashtakoot Guna Milan</p>
            </div>
            <span className="nums ml-1 hidden rounded-full border border-hair px-3 py-1 text-xs text-gold sm:inline">Lahiri / Chitrapaksha {formatDegree(lahiriAyanamsa(new Date()))}</span>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Quick actions">
            <button className="btn" onClick={sample}><Users aria-hidden className="size-4" />Load Sample Couple</button>
            <button className="btn" onClick={reset}><RotateCcw aria-hidden className="size-4" />Reset</button>
            <button className="btn disabled:cursor-not-allowed disabled:opacity-40" disabled={!result} title={result ? undefined : 'Calculate a match first'} onClick={() => window.print()}><Printer aria-hidden className="size-4" />Print / Save PDF Report</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <form onSubmit={submit} noValidate className="no-print">
          <div className="grid gap-4 lg:grid-cols-2">
            <PersonForm who="A" value={a} onChange={edit(setA)} showErrors={showErrors} />
            <PersonForm who="B" value={b} onChange={edit(setB)} showErrors={showErrors} />
          </div>
          <div className="mt-5 text-center">
            <button type="submit" className="btn btn-primary w-full sm:w-auto sm:min-w-72"><Sparkles aria-hidden className="size-4" />Calculate Guna Milan</button>
          </div>
        </form>

        <div ref={resultsRef} className="scroll-mt-4">
          {result && (
            <div className="rise mt-10 print:mt-0">
              <header className="print-only mb-3 border-b border-hair pb-2">
                <h1 className="font-display text-2xl font-semibold">Marriage Compatibility Report</h1>
                <p>Ashtakoot Guna Milan · Lahiri / Chitrapaksha ayanamsa · Generated {result.now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </header>
              <Hero result={result} onCopy={copy} />
              {fallback && <textarea readOnly aria-label="Report summary" className="field no-print mt-3 h-56 !p-3 font-mono !text-xs" value={fallback} onFocus={(e) => e.target.select()} />}

              <div role="tablist" aria-label="Report sections" className="no-print mt-8 flex gap-1 overflow-x-auto border-b border-hair">
                {TABS.map(([key, label], i) => (
                  <button key={key} id={`tab-${key}`} role="tab" aria-selected={tab === key} aria-controls={`panel-${key}`} tabIndex={tab === key ? 0 : -1}
                    className={`min-h-12 flex-1 cursor-pointer border-b-2 px-2 sm:flex-none sm:px-4 text-sm font-semibold ${tab === key ? 'border-gold text-gold' : 'border-transparent text-muted hover:text-ink'}`}
                    onClick={() => setTab(key)}
                    onKeyDown={(e) => {
                      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                      if (!step) return;
                      const next = TABS[(i + step + TABS.length) % TABS.length][0];
                      setTab(next);
                      document.getElementById(`tab-${next}`)?.focus();
                    }}>{label}</button>
                ))}
              </div>
              <div id="panel-koota" role="tabpanel" aria-labelledby="tab-koota" className={`panel mt-6 ${tab === 'koota' ? '' : 'screen-hidden'}`}><KootaSection result={result} /></div>
              <div id="panel-charts" role="tabpanel" aria-labelledby="tab-charts" className={`panel mt-6 ${tab === 'charts' ? '' : 'screen-hidden'}`}><ChartSection result={result} /></div>
              <div id="panel-insights" role="tabpanel" aria-labelledby="tab-insights" className={`panel mt-6 ${tab === 'insights' ? '' : 'screen-hidden'}`}><InsightSection result={result} /></div>

              <p className="mt-8 text-xs leading-relaxed text-muted">For cultural and informational guidance. Lookup tables and cancellation rules vary between traditions; consult a qualified astrologer before major decisions. A compatibility score is not medical, legal or relationship advice.</p>
            </div>
          )}
        </div>
      </main>

      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
        {toast && <p className="rise flex items-center gap-2 rounded-full border border-gold bg-raised px-4 py-3 text-sm shadow-2xl"><CheckCircle2 aria-hidden className="size-4 text-gold" />{toast}</p>}
      </div>
    </div>
  );
}
