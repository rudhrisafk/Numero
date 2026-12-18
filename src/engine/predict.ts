import { dignity, makePosition, siderealLongitude, type Chart } from './astroEngine';
import { PLANET_IDS, PLANET_NAMES, SIGN_LORDS, SIGNS } from './ashtakootData';
import { dashaAt, dashaTable } from './dasha';
import { houses, transits, yogas, vargaChart, type Yoga } from './janam';
import { REMEDY } from './janamData';
import type { PlanetId } from './types';

const short = (id: PlanetId) => PLANET_NAMES[id].split(' ')[0];
const MALEFIC: PlanetId[] = ['Su', 'Ma', 'Sa', 'Ra', 'Ke'];
const ORB: Partial<Record<PlanetId, number>> = { Mo: 12, Ma: 17, Me: 14, Ju: 11, Ve: 10, Sa: 15 };
const ordinal = (n: number) => `${n}${[, 'st', 'nd', 'rd'][n % 10 > 3 || Math.floor(n / 10) === 1 ? 0 : n % 10] ?? 'th'}`;
const lordOfHouse = (c: Chart, h: number): PlanetId => SIGN_LORDS[(c.asc.sign + h - 1) % 12];

/* ---------- Planet analysis ---------- */

export interface PlanetReport {
  id: PlanetId; sign: number; house: number; degree: number; nakshatra: number; pada: number;
  lordOf: number[]; dignity: string; retro: boolean; combust: boolean; vargottama: boolean;
  conjunct: PlanetId[]; aspectedBy: PlanetId[]; strength: 'Strong' | 'Moderate' | 'Weak'; points: number;
  positives: string[]; challenges: string[]; reading: string;
}

const HOUSE_THEME = ['self and vitality', 'wealth, speech and family', 'effort, courage and siblings', 'home, mother and peace of mind', 'children, learning and merit', 'work, health and obstacles', 'partnership and marriage', 'change, research and inheritance', 'fortune, father and guidance', 'career and public standing', 'gains and networks', 'expenses, retreat and foreign lands'];

export function planetReports(chart: Chart): PlanetReport[] {
  const hs = houses(chart), d9 = vargaChart(chart, 9);
  return PLANET_IDS.map((id) => {
    const p = chart.planets[id];
    const lordOf = Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => lordOfHouse(chart, h) === id && id !== 'Ra' && id !== 'Ke');
    const dig = dignity(p);
    const sunGap = Math.min(Math.abs(p.lon - chart.planets.Su.lon), 360 - Math.abs(p.lon - chart.planets.Su.lon));
    const orb = id === 'Me' && p.retro ? 12 : id === 'Ve' && p.retro ? 8 : ORB[id];
    const combust = !!orb && sunGap < orb;
    const vargottama = d9.planets[id].sign === p.sign;
    const conjunct = PLANET_IDS.filter((o) => o !== id && chart.planets[o].sign === p.sign);
    const aspectedBy = hs[p.house - 1].aspects.filter((o) => o !== id);
    const positives: string[] = [], challenges: string[] = [];
    let points = 0;
    if (dig === 'Exalted') { points += 2; positives.push('exalted'); }
    if (dig === 'Own sign') { points += 2; positives.push('in its own sign'); }
    if (dig === 'Debilitated') { points -= 2; challenges.push('debilitated'); }
    if (vargottama) { points += 1; positives.push('Vargottama (same sign in D1 and D9)'); }
    if (combust) { points -= 1; challenges.push('combust, too close to the Sun'); }
    if (p.retro && id !== 'Ra' && id !== 'Ke') positives.push('retrograde, so its results come with delay and review');
    if ([1, 4, 5, 7, 9, 10].includes(p.house)) { points += 1; positives.push(`placed in house ${p.house}, a kendra or trikona`); }
    if ([6, 8, 12].includes(p.house)) { points -= 1; challenges.push(`placed in house ${p.house}, a dusthana`); }
    const benAsp = aspectedBy.filter((o) => ['Ju', 'Ve', 'Me', 'Mo'].includes(o)), malAsp = aspectedBy.filter((o) => ['Ma', 'Sa'].includes(o));
    if (benAsp.length) { points += 1; positives.push(`aspected by ${benAsp.map(short).join(', ')}`); }
    if (malAsp.length) { points -= 1; challenges.push(`aspected by ${malAsp.map(short).join(', ')}`); }
    const malCon = conjunct.filter((o) => MALEFIC.includes(o) && o !== id), benCon = conjunct.filter((o) => !MALEFIC.includes(o));
    if (benCon.length) positives.push(`joined by ${benCon.map(short).join(', ')}`);
    if (malCon.length) challenges.push(`joined by ${malCon.map(short).join(', ')}`);
    const strength = points >= 2 ? 'Strong' : points <= -1 ? 'Weak' : 'Moderate';
    const rules = lordOf.length ? `It rules house${lordOf.length > 1 ? 's' : ''} ${lordOf.join(' and ')}, so it carries ${lordOf.map((h) => HOUSE_THEME[h - 1]).join(' and ')}.` : 'As a node it has no sign of its own and acts through the planet that rules its sign.';
    const reading = `${short(id)} is in ${SIGNS[p.sign]} in house ${p.house} (${HOUSE_THEME[p.house - 1]}). ${rules} Overall ${strength.toLowerCase()} by these checks, so ${strength === 'Strong' ? 'its themes tend to be supported' : strength === 'Weak' ? 'its themes need more conscious effort' : 'its themes give mixed results'}.`;
    return { id, sign: p.sign, house: p.house, degree: p.degree, nakshatra: p.nakshatra, pada: p.pada, lordOf, dignity: dig, retro: p.retro, combust, vargottama, conjunct, aspectedBy, strength, points, positives, challenges, reading };
  });
}

/* ---------- Life areas ---------- */

interface AreaDef { key: string; title: string; houses: number[]; karakas: PlanetId[]; varga?: [number, string]; covers: string; yoga: RegExp; advice: string }
export const AREAS: AreaDef[] = [
  { key: 'career', title: 'Career and profession', houses: [10, 6, 2], karakas: ['Su', 'Sa'], varga: [10, 'D10 Dashamsa'], covers: 'work, status and the way you earn recognition', yoga: /Raja|Mahapurusha|Amala|Yogakaraka|Dhana/, advice: 'Build skills the 10th lord’s sign points to, and use the strong periods for job moves and launches.' },
  { key: 'business', title: 'Business and entrepreneurship', houses: [7, 10, 11], karakas: ['Me', 'Ma'], covers: 'partnerships, trade and independent ventures', yoga: /Dhana|Bhadra|Chandra-Mangal|Raja/, advice: 'Start with small, testable steps and put partner roles in writing.' },
  { key: 'wealth', title: 'Wealth and financial stability', houses: [2, 11, 5, 9], karakas: ['Ju', 'Ve'], covers: 'income, savings and long-term security', yoga: /Dhana|Sunapha|Dhurdhura|Chandra-Mangal|Raja/, advice: 'Save steadily in the supportive periods and avoid large commitments in the cautionary ones.' },
  { key: 'education', title: 'Education and learning', houses: [4, 5, 9], karakas: ['Me', 'Ju'], varga: [24, 'D24 Chaturvimshamsa'], covers: 'study, skills and higher learning', yoga: /Budhaditya|Bhadra|Hamsa|Gaja/, advice: 'Study in the subjects of the 5th lord’s sign and keep a regular routine.' },
  { key: 'marriage', title: 'Marriage and relationships', houses: [7, 2, 11], karakas: ['Ve', 'Ju'], varga: [9, 'D9 Navamsa'], covers: 'partnership, spouse and commitment', yoga: /Malavya|Gaja|Raja/, advice: 'Communicate openly. Read this together with the Match report if a partner is involved.' },
  { key: 'family', title: 'Family and domestic life', houses: [4, 2, 3], karakas: ['Mo', 'Ve'], covers: 'home, mother, peace of mind and relatives', yoga: /Gaja|Anapha|Dhurdhura/, advice: 'Give time to home and elders; keep a calm daily routine.' },
  { key: 'health', title: 'Health (traditional indications)', houses: [1, 6, 8], karakas: ['Su', 'Mo'], covers: 'vitality and areas to look after. Not a medical diagnosis', yoga: /Anapha|Hamsa/, advice: 'Keep regular sleep, food and exercise, and see a doctor for any symptom.' },
  { key: 'property', title: 'Property and assets', houses: [4, 11, 2], karakas: ['Ma', 'Sa'], varga: [4, 'D4 Chaturthamsa'], covers: 'land, home ownership and vehicles', yoga: /Dhana|Raja|Yogakaraka/, advice: 'Buy or build in periods when the 4th lord or Mars is supported; verify legal papers carefully.' },
  { key: 'foreign', title: 'Foreign travel and settlement', houses: [12, 9, 3], karakas: ['Ra', 'Sa'], covers: 'travel, living abroad and distant opportunities', yoga: /Vipareeta/, advice: 'Plan documents and finances early; the 12th and 9th lord periods are the ones to watch.' },
  { key: 'spirituality', title: 'Spirituality', houses: [9, 12, 5], karakas: ['Ju', 'Ke'], varga: [20, 'D20 Vimshamsa'], covers: 'faith, meditation and inner growth', yoga: /Hamsa|Gaja|Amala/, advice: 'A short daily practice at the same time matters more than long irregular ones.' },
  { key: 'growth', title: 'Personal development', houses: [1, 3, 5], karakas: ['Su', 'Me'], covers: 'character, confidence and effort', yoga: /Budhaditya|Raja|Mahapurusha/, advice: 'Use the Lagna lord’s themes as your steady focus and review goals every quarter.' },
  { key: 'children', title: 'Children and family expansion', houses: [5, 9, 2], karakas: ['Ju'], varga: [7, 'D7 Saptamsa'], covers: 'children, creativity and the next generation', yoga: /Gaja|Hamsa|Dhana \(5th/, advice: 'Traditional indications only. Consult a doctor for any health or fertility question.' },
];

export interface AreaReport {
  key: string; title: string; covers: string; houses: number[]; verdict: 'Supportive' | 'Mixed' | 'Needs care'; score: number;
  lords: { house: number; lord: PlanetId; at: number; sign: number; dignity: string }[]; occupants: { house: number; planets: PlanetId[] }[];
  karakas: { id: PlanetId; strength: string }[]; yogas: string[]; positives: string[]; challenges: string[];
  dasha: string; transit: string; vargaNote: string; guidance: string; remedy: string;
}

export function lifeAreas(chart: Chart, now: Date, reports = planetReports(chart), found: Yoga[] = yogas(chart)): AreaReport[] {
  const hs = houses(chart), rep = (id: PlanetId) => reports.find((r) => r.id === id)!;
  const cur = dashaAt(chart.planets.Mo.lon, chart.utc, now);
  const tr = transits(chart, now), jup = tr.find((t) => t.id === 'Ju')!, sat = tr.find((t) => t.id === 'Sa')!;
  return AREAS.map((a) => {
    const lords = a.houses.map((h) => { const lord = lordOfHouse(chart, h), p = chart.planets[lord]; return { house: h, lord, at: p.house, sign: p.sign, dignity: dignity(p) }; });
    const occupants = a.houses.map((h) => ({ house: h, planets: hs[h - 1].occupants }));
    const positives: string[] = [], challenges: string[] = [];
    let score = 0;
    for (const l of lords) {
      const r = rep(l.lord);
      if (r.strength === 'Strong') { score += 1; positives.push(`Lord of house ${l.house} (${short(l.lord)}) is strong: ${r.positives.slice(0, 2).join(', ') || 'well placed'}.`); }
      if (r.strength === 'Weak') { score -= 1; challenges.push(`Lord of house ${l.house} (${short(l.lord)}) is weak: ${r.challenges.slice(0, 2).join(', ')}.`); }
      if ([6, 8, 12].includes(l.at) && l.house !== l.at) { score -= 0.5; challenges.push(`Lord of house ${l.house} sits in house ${l.at}, a dusthana.`); }
      if ([1, 4, 5, 7, 9, 10, 11].includes(l.at)) { score += 0.5; positives.push(`Lord of house ${l.house} sits in house ${l.at}, a supportive position.`); }
    }
    for (const o of occupants) {
      const ben = o.planets.filter((x) => !MALEFIC.includes(x)), mal = o.planets.filter((x) => MALEFIC.includes(x));
      if (ben.length) { score += 0.5; positives.push(`${ben.map(short).join(', ')} in house ${o.house}.`); }
      if (mal.length && ![3, 6, 10, 11].includes(o.house)) { score -= 0.5; challenges.push(`${mal.map(short).join(', ')} in house ${o.house} can bring pressure there.`); }
      const asp = hs[o.house - 1].aspects;
      if (asp.some((x) => ['Ju', 'Ve'].includes(x))) { score += 0.5; positives.push(`House ${o.house} is aspected by ${asp.filter((x) => ['Ju', 'Ve'].includes(x)).map(short).join(' and ')}.`); }
      if (asp.some((x) => ['Ma', 'Sa'].includes(x))) { score -= 0.5; challenges.push(`House ${o.house} is aspected by ${asp.filter((x) => ['Ma', 'Sa'].includes(x)).map(short).join(' and ')}.`); }
    }
    const ks = a.karakas.map((id) => ({ id, strength: rep(id).strength }));
    for (const k of ks) { if (k.strength === 'Strong') score += 0.5; if (k.strength === 'Weak') score -= 0.5; }
    const ys = found.filter((y) => y.kind === 'yoga' && a.yoga.test(y.name)).map((y) => y.name);
    if (ys.length) { score += 1; positives.push(`Supporting yoga: ${ys.join(', ')}.`); }
    const dosh = found.filter((y) => y.kind === 'dosha' && (a.key === 'marriage' || a.key === 'family' || a.key === 'growth' || a.key === 'foreign' ? true : /Kaal|Shrapit|Guru/.test(y.name))).map((y) => y.name);
    if (dosh.length) challenges.push(`Dosha to weigh: ${dosh.join(', ')}.`);
    const related = new Set<PlanetId>([...lords.map((l) => l.lord), ...occupants.flatMap((o) => o.planets), ...a.karakas]);
    const dashaHits = cur ? ([['Mahadasha', cur.maha], ['Antardasha', cur.antar]] as const).filter(([, id]) => related.has(id)) : [];
    const dasha = cur ? (dashaHits.length ? `${dashaHits.map(([k, id]) => `${short(id)} ${k}`).join(' and ')} is linked to this area (lord, occupant or karaka), so it is active now.` : `Running ${short(cur.maha)} / ${short(cur.antar)} is not directly linked to this area, so it is in the background now.`) : 'Dasha not available for this date.';
    const hit = (t: { fromLagna: number }, ks2: number[]) => a.houses.some((h) => ks2.some((k) => ((t.fromLagna + k - 2) % 12) + 1 === h));
    const jHit = a.houses.includes(jup.fromLagna) || hit(jup, [5, 7, 9]);
    const sHit = a.houses.includes(sat.fromLagna) || hit(sat, [3, 7, 10]);
    const transit = `Jupiter is in house ${jup.fromLagna} (${SIGNS[jup.sign]}) and Saturn in house ${sat.fromLagna} (${SIGNS[sat.sign]}) from the Lagna. ${jHit ? 'Jupiter touches this area, a supportive influence. ' : ''}${sHit ? 'Saturn touches this area, which asks for patience and discipline. ' : ''}${!jHit && !sHit ? 'Neither touches this area now. ' : ''}`.trim();
    let vargaNote = '';
    if (a.varga) {
      const v = vargaChart(chart, a.varga[0]);
      const h = a.houses[0], lord = lordOfHouse(chart, h), vp = v.planets[lord];
      vargaNote = `${a.varga[1]}: the lord of house ${h} (${short(lord)}) is in ${SIGNS[vp.sign]}${vp.sign === chart.planets[lord].sign ? ', the same sign as in D1 (Vargottama), a strengthening' : ''}.`;
    }
    const k0 = a.karakas[0], rem = REMEDY[k0];
    const remedy = `Linked to ${short(k0)} (karaka, ${rep(k0).strength.toLowerCase()} here): optional mantra "${rem.mantra}" on ${rem.day}s, and ${rem.colour.toLowerCase()} as a supportive colour. A gemstone is never required and should only be considered with a qualified astrologer.`;
    const verdict = score >= 2 ? 'Supportive' : score <= -1 ? 'Needs care' : 'Mixed';
    return { key: a.key, title: a.title, covers: a.covers, houses: a.houses, verdict, score, lords, occupants, karakas: ks, yogas: ys, positives, challenges, dasha, transit, vargaNote, guidance: a.advice, remedy };
  });
}

/* ---------- Time-based outlook ---------- */

export interface TimeEvent { at: Date; kind: 'Dasha' | 'Transit'; title: string; text: string; tone: 'good' | 'mixed' | 'caution' }

const GOOD_FROM_MOON: Partial<Record<PlanetId, number[]>> = { Ju: [2, 5, 7, 9, 11], Sa: [3, 6, 11], Ra: [3, 6, 10, 11], Ke: [3, 6, 11] };
const CAUTION_FROM_MOON: Partial<Record<PlanetId, number[]>> = { Sa: [12, 1, 2, 4, 8], Ju: [3, 6, 8, 10, 12], Ra: [1, 2, 5, 7, 8, 9, 12], Ke: [1, 2, 4, 5, 7, 8, 9, 12] };

export function timeline(chart: Chart, from: Date, months = 36): TimeEvent[] {
  const end = new Date(from.getTime()); end.setMonth(end.getMonth() + months);
  const out: TimeEvent[] = [];
  const table = dashaTable(chart.planets.Mo.lon, chart.utc);
  const lords = new Set([6, 8, 12].map((h) => lordOfHouse(chart, h))), good = new Set([1, 2, 5, 9, 10, 11].map((h) => lordOfHouse(chart, h)));
  for (const m of table.periods) for (const a of m.antars) {
    if (a.start > from && a.start <= end) {
      const tone = lords.has(a.lord) && !good.has(a.lord) ? 'caution' : good.has(a.lord) ? 'good' : 'mixed';
      const rules = Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => lordOfHouse(chart, h) === a.lord);
      out.push({ at: a.start, kind: 'Dasha', title: `${short(m.lord)} / ${short(a.lord)} period begins`, text: `${short(a.lord)} ${rules.length ? `rules house${rules.length > 1 ? 's' : ''} ${rules.join(' and ')} and sits in house ${chart.planets[a.lord].house}` : `sits in house ${chart.planets[a.lord].house}`}. ${tone === 'good' ? 'It rules supportive houses, so results are traditionally easier.' : tone === 'caution' ? 'It rules houses of effort and obstacles, so go carefully.' : 'Results are mixed and depend on other factors.'}`, tone });
    }
  }
  // Slow-planet sign changes, found by stepping 3 days and refining to the day.
  const slow: PlanetId[] = ['Ju', 'Sa', 'Ra', 'Ke'];
  for (const id of slow) {
    let prev = Math.floor(siderealLongitude(id, from) / 30);
    for (let t = from.getTime() + 3 * 86400000; t <= end.getTime(); t += 3 * 86400000) {
      const sign = Math.floor(siderealLongitude(id, new Date(t)) / 30);
      if (sign !== prev) {
        let lo = t - 3 * 86400000, hi = t;
        while (hi - lo > 3600000 * 12) { const mid = (lo + hi) / 2; Math.floor(siderealLongitude(id, new Date(mid)) / 30) === prev ? (lo = mid) : (hi = mid); }
        const at = new Date(hi), fromMoon = ((sign - chart.planets.Mo.sign + 12) % 12) + 1, fromLagna = ((sign - chart.asc.sign + 12) % 12) + 1;
        const isGood = GOOD_FROM_MOON[id]?.includes(fromMoon), isBad = CAUTION_FROM_MOON[id]?.includes(fromMoon);
        const tone = isBad && !isGood ? 'caution' : isGood && !isBad ? 'good' : 'mixed';
        const sati = id === 'Sa' && [12, 1, 2].includes(fromMoon) ? ` This is part of Sade Sati (Saturn ${fromMoon === 12 ? 'in the 12th' : fromMoon === 1 ? 'over' : 'in the 2nd'} from the Moon).` : id === 'Sa' && [4, 8].includes(fromMoon) ? ' This is a Dhaiya.' : '';
        out.push({ at, kind: 'Transit', title: `${short(id)} enters ${SIGNS[sign]}`, text: `House ${fromMoon} from the Moon and house ${fromLagna} from the Lagna (${HOUSE_THEME[fromLagna - 1]}). ${tone === 'good' ? 'A traditionally favourable position from the Moon.' : tone === 'caution' ? 'A position that traditionally asks for care.' : 'A neutral or mixed position.'}${sati}`, tone });
        prev = sign;
      }
    }
  }
  return out.sort((x, y) => x.at.getTime() - y.at.getTime());
}

export interface Window { label: string; months: number; events: TimeEvent[]; summary: string }

export function outlook(chart: Chart, now: Date): { windows: Window[]; running: string; events: TimeEvent[] } {
  const events = timeline(chart, now, 36);
  const cur = dashaAt(chart.planets.Mo.lon, chart.utc, now);
  const tr = transits(chart, now);
  const sa = tr.find((t) => t.id === 'Sa')!, ju = tr.find((t) => t.id === 'Ju')!;
  const running = `${cur ? `${short(cur.maha)} Mahadasha, ${short(cur.antar)} Antardasha (until ${cur.antarEnd.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}). ` : ''}Saturn is in ${SIGNS[sa.sign]} (${ordinal(sa.fromMoon)} from the Moon), Jupiter in ${SIGNS[ju.sign]} (${ordinal(ju.fromMoon)} from the Moon).`;
  const windows = ([['Next 6 months', 6], ['Next 12 months', 12], ['Next 3 years', 36]] as const).map(([label, months]) => {
    const limit = new Date(now.getTime()); limit.setMonth(limit.getMonth() + months);
    const evs = events.filter((e) => e.at <= limit);
    const g = evs.filter((e) => e.tone === 'good').length, c = evs.filter((e) => e.tone === 'caution').length;
    const summary = evs.length ? `${evs.length} change${evs.length > 1 ? 's' : ''} in planetary periods: ${g} supportive, ${c} cautionary, ${evs.length - g - c} mixed. Dates come from the Vimshottari table and the sidereal (Lahiri) positions of Jupiter, Saturn, Rahu and Ketu.` : 'No change of Antardasha or of Jupiter, Saturn, Rahu or Ketu sign falls in this window, so the current pattern continues.';
    return { label, months, events: evs, summary };
  });
  return { windows, running, events };
}

/** Chandra Lagna: the same planets with houses counted from the Moon's sign. */
export function moonChart(chart: Chart): Chart {
  const sign = chart.planets.Mo.sign;
  const move = (p: Chart['asc']) => makePosition(p.id, p.lon, sign, p.retro, p.overridden);
  const planets = {} as Chart['planets'];
  for (const id of PLANET_IDS) planets[id] = move(chart.planets[id]);
  return { ...chart, asc: makePosition('Asc', chart.planets.Mo.lon, sign), planets };
}
