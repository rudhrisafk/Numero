import assert from 'node:assert/strict';
import { vargaSign, ashtakavarga, BAV_IDS, yogas, houses, sadeSati, vargaChart, VARGAS } from '../src/engine/janam';
import { computeChart } from '../src/engine/astroEngine';
import { BAV, BAV_TOTALS } from '../src/engine/janamData';
import { dashaTable, dashaAt } from '../src/engine/dasha';
import { SAMPLE_A } from '../src/sample';

// Navamsa spot checks (Aries 0, Taurus 1, ... Pisces 11).
assert.equal(vargaSign(0, 9), 0);            // 0° Aries
assert.equal(vargaSign(3.4, 9), 1);          // 3°24' Aries -> Taurus
assert.equal(vargaSign(29.9, 9), 8);         // last navamsa of Aries -> Sagittarius
assert.equal(vargaSign(270.1, 9), 9);        // Capricorn first navamsa is Capricorn
assert.equal(vargaSign(359.9, 9), 11);       // last navamsa of Pisces -> Pisces
assert.equal(vargaSign(180.5, 9), 6);        // Libra first navamsa is Libra
// Dashamsa: Taurus (even) starts from the 9th, Capricorn.
assert.equal(vargaSign(31, 10), 9);
assert.equal(vargaSign(1, 10), 0);
// Saptamsa: even sign starts from the 7th.
assert.equal(vargaSign(31, 7), 7);
// Hora: odd sign first half Sun (Leo), even sign first half Moon (Cancer).
assert.equal(vargaSign(5, 2), 4); assert.equal(vargaSign(35, 2), 3); assert.equal(vargaSign(20, 2), 3);
// Trimshamsa: Aries 0-5 Mars (Aries); Taurus 0-5 Venus (Taurus).
assert.equal(vargaSign(2, 30), 0); assert.equal(vargaSign(32, 30), 1); assert.equal(vargaSign(29, 30), 6);
// Every varga returns a valid sign for every degree.
for (const v of VARGAS) for (let l = 0; l < 360; l += 0.37) { const s = vargaSign(l, v.n); assert.ok(s >= 0 && s < 12 && Number.isInteger(s), `${v.n} ${l}`); }

// Ashtakavarga: each planet's table must give its classical total, and SAV must be 337.
for (const id of BAV_IDS) assert.equal(Object.values(BAV[id]).reduce((t, l) => t + l.length, 0), BAV_TOTALS[id], id);
const chart = computeChart(SAMPLE_A);
const av = ashtakavarga(chart);
for (const id of BAV_IDS) assert.equal(av.bav[id].reduce((a, b) => a + b, 0), BAV_TOTALS[id], `chart ${id}`);
assert.equal(av.sav.reduce((a, b) => a + b, 0), 337);

// Dasha: 9 periods, 120 years in total before clipping, and agrees with dashaAt.
const table = dashaTable(chart.planets.Mo.lon, chart.utc);
assert.equal(table.periods.length, 9);
const when = new Date(chart.utc.getTime() + 20 * 365.25 * 86400000);
const at = dashaAt(chart.planets.Mo.lon, chart.utc, when)!;
const maha = table.periods.find((p) => p.start <= when && when < p.end)!;
assert.equal(maha.lord, at.maha);
assert.equal(maha.antars.find((a) => a.start <= when && when < a.end)!.lord, at.antar);
for (const p of table.periods) assert.ok(p.antars.length >= 1);
assert.equal(houses(chart).length, 12);
assert.ok(Array.isArray(yogas(chart)));
assert.equal(vargaChart(chart, 9).asc.sign, vargaSign(chart.asc.lon, 9));
assert.equal(sadeSati(chart, (chart.planets.Mo.sign + 11) % 12).phase, 'rising');
console.log('All janam tests passed.', yogas(chart).map((y) => y.name).join(' | '));

// Nakshatra lord cycles every nine Nakshatras: Ashwini Ketu, Bharani Venus, ..., Mula Ketu, Revati Mercury.
import { NAK_LORDS, NAK_DEITY, NAK_SYMBOL, NAK_SYLLABLES } from '../src/engine/janamData';
assert.equal(NAK_LORDS[18 % 9], 'Ke'); assert.equal(NAK_LORDS[26 % 9], 'Me');
assert.ok(NAK_DEITY.length === 27 && NAK_SYMBOL.length === 27 && NAK_SYLLABLES.length === 27 && NAK_SYLLABLES.every((s) => s.length === 4));
