import assert from 'node:assert/strict';
import { numerology, reduce, validateNumero, kua, LOSHU } from '../src/numerology/engine';
import { LUCKY, NUMBERS, YEARS } from '../src/numerology/texts';

assert.equal(reduce(29), 11);
assert.equal(reduce(29, true), 2);

const now = new Date(2026, 11, 6);
const d = numerology({ name: 'Ananya Sharma', day: 14, month: 3, year: 1996, gender: 'female' }, now);
// 14→5, 3, 1996→25→7 : 5+3+7 = 15 → 6
assert.equal(d.mulank, 5);
assert.equal(d.lifePath, 6);
// Ananya = 1+5+1+5+7+1 = 20 → 2; Sharma = 1+8+1+9+4+1 = 24 → 6; total 8
assert.equal(d.expression, 8);
// DOB digits 1,4,3,1,9,9,6 + mulank 5 + bhagyank 6 + kua
assert.equal(d.kua, 2); // 1996 → 25 → 7; female 7+4 = 11 → 2
assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => d.grid[n]), [2, 1, 1, 1, 1, 2, 0, 0, 2]);
assert.deepEqual(d.missing, [7, 8]);
// personal year: 3 + 5 + (2026→10→1) = 9
assert.equal(d.personal.year, 9);
assert.equal(d.forecast[1].number, 1);
assert.equal(kua({ name: 'x', day: 1, month: 1, year: 1990, gender: 'male' }), 2); // before 4 Feb → 1989
assert.ok(validateNumero({ name: 'अनन्या', day: 31, month: 2, year: 2000, gender: '' }).name);
assert.equal(LOSHU.length, 9);

// Every date across several years yields values that all lookup tables can serve.
for (let t = Date.UTC(1900, 0, 1); t < Date.UTC(2027, 0, 1); t += 86400000 * 11) {
  const x = new Date(t);
  const r = numerology({ name: 'Test Person', day: x.getUTCDate(), month: x.getUTCMonth() + 1, year: x.getUTCFullYear(), gender: 'male' }, now);
  for (const n of [r.lifePath, r.expression, r.soulUrge, r.personality, r.mulank]) assert.ok(NUMBERS[n], String(n));
  assert.ok(LUCKY[r.mulank] && LUCKY[r.bhagyank] && LUCKY[r.kua!]);
  for (const f of [...r.forecast, ...r.months]) assert.ok(YEARS[f.number]);
}
console.log('All numerology tests passed.');

import { birthExtras, compatibility, fitFor, letterTable, numberTool } from '../src/numerology/extras';
const bx = birthExtras({ name: 'x', day: 14, month: 3, year: 1996, gender: '' });
assert.equal(bx.weekday, 'Thursday'); assert.equal(bx.westernSign, 'Pisces');
assert.equal(birthExtras({ name: 'x', day: 20, month: 3, year: 2000, gender: '' }).westernSign, 'Pisces');
assert.equal(birthExtras({ name: 'x', day: 21, month: 3, year: 2000, gender: '' }).westernSign, 'Aries');
assert.equal(birthExtras({ name: 'x', day: 5, month: 1, year: 2000, gender: '' }).westernSign, 'Capricorn');
assert.equal(birthExtras({ name: 'x', day: 25, month: 12, year: 2000, gender: '' }).westernSign, 'Capricorn');
assert.equal(birthExtras({ name: 'x', day: 22, month: 12, year: 2000, gender: '' }).westernSign, 'Capricorn');
assert.equal(birthExtras({ name: 'x', day: 21, month: 12, year: 2000, gender: '' }).westernSign, 'Sagittarius');
assert.equal(numberTool('98765 43210')!.total, 45);
assert.equal(numberTool('MH 12 AB 1234')!.chars, 'MH12AB1234');
assert.equal(letterTable('Ananya Sharma')[0].pythTotal, 20);
assert.equal(compatibility(1, 9).label, 'Harmonious');
assert.equal(fitFor(1, 1, 3), 'supportive');
console.log('Numerology extras passed.');
