import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { ArrowRight, Printer, ArrowDown, Orbit, Hourglass, Grid3x3, Home, Sparkles, Compass, Moon, Gem } from 'lucide-react';
import ModeShowcase from '../components/ModeShowcase';
import Chakra from '../components/Chakra';
import PersonForm from '../components/PersonForm';
import Mandala from '../components/Mandala';
import { Marquee, Tilt, Words } from '../components/Effects';
import { onEnter } from '../forms';
import { reducedMotion } from '../motion';
import { validateInput } from '../engine/astroEngine';
import { SIGNS, NAKSHATRAS, PLANET_NAMES } from '../engine/ashtakootData';
import { VARGAS } from '../engine/janam';
import type { BirthInput } from '../engine/types';
import type { Person } from '../report';
import { Career, Marriage } from './timingSections';
import ShareButton from '../components/ShareButton';
import { dashaAt } from '../engine/dasha';
import { Gems, KP, LalKitab, NameLetters } from './guideSections';
import { Muhurat, Today, Varsha, VratDates } from './todaySections';
import { LifeAreas, Outlook, PlanetAnalysis } from './predictSections';
import { Ashtakavarga, Charts, Dasha, Houses, Overview, Remedies, Transits, Yogas } from './sections';

const ZODIAC = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map((g) => g + '\uFE0E');
const GRAHAS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
const MARQUEE_EXTRA = ['Vimshottari', 'Ashtakavarga', 'Navamsa', 'Gochar', 'Yogas', 'Panchang'] as const;
export const JANAM_TABS = [['overview', 'Overview'], ['today', 'Today'], ['charts', 'Charts'], ['dasha', 'Dasha'], ['houses', 'Houses'], ['yogas', 'Yogas & Doshas'], ['planets', 'Planet analysis'], ['marriage', 'Marriage'], ['career', 'Career peak'], ['areas', 'Life areas'], ['outlook', 'Outlook'], ['muhurat', 'Muhurat'], ['varsha', 'Varshaphal'], ['ashtak', 'Ashtakavarga'], ['transit', 'Transits'], ['remedies', 'Remedies'], ['gems', 'Gemstone guide'], ['kp', 'KP sub-lords'], ['lalkitab', 'Lal Kitab'], ['vrat', 'Vrat dates'], ['names', 'Name letters']] as const;
const VIEW = { overview: Overview, today: Today, muhurat: Muhurat, varsha: Varsha, charts: Charts, dasha: Dasha, houses: Houses, yogas: Yogas, planets: PlanetAnalysis, marriage: Marriage, career: Career, areas: LifeAreas, outlook: Outlook, ashtak: Ashtakavarga, transit: Transits, remedies: Remedies, gems: Gems, kp: KP, lalkitab: LalKitab, vrat: VratDates, names: NameLetters };

interface Props { input: BirthInput; onChange: (v: BirthInput) => void; result: Person | null; now: Date; onSubmit: () => void; onSample: () => void; onPrint: () => void; tab: string; onTab: (t: string) => void; scrollTick: number }

export default function JanamView({ input, onChange, result, now, onSubmit, onSample, onPrint, tab, onTab, scrollTick }: Props) {
  const [showErrors, setShowErrors] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const seen = useRef(scrollTick);
  useEffect(() => {
    if (scrollTick === seen.current) return;
    seen.current = scrollTick;
    ref.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [scrollTick]);
  const submit = () => { setShowErrors(true); if (!Object.keys(validateInput(input)).length) onSubmit(); };
  const Section = VIEW[(tab in VIEW ? tab : 'overview') as keyof typeof VIEW];

  return (
    <div>
      <div className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0"><span className="aurora aurora-a loop" /><span className="aurora aurora-b loop" /></div>
        <Mandala className="absolute -left-48 -top-40 size-[620px] text-gold opacity-20 max-md:opacity-[.07]" />
        <div className="hero-grid relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-[1.15fr_1fr] md:py-16">
          <div>
          <h1 className="text-[clamp(2rem,4.1vw,3.2rem)] font-extrabold leading-[1.14] tracking-[-0.045em]">
            <Words text="One birth chart." />
            <Words text="Every detail" from={3} />
            <span className="block"><Words text="an astrologer needs." from={5} className="gradient-text" /></span>
          </h1>
          <p className="rise mt-5 max-w-[56ch] text-base leading-7 text-muted">Divisional charts D1 to D60, full Vimshottari table, Ashtakavarga, yogas, doshas, houses, transits, Sade Sati and remedies, from real Lahiri positions.</p>
          <div className="mt-6 flex flex-wrap gap-3"><button className="btn btn-glass" onClick={() => formRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' })}>Enter details<ArrowDown aria-hidden className="size-4" /></button><button className="btn" onClick={onSample}>View a sample chart</button></div>
          </div>
          <div className="mx-auto w-full max-w-[460px] max-md:max-w-[300px]"><Tilt><Chakra label="Rotating zodiac chakra" outer={ZODIAC} inner={GRAHAS} core={result ? SIGNS[result.chart.asc.sign].slice(0, 3) : 'Om'} sub={result ? 'LAGNA' : 'JANAM'} /></Tilt></div>
        </div>
      </div>
      <Marquee items={[...SIGNS, ...MARQUEE_EXTRA]} />
      <ModeShowcase heading="Everything an astrologer checks" stats={[[VARGAS.length, 'divisional charts'], [120, 'year Vimshottari cycle'], [337, 'Sarva Ashtakavarga bindus'], [9, 'grahas calculated']]}
        tiles={[['Divisional charts', `D1-D${VARGAS[VARGAS.length - 1].n}`, 'Navamsa, Dashamsa and every Varga', Orbit], ['Vimshottari Dasha', '120y', 'Maha, Antar and Pratyantar', Hourglass], ['Ashtakavarga', '337', 'Bhinna and Sarva tables', Grid3x3], ['Bhava', '12', 'Houses, lords and aspects', Home],
          ['Yogas & Doshas', '20+', 'Raja, Dhana, Kaal Sarp and more', Sparkles], ['Transits', 'Any date', 'Gochar from Moon and Lagna', Compass], ['Sade Sati', '7.5y', 'Saturn over your Moon', Moon], ['Remedies', '4', 'Gem, day, colour and mantra', Gem]]} />
      <div className="mx-auto max-w-6xl overflow-x-clip px-4 py-10">
        <div ref={formRef} role="form" aria-label="Janam Kundli details" onKeyDown={onEnter(submit)} className="reveal glow-border glass rounded-2xl">
          <PersonForm who="J" value={input} onChange={onChange} showErrors={showErrors} />
          <div className="flex justify-end px-5 pb-6 sm:px-8"><button type="button" onClick={submit} className="btn btn-primary btn-lg w-full sm:w-auto">Generate Janam Kundli<ArrowRight aria-hidden className="arrow size-4" /></button></div>
        </div>
        <div ref={ref} className="scroll-mt-28">
          {result && (
            <div key={result.chart.utc.getTime() + now.getTime()} className="mt-12">
              <header className="inverse card glow-border flex flex-wrap items-center justify-between gap-5 p-6 md:p-10">
                <div>
                  <p className="text-sm font-bold text-gold">Janam Kundli</p>
                  <h2 className="mt-1 break-words text-3xl font-extrabold tracking-tight md:text-5xl">{result.input.name}</h2>
                  <p className="mt-2 text-muted">Lagna {SIGNS[result.chart.asc.sign]} · Rashi {SIGNS[result.chart.planets.Mo.sign]} · {NAKSHATRAS[result.chart.planets.Mo.nakshatra]} pada {result.chart.planets.Mo.pada}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button className="btn btn-primary" onClick={onPrint}><Printer aria-hidden className="size-4" />{t('Download / Print Report')}</button>
                  <ShareButton file="janam-kundli.png" card={() => { const c = result.chart; const d = dashaAt(c.planets.Mo.lon, c.utc, now); return ({ eyebrow: 'Janam Kundli', title: result.input.name, big: SIGNS[c.asc.sign], bigLabel: 'Lagna (Ascendant)',
                    lines: [['Rashi (Moon sign)', SIGNS[c.planets.Mo.sign]], ['Nakshatra', `${NAKSHATRAS[c.planets.Mo.nakshatra]} pada ${c.planets.Mo.pada}`], ['Sun sign (sidereal)', SIGNS[c.planets.Su.sign]], ...(d ? [['Running dasha', `${PLANET_NAMES[d.maha].split(' ')[0]} / ${PLANET_NAMES[d.antar].split(' ')[0]}`] as [string, string]] : [])], footer: 'Vedic birth chart · Kundli Milan app' }); }} />
                </div>
              </header>
              <div role="tablist" aria-label="Janam Kundli sections" className="mt-8 flex gap-2 overflow-x-auto pb-1">
                {JANAM_TABS.map(([key, label]) => (
                  <button key={key} role="tab" id={`jt-${key}`} aria-controls="j-panel" aria-selected={tab === key} onClick={() => onTab(key)}
                    className={`min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-bold transition-all ${tab === key ? 'scale-105 border-gold bg-gold text-void' : 'border-hair bg-surface text-muted hover:text-ink'}`}>{t(label)}</button>
                ))}
              </div>
              <div key={tab} id="j-panel" role="tabpanel" aria-labelledby={`jt-${tab}`} className="panel mt-6"><Section p={result} now={now} /></div>
              <p className="mt-8 text-xs leading-relaxed text-muted">Astrology is a traditional belief system for reflection. Rules differ between schools; consult a qualified astrologer before major decisions. Nothing here is medical, legal or financial advice.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
