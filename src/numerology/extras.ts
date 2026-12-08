import { nameParts, reduce, type NumeroInput } from './engine';
import { LUCKY } from './texts';

const PYTH = (c: string) => ((c.charCodeAt(0) - 65) % 9) + 1;
const CHALDEAN = [1, 2, 3, 4, 5, 8, 3, 5, 1, 1, 2, 3, 4, 5, 7, 8, 1, 2, 3, 4, 6, 6, 6, 5, 1, 7];
const CH = (c: string) => CHALDEAN[c.charCodeAt(0) - 65];

/** Every letter of the name with both values, one row per name part. */
export function letterTable(name: string) {
  return nameParts(name).map((part) => ({
    part, letters: part.split('').map((c) => ({ c, pyth: PYTH(c), chaldean: CH(c) })),
    pythTotal: part.split('').reduce((t, c) => t + PYTH(c), 0), chaldeanTotal: part.split('').reduce((t, c) => t + CH(c), 0),
  }));
}

/** Total of all digits in a mobile, house or vehicle number. Letters in a plate count by the Chaldean table. */
export function numberTool(raw: string) {
  const chars = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!chars) return null;
  const total = chars.split('').reduce((t, c) => t + (/\d/.test(c) ? Number(c) : CH(c)), 0);
  return { chars, total, value: reduce(total, true) };
}

export type Fit = 'supportive' | 'neutral' | 'challenging';
/** Traditional friendly-number lists: a number is supportive if it is a friend of your Mulank and Bhagyank. */
export function fitFor(n: number, mulank: number, bhagyank: number): Fit {
  const single = ((n - 1) % 9) + 1;
  const hits = [mulank, bhagyank].filter((x) => LUCKY[x].friends.includes(single)).length;
  return hits === 2 ? 'supportive' : hits === 1 ? 'neutral' : 'challenging';
}

export function compatibility(a: number, b: number): { label: string; text: string } {
  const ab = LUCKY[a].friends.includes(b), ba = LUCKY[b].friends.includes(a);
  if (ab && ba) return { label: 'Harmonious', text: 'Each number is friendly to the other.' };
  if (ab || ba) return { label: 'Workable', text: 'One number is friendly to the other, so the match needs some adjustment.' };
  return { label: 'Needs effort', text: 'Neither number lists the other as a friend. Understanding of differences matters more here.' };
}

const WEEKDAYS: [string, string][] = [['Sunday', 'Sun'], ['Monday', 'Moon'], ['Tuesday', 'Mars'], ['Wednesday', 'Mercury'], ['Thursday', 'Jupiter'], ['Friday', 'Venus'], ['Saturday', 'Saturn']];
const SUN_SIGNS: [number, number, string][] = [[1, 20, 'Aquarius'], [2, 19, 'Pisces'], [3, 21, 'Aries'], [4, 20, 'Taurus'], [5, 21, 'Gemini'], [6, 21, 'Cancer'], [7, 23, 'Leo'], [8, 23, 'Virgo'], [9, 23, 'Libra'], [10, 23, 'Scorpio'], [11, 22, 'Sagittarius'], [12, 22, 'Capricorn']];

export function birthExtras(i: NumeroInput) {
  const weekday = WEEKDAYS[new Date(Date.UTC(i.year, i.month - 1, i.day)).getUTCDay()];
  const idx = SUN_SIGNS.findIndex(([m, d]) => i.month === m ? i.day < d : false);
  const sign = idx >= 0 ? SUN_SIGNS[(idx + 11) % 12][2] : SUN_SIGNS.filter(([m, d]) => i.month === m && i.day >= d)[0]?.[2] ?? 'Capricorn';
  return { weekday: weekday[0], weekdayPlanet: weekday[1], westernSign: sign, universalYear: reduce(String(new Date().getFullYear()).split('').reduce((t, c) => t + Number(c), 0), true) };
}
