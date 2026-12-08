import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import NumerologyView from './numerology/NumerologyView';
import { numerology, type NumeroInput, type Numerology } from './numerology/engine';
import KundliReport from './print/KundliReport';
import NumeroReport from './print/NumeroReport';
import Mandala from './components/Mandala';
import { ArrowDown, ArrowRight, CheckCircle2, Hash, Heart, Pause, Play, Printer, RotateCcw, Users } from 'lucide-react';
import PersonForm from './components/PersonForm';
import Hero from './components/Hero';
import KootaSection from './components/KootaSection';
import ChartSection from './components/ChartSection';
import InsightSection from './components/InsightSection';
import SkyWheel from './components/SkyWheel';
import { HeroSky, Intro, Marquee, Petals, Tilt, ToTop, Words } from './components/Effects';
import Showcase from './components/Showcase';
import { computeChart, formatDegree, lahiriAyanamsa, validateInput } from './engine/astroEngine';
import { match } from './engine/ashtakoot';
import { summaryText, type Result } from './report';
import { SAMPLE_A, SAMPLE_B, emptyPerson } from './sample';
import type { BirthInput } from './engine/types';
import { reducedMotion, useAmbientMotion } from './motion';

const TABS = [['koota', 'Ashtakoot'], ['charts', 'Kundli Charts'], ['insights', 'Dosha & Insights']] as const;
type Tab = (typeof TABS)[number][0];

function calculate(a: BirthInput, b: BirthInput): Result {
  const ca = computeChart(a), cb = computeChart(b);
  return { a: { input: a, chart: ca }, b: { input: b, chart: cb }, match: match(ca, cb), now: new Date() };
}

type Mode = 'kundli' | 'numero';
const emptyNumero: NumeroInput = { name: '', day: 1, month: 1, year: 1996, gender: '' };
const sampleNumero: NumeroInput = { name: 'Ananya Sharma', day: 14, month: 3, year: 1996, gender: 'female' };

function Emblem() {
  return (
    <svg viewBox="0 0 48 48" className="emblem size-11 shrink-0 text-gold" aria-hidden fill="none" stroke="currentColor">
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
  const [openKootas, setOpenKootas] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const [still, setStill] = useState(false);
  useAmbientMotion();
  const [mode, setMode] = useState<Mode>('kundli');
  const [nInput, setNInput] = useState<NumeroInput>(emptyNumero);
  const [nResult, setNResult] = useState<Numerology | null>(null);
  const editNumero = (v: NumeroInput) => { setNInput(v); setNResult(null); };
  const sampleN = () => { setNInput(sampleNumero); setNResult(numerology(sampleNumero)); };

  /** Swap the whole app theme with a circular wipe from the switch, where supported. */
  const switchMode = (next: Mode, e: React.MouseEvent) => {
    if (next === mode) return;
    const apply = () => {
      flushSync(() => setMode(next));
      document.documentElement.dataset.mode = next;
      window.scrollTo({ top: 0 });
    };
    document.documentElement.style.setProperty('--wipe-x', `${e.clientX}px`);
    document.documentElement.style.setProperty('--wipe-y', `${e.clientY}px`);
    if (!reducedMotion() && document.startViewTransition) document.startViewTransition(apply);
    else apply();
  };
  useEffect(() => { document.documentElement.classList.toggle('still', still); }, [still]);

  const toggleKoota = (key: string) => setOpenKootas((o) => (o.includes(key) ? o.filter((x) => x !== key) : [...o, key]));
  const pickKoota = (key: string) => {
    setTab('koota');
    setOpenKootas((o) => (o.includes(key) ? o : [...o, key]));
    requestAnimationFrame(() => document.getElementById(`koota-${key}`)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' }));
  };

  useEffect(() => { if (scrollTick) resultsRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' }); }, [scrollTick]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3500); return () => clearTimeout(t); }, [toast]);

  const run = (x: BirthInput, y: BirthInput) => { setResult(calculate(x, y)); setOpenKootas([]); setFallback(''); setScrollTick((n) => n + 1); };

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
      <Intro />
      <ToTop />
      <header className="no-print sticky top-0 z-30 border-b border-hair bg-void/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); }} className="flex min-h-11 items-center gap-3">
            <Emblem />
            <span className="whitespace-nowrap text-xl font-extrabold tracking-tight leading-none max-sm:text-lg max-[520px]:hidden">{mode === 'kundli' ? 'Kundli Milan' : 'Ank Jyotish'}</span>
          </a>
          <span className="nums mr-auto hidden border-l border-hair pl-4 text-xs text-muted xl:inline">{mode === 'kundli' ? `Lahiri / Chitrapaksha ${formatDegree(lahiriAyanamsa(new Date()))}` : 'Pythagorean · Chaldean · Lo Shu'}</span>
          <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <nav className="flex gap-1 max-sm:gap-0" aria-label="Quick actions">
            <button className="nav-btn max-[359px]:hidden" onClick={() => setStill((v) => !v)} aria-pressed={still} aria-label="Pause background motion" title={still ? 'Play motion' : 'Pause motion'}>{still ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}</button>
            <button className="nav-btn" onClick={mode === 'kundli' ? sample : sampleN} aria-label="Load Sample Couple" title={mode === 'kundli' ? 'Load Sample Couple' : 'Load sample reading'}><Users aria-hidden className="size-4" /><span className="max-lg:hidden">Sample</span></button>
            <button className="nav-btn" onClick={mode === 'kundli' ? reset : () => editNumero(emptyNumero)} aria-label="Reset" title="Reset"><RotateCcw aria-hidden className="size-4" /><span className="max-lg:hidden">Reset</span></button>
            <button className="nav-btn" disabled={mode === 'kundli' ? !result : !nResult} onClick={() => window.print()} aria-label="Print / Save PDF Report" title="Print / Save PDF Report"><Printer aria-hidden className="size-4" /><span className="max-lg:hidden">Report</span></button>
          </nav>
          <div role="group" aria-label="Choose experience" className="mode-switch relative grid grid-cols-2 rounded-full border border-hair bg-surface p-1">
            <span aria-hidden className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-gold transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.5,1)]" style={{ transform: mode === 'numero' ? 'translateX(100%)' : 'none' }} />
            {([['kundli', 'Kundli', Heart], ['numero', 'Numerology', Hash]] as const).map(([key, label, Icon]) => (
              <button key={key} aria-pressed={mode === key} aria-label={label} onClick={(e) => switchMode(key, e)} className={`relative z-10 flex min-h-10 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold transition-colors ${mode === key ? 'text-void' : 'text-muted hover:text-ink'}`}>
                <Icon aria-hidden className="size-4" /><span className="max-md:hidden">{label}</span>
              </button>
            ))}
          </div>
          </div>
        </div>
        <span aria-hidden className="progress absolute inset-x-0 -bottom-px h-0.5" />
      </header>

      <div className={`no-print ${mode === 'kundli' ? '' : 'screen-hidden'}`}>
      <div className="relative overflow-hidden">
        <HeroSky />
        <Mandala className="absolute -right-40 -top-32 size-[640px] text-gold opacity-20 max-md:opacity-[.07]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 md:grid-cols-[1.15fr_1fr] md:py-14">
          <div>
            <h1 className="text-[clamp(2rem,4.1vw,3.2rem)] font-extrabold leading-[1.14] tracking-[-0.045em]">
              <Words text="Two charts." />
              <Words text="Thirty-six gunas." from={2} />
              <span className="block"><Words text="Every point explained." from={4} className="gradient-text" /></span>
            </h1>
            <p className="rise mt-5 max-w-[46ch] text-base leading-7 text-muted" style={{ animationDelay: '.36s' }}>
              Ashtakoot Guna Milan from real planetary positions, with Manglik analysis, birth charts and a report you can keep.
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: '.48s' }}>
              <button className="btn btn-primary" onClick={() => formRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })}>Enter birth details<ArrowDown aria-hidden className="size-4" /></button>
              <button className="btn" onClick={sample}>View a sample report</button>
            </div>
          </div>
          <div className="float loop mx-auto w-full max-w-[500px]"><Tilt><SkyWheel /></Tilt></div>
        </div>
      </div>
      <Marquee />
      <Showcase />

      <main className="mx-auto max-w-6xl overflow-x-clip px-4 py-12">
        <form ref={formRef} onSubmit={submit} noValidate className="no-print scroll-mt-20">
          <h2 className="reveal h2">Birth details</h2>
          <p className="mb-6 mt-1 text-sm text-muted">Calculated in your browser. Nothing is uploaded or stored.</p>
          <div className="reveal glow-border grid divide-hair rounded-2xl border border-hair bg-surface shadow-[0_30px_60px_-40px_rgba(94,36,40,0.4)] max-lg:divide-y lg:grid-cols-2 lg:divide-x">
            <PersonForm who="A" value={a} onChange={edit(setA)} showErrors={showErrors} />
            <PersonForm who="B" value={b} onChange={edit(setB)} showErrors={showErrors} />
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" className="btn btn-primary btn-lg w-full sm:w-auto">Calculate Guna Milan<ArrowRight aria-hidden className="arrow size-4" /></button>
          </div>
        </form>

        <div ref={resultsRef} className="scroll-mt-20">
          {result && (
            <div key={result.now.getTime()} className="mt-14 print:mt-0">
              {result.match.total >= 18 && <Petals />}
              <Hero result={result} onCopy={copy} onPick={pickKoota} />
              {fallback && <textarea readOnly aria-label="Report summary" className="field no-print mt-3 h-56 !p-3 font-mono !text-xs" value={fallback} onFocus={(e) => e.target.select()} />}

              <div role="tablist" aria-label="Report sections" className="no-print relative mt-10 flex border-b border-hair sm:w-fit sm:min-w-[30rem]">
                <span aria-hidden className="absolute bottom-[-1px] h-0.5 w-1/3 bg-gold transition-transform duration-300 ease-out" style={{ transform: `translateX(${TABS.findIndex(([k]) => k === tab) * 100}%)` }} />
                {TABS.map(([key, label], i) => (
                  <button key={key} id={`tab-${key}`} role="tab" aria-selected={tab === key} aria-controls={`panel-${key}`} tabIndex={tab === key ? 0 : -1}
                    className={`min-h-12 flex-1 basis-0 cursor-pointer px-1 text-sm font-semibold transition-colors max-sm:text-xs ${tab === key ? 'text-gold' : 'text-muted hover:text-ink'}`}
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
              <div id="panel-koota" role="tabpanel" aria-labelledby="tab-koota" className={`panel mt-8 ${tab === 'koota' ? '' : 'screen-hidden'}`}><KootaSection result={result} open={openKootas} onToggle={toggleKoota} /></div>
              <div id="panel-charts" role="tabpanel" aria-labelledby="tab-charts" className={`panel mt-8 ${tab === 'charts' ? '' : 'screen-hidden'}`}><ChartSection result={result} /></div>
              <div id="panel-insights" role="tabpanel" aria-labelledby="tab-insights" className={`panel mt-8 ${tab === 'insights' ? '' : 'screen-hidden'}`}><InsightSection result={result} /></div>

              <p className="mt-8 text-xs leading-relaxed text-muted">For cultural and informational guidance. Lookup tables and cancellation rules vary between traditions; consult a qualified astrologer before major decisions. A compatibility score is not medical, legal or relationship advice.</p>
            </div>
          )}
        </div>
      </main>
      </div>

      {mode === 'numero' && (
        <div className="no-print">
          <NumerologyView input={nInput} onChange={editNumero} result={nResult} onSubmit={() => setNResult(numerology(nInput))} onSample={sampleN} />
        </div>
      )}

      {mode === 'kundli' && result && <KundliReport result={result} />}
      {mode === 'numero' && nResult && <NumeroReport data={nResult} />}
      {!(mode === 'kundli' ? result : nResult) && <p className="print-only">Calculate a result first, then print the report.</p>}

      <footer className="no-print border-t border-hair">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-xs text-muted">
          <span className="text-base font-bold text-ink">{mode === 'kundli' ? 'Kundli Milan' : 'Ank Jyotish'}</span>
          <span>Lahiri ayanamsa · Whole-sign houses · Mean lunar node</span>
          <span>Place data © <a className="underline" href="https://www.geonames.org" target="_blank" rel="noreferrer">GeoNames</a>, CC BY 4.0</span>
        </div>
      </footer>

      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
        {toast && <p className="rise flex items-center gap-2 rounded-full border border-gold bg-raised px-4 py-3 text-sm shadow-2xl"><CheckCircle2 aria-hidden className="size-4 text-gold" />{toast}</p>}
      </div>
    </div>
  );
}
