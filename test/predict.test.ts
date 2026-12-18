import assert from 'node:assert/strict';
import { computeChart } from '../src/engine/astroEngine';
import { AREAS, lifeAreas, moonChart, outlook, planetReports, timeline } from '../src/engine/predict';
import { SAMPLE_A, SAMPLE_B } from '../src/sample';
import { matchReport } from '../src/engine/matchReport';
import { match as computeMatch } from '../src/engine/ashtakoot';

const chart = computeChart(SAMPLE_A), now = new Date('2026-12-18T06:00:00Z');
const reps = planetReports(chart);
assert.equal(reps.length, 9);
for (const r of reps) assert.ok(r.house >= 1 && r.house <= 12 && r.reading.length > 20);
// Moon chart: the Moon is house 1 and every house is relative to it.
const mc = moonChart(chart);
assert.equal(mc.planets.Mo.house, 1);
assert.equal(mc.planets.Su.house, ((chart.planets.Su.sign - chart.planets.Mo.sign + 12) % 12) + 1);
// 12 areas, deterministic output.
const a1 = lifeAreas(chart, now), a2 = lifeAreas(chart, now);
assert.equal(a1.length, AREAS.length); assert.equal(AREAS.length, 12);
assert.deepEqual(a1, a2);
for (const a of a1) { assert.ok(['Supportive', 'Mixed', 'Needs care'].includes(a.verdict)); assert.ok(a.remedy.includes('optional') || a.remedy.includes('Linked')); }
// Timeline is sorted, inside the window, and Saturn changes sign about every 2.5 years.
const ev = timeline(chart, now, 36);
for (let i = 1; i < ev.length; i++) assert.ok(ev[i].at >= ev[i - 1].at);
assert.ok(ev.every((e) => e.at > now && e.at.getTime() <= now.getTime() + 37 * 30 * 86400000));
const o = outlook(chart, now);
assert.ok(o.windows[0].events.length <= o.windows[1].events.length && o.windows[1].events.length <= o.windows[2].events.length);
// Match report builds and every remedy names a finding.
const m = matchReport({ a: { input: SAMPLE_A, chart }, b: { input: SAMPLE_B, chart: computeChart(SAMPLE_B) }, match: computeMatch(chart, computeChart(SAMPLE_B)), now });
assert.equal(m.dims.length, 6); assert.ok(m.remedies.every((r) => r.issue && r.factor && r.precaution));
console.log('Predict tests passed. Saturn/Jupiter events in 3y:', ev.filter((e) => e.kind === 'Transit').map((e) => e.title).join(' | '));
