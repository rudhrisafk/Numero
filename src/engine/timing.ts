import { dignity, siderealLongitude, type Chart } from './astroEngine';
import { PLANET_NAMES, SIGN_LORDS, SIGNS } from './ashtakootData';
import { dashaTable } from './dasha';
import { houses, vargaChart } from './janam';
import { planetReports } from './predict';
import type { PlanetId } from './types';

const YEAR = 365.2425 * 86400000;
const short = (id: PlanetId) => PLANET_NAMES[id].split(' ')[0];
const lordOfHouse = (c: Chart, h: number): PlanetId => SIGN_LORDS[(c.asc.sign + h - 1) % 12];
const signOfHouse = (c: Chart, h: number) => (c.asc.sign + h - 1) % 12;
const fmt = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
export const fmtRange = (a: Date, b: Date) => `${fmt(a)} to ${fmt(b)}`;

/* ---------- Periods: Vimshottari relevance plus Jupiter and Saturn influence ---------- */

export interface TimingDef { primary: number; houses: number[]; karakas: PlanetId[]; fromAge: number; toAge: number }
export interface TimingWindow {
  start: Date; end: Date; maha: PlanetId; antar: PlanetId; score: number; strength: 'Strong' | 'Good' | 'Possible';
  reasons: string[]; bestMonths: { start: Date; end: Date } | null; transit: string; ageStart: number; ageEnd: number; state: 'past' | 'running' | 'upcoming';
}

const JUP_ASPECT = [0, 4, 6, 8], SAT_ASPECT = [0, 2, 6, 9];
const infl = (planetSign: number, target: number, offsets: number[]) => offsets.includes(((target - planetSign) % 12 + 12) % 12);

const monthCache = new Map<number, { ju: number; sa: number }>();
function slow(t: number) {
  const key = Math.floor(t / (30 * 86400000));
  let v = monthCache.get(key);
  if (!v) { const d = new Date(key * 30 * 86400000 + 15 * 86400000); v = { ju: Math.floor(siderealLongitude('Ju', d) / 30), sa: Math.floor(siderealLongitude('Sa', d) / 30) }; monthCache.set(key, v); }
  return v;
}

function relation(chart: Chart, L: PlanetId, def: TimingDef, hs = houses(chart)): { pts: number; why: string[] } {
  const why: string[] = []; let pts = 0;
  const p = chart.planets[L];
  const ruled = Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => lordOfHouse(chart, h) === L && L !== 'Ra' && L !== 'Ke');
  if (ruled.includes(def.primary)) { pts += 3; why.push(`rules house ${def.primary}`); }
  const other = ruled.filter((h) => h !== def.primary && def.houses.includes(h));
  if (other.length) { pts += 1.5; why.push(`rules house ${other.join(', ')}`); }
  if (p.house === def.primary) { pts += 2; why.push(`sits in house ${def.primary}`); }
  else if (def.houses.includes(p.house)) { pts += 1; why.push(`sits in house ${p.house}`); }
  if (def.karakas.includes(L)) { pts += 1.5; why.push('is a natural significator'); }
  if (hs[def.primary - 1].aspects.includes(L)) { pts += 1; why.push(`aspects house ${def.primary}`); }
  const pl = lordOfHouse(chart, def.primary);
  if (L !== pl && chart.planets[pl].sign === p.sign) { pts += 1; why.push(`is with the lord of house ${def.primary}`); }
  if (pts > 0 && ruled.some((h) => [6, 8, 12].includes(h)) && !ruled.includes(def.primary)) { pts -= 1; why.push('also rules a house of obstacles'); }
  return { pts, why };
}

export function bestPeriods(chart: Chart, def: TimingDef, now: Date, top = 3): TimingWindow[] {
  const hs = houses(chart), birth = chart.utc.getTime();
  const from = birth + def.fromAge * YEAR, to = birth + def.toAge * YEAR;
  const targets = [signOfHouse(chart, def.primary), chart.planets[lordOfHouse(chart, def.primary)].sign];
  const out: TimingWindow[] = [];
  for (const m of dashaTable(chart.planets.Mo.lon, chart.utc).periods) {
    const rm = relation(chart, m.lord, def, hs);
    for (const a of m.antars) {
      const s = Math.max(a.start.getTime(), from), e = Math.min(a.end.getTime(), to);
      if (e <= s) continue;
      const ra = relation(chart, a.lord, def, hs);
      const dasha = ra.pts + 0.6 * rm.pts;
      if (dasha < 2) continue;
      let dbl = 0, jOnly = 0, n = 0, run = 0, best = { len: 0, from: 0, to: 0 }, cur = 0;
      for (let t = s; t < e; t += 30 * 86400000) {
        const { ju, sa } = slow(t);
        const j = targets.some((x) => infl(ju, x, JUP_ASPECT)), sat = targets.some((x) => infl(sa, x, SAT_ASPECT));
        n++;
        if (j && sat) { dbl++; if (!run) cur = t; run++; if (run > best.len) best = { len: run, from: cur, to: t + 30 * 86400000 }; }
        else { run = 0; if (j) jOnly++; }
      }
      const score = dasha + 2.5 * (dbl / Math.max(n, 1)) + 1 * (jOnly / Math.max(n, 1)) + (dbl > 0 ? 0.5 : 0);
      const reasons = [`${short(m.lord)} Mahadasha ${rm.why.length ? `(${rm.why.join(', ')})` : '(no direct link)'}`, `${short(a.lord)} Antardasha (${ra.why.join(', ') || 'no direct link'})`];
      const transit = dbl ? `Jupiter and Saturn both influence the house or its lord for ${dbl} of ${n} months (double transit).` : jOnly ? `Jupiter supports it for ${jOnly} of ${n} months; Saturn does not join.` : 'No supportive Jupiter or Saturn transit inside this period.';
      out.push({ start: new Date(s), end: new Date(e), maha: m.lord, antar: a.lord, score, strength: score >= 6 ? 'Strong' : score >= 4 ? 'Good' : 'Possible', reasons, bestMonths: best.len ? { start: new Date(best.from), end: new Date(Math.min(best.to, e)) } : null, transit, ageStart: (s - birth) / YEAR, ageEnd: (e - birth) / YEAR, state: e < now.getTime() ? 'past' : s <= now.getTime() ? 'running' : 'upcoming' });
    }
  }
  // Keep the best upcoming windows even when an older one scores higher, so the list always answers "when next".
  const byScore = out.sort((x, y) => y.score - x.score);
  const ahead = byScore.filter((w) => w.state !== 'past').slice(0, Math.ceil(top / 2));
  const rest = byScore.filter((w) => !ahead.includes(w)).slice(0, top - ahead.length);
  return [...ahead, ...rest].sort((x, y) => x.start.getTime() - y.start.getTime());
}

/* ---------- Marriage ---------- */

export interface Cond { name: string; met: boolean; effect: 'support' | 'delay'; detail: string }

export function marriageProfile(chart: Chart, now: Date) {
  const hs = houses(chart), reps = planetReports(chart), rep = (id: PlanetId) => reps.find((r) => r.id === id)!;
  const l7 = lordOfHouse(chart, 7), l7p = chart.planets[l7], ve = chart.planets.Ve, ju = chart.planets.Ju;
  const occ7 = hs[6].occupants, asp7 = hs[6].aspects;
  const d9 = vargaChart(chart, 9), l7d9 = SIGN_LORDS[(d9.asc.sign + 6) % 12];
  const conds: Cond[] = [
    { name: '7th lord in a kendra or trikona', met: [1, 4, 5, 7, 9, 10].includes(l7p.house), effect: 'support', detail: `${short(l7)} (lord of the 7th) is in house ${l7p.house}.` },
    { name: '7th lord not in 6, 8 or 12', met: ![6, 8, 12].includes(l7p.house), effect: 'support', detail: `${short(l7)} is in house ${l7p.house}.` },
    { name: 'Benefic in or aspecting the 7th house', met: occ7.some((x) => ['Ju', 'Ve', 'Me', 'Mo'].includes(x)) || asp7.some((x) => ['Ju', 'Ve'].includes(x)), effect: 'support', detail: `In 7th: ${occ7.map(short).join(', ') || 'none'}. Aspects: ${asp7.map(short).join(', ') || 'none'}.` },
    { name: 'Venus strong (own, exalted or in a good house)', met: ['Own sign', 'Exalted'].includes(dignity(ve)) || [1, 2, 4, 5, 7, 9, 10, 11].includes(ve.house), effect: 'support', detail: `Venus in ${SIGNS[ve.sign]}, house ${ve.house}${dignity(ve) !== '—' ? ` (${dignity(ve).toLowerCase()})` : ''}.` },
    { name: 'Jupiter supports the 7th house (aspect or placement)', met: asp7.includes('Ju') || ju.house === 7 || infl(ju.sign, signOfHouse(chart, 7), [4, 6, 8, 0]), effect: 'support', detail: `Jupiter in ${SIGNS[ju.sign]}, house ${ju.house}.` },
    { name: 'Navamsha (D9): 7th lord and Venus not debilitated', met: dignity(d9.planets[l7]) !== 'Debilitated' && dignity(d9.planets.Ve) !== 'Debilitated', effect: 'support', detail: `D9 7th lord ${short(l7d9)}; D9 Venus in ${SIGNS[d9.planets.Ve.sign]}.` },
    { name: 'Saturn influences the 7th house, its lord or Venus', met: occ7.includes('Sa') || asp7.includes('Sa') || chart.planets.Sa.sign === l7p.sign || chart.planets.Sa.sign === ve.sign, effect: 'delay', detail: 'Traditionally linked with later or slower marriage and a serious partner.' },
    { name: 'Mars in the 7th house (Manglik condition)', met: occ7.includes('Ma'), effect: 'delay', detail: 'Check the Manglik analysis and its cancellations.' },
    { name: 'Rahu or Ketu in the 7th house', met: occ7.includes('Ra') || occ7.includes('Ke'), effect: 'delay', detail: 'Traditionally linked with unusual circumstances or delay.' },
    { name: '7th lord weak (debilitated or combust)', met: rep(l7).dignity === 'Debilitated' || rep(l7).combust, effect: 'delay', detail: `${short(l7)}: ${rep(l7).challenges.join(', ') || 'not weak'}.` },
    { name: 'Venus weak (debilitated or combust)', met: rep('Ve').dignity === 'Debilitated' || rep('Ve').combust, effect: 'delay', detail: `Venus: ${rep('Ve').challenges.join(', ') || 'not weak'}.` },
  ];
  const sup = conds.filter((c) => c.effect === 'support' && c.met).length, del = conds.filter((c) => c.effect === 'delay' && c.met).length;
  const tendency = del >= 3 ? 'Delayed or needing patience' : del >= 1 && sup < 4 ? 'Average, may need some patience' : sup >= 5 ? 'Supportive, timing tends to come easily' : 'Average';
  const periods = bestPeriods(chart, { primary: 7, houses: [7, 2, 11], karakas: ['Ve', 'Ju'], fromAge: 18, toAge: 50 }, now, 4);
  const text = `Marriage is read from the 7th house (${SIGNS[signOfHouse(chart, 7)]}), its lord ${short(l7)} in house ${l7p.house}, Venus and Jupiter as significators, and the Navamsha. ${sup} supportive and ${del} delaying conditions are present, so the tendency is: ${tendency.toLowerCase()}. Gender is not asked, so both Venus and Jupiter are used as significators.`;
  return { conds, sup, del, tendency, periods, text, l7, ref: 'Marriage periods use dasha lords linked to the 7th, 2nd and 11th houses and Venus or Jupiter, plus months when Jupiter and Saturn together influence the 7th house or its lord.' };
}

/* ---------- Career ---------- */

const FIELDS: Record<PlanetId, string> = {
  Su: 'government, administration, leadership, medicine', Mo: 'care, hospitality, public dealing, food', Ma: 'engineering, defence, sports, property, surgery', Me: 'communication, trade, IT, writing, accounts',
  Ju: 'teaching, law, finance, advisory, counselling', Ve: 'arts, design, media, luxury, hospitality', Sa: 'construction, manufacturing, service, administration, labour', Ra: 'technology, foreign work, research, unconventional fields', Ke: 'research, spirituality, technical specialities',
};

export function careerProfile(chart: Chart, now: Date) {
  const hs = houses(chart), reps = planetReports(chart), rep = (id: PlanetId) => reps.find((r) => r.id === id)!;
  const l10 = lordOfHouse(chart, 10), l10p = chart.planets[l10], occ10 = hs[9].occupants, asp10 = hs[9].aspects;
  const d10 = vargaChart(chart, 10), l10d10 = SIGN_LORDS[(d10.asc.sign + 9) % 12], fromMoon10 = (chart.planets.Mo.sign + 9) % 12;
  const moonTen = Object.values(chart.planets).filter((p) => p.sign === fromMoon10 && ['Ju', 'Ve', 'Me'].includes(p.id)).map((p) => p.id);
  const conds: Cond[] = [
    { name: '10th lord in a kendra, trikona or the 11th', met: [1, 4, 5, 7, 9, 10, 11].includes(l10p.house), effect: 'support', detail: `${short(l10)} (lord of the 10th) is in house ${l10p.house}.` },
    { name: '10th lord strong (own, exalted or well aspected)', met: rep(l10).strength === 'Strong', effect: 'support', detail: `${short(l10)}: ${rep(l10).strength.toLowerCase()}${rep(l10).positives.length ? ` (${rep(l10).positives.slice(0, 2).join(', ')})` : ''}.` },
    { name: 'Benefic in or aspecting the 10th house', met: occ10.some((x) => ['Ju', 'Ve', 'Me'].includes(x)) || asp10.some((x) => ['Ju', 'Ve'].includes(x)), effect: 'support', detail: `In 10th: ${occ10.map(short).join(', ') || 'none'}. Aspects: ${asp10.map(short).join(', ') || 'none'}.` },
    { name: 'Amala condition (benefic in the 10th from the Lagna or Moon)', met: occ10.some((x) => ['Ju', 'Ve', 'Me'].includes(x)) || moonTen.length > 0, effect: 'support', detail: 'A benefic in the 10th from the Lagna or Moon gives a lasting good reputation.' },
    { name: 'Sun, the career significator, is well placed', met: ['Own sign', 'Exalted'].includes(dignity(chart.planets.Su)) || [1, 9, 10, 11].includes(chart.planets.Su.house), effect: 'support', detail: `Sun in house ${chart.planets.Su.house}.` },
    { name: 'D10 (Dashamsa): 10th lord not debilitated', met: dignity(d10.planets[l10]) !== 'Debilitated', effect: 'support', detail: `D10 10th lord ${short(l10d10)}; D10 Lagna ${SIGNS[d10.asc.sign]}.` },
    { name: '10th lord in 6, 8 or 12', met: [6, 8, 12].includes(l10p.house), effect: 'delay', detail: 'Can mean obstacles, job changes or a slower rise.' },
    { name: '10th lord debilitated or combust', met: rep(l10).dignity === 'Debilitated' || rep(l10).combust, effect: 'delay', detail: `${short(l10)}: ${rep(l10).challenges.join(', ') || 'not weak'}.` },
    { name: 'Saturn in or aspecting the 10th without support', met: (occ10.includes('Sa') || asp10.includes('Sa')) && !asp10.includes('Ju'), effect: 'delay', detail: 'Traditionally a slow but steady rise through hard work.' },
  ];
  const sup = conds.filter((c) => c.effect === 'support' && c.met).length, del = conds.filter((c) => c.effect === 'delay' && c.met).length;
  const tendency = sup >= 5 && del === 0 ? 'Strong career promise' : sup >= 4 ? 'Good career promise' : del >= 2 ? 'Rise needs patience and effort' : 'Average to good career promise';
  const key = [l10, ...occ10.filter((x) => x !== l10), l10d10].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
  const fields = key.map((id) => ({ id, text: FIELDS[id] }));
  const periods = bestPeriods(chart, { primary: 10, houses: [10, 6, 11, 2], karakas: ['Su', 'Sa'], fromAge: 20, toAge: 68 }, now, 6);
  // A peak is a mature-career window (age 30 or later), preferring ones that have not passed.
  const mature = periods.filter((w) => w.ageEnd >= 30), ahead = mature.filter((w) => w.state !== 'past');
  const peak = [...(ahead.length ? ahead : mature)].sort((x, y) => y.score - x.score)[0] ?? null;
  const text = `Career is read from the 10th house (${SIGNS[signOfHouse(chart, 10)]}), its lord ${short(l10)} in house ${l10p.house}, the Sun and Saturn as significators, and the Dashamsa (D10). ${sup} supportive and ${del} delaying conditions are present: ${tendency.toLowerCase()}.`;
  return { conds, sup, del, tendency, fields, periods, peak, text, l10, ref: 'Growth periods use dasha lords linked to the 10th, 6th, 11th and 2nd houses and the Sun or Saturn, plus months when Jupiter and Saturn together influence the 10th house or its lord. The strongest one is shown as the likely peak.' };
}

/** Ranges used for each life area’s “best periods” line. */
export const TIMING_AGE: Record<string, [number, number]> = { career: [20, 68], business: [22, 65], wealth: [20, 70], education: [5, 30], marriage: [18, 50], family: [18, 70], health: [18, 70], property: [24, 65], foreign: [18, 60], spirituality: [25, 75], growth: [18, 70], children: [22, 45] };
