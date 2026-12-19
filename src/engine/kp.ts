import { SIGN_LORDS } from './ashtakootData';
import { REMEDY } from './janamData';
import { planetReports } from './predict';
import type { Chart } from './astroEngine';
import type { PlanetId } from './types';

const SEQ: [PlanetId, number][] = [['Ke', 7], ['Ve', 20], ['Su', 6], ['Mo', 10], ['Ma', 7], ['Ra', 18], ['Ju', 16], ['Sa', 19], ['Me', 17]];
const NAK = 360 / 27;

/** Sign lord, star lord, sub lord and sub-sub lord (Vimshottari subdivision of the nakshatra). */
export function kpLords(lon: number): { sign: PlanetId; star: PlanetId; sub: PlanetId; subsub: PlanetId } {
  const L = ((lon % 360) + 360) % 360;
  const ni = Math.min(26, Math.floor(L / NAK));
  const startIdx = ni % 9;
  const pick = (offset: number, span: number, from: number) => {
    let acc = 0;
    for (let k = 0; k < 9; k++) {
      const [id, yrs] = SEQ[(from + k) % 9];
      const w = (span * yrs) / 120;
      if (offset < acc + w || k === 8) return { id, start: acc, w, idx: (from + k) % 9 };
      acc += w;
    }
    throw new Error('unreachable');
  };
  const inNak = L - ni * NAK;
  const sub = pick(inNak, NAK, startIdx);
  const subsub = pick(inNak - sub.start, sub.w, sub.idx);
  return { sign: SIGN_LORDS[Math.floor(L / 30)], star: SEQ[startIdx][0], sub: sub.id, subsub: subsub.id };
}

/* ---------------- gemstone guide ---------------- */

export type GemVerdict = 'Life stone' | 'Supportive' | 'Optional' | 'Avoid';
export interface GemRow {
  id: PlanetId; verdict: GemVerdict; why: string; gem: string; upratna: string; metal: string; finger: string; day: string; caution: string | null;
}
const UPARATNA: Record<PlanetId, string> = {
  Su: 'Red garnet or red spinel', Mo: 'Moonstone', Ma: 'Red carnelian', Me: 'Peridot or green aventurine', Ju: 'Yellow topaz or citrine',
  Ve: 'White zircon or opal', Sa: 'Amethyst or iolite', Ra: 'Hessonite is the main stone, no common substitute', Ke: 'Cat’s eye is the main stone, no common substitute',
};
const SETTING: Partial<Record<PlanetId, { metal: string; finger: string }>> = {
  Su: { metal: 'Gold or copper', finger: 'Ring finger' }, Mo: { metal: 'Silver', finger: 'Little finger' }, Ma: { metal: 'Copper or gold', finger: 'Ring finger' },
  Me: { metal: 'Gold or silver', finger: 'Little finger' }, Ju: { metal: 'Gold', finger: 'Index finger' }, Ve: { metal: 'Silver or platinum', finger: 'Middle or little finger' },
  Sa: { metal: 'Silver or iron', finger: 'Middle finger' },
};
const CLASH: Partial<Record<PlanetId, PlanetId[]>> = { Su: ['Sa', 'Ve'], Mo: ['Ra', 'Ke'], Ma: ['Me'], Me: ['Ma', 'Mo'], Ju: ['Ve', 'Sa'], Ve: ['Su', 'Mo', 'Ju'], Sa: ['Su', 'Mo', 'Ma'] };
const nm = (id: PlanetId) => REMEDY[id].gem.split(' (')[0];

export function gemGuide(chart: Chart): { rows: GemRow[]; clashes: string[] } {
  const reports = planetReports(chart);
  const rows: GemRow[] = [];
  const lagnaLord = SIGN_LORDS[chart.asc.sign];
  for (const r of reports) {
    if (r.id === 'Ra' || r.id === 'Ke') continue;
    const ruled = r.lordOf;
    const good = ruled.filter((h) => [1, 4, 5, 7, 9, 10].includes(h));
    const dus = ruled.filter((h) => [6, 8, 12].includes(h));
    let verdict: GemVerdict; let why: string;
    if (r.id === lagnaLord) { verdict = 'Life stone'; why = `Lagna lord (house 1). Strengthens vitality and overall direction; sits in house ${r.house}, ${r.strength.toLowerCase()} by placement.`; }
    else if (ruled.some((h) => h === 5 || h === 9)) { verdict = 'Supportive'; why = `Rules house ${ruled.join(' and ')} (a trikona). Supports luck, learning and purpose.`; }
    else if (dus.length && !good.length) { verdict = 'Avoid'; why = `Rules only house ${dus.join(' and ')} (a difficult house). Strengthening it can increase its troubles, so a gemstone is usually not advised.`; }
    else if (good.length) { verdict = 'Optional'; why = `Rules house ${ruled.join(' and ')}. Helpful for that area, but not essential.`; }
    else { verdict = 'Optional'; why = `Rules house ${ruled.join(' and ') || 'none'}. Mixed effect, usually not needed.`; }
    if (verdict === 'Life stone' && dus.length) why += ' It also rules a difficult house, so go gently.';
    if (verdict !== 'Avoid' && (r.combust || r.dignity.toLowerCase().includes('debilitated'))) why += ` ${r.combust ? 'Combust' : 'Debilitated'}: a gem may help but needs an expert opinion first.`;
    const s = SETTING[r.id];
    rows.push({ id: r.id, verdict, why, gem: REMEDY[r.id].gem, upratna: UPARATNA[r.id], metal: s?.metal ?? '', finger: s?.finger ?? '', day: REMEDY[r.id].day, caution: verdict === 'Avoid' ? 'Prefer mantra, charity and fasting on its day instead.' : null });
  }
  const worn = rows.filter((r) => r.verdict === 'Life stone' || r.verdict === 'Supportive');
  const clashes: string[] = [];
  for (let i = 0; i < worn.length; i++) for (let j = i + 1; j < worn.length; j++) {
    if (CLASH[worn[i].id]?.includes(worn[j].id)) clashes.push(`${nm(worn[i].id)} and ${nm(worn[j].id)} are traditionally not worn together.`);
  }
  const order: Record<GemVerdict, number> = { 'Life stone': 0, Supportive: 1, Optional: 2, Avoid: 3 };
  return { rows: rows.sort((a, b) => order[a.verdict] - order[b.verdict]), clashes };
}
