import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { onEnter } from '../forms';
import { ArrowRight, Printer, ArrowDown, Grid3x3, Hash, CalendarRange, Sparkles, Mountain, Phone, Clover, Compass } from 'lucide-react';
import ModeShowcase from '../components/ModeShowcase';
import { Marquee, Tilt, Words } from '../components/Effects';
import Chakra from '../components/Chakra';
import { reducedMotion } from '../motion';
import { validateNumero, type Gender, type NumeroInput, type Numerology } from './engine';
import { Core, Future, Grid, Life, Lucky, Tools } from './sections';
import ShareButton from '../components/ShareButton';
import ProfileBar from '../components/ProfileBar';
import { Compat } from './CompatView';

const MARQUEE = ['1 Sun', '2 Moon', '3 Jupiter', '4 Rahu', '5 Mercury', '6 Venus', '7 Ketu', '8 Saturn', '9 Mars', 'Lo Shu', 'Mulank', 'Bhagyank', 'Pinnacle', 'Kua'] as const;
const OUTER = ['Sun', 'Moon', 'Jupiter', 'Rahu', 'Mercury', 'Venus', 'Ketu', 'Saturn', 'Mars'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TABS = [['core', 'Core numbers', Core], ['grid', 'Lo Shu grid', Grid], ['life', 'Love, money, career', Life], ['future', 'Future', Future], ['lucky', 'Lucky', Lucky], ['tools', 'Name & tools', Tools], ['compat', 'Compatibility', Compat]] as const;

interface Props { input: NumeroInput; onChange: (v: NumeroInput) => void; result: Numerology | null; onSubmit: () => void; onSample: () => void; onPrint: () => void; tab: string; onTab: (t: string) => void; scrollTick: number }

export default function NumerologyView({ input, onChange, result, onSubmit, onSample, onPrint, tab, onTab: setTab, scrollTick }: Props) {
  const [touched, setTouched] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const errors = validateNumero(input);
  const set = (patch: Partial<NumeroInput>) => onChange({ ...input, ...patch });
  // Scroll to the reading only after a new reveal, not when the page is reopened or the mode is switched.
  const seen = useRef(scrollTick);
  useEffect(() => {
    if (scrollTick === seen.current) return;
    seen.current = scrollTick;
    resultRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [scrollTick]);

  const submit = () => { setTouched(true); if (!Object.keys(errors).length) onSubmit(); };

  return (
    <div>
      <div className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(#000_55%,transparent)]"><span className="aurora aurora-a loop" /><span className="aurora aurora-b loop" /></div>
        <div className="hero-grid relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 md:grid-cols-[1.15fr_1fr] md:py-14">
          <div>
            <h1 className="text-[clamp(2rem,4.1vw,3.2rem)] font-extrabold leading-[1.14] tracking-[-0.045em]">
              <Words text="Your name." />
              <Words text="Your birth date." from={2} />
              <span className="block"><Words text="Your numbers." from={5} className="gradient-text" /></span>
            </h1>
            <p className="rise mt-5 max-w-[46ch] text-base leading-7 text-muted">Lo Shu grid, core numbers, love, money, career and a nine-year road map.</p>
            <div className="mt-6 flex flex-wrap gap-3"><button className="btn btn-glass" onClick={() => formRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' })}>Enter details<ArrowDown aria-hidden className="size-4" /></button><button className="btn" onClick={onSample}>View a sample reading</button></div>
          </div>
          <div className="mx-auto w-full max-w-[460px] max-md:max-w-[300px]"><Tilt><Chakra label="Rotating numerology chakra" outer={OUTER} inner={['1', '2', '3', '4', '5', '6', '7', '8', '9']} core={String(result ? result.lifePath : 9)} sub={result ? 'LIFE PATH' : 'ANK'} /></Tilt></div>
        </div>
      </div>

      <Marquee items={MARQUEE} />
      <ModeShowcase heading="What your numbers reveal" stats={[[9, 'Lo Shu grid cells'], [2, 'name systems'], [9, 'year road map'], [9, 'ruling grahas']]}
        tiles={[['Mulank & Bhagyank', '1-9', 'Driver and life path numbers', Hash], ['Lo Shu grid', '3x3', 'Present, missing and repeated', Grid3x3], ['Personal year', '9y', 'Your cycle, year by year', CalendarRange], ['Pinnacles', '4', 'Four life phases and challenges', Mountain],
          ['Love, money, career', '3', 'Traditional reading of each', Sparkles], ['Name & tools', 'A-Z', 'Pythagorean and Chaldean values', Phone], ['Lucky set', '5', 'Number, day, colour, gem, direction', Clover], ['Kua number', 'Feng Shui', 'Directions for your gender', Compass]]} />
      <div className="mx-auto max-w-6xl overflow-x-clip px-4 py-10">
        <div ref={formRef} role="form" aria-label="Numerology details" onKeyDown={onEnter(submit)} className="reveal glow-border card p-5 sm:p-8">
          <div className="mb-4"><ProfileBar kind="numero" idPrefix="n-prof" value={input} nameOf={(v) => v.name} onLoad={onChange} /></div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label" htmlFor="n-name">Full name (as on birth records)</label>
              <input id="n-name" className="field" value={input.name} maxLength={80} aria-invalid={touched && !!errors.name} onChange={(e) => set({ name: e.target.value })} />
              {touched && errors.name && <p role="alert" className="mt-1 text-sm text-bad">{errors.name}</p>}
            </div>
            <div>
              <label className="label" htmlFor="n-gender">Gender (only for Kua number)</label>
              <select id="n-gender" className="field" value={input.gender} onChange={(e) => set({ gender: e.target.value as Gender })}>
                <option value="">Not specified</option><option value="female">Female</option><option value="male">Male</option>
              </select>
            </div>
          </div>
          <fieldset className="mt-4">
            <legend className="label">Date of birth</legend>
            <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
              <select aria-label="Day" className="field nums" value={input.day} onChange={(e) => set({ day: +e.target.value })}>{Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
              <select aria-label="Month" className="field" value={input.month} onChange={(e) => set({ month: +e.target.value })}>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
              <select aria-label="Year" className="field nums" value={input.year} onChange={(e) => set({ year: +e.target.value })}>{Array.from({ length: 128 }, (_, i) => <option key={i} value={1900 + i}>{1900 + i}</option>)}</select>
            </div>
            {errors.date && <p role="alert" className="mt-1 text-sm text-bad">{errors.date}</p>}
          </fieldset>
          <div className="mt-6 flex justify-end"><button type="button" onClick={submit} className="btn btn-primary btn-lg w-full sm:w-auto">Reveal my numbers<ArrowRight aria-hidden className="arrow size-4" /></button></div>
        </div>

        <div ref={resultRef} className="scroll-mt-28">
          {result && (
            <div key={result.now.getTime()} className="mt-12">
              <header className="inverse card glow-border flex flex-wrap items-center justify-between gap-5 p-6 md:p-10">
                <div>
                  <p className="text-sm font-bold text-gold">Numerology reading</p>
                  <h2 className="mt-1 break-words text-3xl font-extrabold tracking-tight md:text-5xl">{result.input.name}</h2>
                  <p className="nums mt-2 text-muted">{result.input.day} {MONTHS[result.input.month - 1]} {result.input.year} · Mulank {result.mulank} · Bhagyank {result.lifePath}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button className="btn btn-primary" onClick={onPrint}><Printer aria-hidden className="size-4" />{t('Download / Print Reading')}</button>
                  <ShareButton file="numerology-reading.png" card={() => ({ eyebrow: 'Numerology reading', title: result.input.name, big: String(result.lifePath), bigLabel: 'Bhagyank (Life Path)',
                    lines: [['Mulank (Birth number)', String(result.mulank)], ['Bhagyank (Life Path)', String(result.lifePath)]], footer: 'Ank Jyotish · Kundli Milan app' })} />
                </div>
              </header>
              <div role="tablist" aria-label="Numerology sections" className="mt-8 flex gap-2 overflow-x-auto pb-1">
                {TABS.map(([key, label]) => (
                  <button key={key} role="tab" id={`nt-${key}`} aria-controls="n-panel" aria-selected={tab === key} onClick={() => setTab(key)}
                    className={`min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-bold transition-all ${tab === key ? 'scale-105 border-gold bg-gold text-void' : 'border-hair bg-surface text-muted hover:text-ink'}`}>{t(label)}</button>
                ))}
              </div>
              {TABS.map(([key, , Section]) => tab === key && <div key={key} id="n-panel" role="tabpanel" aria-labelledby={`nt-${key}`} className="panel mt-6"><Section d={result} /></div>)}
              <p className="mt-8 text-xs leading-relaxed text-muted">Numerology is a traditional belief system for reflection. It does not predict events, and it is not financial, medical or relationship advice.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
