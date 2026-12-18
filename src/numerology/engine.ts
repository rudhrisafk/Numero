export type Gender = '' | 'male' | 'female';
export interface NumeroInput { name: string; day: number; month: number; year: number; gender: Gender }

const MASTERS = [11, 22, 33];
const digits = (n: number) => String(Math.abs(n)).split('').map(Number);
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Digit-sum reduction; master numbers 11, 22, 33 are kept unless `single` is set. */
export function reduce(n: number, single = false): number {
  while (n > 9 && (single || !MASTERS.includes(n))) n = sum(digits(n));
  return n;
}

export const pyth = (c: string) => ((c.charCodeAt(0) - 65) % 9) + 1;
export const CHALDEAN = [1, 2, 3, 4, 5, 8, 3, 5, 1, 1, 2, 3, 4, 5, 7, 8, 1, 2, 3, 4, 6, 6, 6, 5, 1, 7];

export const nameParts = (name: string) => name.normalize('NFD').toUpperCase().split(/\s+/).map((p) => p.replace(/[^A-Z]/g, '')).filter(Boolean);

/** Y counts as a vowel only when no other vowel sits beside it. */
export function isVowel(part: string, i: number): boolean {
  if ('AEIOU'.includes(part[i])) return true;
  return part[i] === 'Y' && !'AEIOU'.includes(part[i - 1] || '#') && !'AEIOU'.includes(part[i + 1] || '#');
}

/** Each name part is reduced first, then the parts are added. */
export function nameNumber(parts: string[], pick: (part: string, i: number) => boolean) {
  const totals = parts.map((p) => sum(p.split('').filter((_, i) => pick(p, i)).map(pyth)));
  const raw = sum(totals);
  const compound = sum(totals.map((t) => reduce(t)));
  return { value: reduce(compound), raw, compound };
}

export function validateNumero(i: NumeroInput): Record<string, string> {
  const e: Record<string, string> = {};
  if (!nameParts(i.name).length) e.name = 'Enter the name in English letters (A to Z).';
  const days = new Date(Date.UTC(i.year, i.month, 0)).getUTCDate();
  if (i.day < 1 || i.day > days) e.date = `That month has ${days} days.`;
  return e;
}

/* Lo Shu */
export const LOSHU = [4, 9, 2, 3, 5, 7, 8, 1, 6];
export const PLANES: { name: string; cells: number[]; meaning: string }[] = [
  { name: 'Mental plane', cells: [4, 9, 2], meaning: 'thinking, memory and analysis' },
  { name: 'Emotional plane', cells: [3, 5, 7], meaning: 'feeling, intuition and balance' },
  { name: 'Practical plane', cells: [8, 1, 6], meaning: 'money sense and physical follow-through' },
  { name: 'Thought plane', cells: [4, 3, 8], meaning: 'planning and ideas' },
  { name: 'Will plane', cells: [9, 5, 1], meaning: 'determination and staying power' },
  { name: 'Action plane', cells: [2, 7, 6], meaning: 'turning plans into action' },
  { name: 'Golden diagonal', cells: [4, 5, 6], meaning: 'growth, property and comfort' },
  { name: 'Silver diagonal', cells: [2, 5, 8], meaning: 'steady earning and assets' },
];

export function kua(i: NumeroInput): number | null {
  if (!i.gender) return null;
  // The Chinese solar year starts around 4 February.
  const year = i.month === 1 || (i.month === 2 && i.day < 4) ? i.year - 1 : i.year;
  const s = reduce(sum(digits(year)), true);
  const k = reduce(i.gender === 'male' ? 11 - s : s + 4, true);
  return k === 5 ? (i.gender === 'male' ? 2 : 8) : k;
}

export function personalNumbers(i: NumeroInput, at: Date) {
  const year = reduce(reduce(i.month, true) + reduce(i.day, true) + reduce(at.getFullYear(), true), true);
  const month = reduce(year + at.getMonth() + 1, true);
  const day = reduce(month + at.getDate(), true);
  return { year, month, day };
}

export function numerology(i: NumeroInput, now = new Date()) {
  const parts = nameParts(i.name);
  const letters = parts.join('').split('');
  const mulank = reduce(i.day, true);
  const lifeRaw = reduce(i.day) + reduce(i.month) + reduce(i.year);
  const lifePath = reduce(lifeRaw);
  const bhagyank = reduce(lifePath, true);
  const expression = nameNumber(parts, () => true);
  const soulUrge = nameNumber(parts, isVowel);
  const personality = nameNumber(parts, (p, k) => !isVowel(p, k));
  const chaldeanCompound = sum(letters.map((c) => CHALDEAN[c.charCodeAt(0) - 65]));

  const counts = Array.from({ length: 10 }, () => 0);
  letters.forEach((c) => counts[pyth(c)]++);
  const max = Math.max(...counts);
  const hiddenPassion = counts.flatMap((n, d) => (d && n === max ? [d] : []));
  const karmicLessons = counts.flatMap((n, d) => (d && !n ? [d] : []));
  const karmicDebts = [...new Set([i.day, lifeRaw, expression.compound, soulUrge.compound, personality.compound].filter((n) => [13, 14, 16, 19].includes(n)))];

  const k = kua(i);
  const dob = `${String(i.day).padStart(2, '0')}${String(i.month).padStart(2, '0')}${i.year}`.split('').map(Number).filter(Boolean);
  // Indian practice: add Mulank (for two-digit birth days), Bhagyank and Kua to the birth-date digits.
  const gridDigits = [...dob, ...(i.day > 9 ? [mulank] : []), bhagyank, ...(k ? [k] : [])];
  const grid = Array.from({ length: 10 }, (_, d) => gridDigits.filter((x) => x === d).length);

  const m = reduce(i.month, true), d = reduce(i.day, true), y = reduce(i.year, true);
  const p1 = reduce(m + d), p2 = reduce(d + y);
  const pinnacleValues = [p1, p2, reduce(p1 + p2), reduce(m + y)];
  const c1 = Math.abs(m - d), c2 = Math.abs(d - y);
  const challengeValues = [c1, c2, Math.abs(c1 - c2), Math.abs(m - y)];
  const firstEnd = 36 - bhagyank;
  const spans: [number, number | null][] = [[0, firstEnd], [firstEnd + 1, firstEnd + 9], [firstEnd + 10, firstEnd + 18], [firstEnd + 19, null]];
  const age = now.getFullYear() - i.year - (now.getMonth() + 1 < i.month || (now.getMonth() + 1 === i.month && now.getDate() < i.day) ? 1 : 0);
  const pinnacles = spans.map(([from, to], n) => ({ from, to, pinnacle: pinnacleValues[n], challenge: challengeValues[n], current: age >= from && (to === null || age <= to) }));

  const forecast = Array.from({ length: 9 }, (_, n) => {
    const year = now.getFullYear() + n;
    return { year, number: personalNumbers(i, new Date(year, 5, 15)).year };
  });
  const months = Array.from({ length: 12 }, (_, n) => ({ month: n, number: personalNumbers(i, new Date(now.getFullYear(), n, 15)).month }));

  return {
    input: i, now, age,
    mulank, lifePath, bhagyank, expression: expression.value, soulUrge: soulUrge.value, personality: personality.value,
    birthday: i.day,
    attitude: reduce(i.month + i.day),
    maturity: reduce(lifePath + expression.value),
    balance: reduce(sum(parts.map((p) => pyth(p[0]))), true),
    subconscious: 9 - karmicLessons.length,
    chaldean: { compound: chaldeanCompound, value: reduce(chaldeanCompound, true) },
    hiddenPassion, karmicLessons, karmicDebts,
    kua: k, grid,
    missing: LOSHU.filter((n) => !grid[n]).sort(),
    pinnacles,
    cycles: [m, d, y],
    personal: personalNumbers(i, now),
    forecast, months,
  };
}
export type Numerology = ReturnType<typeof numerology>;
