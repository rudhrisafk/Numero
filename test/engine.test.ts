import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ascendant, computeChart, makePosition, panchangFrom, siderealLongitude, zoneOffsetHours } from '../src/engine/astroEngine';
import { ashtakoot, match } from '../src/engine/ashtakoot';
import { NAKSHATRA_NADI, NAKSHATRA_YONI, YONI_MATRIX } from '../src/engine/ashtakootData';
import { placeLabel, unpackCities } from '../src/engine/cities';
import { dashaAt } from '../src/engine/dasha';
import { manglik, seventhHouse } from '../src/engine/dosha';
import { SAMPLE_A, SAMPLE_B } from '../src/sample';

const diff = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

// Positions vs Swiss Ephemeris (Lahiri) reference values: within 1 arc-minute.
for (const r of JSON.parse(readFileSync(new URL('./reference.json', import.meta.url), 'utf8'))) {
  const date = new Date(r.ms);
  for (const id of ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra'] as const) assert.ok(diff(siderealLongitude(id, date), r[id]) < 1 / 60, `${id} at ${date.toISOString()}`);
  assert.ok(diff(ascendant(date, r.lat, r.lon), r.Asc) < 1 / 60, `Asc at ${date.toISOString()}`);
}

// Time zones, including DST and the southern hemisphere.
assert.equal(zoneOffsetHours('Asia/Kolkata', 1995, 6, 15, 10, 0), 5.5);
assert.equal(zoneOffsetHours('Europe/London', 1995, 7, 1, 12, 0), 1);
assert.equal(zoneOffsetHours('Australia/Sydney', 1995, 1, 1, 12, 0), 11);
assert.equal(zoneOffsetHours('America/New_York', 1995, 12, 1, 12, 0), -5);
const cities = await unpackCities(readFileSync(new URL('../src/data/cities.b64', import.meta.url), 'utf8'));
assert.ok(cities.size > 230000);
for (const z of cities.zones) assert.ok(Number.isFinite(zoneOffsetHours(z, 1990, 1, 1, 12, 0)), z);
for (const q of ['delhi', 'mumbai', 'chandigarh', 'jaipur', 'london', 'new york', 'toronto', 'dubai', 'sydney', 'shimla']) assert.ok(cities.search(q).length, q);
assert.equal(cities.search('bombay')[0].name, 'Mumbai');
assert.equal(cities.search('paris, texas')[0].country, 'United States');
assert.equal(cities.search('delhi')[0].country, 'India');
assert.ok(cities.search('tromso')[0].name.startsWith('Troms'));
assert.equal(cities.search('zzzzqqq').length, 0);
console.log('Cities:', cities.size, '|', ['kharar', 'mohali'].map((q) => cities.search(q).slice(0, 1).map(placeLabel)).join(' | '));

// Lookup tables.
YONI_MATRIX.forEach((row, i) => row.forEach((v, j) => assert.equal(v, YONI_MATRIX[j][i], `yoni ${i},${j}`)));
for (let i = 0; i < 14; i++) assert.ok(NAKSHATRA_YONI.includes(i));
for (let n = 0; n < 3; n++) assert.equal(NAKSHATRA_NADI.filter((x) => x === n).length, 9);

// Every Moon pada pair (108 x 108) gives a finite, in-range score.
const padas = Array.from({ length: 108 }, (_, i) => makePosition('Mo', (i + 0.5) * (10 / 3), 0));
for (const a of padas) for (const b of padas) {
  for (const k of ashtakoot(a, b)) assert.ok(Number.isFinite(k.score) && k.score >= 0 && k.score <= k.max, `${k.key} ${a.lon} ${b.lon}`);
}
// Identical Moons: everything full except Nadi (0) = 28.
assert.equal(ashtakoot(padas[0], padas[0]).reduce((s, k) => s + k.score, 0), 28);

assert.equal(panchangFrom(0, 1).tithi, 'Shukla Pratipada');
assert.equal(panchangFrom(0, 1).karana, 'Kimstughna');
assert.equal(panchangFrom(0, 359).tithi, 'Krishna Amavasya');

// Dasha: Moon at 0° Aries starts Ketu (7 years) then Venus.
const birth = new Date(Date.UTC(2000, 0, 1));
assert.equal(dashaAt(0, birth, birth)!.maha, 'Ke');
assert.equal(dashaAt(0, birth, new Date(Date.UTC(2008, 0, 1)))!.maha, 'Ve');

// Sample couple and overrides.
const a = computeChart(SAMPLE_A), b = computeChart(SAMPLE_B);
const m = match(a, b);
for (const c of [a, b]) { manglik(c); seventhHouse(c); assert.ok(Number.isFinite(c.asc.lon)); }
const over = computeChart({ ...SAMPLE_A, overrides: { points: { Asc: { sign: 4 } }, moonNakshatra: 3, moonPada: 2 } });
assert.equal(over.asc.sign, 4);
assert.equal(over.planets.Mo.nakshatra, 3);
assert.equal(over.planets.Mo.pada, 2);
assert.equal(over.planets.Mo.sign, 1);

console.log('All engine tests passed. Sample score:', m.total, m.kootas.map((k) => `${k.name} ${k.score}/${k.max}`).join(', '));
console.log('Sample manglik:', manglik(a).level, manglik(a).cancellations, '|', manglik(b).level, manglik(b).cancellations);
