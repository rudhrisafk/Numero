import { unpackCities, type CityIndex } from './engine/cities';

let pending: Promise<CityIndex> | null = null;
/** Unpacks the worldwide city table once, on first use. */
export function loadCities(): Promise<CityIndex> {
  pending ??= import('./data/cities.b64?raw').then((m) => unpackCities(m.default)).catch((e) => { pending = null; throw e; });
  return pending;
}
