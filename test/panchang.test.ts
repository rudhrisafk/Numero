import { computeChart } from '../src/engine/astroEngine';
import { SAMPLE_A } from '../src/sample';
import { findMuhurat, fmtTime, gochar, panchangFor, varshaphal } from '../src/engine/panchang';
let fail = 0;
const ok = (c: boolean, m: string) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok', m); };
// 19 Dec 2026, Delhi: sunrise ~7:07, sunset ~17:30 IST
const d = panchangFor({ y: 2026, m: 12, d: 19 }, 28.6139, 77.209, 5.5);
console.log(d.vara, fmtTime(d.sunrise, 5.5), fmtTime(d.sunset, 5.5), d.tithi.paksha, d.tithi.name, d.nakshatra.name, d.yoga.name, d.karana.name, 'rahu', fmtTime(d.rahu.start, 5.5), fmtTime(d.rahu.end, 5.5));
ok(d.vara === 'Saturday', 'weekday Saturday');
const sr = d.sunrise.getTime() + 5.5 * 3600000; const h = new Date(sr).getUTCHours() + new Date(sr).getUTCMinutes() / 60;
ok(h > 6.9 && h < 7.4, 'Delhi sunrise ~7:10 in December');
ok(d.tithi.end !== null && d.tithi.end > d.sunrise, 'tithi end after sunrise');
// Rahu kaal Saturday = 3rd segment (9:00-10:30 for 6-18h day); here segment 3
ok(Math.abs((d.rahu.start.getTime() - d.sunrise.getTime()) / 3600000 - 2 * (d.sunset.getTime() - d.sunrise.getTime()) / 8 / 3600000) < 0.01, 'Saturday rahu kaal is 3rd part');
const c = computeChart(SAMPLE_A);
const g = gochar(c.planets.Mo.sign, c.planets.Mo.nakshatra, new Date('2026-12-19T06:00:00Z'));
ok(g.rows.length === 9 && g.score >= 0 && g.score <= 100, 'gochar 9 rows');
const m = findMuhurat('marriage', { y: 2027, m: 1, d: 1 }, 90, 28.6139, 77.209, () => 5.5);
ok(m.length > 3 && m.every((x) => x.score >= 6), `muhurat marriage found ${m.length}`);
const v = varshaphal(c, SAMPLE_A, 30);
console.log(v.returnAt.toISOString(), v.muntha, v.notes[0]);
ok(Math.abs(v.chart.planets.Su.lon - c.planets.Su.lon) < 0.01, 'varsha sun equals natal sun');
ok(v.muntha.house >= 1 && v.muntha.house <= 12, 'muntha house');
import { gemGuide, kpLords } from '../src/engine/kp';
const k0 = kpLords(0.01); ok(k0.star === 'Ke' && k0.sub === 'Ke' && k0.sign === 'Ma', 'KP 0 Aries: star Ke, sub Ke');
const k1 = kpLords(13.3333 + 0.001); ok(k1.star === 'Ve', 'KP Bharani star Venus');
const kEnd = kpLords(359.999); ok(kEnd.star === 'Me' && kEnd.sub === 'Sa', 'KP end of Revati: Mercury star, Saturn sub');
const gg = gemGuide(c); ok(gg.rows.length === 7 && gg.rows[0].verdict === 'Life stone', 'gem guide: life stone first'); console.log(gg.rows.map((r) => r.id + ':' + r.verdict).join(' '));
process.exit(fail ? 1 : 0);
