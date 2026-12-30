import { useEffect, useRef, useState } from 'react';
import { t, useLang, setLang } from './i18n';
import { flushSync } from 'react-dom';
import NumerologyView from './numerology/NumerologyView';
import { numerology, type NumeroInput, type Numerology } from './numerology/engine';
import KundliReport from './print/KundliReport';
import NumeroReport from './print/NumeroReport';
import { CompatPrint } from './numerology/CompatView';
import Mandala from './components/Mandala';
import { Palette, Moon, Sun, Orbit, ArrowDown, ArrowRight, CheckCircle2, Hash, Heart, Pause, Play, Printer, RotateCcw, Users } from 'lucide-react';
import PersonForm from './components/PersonForm';
import Hero from './components/Hero';
import KootaSection from './components/KootaSection';
import ChartSection from './components/ChartSection';
import InsightSection from './components/InsightSection';
import SkyWheel from './components/SkyWheel';
import { MatchOverview, Horoscopes, DashaBoth } from './components/MatchExtras';
import Assistant from './components/Assistant';
import MatchReportView from './components/MatchReportView';
import CosmoraIntro from './components/CosmoraIntro';
import { HeroSky, Marquee, Petals, Tilt, ToTop, Words } from './components/Effects';
import Showcase from './components/Showcase';
import { computeChart, formatDegree, lahiriAyanamsa, validateInput } from './engine/astroEngine';
import { match } from './engine/ashtakoot';
import { summaryText, type Person, type Result } from './report';
import { SAMPLE_A, SAMPLE_B, emptyPerson } from './sample';
import type { BirthInput } from './engine/types';
import { reducedMotion, useAmbientMotion } from './motion';
import Logo from './components/Logo';
import JanamView from './janam/JanamView';
import JanamReport from './print/JanamReport';
import { loadSaved, useResume } from './persist';
import { onEnter } from './forms';
import { validateNumero } from './numerology/engine';

const TABS = [['overview', 'Overview'], ['koota', 'Ashtakoot'], ['insights', 'Dosha & Insights'], ['report', 'Full report'], ['charts', 'Kundli Charts'], ['horo', 'Horoscopes'], ['dasha', 'Dasha']] as const;
type Tab = (typeof TABS)[number][0];

function calculate(a: BirthInput, b: BirthInput): Result {
  const ca = computeChart(a), cb = computeChart(b);
  return { a: { input: a, chart: ca }, b: { input: b, chart: cb }, match: match(ca, cb), now: new Date() };
}

type Mode = 'kundli' | 'janam' | 'numero';
const emptyNumero: NumeroInput = { name: '', day: 1, month: 1, year: 1996, gender: '' };
const sampleNumero: NumeroInput = { name: 'Ananya Sharma', day: 14, month: 3, year: 1996, gender: 'female' };

interface Saved {
  mode: Mode; a: BirthInput; b: BirthInput; calculated: boolean; tab: Tab; openKootas: string[]; still: boolean;
  nInput: NumeroInput; revealed: boolean; nTab: string; dark: boolean; j: BirthInput; jCalc: boolean; jTab: string;
}

const isValid = (p: BirthInput) => !Object.keys(validateInput(p)).length;

/** Rebuilds the last session. Results are recalculated from the saved inputs, never stored. */
function restore() {
  const s = loadSaved<Saved>();
  const a = { ...emptyPerson('Bride / Partner 1'), ...s.a };
  const b = { ...emptyPerson('Groom / Partner 2'), ...s.b };
  const nInput = { ...emptyNumero, ...s.nInput };
  let result: Result | null = null;
  let nResult: Numerology | null = null;
  const j = { ...emptyPerson('Janam Kundli'), ...s.j };
  let jResult: Person | null = null;
  try {
    if (s.calculated && isValid(a) && isValid(b)) result = calculate(a, b);
    if (s.jCalc && isValid(j)) jResult = { input: j, chart: computeChart(j) };
    if (s.revealed && !Object.keys(validateNumero(nInput)).length) nResult = numerology(nInput);
  } catch { /* saved data from an older version: start without a result */ }
  const mode: Mode = s.mode === 'numero' || s.mode === 'janam' ? s.mode : 'kundli';
  document.documentElement.dataset.mode = mode;
  document.documentElement.dataset.theme = s.dark ? 'dark' : 'light';
  const tab: Tab = TABS.some(([k]) => k === s.tab) ? s.tab! : 'overview';
  return { a, b, nInput, result, nResult, j, jResult, jTab: s.jTab ?? 'overview', mode, tab, openKootas: Array.isArray(s.openKootas) ? s.openKootas : [], still: !!s.still, dark: !!s.dark, nTab: s.nTab ?? 'core', returning: !!s.mode };
}

/** Every launch starts clean on the Kundli Milan page. Only the theme choices (dark mode, still mode) survive. */
function freshStart() {
  const r = restore();
  document.documentElement.dataset.mode = 'kundli';
  return {
    ...r,
    a: emptyPerson('Bride / Partner 1'), b: emptyPerson('Groom / Partner 2'), nInput: emptyNumero, j: emptyPerson('Janam Kundli'),
    result: null as Result | null, nResult: null as Numerology | null, jResult: null as Person | null,
    jTab: 'overview', nTab: 'core', mode: 'kundli' as Mode, tab: 'overview' as Tab, openKootas: [] as string[], returning: false,
  };
}

// Always open at the very top; the browser must not restore an old scroll position.
try { history.scrollRestoration = 'manual'; } catch { /* ignore */ }

export default function App() {
  const lang = useLang();
  const [saved] = useState(freshStart);
  useEffect(() => {
    const top = () => window.scrollTo(0, 0);
    top();
    const t = setTimeout(top, 60);
    window.addEventListener('pageshow', top);
    return () => { clearTimeout(t); window.removeEventListener('pageshow', top); };
  }, []);
  const [a, setA] = useState(saved.a);
  const [b, setB] = useState(saved.b);
  const [result, setResult] = useState<Result | null>(saved.result);
  const [showErrors, setShowErrors] = useState(false);
  const [tab, setTab] = useState<Tab>(saved.tab);
  const [toast, setToast] = useState('');
  const [fallback, setFallback] = useState('');
  const resultsRef = useRef<HTMLDivElement>(null);
  const [scrollTick, setScrollTick] = useState(0);
  const [openKootas, setOpenKootas] = useState<string[]>(saved.openKootas);
  const formRef = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(saved.still);
  useAmbientMotion();
  const [mode, setMode] = useState<Mode>(saved.mode);
  const [nInput, setNInput] = useState<NumeroInput>(saved.nInput);
  const [nResult, setNResult] = useState<Numerology | null>(saved.nResult);
  const [nTab, setNTab] = useState(saved.nTab);
  const [dark, setDark] = useState(saved.dark);
  const [j, setJ] = useState(saved.j);
  const [jResult, setJResult] = useState<Person | null>(saved.jResult);
  const [jTab, setJTab] = useState(saved.jTab);
  const [jTick, setJTick] = useState(0);
  const editJ = (v: BirthInput) => { setJ(v); setJResult(null); };
  const genJ = (v: BirthInput) => { setJResult({ input: v, chart: computeChart(v) }); setJTab('overview'); setJTick((n) => n + 1); };
  const sampleJ = () => { setJ(SAMPLE_A); genJ(SAMPLE_A); };
  useEffect(() => {
    // light haptic tick on buttons (Android WebView / supported browsers)
    const tick = (e: Event) => { if ((e.target as HTMLElement).closest('button,[role=tab]')) try { navigator.vibrate?.(8); } catch { /* ignore */ } };
    document.addEventListener('click', tick, true);
    return () => document.removeEventListener('click', tick, true);
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }, [dark]);
  useEffect(() => {
    // cursor spotlight on cards + tap ripple on buttons (delegated, cheap)
    if (reducedMotion()) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const c = (e.target as HTMLElement).closest?.('.card') as HTMLElement | null; if (!c) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); });
    };
    const down = (e: PointerEvent) => {
      const b = (e.target as HTMLElement).closest?.('.btn') as HTMLElement | null; if (!b) return;
      const r = b.getBoundingClientRect(); const d = Math.max(r.width, r.height) * 2;
      const s = document.createElement('span'); s.className = 'ripple';
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.appendChild(s); setTimeout(() => s.remove(), 650);
    };
    document.addEventListener('pointermove', move as EventListener, { passive: true });
    document.addEventListener('pointerdown', down as EventListener, { passive: true });
    return () => { document.removeEventListener('pointermove', move as EventListener); document.removeEventListener('pointerdown', down as EventListener); };
  }, []);
  const [ui, setUi] = useState<string>(() => { try { return localStorage.getItem('km-ui') || 'glass'; } catch { return 'glass'; } });
  const [uiOpen, setUiOpen] = useState(false);
  useEffect(() => { document.documentElement.dataset.ui = ui; try { localStorage.setItem('km-ui', ui); } catch { /* ignore */ } }, [ui]);
  useEffect(() => {
    if (!uiOpen) return;
    const close = (e: Event) => { if (!(e.target as HTMLElement).closest?.('.ui-pop,.ui-pop-btn')) setUiOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setUiOpen(false); };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [uiOpen]);
  /** Run a DOM-changing update inside a view transition of the given flavour. */
  const morph = (kind: 'wipe' | 'morph', e: React.MouseEvent | null, apply: () => void) => {
    const r = document.documentElement;
    if (e) { r.style.setProperty('--wipe-x', `${e.clientX}px`); r.style.setProperty('--wipe-y', `${e.clientY}px`); }
    if (reducedMotion() || !document.startViewTransition) { apply(); return; }
    r.dataset.vt = kind;
    const t = document.startViewTransition(() => flushSync(apply));
    t.finished.finally(() => { delete r.dataset.vt; });
  };
  const pickUi = (v: string, e: React.MouseEvent) => { if (v !== ui) morph('morph', e, () => setUi(v)); setUiOpen(false); };
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const c = getComputedStyle(document.documentElement).getPropertyValue('--color-void').trim();
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c);
    });
    return () => cancelAnimationFrame(id);
  }, [dark, mode]);
  const [nTick, setNTick] = useState(0);
  const reveal = (v: NumeroInput) => { setNResult(numerology(v)); setNTab('core'); setNTick((n) => n + 1); };
  useResume({ mode, a, b, calculated: !!result, tab, openKootas, still, nInput, revealed: !!nResult, nTab, dark, j, jCalc: !!jResult, jTab });
  const editNumero = (v: NumeroInput) => { setNInput(v); setNResult(null); };
  const sampleN = () => { setNInput(sampleNumero); reveal(sampleNumero); };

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
    if (!reducedMotion() && document.startViewTransition) { document.documentElement.dataset.vt = 'wipe'; document.startViewTransition(apply).finished.finally(() => { delete document.documentElement.dataset.vt; }); }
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

  const submit = () => {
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

  /** Some embedded viewers block printing without any error, so say what to do. */
  const print = () => {
    const native = (window as unknown as { AndroidPrint?: { print: () => void } }).AndroidPrint;
    if (native) { native.print(); return; }
    let started = false;
    window.addEventListener('beforeprint', () => { started = true; }, { once: true });
    window.print();
    setTimeout(() => { if (!started) setToast('Printing is blocked here. Open the downloaded HTML file and print from there.'); }, 400);
  };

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
      <div className="orbs no-print" aria-hidden><span className="orb orb-1 loop" /><span className="orb orb-2 loop" /><span className="orb orb-3 loop" /><span className="orb orb-4 loop" /></div>
      <CosmoraIntro />
      <ToTop />
      <header className="glass-bar no-print sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 px-4 py-1 sm:flex-nowrap sm:py-2">
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); }} className="flex min-h-11 items-center gap-3">
            <Logo className="size-11 shrink-0" />
            <span className="whitespace-nowrap text-xl font-extrabold tracking-tight leading-none max-sm:text-lg max-[380px]:hidden">{mode === 'kundli' ? 'Kundli Milan' : mode === 'janam' ? 'Janam Kundli' : 'Ank Jyotish'}</span>
          </a>
          <span className="nums mr-auto hidden whitespace-nowrap border-l border-hair pl-4 text-xs text-muted 2xl:inline">{mode === 'kundli' ? `Lahiri / Chitrapaksha ${formatDegree(lahiriAyanamsa(new Date()))}` : mode === 'janam' ? 'D1 to D60 · Dasha · Ashtakavarga' : 'Pythagorean · Chaldean · Lo Shu'}</span>
          <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <nav className="flex gap-0.5" aria-label="Quick actions">
            <button className="nav-btn !w-auto px-2 text-xs font-extrabold" onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')} aria-label={lang === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'} title={lang === 'hi' ? 'English' : 'हिंदी'}>{lang === 'hi' ? 'EN' : 'हि'}</button>
            <button className="nav-btn" onClick={(e) => morph('wipe', e, () => setDark((v) => !v))} aria-pressed={dark} aria-label="Dark theme" title={dark ? 'Switch to light theme' : 'Switch to dark theme'}>{dark ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />}</button>
            <span className="relative">
              <button className="nav-btn ui-pop-btn" onClick={() => setUiOpen((v) => !v)} aria-expanded={uiOpen} aria-haspopup="true" aria-label="Choose UI style" title="UI style"><Palette aria-hidden className="size-4" /></button>
              {uiOpen && (
                <div className="ui-pop" role="menu" aria-label="UI style">
                  {([['glass', 'Glass', 'Frosted, soft'], ['solid', 'Solid', 'Flat, crisp'], ['neon', 'Neon', 'Glowing edges'], ['paper', 'Soft', 'Raised, tactile'], ['bold', 'Bold', 'Hard shadows']] as const).map(([k, n, d]) => (
                    <button key={k} role="menuitemradio" aria-checked={ui === k} className="ui-opt" onClick={(e) => pickUi(k, e)}>
                      <span className={`ui-swatch ui-sw-${k}`} aria-hidden /><span className="ui-meta"><b>{n}</b><small>{d}</small></span>
                    </button>
                  ))}
                </div>
              )}
            </span>
            <button className="nav-btn max-sm:hidden" onClick={() => setStill((v) => !v)} aria-pressed={still} aria-label="Pause background motion" title={still ? 'Play motion' : 'Pause motion'}>{still ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}</button>
            <button className="nav-btn" onClick={mode === 'kundli' ? sample : mode === 'janam' ? sampleJ : sampleN} aria-label="Load Sample Couple" title={mode === 'kundli' ? 'Load Sample Couple' : 'Load sample reading'}><Users aria-hidden className="size-4" /><span className="max-lg:hidden">Sample</span></button>
            <button className="nav-btn" onClick={mode === 'kundli' ? reset : mode === 'janam' ? () => editJ(emptyPerson('Janam Kundli')) : () => editNumero(emptyNumero)} aria-label="Reset" title="Reset"><RotateCcw aria-hidden className="size-4" /><span className="max-lg:hidden">Reset</span></button>
            <button className="nav-btn" disabled={!(mode === 'kundli' ? result : mode === 'janam' ? jResult : nResult)} onClick={print} aria-label="Print / Save PDF Report" title="Print / Save PDF Report"><Printer aria-hidden className="size-4" /><span className="max-lg:hidden">Report</span></button>
          </nav>
          <div role="group" aria-label="Choose experience" className="mode-switch relative ml-auto grid grid-cols-3 rounded-full border border-hair bg-surface p-1 max-sm:hidden">
            <span aria-hidden className="absolute inset-y-1 left-1 w-[calc(33.333%-3px)] rounded-full bg-gold transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.5,1)]" style={{ transform: `translateX(${['kundli', 'janam', 'numero'].indexOf(mode) * 100}%)` }} />
            {([['kundli', 'Match', Heart], ['janam', 'Janam', Orbit], ['numero', 'Numerology', Hash]] as const).map(([key, label, Icon]) => (
              <button key={key} aria-pressed={mode === key} aria-label={t(label)} onClick={(e) => switchMode(key, e)} className={`relative z-10 flex min-h-10 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold transition-colors ${mode === key ? 'text-void' : 'text-muted hover:text-ink'}`}>
                <Icon aria-hidden className="size-4" /><span className="max-md:hidden">{t(label)}</span>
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
        <div className="hero-grid relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 md:grid-cols-[1.15fr_1fr] md:py-14">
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
              <button className="btn btn-glass" onClick={() => formRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })}>Enter details<ArrowDown aria-hidden className="size-4" /></button>
              <button className="btn" onClick={sample}>View a sample report</button>
            </div>
          </div>
          <div className="float loop mx-auto w-full max-w-[500px] max-md:max-w-[300px]"><Tilt><SkyWheel /></Tilt></div>
        </div>
      </div>
      <Marquee />
      <Showcase />

      <main className="mx-auto max-w-6xl overflow-x-clip px-4 py-12">
        <div ref={formRef} role="form" aria-label="Birth details" onKeyDown={onEnter(submit)} className="no-print scroll-mt-28">
          <h2 className="reveal h2">Birth details</h2>
          <p className="mb-6 mt-1 text-sm text-muted">Calculated in your browser. Nothing is uploaded. Entries are saved only on this device; Reset clears them.</p>
          <div className="reveal glow-border glass z-10 grid divide-hair rounded-2xl shadow-[0_30px_60px_-40px_rgba(94,36,40,0.4)] max-lg:divide-y lg:grid-cols-2 lg:divide-x">
            <PersonForm who="A" value={a} onChange={edit(setA)} showErrors={showErrors} />
            <PersonForm who="B" value={b} onChange={edit(setB)} showErrors={showErrors} />
          </div>
          <div className="mt-6 flex justify-end">
            <button type="button" onClick={submit} className="btn btn-primary btn-lg w-full sm:w-auto">Calculate Guna Milan<ArrowRight aria-hidden className="arrow size-4" /></button>
          </div>
        </div>

        <div ref={resultsRef} className="scroll-mt-28">
          {result && (
            <div key={result.now.getTime()} className="mt-14 print:mt-0">
              {result.match.total >= 18 && <Petals />}
              <Hero result={result} onCopy={copy} onPick={pickKoota} onPrint={print} />
              {fallback && <textarea readOnly aria-label="Report summary" className="field no-print mt-3 h-56 !p-3 font-mono !text-xs" value={fallback} onFocus={(e) => e.target.select()} />}

              <div role="tablist" aria-label="Report sections" className="tab-strip no-print mt-10">
                {TABS.map(([key, label], i) => (
                  <button key={key} id={`tab-${key}`} role="tab" aria-selected={tab === key} aria-controls={`panel-${key}`} tabIndex={tab === key ? 0 : -1}
                    className="tab-chip"
                    onClick={(e) => { setTab(key); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }}
                    onKeyDown={(e) => {
                      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                      if (!step) return;
                      const next = TABS[(i + step + TABS.length) % TABS.length][0];
                      setTab(next);
                      document.getElementById(`tab-${next}`)?.focus();
                    }}>{t(label)}</button>
                ))}
              </div>
              <div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" className={`panel mt-8 ${tab === 'overview' ? '' : 'screen-hidden'}`}><MatchOverview result={result} /></div>
              <div id="panel-koota" role="tabpanel" aria-labelledby="tab-koota" className={`panel mt-8 ${tab === 'koota' ? '' : 'screen-hidden'}`}>
          <KootaSection result={result} open={openKootas} onToggle={toggleKoota} /></div>
              <div id="panel-charts" role="tabpanel" aria-labelledby="tab-charts" className={`panel mt-8 ${tab === 'charts' ? '' : 'screen-hidden'}`}><ChartSection result={result} /></div>
              <div id="panel-report" role="tabpanel" aria-labelledby="tab-report" className={`panel mt-8 ${tab === 'report' ? '' : 'screen-hidden'}`}>{tab === 'report' && <MatchReportView result={result} />}</div>
              <div id="panel-horo" role="tabpanel" aria-labelledby="tab-horo" className={`panel mt-8 ${tab === 'horo' ? '' : 'screen-hidden'}`}>{tab === 'horo' && <Horoscopes result={result} />}</div>
              <div id="panel-dasha" role="tabpanel" aria-labelledby="tab-dasha" className={`panel mt-8 ${tab === 'dasha' ? '' : 'screen-hidden'}`}>{tab === 'dasha' && <DashaBoth result={result} />}</div>
              <div id="panel-insights" role="tabpanel" aria-labelledby="tab-insights" className={`panel mt-8 ${tab === 'insights' ? '' : 'screen-hidden'}`}><InsightSection result={result} /></div>

              <p className="mt-8 text-xs leading-relaxed text-muted">For cultural and informational guidance. Lookup tables and cancellation rules vary between traditions; consult a qualified astrologer before major decisions. A compatibility score is not medical, legal or relationship advice.</p>
            </div>
          )}
        </div>
      </main>
      </div>

      {mode === 'janam' && (
        <div className="no-print">
          <JanamView input={j} onChange={editJ} result={jResult} now={new Date()} onSubmit={() => genJ(j)} onSample={sampleJ} onPrint={print} tab={jTab} onTab={setJTab} scrollTick={jTick} />
        </div>
      )}

      {mode === 'numero' && (
        <div className="no-print">
          <NumerologyView input={nInput} onChange={editNumero} result={nResult} onSubmit={() => reveal(nInput)} onSample={sampleN} onPrint={print} tab={nTab} onTab={setNTab} scrollTick={nTick} />
        </div>
      )}

      {mode === 'kundli' && result && <KundliReport result={result} />}
      {mode === 'janam' && jResult && <JanamReport p={jResult} now={new Date()} />}
      {mode === 'numero' && nResult && <NumeroReport data={nResult} />}
      {mode === 'numero' && nResult && <CompatPrint />}
      {!(mode === 'kundli' ? result : mode === 'janam' ? jResult : nResult) && <p className="print-only">Calculate a result first, then print the report.</p>}

      <nav className="bottom-nav no-print sm:hidden" aria-label="Choose experience" style={{ ['--bn-i' as string]: mode === 'kundli' ? 0 : mode === 'janam' ? 1 : 2 }}>
        {([['kundli', 'Match', Heart], ['janam', 'Janam', Orbit], ['numero', 'Numerology', Hash]] as const).map(([key, label, Icon]) => (
          <button key={key} aria-current={mode === key ? 'page' : undefined} onClick={(e) => switchMode(key, e)} className="bn-item">
            <span className="bn-pill"><Icon aria-hidden className="size-5" /></span>
            <span className="bn-label">{t(label)}</span>
          </button>
        ))}
      </nav>

      <Assistant ctx={{ mode, result, person: mode === 'janam' ? jResult : result?.a ?? null, numero: nResult }} />

      <footer className="no-print border-t border-hair">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-xs text-muted">
          <span className="text-base font-bold text-ink">{mode === 'kundli' ? 'Kundli Milan' : mode === 'janam' ? 'Janam Kundli' : 'Ank Jyotish'}</span>
          <span>Lahiri ayanamsa · Whole-sign houses · Mean lunar node · v1215b</span>
          <span>Place data © <a className="underline" href="https://www.geonames.org" target="_blank" rel="noreferrer">GeoNames</a>, CC BY 4.0</span>
        </div>
      </footer>

      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
        {toast && <p className="rise flex items-center gap-2 rounded-full border border-gold bg-raised px-4 py-3 text-sm shadow-2xl"><CheckCircle2 aria-hidden className="size-4 text-gold" />{toast}</p>}
      </div>
    </div>
  );
}


