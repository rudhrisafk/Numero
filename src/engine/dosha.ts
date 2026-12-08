import type { Chart } from './astroEngine';
import { dignity } from './astroEngine';
import { PLANET_IDS, PLANET_NAMES, SIGNS, SIGN_LORDS } from './ashtakootData';
import type { PlanetId } from './types';

const MANGLIK_HOUSES = [1, 2, 4, 7, 8, 12];
const houseFrom = (sign: number, refSign: number) => ((sign - refSign + 12) % 12) + 1;
/** Parashari sign aspect (Jupiter: 5, 7, 9). Conjunction counted as influence. */
const jupiterInfluences = (jupSign: number, targetSign: number) => [1, 5, 7, 9].includes(houseFrom(targetSign, jupSign));

export interface Manglik {
  refs: { from: 'Lagna' | 'Moon' | 'Venus'; house: number; active: boolean }[];
  level: 'Non-Manglik' | 'Anshik Manglik' | 'High Manglik';
  cancellations: string[];
  effective: boolean; // dosha present and not cancelled by own-chart rules
}

export function manglik(chart: Chart): Manglik {
  const mars = chart.planets.Ma;
  const refs = ([['Lagna', chart.asc.sign], ['Moon', chart.planets.Mo.sign], ['Venus', chart.planets.Ve.sign]] as const)
    .map(([from, sign]) => {
      const house = houseFrom(mars.sign, sign);
      return { from, house, active: MANGLIK_HOUSES.includes(house) };
    });
  const count = refs.filter((r) => r.active).length;
  const level = count === 0 ? 'Non-Manglik' : count >= 2 || [7, 8].includes(refs[0].house) ? 'High Manglik' : 'Anshik Manglik';
  const cancellations: string[] = [];
  if (count > 0) {
    const d = dignity(mars);
    if (d === 'Own sign' || d === 'Exalted') cancellations.push(`Mars is in its ${d === 'Exalted' ? 'exalted' : 'own'} sign (${SIGNS[mars.sign]}).`);
    const ju = chart.planets.Ju.sign;
    if (jupiterInfluences(ju, mars.sign)) cancellations.push(ju === mars.sign ? 'Jupiter is conjunct Mars.' : 'Jupiter aspects Mars.');
  }
  return { refs, level, cancellations, effective: count > 0 && cancellations.length === 0 };
}

export interface ManglikPair { tone: 'good' | 'warn' | 'bad'; verdict: string }
export function manglikPair(a: Manglik, b: Manglik): ManglikPair {
  const am = a.level !== 'Non-Manglik', bm = b.level !== 'Non-Manglik';
  if (!am && !bm) return { tone: 'good', verdict: 'Neither partner has Manglik Dosha.' };
  if (am && bm) return { tone: 'good', verdict: 'Mutual cancellation: both partners are Manglik, which classically balances the dosha.' };
  const one = am ? a : b, who = am ? 'Partner A' : 'Partner B';
  if (!one.effective) return { tone: 'good', verdict: `${who} shows Mars placement for Manglik, but a classical cancellation applies.` };
  if (one.level === 'Anshik Manglik') return { tone: 'warn', verdict: `${who} is Anshik (partial) Manglik with no cancellation found.` };
  return { tone: 'bad', verdict: `${who} is High Manglik with no cancellation found. A detailed reading is advised.` };
}

export interface SeventhHouse {
  sign: number; lord: PlanetId; lordHouse: number; lordDignity: string; occupants: PlanetId[];
  supports: string[]; cautions: string[]; rating: 'Strong' | 'Balanced' | 'Needs care';
}

export function seventhHouse(chart: Chart): SeventhHouse {
  const sign = (chart.asc.sign + 6) % 12;
  const lord = SIGN_LORDS[sign];
  const lp = chart.planets[lord];
  const lordDignity = dignity(lp);
  const occupants = PLANET_IDS.filter((p) => chart.planets[p].house === 7);
  const supports: string[] = [], cautions: string[] = [];
  const name = (p: PlanetId) => PLANET_NAMES[p].split(' ')[0];

  if ([1, 4, 5, 7, 9, 10, 11].includes(lp.house)) supports.push(`7th lord ${name(lord)} is well placed in house ${lp.house}.`);
  if ([6, 8, 12].includes(lp.house)) cautions.push(`7th lord ${name(lord)} sits in house ${lp.house}, a difficult house.`);
  if (lordDignity === 'Exalted' || lordDignity === 'Own sign') supports.push(`7th lord is ${lordDignity.toLowerCase()}.`);
  if (lordDignity === 'Debilitated') cautions.push('7th lord is debilitated.');
  if (jupiterInfluences(chart.planets.Ju.sign, sign)) supports.push('Jupiter occupies or aspects the 7th house.');
  const benefic = occupants.filter((p) => p === 'Ju' || p === 'Ve');
  if (benefic.length) supports.push(`Benefic in the 7th: ${benefic.map(name).join(', ')}.`);
  const hard = occupants.filter((p) => ['Ma', 'Sa', 'Ra', 'Ke', 'Su'].includes(p));
  if (hard.length) cautions.push(`Pressure on the 7th from ${hard.map(name).join(', ')}.`);
  const vd = dignity(chart.planets.Ve);
  if (vd === 'Exalted' || vd === 'Own sign') supports.push(`Venus is ${vd.toLowerCase()}.`);
  if (vd === 'Debilitated') cautions.push('Venus is debilitated.');

  const net = supports.length - cautions.length;
  return { sign, lord, lordHouse: lp.house, lordDignity, occupants, supports, cautions, rating: net >= 2 ? 'Strong' : net >= 0 ? 'Balanced' : 'Needs care' };
}

/** Relationship between the two partners' placements of one planet. */
export function crossHarmony(signA: number, signB: number): { axis: string; text: string; good: boolean } {
  const f = houseFrom(signB, signA), r = houseFrom(signA, signB);
  const axis = [f, r].sort((x, y) => x - y).join('/');
  const good = !['2/12', '6/8'].includes(axis);
  const text: Record<string, string> = {
    '1/1': 'same sign, very similar style', '7/7': 'opposite signs, complementary pull', '5/9': 'trine, natural ease',
    '3/11': 'supportive and cooperative', '4/10': 'dynamic, needs mutual effort', '2/12': 'different priorities, needs patience', '6/8': 'friction-prone, needs conscious adjustment',
  };
  return { axis, good, text: text[axis] };
}
