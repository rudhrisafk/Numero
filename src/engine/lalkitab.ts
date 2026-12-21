import type { Chart } from './astroEngine';
import type { PlanetId } from './types';
import { PLANET_IDS } from './ashtakootData';

/* Source: onlinejyotish.com Lal Kitab Lesson 1 (fixed kundali, Pakka Ghar, exaltation and debilitation houses, house owners). */
export const PAKKA: Record<PlanetId, number[]> = { Su: [1], Mo: [4], Ma: [3, 8], Me: [7], Ju: [2, 5, 9, 11], Ve: [7], Sa: [8, 10], Ra: [12], Ke: [6] };
export const LK_EXALT: Record<PlanetId, number[]> = { Su: [1], Mo: [2], Ma: [10], Me: [6], Ju: [4], Ve: [12], Sa: [7], Ra: [3, 6], Ke: [9, 12] };
export const LK_DEBIL: Record<PlanetId, number[]> = { Su: [7], Mo: [8], Ma: [4], Me: [12], Ju: [10], Ve: [6], Sa: [1], Ra: [9, 12], Ke: [3, 6] };
export const MALIK: Record<number, PlanetId[]> = { 1: ['Ma'], 2: ['Ve'], 3: ['Me'], 4: ['Mo'], 5: ['Su'], 6: ['Me', 'Ke'], 7: ['Ve'], 8: ['Ma'], 9: ['Ju'], 10: ['Sa'], 11: ['Sa'], 12: ['Ra', 'Ju'] };

export interface LkRow { id: PlanetId; house: number; status: string[]; malik: PlanetId[]; own: boolean }

export function lalKitab(chart: Chart): LkRow[] {
  return PLANET_IDS.map((id) => {
    const house = chart.planets[id].house, status: string[] = [];
    if (PAKKA[id].includes(house)) status.push('Pakka ghar (permanent house)');
    if (LK_EXALT[id].includes(house)) status.push('Exalted house');
    if (LK_DEBIL[id].includes(house)) status.push('Debilitated house');
    if (!status.length) status.push('Ordinary placement');
    return { id, house, status, malik: MALIK[house], own: MALIK[house].includes(id) };
  });
}
