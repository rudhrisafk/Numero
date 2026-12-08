import { makePosition, norm, siderealLongitude, type Chart } from './astroEngine';
import { EXALT, PLANET_IDS, PLANET_NAMES, SIGN_LORDS, SIGNS } from './ashtakootData';
import { BAV, KAAL_SARP } from './janamData';
import type { PlanetId, Position } from './types';

/* ---------- Divisional charts (Parashara) ---------- */

export const VARGAS: { n: number; name: string; area: string }[] = [
  { n: 1, name: 'D1 Rashi', area: 'Body and overall life' }, { n: 2, name: 'D2 Hora', area: 'Wealth' }, { n: 3, name: 'D3 Drekkana', area: 'Siblings and courage' },
  { n: 4, name: 'D4 Chaturthamsa', area: 'Property and fortune' }, { n: 7, name: 'D7 Saptamsa', area: 'Children' }, { n: 9, name: 'D9 Navamsa', area: 'Marriage and inner strength' },
  { n: 10, name: 'D10 Dashamsa', area: 'Career' }, { n: 12, name: 'D12 Dwadashamsa', area: 'Parents' }, { n: 16, name: 'D16 Shodashamsa', area: 'Vehicles and comforts' },
  { n: 20, name: 'D20 Vimshamsa', area: 'Spiritual practice' }, { n: 24, name: 'D24 Chaturvimshamsa', area: 'Education' }, { n: 27, name: 'D27 Bhamsa', area: 'Strengths and weaknesses' },
  { n: 30, name: 'D30 Trimshamsa', area: 'Misfortunes' }, { n: 40, name: 'D40 Khavedamsa', area: 'Maternal legacy' }, { n: 45, name: 'D45 Akshavedamsa', area: 'Paternal legacy' },
  { n: 60, name: 'D60 Shashtiamsa', area: 'Past-life karma' },
];

const isOdd = (sign: number) => sign % 2 === 0; // Aries (0) is an odd sign
const element = (sign: number) => sign % 4;     // 0 fire, 1 earth, 2 air, 3 water
const quality = (sign: number) => sign % 3;     // 0 movable, 1 fixed, 2 dual

/** Sign (0-11) a longitude falls in for varga `n`. */
export function vargaSign(lon: number, n: number): number {
  const L = norm(lon), s = Math.floor(L / 30), d = L - s * 30;
  const at = (start: number, k: number) => (start + k) % 12;
  switch (n) {
    case 1: return s;
    case 2: return isOdd(s) === d < 15 ? 4 : 3;
    case 3: return at(s, 4 * Math.floor(d / 10));
    case 4: return at(s, 3 * Math.floor(d / 7.5));
    case 7: return at(isOdd(s) ? s : s + 6, Math.floor((d * 7) / 30));
    case 9: return at([0, 9, 6, 3][element(s)], Math.floor((d * 9) / 30));
    case 10: return at(isOdd(s) ? s : s + 8, Math.floor(d / 3));
    case 12: return at(s, Math.floor(d / 2.5));
    case 16: return at([0, 4, 8][quality(s)], Math.floor((d * 16) / 30));
    case 20: return at([0, 8, 4][quality(s)], Math.floor(d / 1.5));
    case 24: return at(isOdd(s) ? 4 : 3, Math.floor(d / 1.25));
    case 27: return at([0, 3, 6, 9][element(s)], Math.floor((d * 27) / 30));
    case 30: {
      const odd: [number, number][] = [[5, 0], [10, 10], [18, 8], [25, 2], [30, 6]];
      const even: [number, number][] = [[5, 1], [12, 5], [20, 11], [25, 9], [30, 7]];
      return (isOdd(s) ? odd : even).find(([limit]) => d < limit)![1];
    }
    case 40: return at(isOdd(s) ? 0 : 6, Math.floor(d / 0.75));
    case 45: return at([0, 4, 8][quality(s)], Math.floor((d * 45) / 30));
    case 60: return at(s, Math.floor(d * 2));
    default: return s;
  }
}

/** A chart of the same shape, with every point moved to its sign in varga `n`. */
export function vargaChart(chart: Chart, n: number): Chart {
  if (n === 1) return chart;
  const ascSign = vargaSign(chart.asc.lon, n);
  const move = (p: Position) => makePosition(p.id, vargaSign(p.lon, n) * 30 + 1, ascSign, p.retro, p.overridden);
  const planets = {} as Chart['planets'];
  for (const id of PLANET_IDS) planets[id] = move(chart.planets[id]);
  return { ...chart, asc: move(chart.asc), planets };
}

/* ---------- Houses, lordship and aspects ---------- */

const ASPECTS: Partial<Record<PlanetId, number[]>> = { Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10] };
const aspectsOf = (id: PlanetId) => ASPECTS[id] ?? [7];

export interface HouseInfo { house: number; sign: number; lord: PlanetId; lordHouse: number; occupants: PlanetId[]; aspects: PlanetId[] }

export function houses(chart: Chart): HouseInfo[] {
  return Array.from({ length: 12 }, (_, i) => {
    const house = i + 1, sign = (chart.asc.sign + i) % 12, lord = SIGN_LORDS[sign];
    const occupants = PLANET_IDS.filter((id) => chart.planets[id].house === house);
    // A planet in house x with an aspect of k looks at house x + k - 1.
    const aspects = PLANET_IDS.filter((id) => id !== 'Ra' && id !== 'Ke' && aspectsOf(id).some((k) => ((chart.planets[id].house + k - 2) % 12) + 1 === house && chart.planets[id].house !== house));
    return { house, sign, lord, lordHouse: chart.planets[lord].house, occupants, aspects };
  });
}

/* ---------- Ashtakavarga ---------- */

export type BavId = keyof typeof BAV;
export const BAV_IDS: BavId[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

export function ashtakavarga(chart: Chart) {
  const bav = {} as Record<BavId, number[]>;
  for (const target of BAV_IDS) {
    const points = Array(12).fill(0) as number[];
    for (const [from, list] of Object.entries(BAV[target])) {
      const base = from === 'As' ? chart.asc.sign : chart.planets[from as PlanetId].sign;
      for (const h of list) points[(base + h - 1) % 12]++;
    }
    bav[target] = points;
  }
  const sav = Array.from({ length: 12 }, (_, s) => BAV_IDS.reduce((t, id) => t + bav[id][s], 0));
  return { bav, sav };
}

/* ---------- Yogas and doshas (classical definitions only) ---------- */

export interface Yoga { name: string; kind: 'yoga' | 'dosha'; why: string; meaning: string }

const KENDRA = [1, 4, 7, 10];
const short = (id: PlanetId) => PLANET_NAMES[id].split(' ')[0];
const fromMoon = (chart: Chart, p: Position) => ((p.sign - chart.planets.Mo.sign + 12) % 12) + 1;

export function yogas(chart: Chart): Yoga[] {
  const P = chart.planets, out: Yoga[] = [];
  const add = (name: string, kind: Yoga['kind'], why: string, meaning: string) => out.push({ name, kind, why, meaning });
  const own = (id: PlanetId) => SIGN_LORDS[P[id].sign] === id;
  const exalted = (id: PlanetId) => P[id].sign === EXALT[id];
  const lordOf = (h: number) => SIGN_LORDS[(chart.asc.sign + h - 1) % 12];

  if (KENDRA.includes(fromMoon(chart, P.Ju))) add('Gaja Kesari Yoga', 'yoga', `Jupiter is in the ${fromMoon(chart, P.Ju)}th house from the Moon, a kendra.`, 'Traditionally linked with good reputation, wisdom and lasting support.');
  if (P.Su.sign === P.Me.sign) add('Budhaditya Yoga', 'yoga', `Sun and Mercury share ${SIGNS[P.Su.sign]}.`, 'Traditionally linked with sharp intellect and communication.');
  if (P.Mo.sign === P.Ma.sign) add('Chandra-Mangal Yoga', 'yoga', `Moon and Mars share ${SIGNS[P.Mo.sign]}.`, 'Traditionally linked with earning drive and enterprise.');
  const mahapurusha: [PlanetId, string, string][] = [['Ma', 'Ruchaka', 'courage and command'], ['Me', 'Bhadra', 'intellect and speech'], ['Ju', 'Hamsa', 'wisdom and good conduct'], ['Ve', 'Malavya', 'comfort, art and relationships'], ['Sa', 'Shasha', 'discipline and authority']];
  for (const [id, name, theme] of mahapurusha) {
    if ((own(id) || exalted(id)) && KENDRA.includes(P[id].house)) add(`${name} Yoga (Pancha Mahapurusha)`, 'yoga', `${short(id)} is ${exalted(id) ? 'exalted' : 'in its own sign'} in ${SIGNS[P[id].sign]}, house ${P[id].house}, a kendra.`, `Traditionally linked with ${theme}.`);
  }
  // Moon-based yogas, using Sun, Rahu and Ketu excluded.
  const bodies: PlanetId[] = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const second = bodies.filter((id) => fromMoon(chart, P[id]) === 2), twelfth = bodies.filter((id) => fromMoon(chart, P[id]) === 12), withMoon = bodies.filter((id) => P[id].sign === P.Mo.sign);
  if (second.length && twelfth.length) add('Dhurdhura Yoga', 'yoga', `${second.map(short).join(', ')} in the 2nd and ${twelfth.map(short).join(', ')} in the 12th from the Moon.`, 'Traditionally linked with comfort and generosity.');
  else if (second.length) add('Sunapha Yoga', 'yoga', `${second.map(short).join(', ')} in the 2nd from the Moon.`, 'Traditionally linked with self-earned wealth.');
  else if (twelfth.length) add('Anapha Yoga', 'yoga', `${twelfth.map(short).join(', ')} in the 12th from the Moon.`, 'Traditionally linked with good health and a pleasant nature.');
  else if (!withMoon.length) {
    const cancelled = KENDRA.includes(P.Mo.house) || bodies.some((id) => KENDRA.includes(fromMoon(chart, P[id])));
    add('Kemadruma Yoga', cancelled ? 'yoga' : 'dosha', `No planet (other than Sun and nodes) sits with, before or after the Moon.${cancelled ? ' It is cancelled here because the Moon or a planet stands in a kendra.' : ''}`, cancelled ? 'Cancelled, so the traditional effect is not applied.' : 'Traditionally linked with periods of isolation or instability, to be read with the whole chart.');
  }
  if ([P.Ju, P.Ve, P.Me].some((p) => p.house === 10)) add('Amala Yoga', 'yoga', 'A natural benefic stands in the 10th house.', 'Traditionally linked with a lasting good name.');

  // Lordship based combinations.
  const lordsHouses = (id: PlanetId) => Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => lordOf(h) === id);
  for (const id of PLANET_IDS.slice(0, 7)) {
    const hs = lordsHouses(id);
    if (hs.some((h) => [4, 7, 10].includes(h)) && hs.some((h) => [5, 9].includes(h))) add(`Yogakaraka ${short(id)}`, 'yoga', `${short(id)} rules houses ${hs.join(' and ')}, a kendra and a trikona together.`, 'Traditionally the most helpful planet for this Lagna.');
  }
  const pair = (hA: number, hB: number) => lordOf(hA) !== lordOf(hB) && P[lordOf(hA)].sign === P[lordOf(hB)].sign;
  for (const k of [4, 7, 10]) for (const t of [5, 9]) if (pair(k, t)) add(`Raja Yoga (${k}th and ${t}th lords)`, 'yoga', `Lords of house ${k} (${short(lordOf(k))}) and house ${t} (${short(lordOf(t))}) are together in ${SIGNS[P[lordOf(k)].sign]}.`, 'Traditionally linked with status and recognition.');
  if (pair(2, 11)) add('Dhana Yoga', 'yoga', `Lords of house 2 and 11 are together in ${SIGNS[P[lordOf(2)].sign]}.`, 'Traditionally linked with income and savings.');
  if (pair(5, 9)) add('Dhana Yoga (5th and 9th lords)', 'yoga', `Lords of house 5 and 9 are together in ${SIGNS[P[lordOf(5)].sign]}.`, 'Traditionally linked with fortune and merit.');
  const dusthana: [number, string][] = [[6, 'Harsha'], [8, 'Sarala'], [12, 'Vimala']];
  for (const [h, name] of dusthana) if ([6, 8, 12].includes(P[lordOf(h)].house)) add(`${name} Vipareeta Raja Yoga`, 'yoga', `Lord of house ${h} (${short(lordOf(h))}) is placed in house ${P[lordOf(h)].house}.`, 'Traditionally linked with gain after difficulty.');
  for (const id of PLANET_IDS.slice(0, 7)) {
    if (P[id].sign === (EXALT[id] + 6) % 12) {
      const dispositor = SIGN_LORDS[P[id].sign];
      if (KENDRA.includes(P[dispositor].house) || KENDRA.includes(fromMoon(chart, P[dispositor]))) add(`Neecha Bhanga (${short(id)})`, 'yoga', `${short(id)} is debilitated, but its sign lord ${short(dispositor)} stands in a kendra from the Lagna or Moon.`, 'The weakness of the debilitation is traditionally cancelled.');
    }
  }

  // Doshas.
  const together = (a: PlanetId, b: PlanetId) => P[a].sign === P[b].sign;
  if (together('Ju', 'Ra')) add('Guru Chandal Yoga', 'dosha', `Jupiter and Rahu share ${SIGNS[P.Ju.sign]}.`, 'Traditionally read as a clouding of judgement, to be weighed with the whole chart.');
  if (together('Su', 'Ra') || together('Su', 'Ke') || together('Mo', 'Ra') || together('Mo', 'Ke')) add('Grahan Dosha', 'dosha', 'The Sun or Moon is in the same sign as Rahu or Ketu.', 'Traditionally linked with confidence or emotional fluctuation.');
  if (together('Ma', 'Ra')) add('Angarak Dosha', 'dosha', `Mars and Rahu share ${SIGNS[P.Ma.sign]}.`, 'Traditionally linked with temper and impulsive action.');
  if (together('Sa', 'Ra')) add('Shrapit Dosha', 'dosha', `Saturn and Rahu share ${SIGNS[P.Sa.sign]}.`, 'Traditionally linked with delays and karmic lessons.');
  const rahu = P.Ra.lon;
  const arc = PLANET_IDS.slice(0, 7).map((id) => norm(P[id].lon - rahu));
  if (arc.every((x) => x < 180) || arc.every((x) => x > 180)) add(`Kaal Sarp Dosha (${KAAL_SARP[P.Ra.house - 1]})`, 'dosha', `All seven planets lie on one side of the Rahu to Ketu axis, with Rahu in house ${P.Ra.house}.`, 'Traditionally linked with sudden turns of fortune. Definitions differ, so treat it as a pointer rather than a verdict.');
  return out;
}

/* ---------- Transits ---------- */

export interface Transit { id: PlanetId; sign: number; degree: number; retro: boolean; fromMoon: number; fromLagna: number }

export function transits(chart: Chart, at: Date): Transit[] {
  const half = 43200000;
  return PLANET_IDS.map((id) => {
    const lon = siderealLongitude(id, at);
    let retro = id === 'Ra' || id === 'Ke';
    if (!retro && id !== 'Su' && id !== 'Mo') retro = norm(siderealLongitude(id, new Date(at.getTime() + half)) - siderealLongitude(id, new Date(at.getTime() - half))) > 180;
    const sign = Math.floor(lon / 30);
    return { id, sign, degree: lon - sign * 30, retro, fromMoon: ((sign - chart.planets.Mo.sign + 12) % 12) + 1, fromLagna: ((sign - chart.asc.sign + 12) % 12) + 1 };
  });
}

export interface SadeSati { phase: 'none' | 'rising' | 'peak' | 'setting' | 'dhaiya4' | 'dhaiya8'; text: string }

export function sadeSati(chart: Chart, saturnSign: number): SadeSati {
  const h = ((saturnSign - chart.planets.Mo.sign + 12) % 12) + 1;
  const moon = SIGNS[chart.planets.Mo.sign];
  switch (h) {
    case 12: return { phase: 'rising', text: `Saturn is in ${SIGNS[saturnSign]}, the 12th from your Moon sign (${moon}). The first phase of Sade Sati.` };
    case 1: return { phase: 'peak', text: `Saturn is in ${SIGNS[saturnSign]}, over your Moon sign. The middle phase of Sade Sati.` };
    case 2: return { phase: 'setting', text: `Saturn is in ${SIGNS[saturnSign]}, the 2nd from your Moon sign (${moon}). The last phase of Sade Sati.` };
    case 4: return { phase: 'dhaiya4', text: `Saturn is in the 4th from your Moon sign (Kantaka Shani, a Dhaiya).` };
    case 8: return { phase: 'dhaiya8', text: `Saturn is in the 8th from your Moon sign (Ashtama Shani, a Dhaiya).` };
    default: return { phase: 'none', text: `Saturn is in ${SIGNS[saturnSign]}, the ${h}th from your Moon sign (${moon}). No Sade Sati or Dhaiya is running.` };
  }
}
