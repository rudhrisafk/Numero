import { Body, Ecliptic, GeoMoon, GeoVector, SiderealTime, MakeTime } from 'astronomy-engine';
import type { BirthInput, PlanetId, PointId, Position } from './types';
import {
  EXALT, KARANAS, NAKSHATRA_GANA, NAKSHATRA_NADI, NAKSHATRA_YONI, PLANET_IDS, SIGN_LORDS, SIGN_VARNA,
  TITHIS, YOGAS, VARNAS, VASHYAS, GANAS, NADIS, YONIS, vashyaOf,
} from './ashtakootData';

const RAD = Math.PI / 180;
const NAK_SPAN = 360 / 27;
export const norm = (x: number) => ((x % 360) + 360) % 360;

const centuries = (date: Date) => (MakeTime(date).tt) / 36525;

/** Mean Lahiri (Chitrapaksha) ayanamsa in degrees. */
export function lahiriAyanamsa(date: Date): number {
  const T = centuries(date);
  return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
}

/** Nutation in longitude (degrees), main terms. */
function nutationLon(date: Date): number {
  const T = centuries(date);
  const node = (125.04452 - 1934.136261 * T) * RAD;
  const sunL = (280.4665 + 36000.7698 * T) * RAD;
  const moonL = (218.3165 + 481267.8813 * T) * RAD;
  return (-17.2 * Math.sin(node) - 1.32 * Math.sin(2 * sunL) - 0.23 * Math.sin(2 * moonL) + 0.21 * Math.sin(2 * node)) / 3600;
}

const BODIES: Partial<Record<PlanetId, Body>> = {
  Su: Body.Sun, Ma: Body.Mars, Me: Body.Mercury, Ju: Body.Jupiter, Ve: Body.Venus, Sa: Body.Saturn,
};

/** Sidereal geocentric longitude of a graha. Rahu/Ketu use the mean node. */
export function siderealLongitude(id: PlanetId, date: Date): number {
  if (id === 'Ra' || id === 'Ke') {
    const T = centuries(date);
    const node = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441;
    return norm(node - lahiriAyanamsa(date) + (id === 'Ke' ? 180 : 0));
  }
  const vector = id === 'Mo' ? GeoMoon(date) : GeoVector(BODIES[id]!, date, true);
  return norm(Ecliptic(vector).elon - nutationLon(date) - lahiriAyanamsa(date));
}

export function localSiderealDegrees(date: Date, lon: number): number {
  return norm(SiderealTime(date) * 15 + lon);
}

/** Sidereal ascendant for a UTC instant and geographic coordinates. */
export function ascendant(date: Date, lat: number, lon: number): number {
  const theta = localSiderealDegrees(date, lon) * RAD;
  const eps = (23.439291 - 0.0130042 * centuries(date)) * RAD;
  // Clamp away from the poles so tan() stays finite.
  const phi = Math.max(-89.9, Math.min(89.9, lat)) * RAD;
  const tropical = Math.atan2(Math.cos(theta), -(Math.sin(theta) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / RAD;
  return norm(tropical - nutationLon(date) - lahiriAyanamsa(date));
}

export function julianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/* ---------------- time zone handling ---------------- */

function utcFromParts(y: number, m: number, d: number, h: number, min: number, s: number): number {
  const date = new Date(Date.UTC(2000, m - 1, d, h, min, s));
  date.setUTCFullYear(y);
  return date.getTime();
}

/** Offset (hours) of an IANA zone at a given local wall-clock time, including historical DST. */
export function zoneOffsetHours(zone: string, y: number, m: number, d: number, h: number, min: number): number {
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    });
  } catch {
    return NaN; // zone unknown to this browser
  }
  const offsetAt = (instant: number) => {
    const p: Record<string, number> = {};
    for (const part of fmt.formatToParts(new Date(instant))) p[part.type] = Number(part.value);
    return (utcFromParts(p.year, p.month, p.day, p.hour, p.minute, p.second) - instant) / 3600000;
  };
  const wall = utcFromParts(y, m, d, h, min, 0);
  const first = offsetAt(wall);
  return offsetAt(wall - first * 3600000);
}

export function to24Hour(input: BirthInput): { h: number; m: number } {
  if (input.unknownTime) return { h: 12, m: 0 };
  return { h: (input.hour % 12) + (input.meridiem === 'PM' ? 12 : 0), m: input.minute };
}

export function resolveOffset(input: BirthInput): number {
  if (!input.tzManual && input.zone) {
    const { h, m } = to24Hour(input);
    return zoneOffsetHours(input.zone, input.year, input.month, input.day, h, m);
  }
  return Number(input.tz);
}

export function formatOffset(hours: number): string {
  if (!Number.isFinite(hours)) return 'UTC?';
  const total = Math.round(Math.abs(hours) * 60);
  return `UTC${hours < 0 ? '−' : '+'}${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function validateInput(input: BirthInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name.trim()) errors.name = 'Enter a name.';
  const days = new Date(Date.UTC(input.year, input.month, 0)).getUTCDate();
  if (!Number.isInteger(input.year) || input.year < 1900 || input.year > 2100) errors.date = 'Year must be between 1900 and 2100.';
  else if (!Number.isInteger(input.day) || input.day < 1 || input.day > days) errors.date = `That month has ${days} days.`;
  const num = (v: string) => (v.trim() === '' ? NaN : Number(v));
  const lat = num(input.lat), lon = num(input.lon);
  if (!Number.isFinite(lat) || Math.abs(lat) > 66) errors.lat = 'Latitude must be between −66 and 66 (Lagna is unreliable nearer the poles).';
  if (!Number.isFinite(lon) || Math.abs(lon) > 180) errors.lon = 'Longitude must be between −180 and 180.';
  if (input.tzManual || !input.zone) {
    const tz = num(input.tz);
    if (!Number.isFinite(tz) || tz < -12 || tz > 14) errors.tz = 'Offset must be between −12 and +14 hours.';
  }
  if (!errors.date && !input.tzManual && input.zone && !Number.isFinite(resolveOffset(input))) errors.tz = 'This browser does not know that time zone. Enter the UTC offset.';
  return errors;
}

/* ---------------- chart ---------------- */

export interface Panchang {
  tithi: string; nakshatra: number; pada: number; yoga: string; karana: string;
  varna: string; vashya: string; yoni: string; gana: string; nadi: string;
}

export interface Chart {
  utc: Date;
  offset: number;
  julianDay: number;
  ayanamsa: number;
  lst: number;
  asc: Position;
  planets: Record<PlanetId, Position>;
  panchang: Panchang;
}

export function makePosition(id: PointId, lon: number, ascSign: number, retro = false, overridden = false): Position {
  const L = norm(lon);
  const sign = Math.floor(L / 30) % 12;
  const nakshatra = Math.floor(L / NAK_SPAN) % 27;
  return {
    id, lon: L, sign, degree: L - sign * 30, nakshatra,
    pada: Math.min(4, Math.floor((L - nakshatra * NAK_SPAN) / (NAK_SPAN / 4)) + 1),
    house: ((sign - ascSign + 12) % 12) + 1, retro, overridden,
  };
}

export function panchangFrom(sunLon: number, moonLon: number): Panchang {
  const moon = makePosition('Mo', moonLon, 0);
  const diff = norm(moonLon - sunLon);
  const t = Math.floor(diff / 12); // 0..29
  const paksha = t < 15 ? 'Shukla' : 'Krishna';
  const tithiName = t === 14 ? 'Purnima' : t === 29 ? 'Amavasya' : TITHIS[t % 15];
  const k = Math.floor(diff / 6); // 0..59
  const karana = k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][k - 57] : KARANAS[(k - 1) % 7];
  return {
    tithi: `${paksha} ${tithiName}`,
    nakshatra: moon.nakshatra,
    pada: moon.pada,
    yoga: YOGAS[Math.floor(norm(sunLon + moonLon) / NAK_SPAN) % 27],
    karana,
    varna: VARNAS[SIGN_VARNA[moon.sign]],
    vashya: VASHYAS[vashyaOf(moon.sign, moon.degree)],
    yoni: YONIS[NAKSHATRA_YONI[moon.nakshatra]],
    gana: GANAS[NAKSHATRA_GANA[moon.nakshatra]],
    nadi: NADIS[NAKSHATRA_NADI[moon.nakshatra]],
  };
}

export function computeChart(input: BirthInput): Chart {
  const offset = resolveOffset(input);
  const { h, m } = to24Hour(input);
  const utc = new Date(utcFromParts(input.year, input.month, input.day, h, m, 0) - offset * 3600000);
  const lat = Number(input.lat), lon = Number(input.lon);
  const { points, moonNakshatra, moonPada } = input.overrides;

  const applyOverride = (id: PointId, calculated: number) => {
    const o = points[id];
    let value = calculated;
    if (o && (o.sign !== undefined || o.degree !== undefined)) {
      const sign = o.sign ?? Math.floor(calculated / 30);
      const degree = o.degree ?? calculated % 30;
      value = sign * 30 + Math.max(0, Math.min(29.9999, degree));
    }
    // Nakshatra/Pada override wins for the Moon: it fixes both longitude and Rashi.
    if (id === 'Mo' && (moonNakshatra !== undefined || moonPada !== undefined)) {
      const nak = moonNakshatra ?? Math.floor(value / NAK_SPAN);
      const pada = moonPada ?? Math.floor((value % NAK_SPAN) / (NAK_SPAN / 4)) + 1;
      value = nak * NAK_SPAN + (pada - 0.5) * (NAK_SPAN / 4);
      return { value, overridden: true };
    }
    return { value, overridden: value !== calculated };
  };

  const ascValue = applyOverride('Asc', ascendant(utc, lat, lon));
  const ascSign = Math.floor(norm(ascValue.value) / 30);
  const asc = makePosition('Asc', ascValue.value, ascSign, false, ascValue.overridden);

  const half = 43200000;
  const planets = {} as Record<PlanetId, Position>;
  for (const id of PLANET_IDS) {
    const calculated = siderealLongitude(id, utc);
    let retro = id === 'Ra' || id === 'Ke';
    if (!retro && id !== 'Su' && id !== 'Mo') {
      const before = siderealLongitude(id, new Date(utc.getTime() - half));
      const after = siderealLongitude(id, new Date(utc.getTime() + half));
      retro = norm(after - before) > 180;
    }
    const { value, overridden } = applyOverride(id, calculated);
    planets[id] = makePosition(id, value, ascSign, retro, overridden);
  }

  return {
    utc, offset, asc, planets,
    julianDay: julianDay(utc),
    ayanamsa: lahiriAyanamsa(utc),
    lst: localSiderealDegrees(utc, lon),
    panchang: panchangFrom(planets.Su.lon, planets.Mo.lon),
  };
}

export function dignity(p: Position): string {
  const id = p.id as PlanetId;
  if (p.sign === EXALT[id]) return 'Exalted';
  if (p.sign === (EXALT[id] + 6) % 12) return 'Debilitated';
  if (SIGN_LORDS[p.sign] === id) return 'Own sign';
  return '—';
}

export function formatDegree(deg: number): string {
  let d = Math.floor(deg);
  let m = Math.floor((deg - d) * 60 + 1e-6);
  if (m === 60) { d += 1; m = 0; }
  return `${d}° ${String(m).padStart(2, '0')}′`;
}
