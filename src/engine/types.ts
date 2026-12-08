export type PlanetId = 'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa' | 'Ra' | 'Ke';
export type PointId = PlanetId | 'Asc';

export interface Position {
  id: PointId;
  lon: number;        // sidereal longitude 0..360
  sign: number;       // 0 = Aries
  degree: number;     // degrees inside the sign
  nakshatra: number;  // 0 = Ashwini
  pada: number;       // 1..4
  house: number;      // whole-sign house from Lagna, 1..12
  retro: boolean;
  overridden: boolean;
}

export interface Overrides {
  /** Per point sign (0-11) and/or degree inside sign (0-29.999). */
  points: Partial<Record<PointId, { sign?: number; degree?: number }>>;
  moonNakshatra?: number;
  moonPada?: number;
}

export interface BirthInput {
  name: string;
  tag: string;
  day: number;
  month: number;   // 1..12
  year: number;
  hour: number;    // 1..12
  minute: number;
  second: number;
  meridiem: 'AM' | 'PM';
  unknownTime: boolean;
  place: string;
  zone: string;    // IANA zone, '' for custom
  lat: string;
  lon: string;
  tz: string;      // manual UTC offset in hours; used when tzManual is true
  tzManual: boolean;
  overrides: Overrides;
}
