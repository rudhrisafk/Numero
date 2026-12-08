import type { PlanetId } from './types';

const SEQUENCE: [PlanetId, number][] = [['Ke', 7], ['Ve', 20], ['Su', 6], ['Mo', 10], ['Ma', 7], ['Ra', 18], ['Ju', 16], ['Sa', 19], ['Me', 17]];
const YEAR_MS = 365.25 * 86400000;
const NAK_SPAN = 360 / 27;

export interface Period { maha: PlanetId; antar: PlanetId; mahaStart: Date; mahaEnd: Date; antarEnd: Date }

/** Vimshottari Mahadasha / Antardasha running at `at`, from the natal Moon longitude. */
export function dashaAt(moonLon: number, birth: Date, at: Date): Period | null {
  const nak = Math.floor(moonLon / NAK_SPAN) % 27;
  const elapsed = (moonLon - Math.floor(moonLon / NAK_SPAN) * NAK_SPAN) / NAK_SPAN;
  let index = nak % 9;
  // Virtual start of the first Mahadasha (before birth).
  let start = birth.getTime() - elapsed * SEQUENCE[index][1] * YEAR_MS;
  const t = at.getTime();
  if (t < birth.getTime()) return null;
  for (let i = 0; i < 27; i++, index = (index + 1) % 9) {
    const [maha, years] = SEQUENCE[index];
    const end = start + years * YEAR_MS;
    if (t < end) {
      let sub = start;
      for (let j = 0; j < 9; j++) {
        const [antar, antarYears] = SEQUENCE[(index + j) % 9];
        const subEnd = sub + ((years * antarYears) / 120) * YEAR_MS;
        if (t < subEnd || j === 8) return { maha, antar, mahaStart: new Date(Math.max(start, birth.getTime())), mahaEnd: new Date(end), antarEnd: new Date(subEnd) };
        sub = subEnd;
      }
    }
    start = end;
  }
  return null;
}
