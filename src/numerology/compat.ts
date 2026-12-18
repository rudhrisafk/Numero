import { CHALDEAN, isVowel, nameNumber, nameParts, pyth, reduce, validateNumero, type NumeroInput } from './engine';
import { LUCKY, NUMBERS } from './texts';

export type System = 'pythagorean' | 'chaldean';
export const SYSTEM_LABEL: Record<System, string> = { pythagorean: 'Pythagorean (A=1 … I=9, then repeat)', chaldean: 'Chaldean (1 to 8, no 9 for letters)' };
export interface PersonIn { name: string; day: number; month: number; year: number }

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const letterValue = (c: string, s: System) => (s === 'chaldean' ? CHALDEAN[c.charCodeAt(0) - 65] : pyth(c));

/** Name numbers for one system. Every value is also reduced to a single digit so it can be compared with the friend lists. */
export function nameValues(name: string, system: System) {
  const parts = nameParts(name);
  if (system === 'pythagorean') {
    const all = nameNumber(parts, () => true), vow = nameNumber(parts, isVowel), con = nameNumber(parts, (p, k) => !isVowel(p, k));
    return {
      expression: { compound: all.compound, value: reduce(all.value, true), master: all.value },
      soul: { compound: vow.compound, value: reduce(vow.value, true), master: vow.value },
      personality: { compound: con.compound, value: reduce(con.value, true), master: con.value },
    };
  }
  const calc = (pick: (p: string, i: number) => boolean) => {
    const compound = sum(parts.flatMap((p) => p.split('').filter((_, i) => pick(p, i)).map((c) => letterValue(c, 'chaldean'))));
    return { compound, value: reduce(compound, true), master: reduce(compound, true) };
  };
  return { expression: calc(() => true), soul: calc(isVowel), personality: calc((p, i) => !isVowel(p, i)) };
}

export function profileOf(p: PersonIn, system: System) {
  const n = nameValues(p.name, system);
  const lifeRaw = reduce(p.day) + reduce(p.month) + reduce(p.year);
  const mulank = reduce(p.day, true);
  const bhagyank = reduce(reduce(lifeRaw), true);
  return {
    p, system, mulank, bhagyank, lifeRaw, lifeMaster: reduce(lifeRaw),
    expression: n.expression, soul: n.soul, personality: n.personality,
    steps: {
      mulank: `Birth day ${p.day}${p.day > 9 ? ` → ${String(p.day).split('').join(' + ')} = ${sum(String(p.day).split('').map(Number))}` : ''} → ${mulank}`,
      bhagyank: `Day ${reduce(p.day)} + Month ${reduce(p.month)} + Year ${reduce(p.year)} = ${lifeRaw} → ${reduce(lifeRaw)} → ${bhagyank}`,
      expression: `All letters (${system}) add to ${n.expression.compound} → ${n.expression.value}`,
      soul: `Vowels add to ${n.soul.compound} → ${n.soul.value}`,
      personality: `Consonants add to ${n.personality.compound} → ${n.personality.value}`,
    },
  };
}
export type Profile = ReturnType<typeof profileOf>;

export type Tone = 'Harmonious' | 'Same energy' | 'Workable' | 'Needs effort';
export interface Row { key: string; label: string; weight: number; a: number; b: number; tone: Tone; score: number; planets: string; why: string }

function pair(a: number, b: number): { tone: Tone; score: number } {
  if (a === b) return { tone: 'Same energy', score: 1.5 };
  const ab = LUCKY[a].friends.includes(b), ba = LUCKY[b].friends.includes(a);
  if (ab && ba) return { tone: 'Harmonious', score: 2 };
  if (ab || ba) return { tone: 'Workable', score: 1 };
  return { tone: 'Needs effort', score: 0 };
}

const ROWS: [string, string, number, (p: Profile) => number][] = [
  ['mulank', 'Birth Number (Mulank)', 2, (p) => p.mulank],
  ['bhagyank', 'Life Path / Destiny (Bhagyank)', 3, (p) => p.bhagyank],
  ['expression', 'Name / Expression Number', 2, (p) => p.expression.value],
  ['soul', 'Soul Urge Number', 2, (p) => p.soul.value],
  ['personality', 'Personality Number', 1, (p) => p.personality.value],
];

export const WEIGHT_NOTE = 'Each pair scores 2 if both numbers list each other as friends, 1.5 if the numbers are the same, 1 if only one lists the other and 0 if neither does. Pairs are weighted: Life Path 3, Birth, Name and Soul Urge 2 each, Personality 1. The percentage is the weighted score divided by the maximum.';

export function compareProfiles(A: Profile, B: Profile) {
  const rows: Row[] = ROWS.map(([key, label, weight, f]) => {
    const a = f(A), b = f(B), r = pair(a, b);
    const reason = r.tone === 'Harmonious' ? `${a} (${LUCKY[a].planet}) and ${b} (${LUCKY[b].planet}) are on each other’s friend list.`
      : r.tone === 'Same energy' ? `Both carry ${a} (${LUCKY[a].planet}). You understand each other quickly and also share the same blind spots.`
      : r.tone === 'Workable' ? `${LUCKY[a].friends.includes(b) ? a : b} lists ${LUCKY[a].friends.includes(b) ? b : a} as a friend, but not the other way round, so one side adapts more.`
      : `Neither ${a} (${LUCKY[a].planet}) nor ${b} (${LUCKY[b].planet}) lists the other as a friend. Differences need to be talked through.`;
    return { key, label, weight, a, b, tone: r.tone, score: r.score, planets: `${LUCKY[a].planet} and ${LUCKY[b].planet}`, why: reason };
  });
  const max = sum(rows.map((r) => r.weight * 2));
  const got = sum(rows.map((r) => r.weight * r.score));
  const percent = Math.round((got / max) * 100);
  const category = percent >= 80 ? 'Highly compatible' : percent >= 60 ? 'Good compatibility' : percent >= 40 ? 'Moderate: needs conscious effort' : 'Challenging: needs patience and clear communication';
  const get = (k: string) => rows.find((r) => r.key === k)!;
  const T = (r: Row) => r.tone === 'Harmonious' ? 'strong' : r.tone === 'Same energy' ? 'similar' : r.tone === 'Workable' ? 'workable' : 'demanding';
  const prof = (n: number) => NUMBERS[n] ?? NUMBERS[((n - 1) % 9) + 1];

  const section = (title: string, rs: Row[], lead: string) => {
    const tones = rs.map((r) => r.tone);
    const verdict = tones.every((t) => t === 'Harmonious' || t === 'Same energy') ? 'comes easily' : tones.some((t) => t === 'Needs effort') ? 'needs deliberate effort' : 'is workable with some adjustment';
    return { title, verdict, lead, basis: rs.map((r) => `${r.label}: ${r.a} and ${r.b} (${T(r)})`) };
  };
  const analysis = [
    section('Emotional compatibility', [get('soul'), get('mulank')], `Soul Urge shows what each person needs inside; Birth Number shows how they react. ${A.p.name || 'Person A'} seeks ${prof(A.soul.value).strengths.split(',')[0].toLowerCase()}, ${B.p.name || 'Person B'} seeks ${prof(B.soul.value).strengths.split(',')[0].toLowerCase()}.`),
    section('Communication compatibility', [get('expression'), get('personality')], 'Name and Personality numbers describe how each person speaks and is perceived.'),
    section('Mental compatibility', [get('bhagyank'), get('expression')], 'Life Path and Name numbers show how each person thinks about direction and purpose.'),
    section('Friendship', [get('mulank'), get('personality')], 'Day-to-day ease and how comfortable you are being yourselves together.'),
    section('Marriage and long-term bond', [get('bhagyank'), get('soul'), get('mulank')], 'Life Path carries the most weight here, with Soul Urge for emotional fit.'),
    section('Career and business partnership', [get('expression'), get('bhagyank')], 'Name number shows working style, Life Path shows long-run goals.'),
    section('Financial compatibility', [get('bhagyank'), get('expression')], `Money style: ${A.p.name || 'Person A'} (${A.bhagyank}) — ${prof(A.bhagyank).money} ${B.p.name || 'Person B'} (${B.bhagyank}) — ${prof(B.bhagyank).money}`),
  ];
  const strengths = rows.filter((r) => r.tone === 'Harmonious' || r.tone === 'Same energy').map((r) => `${r.label}: ${r.why}`);
  const conflicts = rows.filter((r) => r.tone === 'Needs effort' || r.tone === 'Workable').map((r) => `${r.label}: ${r.why}`);
  const tips = [
    ...rows.filter((r) => r.tone === 'Needs effort').map((r) => `${r.label}: set a regular time to talk about ${r.key === 'soul' ? 'needs and feelings' : r.key === 'bhagyank' ? 'long-term goals' : r.key === 'expression' ? 'working styles' : 'differences in habits'} instead of assuming the other person understands.`),
    `Watch-outs: ${A.p.name || 'Person A'} (${A.mulank}) — ${prof(A.mulank).watch}. ${B.p.name || 'Person B'} (${B.mulank}) — ${prof(B.mulank).watch}.`,
    `Favourable shared day: pick a day ruled by a planet friendly to both ${A.mulank} and ${B.mulank} where one exists.`,
  ];
  const sharedFriends = [...new Set(LUCKY[A.mulank].friends.filter((x) => LUCKY[B.mulank].friends.includes(x)))];
  const shared = sharedFriends.length ? `Numbers friendly to both Birth Numbers: ${sharedFriends.join(', ')}. Shared favourable days: ${sharedFriends.map((n) => LUCKY[n].day).filter((v, i, a) => a.indexOf(v) === i).join(', ')}.` : 'The two Birth Numbers share no common friendly number, so rely on communication rather than numbers.';
  return { rows, percent, got, max, category, analysis, strengths, conflicts, tips, shared };
}
export type Comparison = ReturnType<typeof compareProfiles>;

export function validatePerson(p: PersonIn): Record<string, string> {
  return validateNumero({ ...p, gender: '' } as NumeroInput);
}

export function checkCompatibility(a: PersonIn, b: PersonIn, system: System) {
  const A = profileOf(a, system), B = profileOf(b, system);
  return { system, A, B, cmp: compareProfiles(A, B) };
}
export type CompatResult = ReturnType<typeof checkCompatibility>;

/** Current name against an alternative name, in the chosen system. */
export function compareNames(person: PersonIn, alt: string, system: System) {
  const cur = nameValues(person.name, system), nw = nameValues(alt, system);
  const mul = reduce(person.day, true), life = reduce(reduce(reduce(person.day) + reduce(person.month) + reduce(person.year)), true);
  const fit = (n: number) => ([mul, life].filter((x) => LUCKY[x].friends.includes(n) || x === n).length);
  const rows = (['expression', 'soul', 'personality'] as const).map((k) => ({ key: k, now: cur[k], next: nw[k] }));
  return { rows, fitNow: fit(cur.expression.value), fitNext: fit(nw.expression.value), mul, life };
}
