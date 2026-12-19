import { dignity } from './astroEngine';
import { PLANET_NAMES, SIGNS } from './ashtakootData';
import { crossHarmony, manglik, manglikPair, seventhHouse } from './dosha';
import { vargaChart } from './janam';
import { lifeAreas, planetReports } from './predict';
import { fmtRange, marriageProfile } from './timing';
import { firstName, openDosha, type Result } from '../report';

const short = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];
type Tone = 'good' | 'mixed' | 'caution';
export interface Dimension { title: string; tone: Tone; basis: string[]; text: string }
export interface Remedy { issue: string; factor: string; why: string; practice: string; precaution: string }

export function matchReport(r: Result) {
  const { a, b, match, now } = r;
  const k = (key: string) => match.kootas.find((x) => x.key === key)!;
  const ratio = (key: string) => k(key).score / k(key).max;
  const A = firstName(a), B = firstName(b);

  /* Navamsha (D9) */
  const d9a = vargaChart(a.chart, 9), d9b = vargaChart(b.chart, 9);
  const nav = (['Mo', 'Ve', 'Ju'] as const).map((id) => {
    const h = crossHarmony(d9a.planets[id].sign, d9b.planets[id].sign);
    return { id, a: SIGNS[d9a.planets[id].sign], b: SIGNS[d9b.planets[id].sign], axis: h.axis, text: h.text, good: h.good };
  });
  const asc = crossHarmony(d9a.asc.sign, d9b.asc.sign);
  const navGood = nav.filter((n) => n.good).length + (asc.good ? 1 : 0);
  const navVerdict = navGood >= 3 ? 'Navamsha placements support each other.' : navGood === 2 ? 'Navamsha placements are mixed.' : 'Navamsha placements show friction that needs conscious effort.';

  /* Moon, Venus, Jupiter (D1) */
  const harm = (['Mo', 'Ve', 'Ju'] as const).map((id) => ({ id, ...crossHarmony(a.chart.planets[id].sign, b.chart.planets[id].sign), a: SIGNS[a.chart.planets[id].sign], b: SIGNS[b.chart.planets[id].sign] }));
  const venusJupiter = ['Ve', 'Ju'].map((id) => ([['a', a], ['b', b]] as const).map(([w, p]) => `${w === 'a' ? A : B}: ${short(id as 'Ve')} in ${SIGNS[p.chart.planets[id as 'Ve'].sign]}, house ${p.chart.planets[id as 'Ve'].house}${dignity(p.chart.planets[id as 'Ve']) !== '—' ? ` (${dignity(p.chart.planets[id as 'Ve']).toLowerCase()})` : ''}`).join(' · '));

  const h7a = seventhHouse(a.chart), h7b = seventhHouse(b.chart);
  const ma = manglik(a.chart), mb = manglik(b.chart), mp = manglikPair(ma, mb);
  const areaA = lifeAreas(a.chart, now, planetReports(a.chart)), areaB = lifeAreas(b.chart, now, planetReports(b.chart));
  const verdict = (key: string) => [areaA, areaB].map((x) => x.find((y) => y.key === key)!.verdict);
  const toneOf = (score: number): Tone => (score >= 0.7 ? 'good' : score >= 0.45 ? 'mixed' : 'caution');
  const sevenScore = (h: typeof h7a) => (h.rating === 'Strong' ? 1 : h.rating === 'Balanced' ? 0.6 : 0.25);
  const wealth = verdict('wealth');
  const vScore = (v: string[]) => v.reduce((t, x) => t + (x === 'Supportive' ? 1 : x === 'Mixed' ? 0.55 : 0.2), 0) / v.length;

  const dims: Dimension[] = [
    { title: 'Emotional compatibility', tone: toneOf((ratio('maitri') + ratio('tara') + (harm[0].good ? 1 : 0.3)) / 3), basis: [`Graha Maitri ${k('maitri').score}/${k('maitri').max}`, `Tara ${k('tara').score}/${k('tara').max}`, `Moon signs ${harm[0].a} and ${harm[0].b}: ${harm[0].text}`], text: 'Graha Maitri compares the Moon-sign lords (mental wavelength), Tara compares birth stars (well-being) and the Moon signs show emotional rhythm.' },
    { title: 'Communication compatibility', tone: toneOf((ratio('gana') + (crossHarmony(a.chart.planets.Me.sign, b.chart.planets.Me.sign).good ? 1 : 0.3)) / 2), basis: [`Gana ${k('gana').score}/${k('gana').max} (${k('gana').a} and ${k('gana').b})`, `Mercury ${SIGNS[a.chart.planets.Me.sign]} and ${SIGNS[b.chart.planets.Me.sign]}: ${crossHarmony(a.chart.planets.Me.sign, b.chart.planets.Me.sign).text}`], text: 'Gana describes temperament and how disagreements are handled; Mercury shows speaking and thinking style.' },
    { title: 'Mental compatibility', tone: toneOf((ratio('maitri') + (nav[0].good ? 1 : 0.3)) / 2), basis: [`Graha Maitri ${k('maitri').score}/${k('maitri').max}`, `Navamsha Moon ${nav[0].a} and ${nav[0].b}: ${nav[0].text}`], text: 'Shared outlook is read from the Moon-sign lords and the Moon in the Navamsha.' },
    { title: 'Relationship and intimacy', tone: toneOf((ratio('yoni') + sevenScore(h7a) / 2 + sevenScore(h7b) / 2 + (harm[1].good ? 1 : 0.3)) / 3), basis: [`Yoni ${k('yoni').score}/${k('yoni').max}`, `7th house: ${A} ${h7a.rating}, ${B} ${h7b.rating}`, `Venus ${harm[1].a} and ${harm[1].b}: ${harm[1].text}`], text: 'Yoni shows physical and instinctive comfort; the 7th house and Venus show how each person experiences partnership.' },
    { title: 'Family and lifestyle', tone: toneOf((ratio('bhakoot') + ratio('varna') + ratio('vashya')) / 3), basis: [`Bhakoot ${k('bhakoot').score}/${k('bhakoot').max}`, `Varna ${k('varna').score}/${k('varna').max}`, `Vashya ${k('vashya').score}/${k('vashya').max}`], text: 'Bhakoot reflects shared family and financial rhythm, Varna mutual respect of values and Vashya who leads in which area.' },
    { title: 'Financial compatibility', tone: toneOf((ratio('bhakoot') + vScore(wealth)) / 2), basis: [`Bhakoot ${k('bhakoot').score}/${k('bhakoot').max}`, `Wealth indications: ${A} ${wealth[0]}, ${B} ${wealth[1]}`, `Jupiter ${harm[2].a} and ${harm[2].b}: ${harm[2].text}`], text: 'Bhakoot and the 2nd and 11th house indications show how comfortably two people build and manage money together.' },
  ];

  const strengths = [...match.kootas.filter((x) => x.score / x.max >= 0.75).map((x) => `${x.name} ${x.score}/${x.max}: ${x.why}`), ...nav.filter((n) => n.good).map((n) => `Navamsha ${short(n.id)}: ${n.text}`)];
  const attention = [...match.kootas.filter((x) => x.score / x.max < 0.5).map((x) => `${x.name} ${x.score}/${x.max}: ${x.why}`), ...(mp.tone !== 'good' ? [`Manglik: ${mp.verdict}`] : []), ...nav.filter((n) => !n.good).map((n) => `Navamsha ${short(n.id)}: ${n.text}`)];

  /* Remedies, each tied to a finding */
  const remedies: Remedy[] = [];
  const nadi = openDosha(r, 'nadi'), bh = openDosha(r, 'bhakoot');
  if (nadi === 'active') remedies.push({ issue: 'Nadi Dosha (score 0, no exception found)', factor: `Both Moon stars share ${k('nadi').a} Nadi`, why: 'Traditionally linked with health and progeny concerns.', practice: 'Traditional: Mahamrityunjaya mantra and a donation to a hospital or for food on Mondays. Practical: routine pre-marital health check-up with a doctor.', precaution: 'A Nadi score is not a medical test and does not predict health. Rules and exceptions differ between traditions.' });
  if (bh === 'active') remedies.push({ issue: 'Bhakoot Dosha (score 0, no exception found)', factor: `Moon signs ${SIGNS[a.chart.planets.Mo.sign]} and ${SIGNS[b.chart.planets.Mo.sign]} (${k('bhakoot').why})`, why: 'Traditionally linked with differences over family, finance and mutual support.', practice: 'Traditional: worship of the Moon (Monday, white items, "Om Chandraya Namah"). Practical: agree on money, living arrangement and family roles in writing.', precaution: 'Optional and not a guarantee; a detailed reading is advised.' });
  if (ratio('maitri') < 0.5) remedies.push({ issue: 'Low Graha Maitri', factor: `Moon-sign lords differ in friendliness (${k('maitri').why})`, why: 'Thinking styles may differ.', practice: 'Make decisions together using a fixed weekly conversation; traditional mantra of each Moon-sign lord is optional.', precaution: 'No gemstone is needed.' });
  if (ratio('gana') < 0.5) remedies.push({ issue: 'Gana mismatch', factor: `${k('gana').a} and ${k('gana').b} temperaments`, why: 'Different reactions to conflict.', practice: 'Agree on a pause rule in arguments. Traditional: Ganesha prayer on Wednesdays.', precaution: 'Optional.' });
  for (const [p, w] of [[a, A], [b, B]] as const) {
    const m = manglik(p.chart);
    if (m.effective) remedies.push({ issue: `${w}: Manglik Dosha without cancellation`, factor: `Mars in house ${m.refs.filter((x) => x.active).map((x) => `${x.house} from ${x.from}`).join(', ')}`, why: 'Mars in these houses is traditionally linked with friction in partnership.', practice: 'Traditional: Hanuman prayer on Tuesdays and patience in disputes. Matching with another Manglik is the classical balance.', precaution: 'Rules differ widely. Do not treat it as a verdict; consult a qualified astrologer.' });
  }
  if (!remedies.length) remedies.push({ issue: 'No dosha or low Koota needs a remedy', factor: `Total ${match.total}/36`, why: 'No remedy is linked to a finding.', practice: 'Shared prayer or a quiet routine together is optional.', precaution: 'Nothing is required.' });

  const final = `${A} and ${B} score ${match.total} of 36. ${navVerdict} ${mp.verdict} ${dims.filter((d) => d.tone === 'good').length} of 6 dimensions look supportive and ${dims.filter((d) => d.tone === 'caution').length} need attention. Treat this as a basis for conversation: shared values, consent, communication and respect matter more than any score, and no part of it predicts separation, health or children.`;
  const timing = ([[a, A], [b, B]] as const).map(([p, name]) => { const m = marriageProfile(p.chart, now); return { name, tendency: m.tendency, periods: m.periods.filter((w) => w.state !== 'past').slice(0, 2).map((w) => `${fmtRange(w.start, w.end)} (${w.strength.toLowerCase()})`) }; });
  return { timing, nav, asc, navVerdict, harm, venusJupiter, dims, strengths, attention, remedies, final, h7: [h7a, h7b], manglik: [ma, mb], mp, A, B };
}
export type MatchReport = ReturnType<typeof matchReport>;
