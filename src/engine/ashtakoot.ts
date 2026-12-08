import type { Chart } from './astroEngine';
import {
  FRIENDSHIP, GANAS, GANA_MATRIX, MAITRI_POINTS, NADIS, NAKSHATRAS, NAKSHATRA_GANA, NAKSHATRA_NADI, NAKSHATRA_YONI,
  PLANET_NAMES, SIGNS, SIGN_LORDS, SIGN_VARNA, TARA_NAMES, VARNAS, VASHYAS, VASHYA_MATRIX, YONIS, YONI_MATRIX, vashyaOf,
} from './ashtakootData';
import type { Position } from './types';

export interface Koota {
  key: string; name: string; theme: string; a: string; b: string;
  score: number; max: number; why: string; note?: string;
}

const short = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];

/** Lords are the same or mutual friends. */
export function lordsFriendly(signA: number, signB: number): boolean {
  const x = SIGN_LORDS[signA], y = SIGN_LORDS[signB];
  return x === y || (FRIENDSHIP[x]!(y) === 'F' && FRIENDSHIP[y]!(x) === 'F');
}

/** a = Partner A (bride side), b = Partner B (groom side). */
export function ashtakoot(a: Position, b: Position): Koota[] {
  const kootas: Koota[] = [];

  const va = SIGN_VARNA[a.sign], vb = SIGN_VARNA[b.sign];
  kootas.push({
    key: 'varna', name: 'Varna', theme: 'Values and ego balance', a: VARNAS[va], b: VARNAS[vb], max: 1, score: vb >= va ? 1 : 0,
    why: vb >= va
      ? 'Partner B’s Varna is equal to or higher than Partner A’s, which satisfies the traditional rule.'
      : 'Partner A’s Varna ranks above Partner B’s, so the traditional point is not given.',
  });

  const sa = vashyaOf(a.sign, a.degree), sb = vashyaOf(b.sign, b.degree);
  const vashya = VASHYA_MATRIX[sa][sb];
  kootas.push({
    key: 'vashya', name: 'Vashya', theme: 'Mutual attraction and influence', a: VASHYAS[sa], b: VASHYAS[sb], max: 2, score: vashya,
    why: sa === sb ? `Both Moons fall in the ${VASHYAS[sa]} group, so influence flows evenly.`
      : `A ${VASHYAS[sa]} and ${VASHYAS[sb]} pairing earns ${vashya} of 2 in the Vashya table.`,
  });

  const tara = (from: number, to: number) => {
    const count = ((to - from + 27) % 27) + 1;
    const r = count % 9 || 9;
    return { name: TARA_NAMES[r - 1], good: ![3, 5, 7].includes(r), count };
  };
  const ab = tara(a.nakshatra, b.nakshatra), ba = tara(b.nakshatra, a.nakshatra);
  const taraScore = (ab.good ? 1.5 : 0) + (ba.good ? 1.5 : 0);
  kootas.push({
    key: 'tara', name: 'Tara', theme: 'Destiny, health and well-being', a: `${ba.name} (from B)`, b: `${ab.name} (from A)`, max: 3, score: taraScore,
    why: `Counting A→B gives ${ab.count} (${ab.name}, ${ab.good ? 'favourable' : 'unfavourable'}); B→A gives ${ba.count} (${ba.name}, ${ba.good ? 'favourable' : 'unfavourable'}). Each favourable direction earns 1.5.`,
  });

  const ya = NAKSHATRA_YONI[a.nakshatra], yb = NAKSHATRA_YONI[b.nakshatra];
  const yoni = YONI_MATRIX[ya][yb];
  const yoniWord = ['sworn enemies', 'unfriendly', 'neutral', 'friendly', 'the same symbol'][yoni];
  kootas.push({
    key: 'yoni', name: 'Yoni', theme: 'Physical and temperamental harmony', a: YONIS[ya], b: YONIS[yb], max: 4, score: yoni,
    why: `${YONIS[ya]} and ${YONIS[yb]} are treated as ${yoniWord}.`,
  });

  const la = SIGN_LORDS[a.sign], lb = SIGN_LORDS[b.sign];
  let maitri = 5, relText = `Both Moon signs are ruled by ${short(la)}.`;
  if (la !== lb) {
    const r1 = FRIENDSHIP[la]!(lb), r2 = FRIENDSHIP[lb]!(la);
    maitri = MAITRI_POINTS[[r1, r2].sort().join('')];
    const word = { F: 'friend', N: 'neutral', E: 'enemy' };
    relText = `${short(la)} sees ${short(lb)} as ${word[r1]}; ${short(lb)} sees ${short(la)} as ${word[r2]}.`;
  }
  kootas.push({ key: 'maitri', name: 'Graha Maitri', theme: 'Mental friendship', a: `${SIGNS[a.sign]} · ${short(la)}`, b: `${SIGNS[b.sign]} · ${short(lb)}`, max: 5, score: maitri, why: relText });

  const ga = NAKSHATRA_GANA[a.nakshatra], gb = NAKSHATRA_GANA[b.nakshatra];
  const gana = GANA_MATRIX[gb][ga];
  kootas.push({
    key: 'gana', name: 'Gana', theme: 'Temperament and lifestyle', a: GANAS[ga], b: GANAS[gb], max: 6, score: gana,
    why: gana === 6 ? 'Temperaments are fully compatible.' : gana >= 5 ? 'Temperaments differ slightly but blend well.'
      : `${GANAS[ga]} and ${GANAS[gb]} temperaments react differently to conflict and routine.`,
  });

  const forward = ((b.sign - a.sign + 12) % 12) + 1;
  const backward = ((a.sign - b.sign + 12) % 12) + 1;
  const axis = [forward, backward].sort((x, y) => x - y).join('/');
  const bad = ['2/12', '5/9', '6/8'].includes(axis);
  kootas.push({
    key: 'bhakoot', name: 'Bhakoot', theme: 'Emotional, family and financial prosperity', a: SIGNS[a.sign], b: SIGNS[b.sign], max: 7, score: bad ? 0 : 7,
    why: bad ? `The Moon signs sit ${axis} from each other, which forms Bhakoot Dosha.` : `The Moon signs sit ${axis} from each other, a supportive axis.`,
    note: bad ? (lordsFriendly(a.sign, b.sign)
      ? 'Cancellation applies: the two Rashi lords are the same or mutual friends. The raw score stays 0, but the dosha is traditionally considered neutralised.'
      : 'No cancellation: the Rashi lords are not the same or mutual friends.') : undefined,
  });

  const na = NAKSHATRA_NADI[a.nakshatra], nb = NAKSHATRA_NADI[b.nakshatra];
  let nadiNote: string | undefined;
  if (na === nb) {
    if (a.sign === b.sign && a.nakshatra !== b.nakshatra) nadiNote = 'Exception applies: same Rashi but different Nakshatra.';
    else if (a.nakshatra === b.nakshatra && a.sign !== b.sign) nadiNote = 'Exception applies: same Nakshatra but different Rashi.';
    else if (a.nakshatra === b.nakshatra && a.pada !== b.pada) nadiNote = 'Exception applies: same Nakshatra but different Pada.';
    else nadiNote = 'No classical exception found for this pair.';
    if (nadiNote.startsWith('Exception')) nadiNote += ' The raw score stays 0, but the dosha is traditionally considered neutralised.';
  }
  kootas.push({
    key: 'nadi', name: 'Nadi', theme: 'Health and progeny, by tradition', a: `${NADIS[na]} · ${NAKSHATRAS[a.nakshatra]}`, b: `${NADIS[nb]} · ${NAKSHATRAS[b.nakshatra]}`, max: 8, score: na === nb ? 0 : 8,
    why: na === nb ? `Both partners share ${NADIS[na]} Nadi, which forms Nadi Dosha.` : `Different Nadis (${NADIS[na]} and ${NADIS[nb]}) earn full points.`,
    note: nadiNote,
  });

  return kootas;
}

export interface Tier { label: string; english: string; tone: 'good' | 'ok' | 'warn' | 'bad' }
export function tierFor(total: number): Tier {
  if (total >= 28) return { label: 'Uttam', english: 'Excellent Match', tone: 'good' };
  if (total >= 24) return { label: 'Madhyam', english: 'Favorable', tone: 'ok' };
  if (total >= 18) return { label: 'Samanya', english: 'Moderate', tone: 'warn' };
  return { label: 'Consultation', english: 'Needs Detailed Consultation', tone: 'bad' };
}

export interface Match { kootas: Koota[]; total: number; tier: Tier }
export function match(a: Chart, b: Chart): Match {
  const kootas = ashtakoot(a.planets.Mo, b.planets.Mo);
  const total = kootas.reduce((sum, k) => sum + k.score, 0);
  return { kootas, total, tier: tierFor(total) };
}
