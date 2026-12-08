import type { Match } from './engine/ashtakoot';
import { lordsFriendly } from './engine/ashtakoot';
import { formatDegree, formatOffset, type Chart } from './engine/astroEngine';
import { NAKSHATRAS, SIGNS } from './engine/ashtakootData';
import { crossHarmony, manglik, manglikPair, seventhHouse } from './engine/dosha';
import type { BirthInput } from './engine/types';

export interface Person { input: BirthInput; chart: Chart }
export interface Result { a: Person; b: Person; match: Match; now: Date }

export const firstName = (p: Person) => p.input.name.trim().split(/\s+/)[0];

export function birthLine(p: Person): string {
  const i = p.input;
  const pad = (n: number) => String(n).padStart(2, '0');
  const time = i.unknownTime ? '12:00 PM (time unknown)' : `${pad(i.hour)}:${pad(i.minute)}:${pad(i.second)} ${i.meridiem}`;
  const month = new Date(Date.UTC(2000, i.month - 1, 1)).toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
  return `${i.day} ${month} ${i.year}, ${time}, ${i.place} (${formatOffset(p.chart.offset)})`;
}

export const hasOverrides = (p: Person) => {
  const o = p.input.overrides;
  return Object.keys(o.points).length > 0 || o.moonNakshatra !== undefined || o.moonPada !== undefined;
};

/** True when Bhakoot or Nadi scored 0 and the classical exception was not found. */
export function openDosha(r: Result, key: 'bhakoot' | 'nadi'): 'none' | 'cancelled' | 'active' {
  const k = r.match.kootas.find((x) => x.key === key)!;
  if (k.score > 0) return 'none';
  if (key === 'bhakoot') return lordsFriendly(r.a.chart.planets.Mo.sign, r.b.chart.planets.Mo.sign) ? 'cancelled' : 'active';
  return k.note?.startsWith('Exception') ? 'cancelled' : 'active';
}

export function synthesis(r: Result): { summary: string; strengths: string[]; watch: string[] } {
  const { match } = r;
  const strengths = match.kootas.filter((k) => k.score / k.max >= 0.75).map((k) => `${k.name} (${k.theme.toLowerCase()})`);
  const watch = match.kootas.filter((k) => k.score / k.max < 0.5).map((k) => `${k.name} (${k.theme.toLowerCase()})`);
  const mp = manglikPair(manglik(r.a.chart), manglik(r.b.chart));
  if (mp.tone !== 'good') watch.push('Manglik balance');
  const list = (x: string[]) => x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} and ${x[x.length - 1]}`;
  let summary = `${firstName(r.a)} and ${firstName(r.b)} score ${match.total} of 36 Gunas, ${match.total >= 18 ? 'at or above' : 'below'} the traditional minimum of 18. `;
  summary += strengths.length ? `The strongest areas are ${list(strengths.slice(0, 3))}. ` : 'No Koota stands out as a clear strength. ';
  summary += watch.length ? `Give attention to ${list(watch)}. ` : 'No major watch-outs appear in these checks. ';
  const active = (['nadi', 'bhakoot'] as const).filter((k) => openDosha(r, k) === 'active');
  if (active.length) summary += `${active.map((k) => k === 'nadi' ? 'Nadi' : 'Bhakoot').join(' and ')} Dosha has no exception here, so a detailed reading is advised even if the total looks comfortable. `;
  summary += mp.verdict;
  return { summary, strengths, watch };
}

export function guidance(r: Result): string[] {
  const low = (key: string) => { const k = r.match.kootas.find((x) => x.key === key)!; return k.score / k.max < 0.5; };
  const tips: [string, string][] = [
    ['maitri', 'Your thinking styles may differ. Agree on how you make big decisions, and put money and family plans in writing.'],
    ['gana', 'Temperaments differ. Decide in advance how to pause an argument and when to return to it.'],
    ['bhakoot', 'Talk openly about finances, family duties and where you want to live.'],
    ['nadi', 'Consider routine pre-marital health and genetic screening with a doctor. A Nadi score is not a medical test.'],
    ['yoni', 'Discuss comfort, affection and personal space honestly.'],
    ['tara', 'Support each other’s health routines and plan for stressful periods.'],
    ['vashya', 'Share leadership by area so that neither partner feels managed.'],
    ['varna', 'Make respect explicit: acknowledge each other’s work and values.'],
  ];
  const out = tips.filter(([k]) => low(k)).map(([, t]) => t);
  out.push('Use this report as a conversation starter. Shared values, consent, communication and respect matter more than any score.');
  return out;
}

export function summaryText(r: Result): string {
  const person = (label: string, p: Person) => {
    const m = p.chart.planets.Mo;
    return [
      `${label}: ${p.input.name.trim()}`,
      `  Born: ${birthLine(p)}`,
      `  Rashi: ${SIGNS[m.sign]} | Nakshatra: ${NAKSHATRAS[m.nakshatra]} pada ${m.pada}`,
      `  Lagna: ${SIGNS[p.chart.asc.sign]} ${formatDegree(p.chart.asc.degree)}`,
      `  Manglik: ${manglik(p.chart).level}${manglik(p.chart).cancellations.length ? ' (cancellation applies)' : ''}`,
      hasOverrides(p) ? '  Note: manual Janampatri overrides applied' : '',
    ].filter(Boolean).join('\n');
  };
  const venus = crossHarmony(r.a.chart.planets.Ve.sign, r.b.chart.planets.Ve.sign);
  return [
    'KUNDLI MILAN: ASHTAKOOT SUMMARY (Lahiri ayanamsa)',
    '', person('Person A', r.a), '', person('Person B', r.b), '',
    `TOTAL: ${r.match.total} / 36 (${r.match.tier.label}: ${r.match.tier.english})`,
    ...r.match.kootas.map((k) => `  ${k.name.padEnd(13)} ${k.score} / ${k.max}`),
    '', synthesis(r).summary,
    `Venus harmony: ${venus.axis} (${venus.text}). 7th house: A ${seventhHouse(r.a.chart).rating}, B ${seventhHouse(r.b.chart).rating}.`,
    '', 'For guidance only. Please consult a qualified astrologer before major decisions.',
  ].join('\n');
}
