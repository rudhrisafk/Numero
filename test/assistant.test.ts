import assert from 'node:assert/strict';
import { answer, type Ctx } from '../src/assistant/answer';
import { computeChart } from '../src/engine/astroEngine';
import { match } from '../src/engine/ashtakoot';
import { numerology } from '../src/numerology/engine';
import { SAMPLE_A, SAMPLE_B } from '../src/sample';

const now = new Date('2026-12-18T06:00:00Z');
const a = { input: SAMPLE_A, chart: computeChart(SAMPLE_A) }, b = { input: SAMPLE_B, chart: computeChart(SAMPLE_B) };
const result = { a, b, match: match(a.chart, b.chart), now };
const none: Ctx = { mode: 'kundli', result: null, person: null, numero: null, now };
const full: Ctx = { mode: 'kundli', result, person: a, numero: numerology({ name: 'Rahul Sharma', day: 14, month: 3, year: 1995, gender: '' }, now), now };
const t = (q: string, c = none) => answer(q, c).text;

const cases: [string, RegExp][] = [
  ['What is Nadi Dosha?', /Nadi has three types/], ['nadi dosh kya hai', /Nadi has three types/], ['bhakoot kya hota hai', /Bhakoot compares/],
  ['kya 18 gun enough hai', /minimum/], ['manglik dosh cancel kaise hota hai', /own sign/], ['mangal dosha kya hai', /Mars in house 1, 2, 4, 7, 8 or 12/],
  ['sade sati kya hai', /7.5-year/], ['what is lagna', /rising/], ['chaldean vs pythagorean', /Chaldean uses/], ['number 7 meaning', /Number 7 is/],
  ['how to download pdf', /print dialog/], ['is my data safe', /device/], ['birth time nahi pata', /12:00 noon/], ['yogas kya hote hain', /Gaja Kesari/],
  ['weather today', /only answer questions about this app/], ['xyzzy qwerty', /could not find/],
];
for (const [q, re] of cases) assert.match(t(q), re, q);
// Personal answers need a result, and are read from it.
assert.match(t('what is my dasha now', full), /Mahadasha/);
assert.match(t('what is my score', full), new RegExp(`${result.match.total} of 36`));
assert.match(t('am i manglik', full), /Manglik/);
assert.match(t('my mulank', full), /Mulank is 5/);
assert.match(t('my lagna', full), /Your Lagna is/);
assert.match(t('my mulank'), /need your details|Mulank/);
assert.match(t('my dasha now', none), /need your details/);
assert.equal(t('my dasha now', none), t('my dasha now', none));
console.log('Assistant tests passed.');
assert.match(t('when will i get married', full), /Marriage promise/);
assert.match(t('my career peak kab hoga', full), /Likely peak window|No clear peak/);
assert.match(t('marriage yoga kya hai'), /7th house/);
console.log('Assistant timing answers passed.');
assert.match(t('when will i get married'), /need your details/);

// --- expanded data ---
{
  const ctx = { mode: 'janam' as const, result: null, person: null, numero: null, now: new Date() };
  const chk = (q: string, re: RegExp) => { const r = answer(q, ctx).text; if (!re.test(r)) { console.log('FAIL', q, '->', r.slice(0, 90)); process.exitCode = 1; } else console.log('ok', q); };
  chk('Rohini nakshatra gana', /Rohini.*Gana is Manushya/);
  chk('what is Saturn', /Saturn.*discipline/);
  chk('Aries rashi lord', /Aries.*Ruler: Mars/);
  chk('7th house meaning', /7th house.*marriage/);
  chk('what is rahu kaal', /Rahu kaal/);
  chk('D10 chart', /career/i);
  chk('Ekadashi tithi', /Ekadashi/);
  chk('which gemstone should i wear', /Gemstone guide|house/);
  chk('lal kitab', /not calculate/);
  chk('Vishti karana', /Vishti/);
}
