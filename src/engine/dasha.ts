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

export interface SubPeriod { lord: PlanetId; start: Date; end: Date }
export interface MahaPeriod extends SubPeriod { years: number; antars: SubPeriod[] }

/** Subdivides a period into nine parts in Vimshottari order, starting with `first`. */
function subdivide(first: PlanetId, start: number, end: number): SubPeriod[] {
  const index = SEQUENCE.findIndex(([id]) => id === first);
  const span = end - start;
  let at = start;
  return Array.from({ length: 9 }, (_, j) => {
    const [lord, years] = SEQUENCE[(index + j) % 9];
    const next = j === 8 ? end : at + (span * years) / 120;
    const part = { lord, start: new Date(at), end: new Date(next) };
    at = next;
    return part;
  });
}

/** Full 120-year Vimshottari table from birth. The first Mahadasha is the balance left at birth. */
export function dashaTable(moonLon: number, birth: Date): { periods: MahaPeriod[]; balanceYears: number; first: PlanetId } {
  const nak = Math.floor(moonLon / NAK_SPAN) % 27;
  const elapsed = (moonLon - Math.floor(moonLon / NAK_SPAN) * NAK_SPAN) / NAK_SPAN;
  let index = nak % 9;
  const first = SEQUENCE[index][0];
  let start = birth.getTime() - elapsed * SEQUENCE[index][1] * YEAR_MS;
  const periods: MahaPeriod[] = [];
  for (let i = 0; i < 9; i++, index = (index + 1) % 9) {
    const [lord, years] = SEQUENCE[index];
    const end = start + years * YEAR_MS;
    periods.push({ lord, years, start: new Date(Math.max(start, birth.getTime())), end: new Date(end), antars: subdivide(lord, start, end).filter((s) => s.end.getTime() > birth.getTime()) });
    start = end;
  }
  return { periods, balanceYears: SEQUENCE[nak % 9][1] * (1 - elapsed), first };
}

/** Nine Pratyantar periods inside an Antardasha. */
export const pratyantars = (antar: SubPeriod): SubPeriod[] => subdivide(antar.lord, antar.start.getTime(), antar.end.getTime());
