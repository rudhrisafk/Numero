import { Body, Observer, SearchRiseSet } from 'astronomy-engine';
import { computeChart, norm, siderealLongitude, zoneOffsetHours, type Chart } from './astroEngine';
import { KARANAS, NAKSHATRAS, PLANET_NAMES, SIGN_LORDS, SIGNS, TITHIS, YOGAS } from './ashtakootData';
import type { BirthInput, PlanetId } from './types';

const HOUR = 3600000;
const NAK = 360 / 27;
const short = (id: PlanetId) => PLANET_NAMES[id].split(' ')[0];

export const VARA = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export interface LocalDate { y: number; m: number; d: number }

/** UTC offset (hours) of the person's place on a given local date. */
export function offsetOn(input: BirthInput, y: number, m: number, d: number): number {
  if (!input.tzManual && input.zone) {
    const o = zoneOffsetHours(input.zone, y, m, d, 12, 0);
    if (Number.isFinite(o)) return o;
  }
  const n = Number(input.tz);
  return Number.isFinite(n) ? n : 5.5;
}

export const localDateOf = (t: Date, offset: number): LocalDate => {
  const s = new Date(t.getTime() + offset * HOUR);
  return { y: s.getUTCFullYear(), m: s.getUTCMonth() + 1, d: s.getUTCDate() };
};
export const fmtTime = (t: Date | null, offset: number): string => {
  if (!t) return '-';
  const s = new Date(t.getTime() + offset * HOUR);
  const h = s.getUTCHours(), m = s.getUTCMinutes();
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
export const fmtDayTime = (t: Date | null, offset: number): string => {
  if (!t) return '-';
  const s = new Date(t.getTime() + offset * HOUR);
  return `${fmtTime(t, offset)}, ${s.getUTCDate()} ${s.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' })}`;
};

/* ---------------- instantaneous elements ---------------- */

const sun = (t: Date) => siderealLongitude('Su', t);
const moon = (t: Date) => siderealLongitude('Mo', t);
export const tithiIndex = (t: Date) => Math.floor(norm(moon(t) - sun(t)) / 12);            // 0..29
export const nakIndex = (t: Date) => Math.floor(moon(t) / NAK);                              // 0..26
export const yogaIndex = (t: Date) => Math.floor(norm(sun(t) + moon(t)) / NAK);              // 0..26
export const karanaIndex = (t: Date) => Math.floor(norm(moon(t) - sun(t)) / 6);              // 0..59

export function tithiName(i: number): { paksha: 'Shukla' | 'Krishna'; name: string; n: number } {
  const paksha = i < 15 ? 'Shukla' : 'Krishna';
  const name = i === 14 ? 'Purnima' : i === 29 ? 'Amavasya' : TITHIS[i % 15];
  return { paksha, name, n: (i % 15) + 1 };
}
export function karanaName(k: number): string {
  if (k === 0) return 'Kimstughna';
  if (k >= 57) return ['Shakuni', 'Chatushpada', 'Naga'][k - 57];
  return KARANAS[(k - 1) % 7];
}

/** First instant after t0 where fn changes value (15-minute scan, then bisection). */
export function nextChange(fn: (t: Date) => number, t0: Date, maxHours = 40): Date | null {
  const v0 = fn(t0);
  let lo = t0.getTime();
  for (let h = 0.25; h <= maxHours; h += 0.25) {
    const hi = t0.getTime() + h * HOUR;
    if (fn(new Date(hi)) !== v0) {
      let a = lo, b = hi;
      for (let i = 0; i < 18; i++) { const mid = (a + b) / 2; if (fn(new Date(mid)) === v0) a = mid; else b = mid; }
      return new Date(b);
    }
    lo = hi;
  }
  return null;
}

/* ---------------- daily panchang ---------------- */

export interface Window { start: Date; end: Date }
export interface DayPanchang {
  date: LocalDate; offset: number; weekday: number; vara: string;
  sunrise: Date; sunset: Date; sunriseExact: boolean;
  tithi: { index: number; paksha: string; name: string; n: number; end: Date | null };
  nakshatra: { index: number; name: string; pada: number; end: Date | null };
  yoga: { index: number; name: string; end: Date | null };
  karana: { name: string; end: Date | null };
  moonSign: number; sunSign: number;
  rahu: Window; yamaganda: Window; gulika: Window; abhijit: Window;
}

// 8-part day segment (1..8) for Rahu Kaal, Yamaganda, Gulika by weekday (Sun..Sat).
const RAHU_SEG = [8, 2, 7, 5, 6, 4, 3];
const YAMA_SEG = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SEG = [7, 6, 5, 4, 3, 2, 1];

export function panchangFor(date: LocalDate, lat: number, lon: number, offset: number): DayPanchang {
  const midnight = new Date(Date.UTC(date.y, date.m - 1, date.d) - offset * HOUR);
  const obs = new Observer(lat, lon, 0);
  let rise: Date | null = null, set: Date | null = null;
  try {
    const r = SearchRiseSet(Body.Sun, obs, +1, midnight, 1);
    const s = SearchRiseSet(Body.Sun, obs, -1, r ? r.date : midnight, 1);
    rise = r ? r.date : null; set = s ? s.date : null;
  } catch { /* polar */ }
  const exact = !!(rise && set);
  const sunrise = rise ?? new Date(midnight.getTime() + 6 * HOUR);
  const sunset = set ?? new Date(midnight.getTime() + 18 * HOUR);
  const weekday = new Date(Date.UTC(date.y, date.m - 1, date.d)).getUTCDay();
  const part = (sunset.getTime() - sunrise.getTime()) / 8;
  const seg = (n: number): Window => ({ start: new Date(sunrise.getTime() + (n - 1) * part), end: new Date(sunrise.getTime() + n * part) });
  const fifteenth = (sunset.getTime() - sunrise.getTime()) / 15;
  const mid = (sunrise.getTime() + sunset.getTime()) / 2;

  const ti = tithiIndex(sunrise), ni = nakIndex(sunrise), yi = yogaIndex(sunrise), ki = karanaIndex(sunrise);
  const tn = tithiName(ti);
  const mLon = moon(sunrise);
  return {
    date, offset, weekday, vara: VARA[weekday], sunrise, sunset, sunriseExact: exact,
    tithi: { index: ti, ...tn, end: nextChange(tithiIndex, sunrise) },
    nakshatra: { index: ni, name: NAKSHATRAS[ni], pada: Math.min(4, Math.floor((mLon - ni * NAK) / (NAK / 4)) + 1), end: nextChange(nakIndex, sunrise) },
    yoga: { index: yi, name: YOGAS[yi], end: nextChange(yogaIndex, sunrise) },
    karana: { name: karanaName(ki), end: nextChange(karanaIndex, sunrise) },
    moonSign: Math.floor(mLon / 30), sunSign: Math.floor(sun(sunrise) / 30),
    rahu: seg(RAHU_SEG[weekday]), yamaganda: seg(YAMA_SEG[weekday]), gulika: seg(GULIKA_SEG[weekday]),
    abhijit: { start: new Date(mid - fifteenth / 2), end: new Date(mid + fifteenth / 2) },
  };
}

/* ---------------- gochar (transit from natal Moon) ---------------- */

export const FAVOURABLE: Record<PlanetId, number[]> = {
  Su: [3, 6, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [3, 6, 11], Me: [2, 4, 6, 8, 10, 11], Ju: [2, 5, 7, 9, 11],
  Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12], Sa: [3, 6, 11], Ra: [3, 6, 10, 11], Ke: [3, 6, 11],
};
export const HOUSE_THEME = ['', 'self and health', 'money and family', 'effort and courage', 'home and peace of mind', 'children, study and creativity', 'work, health and rivals', 'partnerships', 'sudden change and expenses', 'luck and guidance', 'career and status', 'gains and networks', 'rest, spending and losses'];
export const TARA = ['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha', 'Mitra', 'Ati-mitra'];
const GOOD_TARA = [2, 4, 6, 8, 9];
const ORDER: PlanetId[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

export interface GocharRow { id: PlanetId; sign: number; house: number; good: boolean; line: string }
export interface Gochar {
  rows: GocharRow[]; chandraHouse: number; chandraGood: boolean; tara: { n: number; name: string; good: boolean };
  score: number; verdict: 'Favourable' | 'Mixed' | 'Needs care'; supports: string[]; cautions: string[]; summary: string;
}

export function gochar(natalMoonSign: number, natalMoonNak: number, at: Date): Gochar {
  const rows: GocharRow[] = ORDER.map((id) => {
    const sign = Math.floor(siderealLongitude(id, at) / 30);
    const house = ((sign - natalMoonSign + 12) % 12) + 1;
    const good = FAVOURABLE[id].includes(house);
    return { id, sign, house, good, line: `${short(id)} in ${SIGNS[sign]}, house ${house} from your Moon (${HOUSE_THEME[house]}): ${good ? 'supportive' : 'less supportive'}` };
  });
  const moonRow = rows[1];
  const todayNak = nakIndex(at);
  const taraN = ((todayNak - natalMoonNak + 27) % 9) + 1;
  const tara = { n: taraN, name: TARA[taraN - 1], good: GOOD_TARA.includes(taraN) };
  // Weights: fast planets matter for the day, slow planets set the background.
  const W: Record<PlanetId, number> = { Su: 1, Mo: 2, Ma: 1, Me: 1, Ju: 1.5, Ve: 1, Sa: 1.5, Ra: 1, Ke: 0.5 };
  let score = 0, max = 0;
  for (const r of rows) { max += W[r.id]; if (r.good) score += W[r.id]; }
  max += 1; if (tara.good) score += 1;
  const ratio = score / max;
  const verdict = ratio >= 0.6 ? 'Favourable' : ratio >= 0.4 ? 'Mixed' : 'Needs care';
  const supports = rows.filter((r) => r.good).map((r) => `${short(r.id)}: ${HOUSE_THEME[r.house]}`);
  const cautions = rows.filter((r) => !r.good).map((r) => `${short(r.id)}: ${HOUSE_THEME[r.house]}`);
  const summary = `Chandra bala is ${moonRow.good ? 'good' : 'weak'} (Moon in house ${moonRow.house} from your Moon) and Tara bala is ${tara.name} (${tara.good ? 'good' : 'not favourable'}). ` +
    (verdict === 'Favourable' ? 'Most transits support you today; good for starting routine work and meetings.'
      : verdict === 'Mixed' ? 'A balanced day; do important work in the supportive areas and avoid rushing the others.'
        : 'Several transits are less supportive; keep the day simple, avoid big commitments and arguments.');
  return { rows, chandraHouse: moonRow.house, chandraGood: moonRow.good, tara, score: Math.round(ratio * 100), verdict, supports, cautions, summary };
}

/* ---------------- muhurat finder ---------------- */

export type EventKind = 'marriage' | 'griha' | 'vehicle' | 'business' | 'travel';
export const EVENTS: { id: EventKind; label: string }[] = [
  { id: 'marriage', label: 'Marriage' }, { id: 'griha', label: 'Griha pravesh' }, { id: 'vehicle', label: 'Buy vehicle' },
  { id: 'business', label: 'Start business' }, { id: 'travel', label: 'Travel' },
];
const nk = (names: string[]) => names.map((n) => NAKSHATRAS.indexOf(n));
const EVENT_RULES: Record<EventKind, { nak: number[]; weekdays: number[] }> = {
  marriage: { nak: nk(['Rohini', 'Mrigashira', 'Magha', 'Uttara Phalguni', 'Hasta', 'Swati', 'Anuradha', 'Moola', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Revati']), weekdays: [1, 3, 4, 5] },
  griha: { nak: nk(['Rohini', 'Mrigashira', 'Pushya', 'Uttara Phalguni', 'Chitra', 'Anuradha', 'Uttara Ashadha', 'Dhanishta', 'Shatabhisha', 'Uttara Bhadrapada', 'Revati']), weekdays: [1, 3, 4, 5] },
  vehicle: { nak: nk(['Ashwini', 'Rohini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Shravana', 'Dhanishta', 'Revati']), weekdays: [1, 3, 4, 5] },
  business: { nak: nk(['Ashwini', 'Rohini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Anuradha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Revati']), weekdays: [1, 3, 4, 5] },
  travel: { nak: nk(['Ashwini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Anuradha', 'Shravana', 'Dhanishta', 'Revati']), weekdays: [1, 3, 4, 5] },
};
const GOOD_TITHI = [2, 3, 5, 7, 10, 11, 13];             // within a paksha, 1..15
const BAD_YOGA = [0, 5, 8, 9, 12, 14, 16, 18, 26];       // Vishkambha, Atiganda, Shula, Ganda, Vyaghata, Vajra, Vyatipata, Parigha, Vaidhriti

export interface MuhuratDay {
  date: LocalDate; pan: DayPanchang; score: number; rating: 'Excellent' | 'Good' | 'Fair';
  good: string[]; bad: string[]; personal: string | null;
}

export function findMuhurat(kind: EventKind, from: LocalDate, days: number, lat: number, lon: number, offset: (d: LocalDate) => number,
  natal?: { moonSign: number; moonNak: number }): MuhuratDay[] {
  const rule = EVENT_RULES[kind];
  const out: MuhuratDay[] = [];
  const start = Date.UTC(from.y, from.m - 1, from.d);
  for (let i = 0; i < days; i++) {
    const dt = new Date(start + i * 86400000);
    const date = { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
    const pan = panchangFor(date, lat, lon, offset(date));
    const good: string[] = [], bad: string[] = [];
    let score = 0;
    const tn = pan.tithi.n, amavasya = pan.tithi.index === 29;
    if (rule.nak.includes(pan.nakshatra.index)) { score += 3; good.push(`${pan.nakshatra.name} nakshatra suits this`); } else { score -= 1; }
    if (GOOD_TITHI.includes(tn) && !amavasya) { score += 2; good.push(`${pan.tithi.paksha} ${pan.tithi.name} is a favourable tithi`); }
    if ([4, 9, 14].includes(tn) || amavasya) { score -= 3; bad.push(`${pan.tithi.name} is generally avoided`); }
    if (rule.weekdays.includes(pan.weekday)) { score += 2; good.push(`${pan.vara} is a favourable day`); } else { bad.push(`${pan.vara} is not among the preferred days`); }
    if (pan.karana.name === 'Vishti') { score -= 2; bad.push('Vishti (Bhadra) karana at sunrise'); }
    if (BAD_YOGA.includes(pan.yoga.index)) { score -= 2; bad.push(`${pan.yoga.name} yoga is generally avoided`); } else { score += 1; }
    let personal: string | null = null;
    if (natal) {
      const g = gochar(natal.moonSign, natal.moonNak, new Date((pan.sunrise.getTime() + pan.sunset.getTime()) / 2));
      personal = `Chandra bala ${g.chandraGood ? 'good' : 'weak'}, Tara ${g.tara.name} (${g.tara.good ? 'good' : 'weak'})`;
      score += (g.chandraGood ? 1.5 : -1.5) + (g.tara.good ? 1.5 : -1.5);
    }
    if (kind === 'marriage' && pan.tithi.paksha === 'Krishna' && tn > 10) { score -= 1; bad.push('Late Krishna paksha'); }
    if (score >= 6) out.push({ date, pan, score, rating: score >= 9 ? 'Excellent' : score >= 7 ? 'Good' : 'Fair', good, bad, personal });
  }
  return out;
}

/* ---------------- Varshaphal (yearly chart) ---------------- */

export interface Varsha {
  age: number; returnAt: Date; offset: number; chart: Chart;
  muntha: { sign: number; house: number; lord: PlanetId; lordHouse: number; good: boolean };
  lagnaLord: { id: PlanetId; house: number; sign: number };
  moonSign: number; weekday: string; notes: string[];
}

function chartAtUtc(input: BirthInput, utc: Date): Chart {
  const s = new Date(utc.getTime());
  const h = s.getUTCHours();
  return computeChart({
    ...input, year: s.getUTCFullYear(), month: s.getUTCMonth() + 1, day: s.getUTCDate(),
    hour: h % 12 || 12, minute: s.getUTCMinutes(), meridiem: h >= 12 ? 'PM' : 'AM', unknownTime: false, tzManual: true, tz: '0',
    overrides: { points: {} },
  });
}

/** Moment of the Sun's sidereal return to its natal longitude for a given birthday year. */
export function solarReturn(natalSun: number, birth: Date, year: number): Date {
  const approx = Date.UTC(year, birth.getUTCMonth(), birth.getUTCDate(), birth.getUTCHours(), birth.getUTCMinutes());
  const f = (t: number) => ((siderealLongitude('Su', new Date(t)) - natalSun + 540) % 360) - 180;
  let a = approx - 3 * 86400000, b = approx + 3 * 86400000;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; }
  return new Date((a + b) / 2);
}

export function varshaphal(natal: Chart, input: BirthInput, age: number): Varsha {
  const birth = natal.utc;
  const returnAt = solarReturn(natal.planets.Su.lon, birth, birth.getUTCFullYear() + age);
  const chart = chartAtUtc(input, returnAt);
  const mSign = (natal.asc.sign + age) % 12;
  const house = ((mSign - chart.asc.sign + 12) % 12) + 1;
  const lord = SIGN_LORDS[mSign];
  const lordHouse = chart.planets[lord].house;
  const good = [1, 2, 3, 4, 5, 9, 10, 11].includes(house);
  const ll = SIGN_LORDS[chart.asc.sign];
  const offset = offsetOn(input, returnAt.getUTCFullYear(), returnAt.getUTCMonth() + 1, returnAt.getUTCDate());
  const notes: string[] = [];
  notes.push(`Muntha falls in house ${house} (${SIGNS[mSign]}): ${good ? 'a supportive placement' : house === 7 ? 'mixed, relationships and partnerships need attention' : 'a challenging placement, go slowly on big decisions'}. Theme: ${HOUSE_THEME[house]}.`);
  notes.push(`Muntha lord ${short(lord)} sits in house ${lordHouse}: ${[1, 2, 3, 4, 5, 9, 10, 11].includes(lordHouse) ? 'supports the year\'s results' : 'weakens the Muntha results a little'}.`);
  notes.push(`Year Lagna lord ${short(ll)} sits in house ${chart.planets[ll].house}${[6, 8, 12].includes(chart.planets[ll].house) ? ', which asks for extra care with health and energy' : ', a comfortable placement'}.`);
  const mh = chart.planets.Mo.house;
  notes.push(`Moon of the year is in house ${mh} (${HOUSE_THEME[mh]}): ${[6, 8, 12].includes(mh) ? 'emotions and routine need attention' : 'steady emotional support'}.`);
  return { age, returnAt, offset, chart, muntha: { sign: mSign, house, lord, lordHouse, good }, lagnaLord: { id: ll, house: chart.planets[ll].house, sign: chart.planets[ll].sign }, moonSign: chart.planets.Mo.sign, weekday: VARA[new Date(returnAt.getTime() + offset * HOUR).getUTCDay()], notes };
}

/* ---------------- vrat / observance dates ---------------- */

export interface Vrat { date: LocalDate; vara: string; name: string; note: string; at?: Date; offset: number }

/** Observances by the tithi prevailing at sunrise (Pradosh: at sunset). Regional and sampradaya rules can move a date by one day. */
export function vratDates(from: LocalDate, days: number, lat: number, lon: number, offset: (d: LocalDate) => number): Vrat[] {
  const out: Vrat[] = [];
  const start = Date.UTC(from.y, from.m - 1, from.d);
  const day = (i: number): LocalDate => { const dt = new Date(start + i * 86400000); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }; };
  const sr = (d: LocalDate) => {
    const o = offset(d), mid = new Date(Date.UTC(d.y, d.m - 1, d.d) - o * HOUR);
    let rise: Date, set: Date;
    try { const r = SearchRiseSet(Body.Sun, new Observer(lat, lon, 0), +1, mid, 1), s = SearchRiseSet(Body.Sun, new Observer(lat, lon, 0), -1, mid, 1); rise = r ? r.date : new Date(mid.getTime() + 6 * HOUR); set = s ? s.date : new Date(mid.getTime() + 18 * HOUR); } catch { rise = new Date(mid.getTime() + 6 * HOUR); set = new Date(mid.getTime() + 18 * HOUR); }
    return { rise, set, o };
  };
  let prev = sr(day(0));
  let prevT0 = -1;
  for (let i = 0; i < days; i++) {
    const d = day(i), cur = i === 0 ? prev : sr(d), nxt = sr(day(i + 1));
    const t0 = tithiIndex(cur.rise), t1 = tithiIndex(nxt.rise);
    const set = new Set<number>();
    if (i === 0 || t0 !== prevT0) set.add(t0);          // a tithi that spans two sunrises is kept on its first day
    const steps = (t1 - t0 + 30) % 30;
    for (let k = 1; k < steps; k++) set.add((t0 + k) % 30); // tithi that begins and ends between two sunrises (kshaya)
    prevT0 = t0;
    const vara = VARA[new Date(Date.UTC(d.y, d.m - 1, d.d)).getUTCDay()];
    const add = (name: string, note: string, at?: Date) => out.push({ date: d, vara, name, note, at, offset: cur.o });
    for (const t of set) {
      const pk = t < 15 ? 'Shukla' : 'Krishna', n = (t % 15) + 1;
      if (n === 11) add(`${pk} Ekadashi`, 'Fasting day for Vishnu. If Dashami overlaps at sunrise, some traditions shift the fast to the next day.');
      if (t === 14) add('Purnima', 'Full Moon day.');
      if (t === 29) add('Amavasya', 'New Moon day, observed for ancestors (pitru) offerings.');
      if (t === 3) add('Vinayaka Chaturthi', 'Shukla Chaturthi, Ganesha worship.');
      if (t === 18) add('Sankashti Chaturthi', 'Krishna Chaturthi; the fast is broken after moonrise, so check the local moonrise.');
    }
    const ts = tithiIndex(cur.set);
    if (ts === 12 || ts === 27) add(`${ts === 12 ? 'Shukla' : 'Krishna'} Pradosh Vrat`, 'Trayodashi at sunset, Shiva worship in the evening.');
    if (i > 0) {
      const s0 = Math.floor(sun(prev.rise) / 30), s1 = Math.floor(sun(cur.rise) / 30);
      if (s0 !== s1) add(`${SIGNS[s1]} Sankranti`, `Sun enters ${SIGNS[s1]} (sidereal), the start of the solar month.`, nextChange((t) => Math.floor(sun(t) / 30), prev.rise, 30) ?? undefined);
    }
    prev = cur;
  }
  return out;
}
