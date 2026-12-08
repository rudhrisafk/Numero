import type { PlanetId } from './types';

export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
export const SIGNS_SA = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
export const SIGN_LORDS: PlanetId[] = ['Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];

export const PLANET_IDS: PlanetId[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
export const PLANET_NAMES: Record<PlanetId, string> = {
  Su: 'Sun (Surya)', Mo: 'Moon (Chandra)', Ma: 'Mars (Mangal)', Me: 'Mercury (Budh)', Ju: 'Jupiter (Guru)',
  Ve: 'Venus (Shukra)', Sa: 'Saturn (Shani)', Ra: 'Rahu', Ke: 'Ketu',
};

export const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];

export const VARNAS = ['Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'] as const; // index = rank
export const SIGN_VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];

export const VASHYAS = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'] as const;
/** rows = Partner A (bride side), columns = Partner B (groom side) */
export const VASHYA_MATRIX = [
  [2, 1, 1, 0.5, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0, 0, 0, 2, 0],
  [1, 1, 1, 0, 2],
];
/** Dhanu and Makara are split at 15 degrees. */
export function vashyaOf(sign: number, degree: number): number {
  if (sign === 8) return degree < 15 ? 1 : 0;
  if (sign === 9) return degree < 15 ? 0 : 2;
  return [0, 0, 1, 2, 3, 1, 1, 4, 1, 0, 1, 2][sign];
}

export const TARA_NAMES = ['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha', 'Mitra', 'Ati-Mitra'];

export const YONIS = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'];
export const NAKSHATRA_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
export const YONI_MATRIX = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

type Rel = 'F' | 'N' | 'E';
const rel = (friends: PlanetId[], enemies: PlanetId[]) => (other: PlanetId): Rel =>
  friends.includes(other) ? 'F' : enemies.includes(other) ? 'E' : 'N';
/** Naisargika (natural) friendship of the seven sign lords. */
export const FRIENDSHIP: Partial<Record<PlanetId, (o: PlanetId) => Rel>> = {
  Su: rel(['Mo', 'Ma', 'Ju'], ['Ve', 'Sa']),
  Mo: rel(['Su', 'Me'], []),
  Ma: rel(['Su', 'Mo', 'Ju'], ['Me']),
  Me: rel(['Su', 'Ve'], ['Mo']),
  Ju: rel(['Su', 'Mo', 'Ma'], ['Me', 'Ve']),
  Ve: rel(['Me', 'Sa'], ['Su', 'Mo']),
  Sa: rel(['Me', 'Ve'], ['Su', 'Mo', 'Ma']),
};
export const MAITRI_POINTS: Record<string, number> = { FF: 5, FN: 4, NN: 3, EF: 1, EN: 0.5, EE: 0 };

export const GANAS = ['Deva', 'Manushya', 'Rakshasa'] as const;
export const NAKSHATRA_GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
/** rows = Partner B (groom side), columns = Partner A (bride side) */
export const GANA_MATRIX = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];

export const NADIS = ['Adi', 'Madhya', 'Antya'] as const;
export const NAKSHATRA_NADI = Array.from({ length: 27 }, (_, i) => [0, 1, 2, 2, 1, 0][i % 6]);

export const EXALT: Record<PlanetId, number> = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6, Ra: 1, Ke: 7 };

export const TITHIS = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
export const YOGAS = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
export const KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti'];
