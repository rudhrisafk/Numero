import { dignity } from '../engine/astroEngine';
import { NAKSHATRAS, SIGNS, PLANET_NAMES } from '../engine/ashtakootData';
import { dashaAt } from '../engine/dasha';
import { manglik } from '../engine/dosha';
import { sadeSati, transits, yogas } from '../engine/janam';
import { openDosha, firstName, type Person, type Result } from '../report';
import type { Numerology } from '../numerology/engine';
import { LUCKY } from '../numerology/texts';
import { fmtRange, careerProfile, marriageProfile } from '../engine/timing';
import { KB, NUMBER_FACTS, type Entry } from './kb';

export interface Ctx { mode: 'kundli' | 'janam' | 'numero'; result: Result | null; person: Person | null; numero: Numerology | null; now: Date }
export interface Reply { text: string; followUps?: string[]; source?: string }

const short = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];
const date = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
/** Hinglish and spelling variants mapped to the words the knowledge base uses. */
const SYN: [RegExp, string][] = [[/\bkundli\b|\bkundali\b/g, 'chart'], [/\bshaadi\b|\bshadi\b|\bvivah\b/g, 'marriage'], [/\bmatlab\b|\bmeaning\b|\bkya hota\b/g, 'what is'], [/\bnaukri\b/g, 'career'], [/\bpaisa\b|\bdhan\b/g, 'money'], [/\bshani\b/g, 'saturn'], [/\bguru\b/g, 'jupiter'], [/\bmangal\b/g, 'mars'], [/\bchandra\b/g, 'moon'], [/\bsurya\b/g, 'sun']];
const STOP = new Set('the a an is are of to in on for and or my me i what how why which does do can it this that with about ka ki ke hai hain kya mera meri mere batao bata kaise kyu kyun hota hoti se ko me par aur tell please bhai bro yaar'.split(' '));
const norm = (q: string) => SYN.reduce((s, [r, t]) => s.replace(r, t), q.toLowerCase().replace(/[^a-z0-9\u0900-\u097f/ ]+/g, ' ')).replace(/\s+/g, ' ').trim();
const tokens = (q: string) => norm(q).split(' ').filter((t) => t && !STOP.has(t));

function score(entry: Entry, q: string, toks: string[]): number {
  let s = 0;
  for (const k of entry.k) {
    if (k.length <= 3 ? new RegExp(`(^| )${k.replace(/[^a-z0-9 ]/g, '')}( |$)`).test(q) : q.includes(k)) s += 3 + k.split(' ').length;
    else if (k.split(' ').length === 1 && toks.some((t) => t === k || (t.length > 3 && k.length > 3 && (t.startsWith(k) || k.startsWith(t))))) s += 2;
  }
  if (q.includes(entry.title.toLowerCase())) s += 4;
  return s;
}

const need = (what: string): Reply => ({ text: `I need your details first. Fill the form and calculate ${what}, then ask me again and I will answer from your own chart.` });

/** Questions about the person’s own result. */
function personal(q: string, c: Ctx): Reply | null {
  const asksMine = /\b(my|mera|meri|mere|our|humara|hamara)\b/.test(q) || /\b(am i|kya main|mujhe|mere liye|is it)\b/.test(q);
  const r = c.result, p = c.person ?? r?.a ?? null, n = c.numero;
  const has = (w: RegExp) => w.test(q);

  if (c.mode === 'kundli' && r && has(/\b(score|guna|gun|points|match|total|result|milan|compatib)/) && (asksMine || has(/\bour|\bdono|\bkitn/))) {
    const m = r.match;
    return { text: `${firstName(r.a)} and ${firstName(r.b)} score ${m.total} of 36 (${m.tier.english}). ${m.kootas.map((k) => `${k.name} ${k.score}/${k.max}`).join(', ')}.`, followUps: ['Is there Nadi Dosha?', 'Are we Manglik?', 'What should we watch?'], source: 'Your match result' };
  }
  if (c.mode === 'kundli' && r && has(/nadi/) && asksMine) { const s = openDosha(r, 'nadi'), k = r.match.kootas.find((x) => x.key === 'nadi')!; return { text: `Nadi score is ${k.score} of 8. ${s === 'none' ? 'No Nadi Dosha.' : s === 'cancelled' ? 'Nadi score is 0 but a classical exception applies, so the dosha is cancelled.' : 'Nadi Dosha is present with no exception found, so a detailed reading is advised.'} ${k.why}` , source: 'Your match result' }; }
  if (c.mode === 'kundli' && r && has(/bhakoot/) && asksMine) { const s = openDosha(r, 'bhakoot'), k = r.match.kootas.find((x) => x.key === 'bhakoot')!; return { text: `Bhakoot score is ${k.score} of 7. ${s === 'none' ? 'No Bhakoot Dosha.' : s === 'cancelled' ? 'Score is 0 but the sign lords are friendly, so the dosha is cancelled.' : 'Bhakoot Dosha is present with no exception found.'} ${k.why}`, source: 'Your match result' }; }
  if (r && c.mode === 'kundli' && has(/manglik/) && (asksMine || has(/\bwe\b|\bhum|\bdono/))) return { text: [r.a, r.b].map((x) => { const m = manglik(x.chart); return `${firstName(x)}: ${m.level}${m.cancellations.length ? ` (${m.cancellations.join(' ')})` : ''}`; }).join('. ') + '.', source: 'Your match result' };
  if (p && has(/manglik/) && asksMine) { const m = manglik(p.chart); return { text: `${m.level}. Mars is in house ${m.refs.map((x) => `${x.house} from ${x.from}`).join(', ')}.${m.cancellations.length ? ' Cancellation: ' + m.cancellations.join(' ') : m.level !== 'Non-Manglik' ? ' No cancellation found.' : ''}`, source: 'Your chart' }; }
  if (p && has(/marriage|shaadi|vivah|married|shadi/) && (has(/\b(when|kab|time|period|yog|yoga|promise|chance)\b/) && (asksMine || has(/\b(i|me|mujhe|mera)\b|\bmarriage\b/)))) {
    const m = marriageProfile(p.chart, c.now), up = m.periods.filter((w) => w.state !== 'past');
    return { text: `Marriage promise: ${m.tendency.toLowerCase()} (${m.sup} supportive and ${m.del} delaying conditions). ${up.length ? `Favourable periods ahead: ${up.map((w) => `${fmtRange(w.start, w.end)} (${w.strength.toLowerCase()})`).join('; ')}.` : 'No favourable period ahead in the usual age range.'} These are traditional windows, not guarantees. See Janam > Marriage.`, followUps: ['When is my career peak?'], source: 'Your chart' };
  }
  if (p && has(/career|job|naukri|profession|business/) && has(/\b(peak|best|when|kab|growth|rise|success)\b/)) {
    const k = careerProfile(p.chart, c.now);
    return { text: `Career promise: ${k.tendency.toLowerCase()}. ${k.peak ? `Likely peak window: ${fmtRange(k.peak.start, k.peak.end)} (age ${Math.round(k.peak.ageStart)} to ${Math.round(k.peak.ageEnd)}, ${k.peak.strength.toLowerCase()}).` : 'No clear peak window was found.'} Fields the chart points to: ${k.fields.map((f) => f.text.split(',')[0]).join(', ')}. Traditional timing, not a guarantee. See Janam > Career peak.`, followUps: ['When will I get married?'], source: 'Your chart' };
  }
  if (p && has(/\b(lagna|ascendant)\b/) && asksMine) return { text: `Your Lagna is ${SIGNS[p.chart.asc.sign]}.`, source: 'Your chart' };
  if (p && has(/\b(rashi|moon sign)\b/) && asksMine) return { text: `Your Moon sign (Rashi) is ${SIGNS[p.chart.planets.Mo.sign]}.`, source: 'Your chart' };
  if (p && has(/\b(nakshatra|birth star|pada)\b/) && asksMine) { const mo = p.chart.planets.Mo; return { text: `Your Nakshatra is ${NAKSHATRAS[mo.nakshatra]}, pada ${mo.pada}.`, source: 'Your chart' }; }
  if (p && has(/\b(dasha|mahadasha|antardasha|period)\b/) && (asksMine || has(/\bnow|current|running|abhi/))) {
    const d = dashaAt(p.chart.planets.Mo.lon, p.chart.utc, c.now);
    return d ? { text: `Running ${short(d.maha)} Mahadasha (${date(d.mahaStart)} to ${date(d.mahaEnd)}) and ${short(d.antar)} Antardasha (until ${date(d.antarEnd)}).`, followUps: ['What is Vimshottari Dasha?'], source: 'Your chart' } : { text: 'No dasha is running for this date.' };
  }
  if (p && has(/sade sati|dhaiya/) && asksMine) { const sa = transits(p.chart, c.now).find((t) => t.id === 'Sa')!; return { text: sadeSati(p.chart, sa.sign).text, source: 'Your chart' }; }
  if (p && has(/\byogas?\b/) && asksMine) { const ys = yogas(p.chart); return { text: ys.length ? `Found ${ys.length}: ${ys.map((y) => `${y.name} (${y.kind})`).join(', ')}. Open Janam > Yogas & Doshas for the reasons.` : 'No yoga or dosha from the checked list was found.', source: 'Your chart' }; }
  if (p && has(/\b(planet|graha|sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu)\b/) && asksMine) {
    const ids = (['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'] as const).filter((id) => q.includes(short(id).toLowerCase()));
    if (ids.length) return { text: ids.map((id) => { const x = p.chart.planets[id]; return `${short(id)} is in ${SIGNS[x.sign]}, house ${x.house}, ${NAKSHATRAS[x.nakshatra]} pada ${x.pada}${dignity(x) !== '—' ? `, ${dignity(x).toLowerCase()}` : ''}${x.retro && id !== 'Ra' && id !== 'Ke' ? ', retrograde' : ''}.`; }).join(' '), source: 'Your chart' };
  }

  if (c.mode === 'numero' || n) {
    if (has(/\b(mulank|birth number|driver)\b/) && asksMine) return n ? { text: `Your Mulank is ${n.mulank} (${LUCKY[n.mulank].planet}).`, source: 'Your numerology' } : need('numerology');
    if (has(/life path|bhagyank|destiny/) && asksMine) return n ? { text: `Your Bhagyank (Life Path) is ${n.lifePath}${n.lifePath !== n.bhagyank ? ` (reduces to ${n.bhagyank})` : ''}.`, source: 'Your numerology' } : need('numerology');
    if (has(/\b(expression|name number|soul urge|personality)\b/) && asksMine) return n ? { text: `Expression ${n.expression}, Soul Urge ${n.soulUrge}, Personality ${n.personality} (Pythagorean). Chaldean name number ${n.chaldean.value} (compound ${n.chaldean.compound}).`, source: 'Your numerology' } : need('numerology');
    if (has(/lucky|shubh|fortunate/) && (asksMine || n)) { if (!n) return need('numerology'); const l = LUCKY[n.mulank], b = LUCKY[n.bhagyank]; return { text: `For Mulank ${n.mulank}: planet ${l.planet}, day ${l.day}, colours ${l.colors.toLowerCase()}, direction ${l.direction}. For Bhagyank ${n.bhagyank}: day ${b.day}, colours ${b.colors.toLowerCase()}. Friendly numbers: ${[...new Set([...l.friends, ...b.friends])].sort().join(', ')}.`, source: 'Your numerology' }; }
    if (has(/personal year|this year|is saal/) && n) return { text: `Your personal year number is ${n.personal.year}, personal month ${n.personal.month} and personal day ${n.personal.day}.`, source: 'Your numerology' };
    if (has(/\bkua\b/) && asksMine) return n ? { text: n.kua ? `Your Kua number is ${n.kua}.` : 'Select a gender in the form to get a Kua number.', source: 'Your numerology' } : need('numerology');
  }
  if (!p && has(/marriage|shaadi|married|vivah/) && has(/\b(when|kab)\b/) && has(/\b(i|me|mujhe|my|mera)\b/)) return need('the Janam Kundli');
  if (!p && has(/career|naukri|job/) && has(/\b(peak|best|kab|when)\b/) && has(/\b(i|me|mujhe|my|mera)\b/)) return need('the Janam Kundli');
  const topic = has(/\b(marriage|shaadi|career|peak)\b/) || has(/\b(lagna|ascendant|rashi|moon sign|nakshatra|birth star|dasha|mahadasha|antardasha|sade sati|dhaiya|yogas?|manglik)\b/) || has(/\b(score|guna|gun milan)\b/);
  if (asksMine && topic && !p) return need(c.mode === 'kundli' ? 'a match' : 'the Janam Kundli');
  if (asksMine && has(/\b(mulank|life path|bhagyank|lucky|personal year)\b/) && !n) return need('numerology');
  return null;
}

const UNRELATED: [RegExp, string][] = [[/\b(weather|cricket|ipl|stock|share price|bitcoin|recipe|movie|song|news)\b/, 'I only answer questions about this app, Kundli matching, Janam Kundli and numerology.']];

export function answer(raw: string, c: Ctx): Reply {
  const q = norm(raw), toks = tokens(raw);
  if (!q) return { text: 'Type a question, for example "What is Nadi Dosha?" or "my dasha now".' };
  if (/^(hi|hello|hey|namaste|namaskar|hii+)\b/.test(q) && toks.length <= 2) return { text: 'Namaste! I can explain Kundli terms and numerology, and answer from your own result once it is calculated.', followUps: ['What is Guna Milan?', 'How do I use this app?', 'Chaldean vs Pythagorean'] };
  const mine = personal(q, c);
  if (mine) return mine;
  const num = q.match(/\b(?:number|ank|mulank|bhagyank|numerology)\s*(11|22|33|[1-9])\b/) ?? q.match(/\b(11|22|33|[1-9])\s*(?:number|ank|ka matlab|meaning)\b/);
  if (num) { const t = NUMBER_FACTS(+num[1]); if (t) return { text: t, followUps: ['Chaldean vs Pythagorean', 'What is personal year?'], source: 'Numerology guide' }; }
  const ranked = KB.map((en) => ({ en, s: score(en, q, toks) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  if (ranked.length && ranked[0].s >= 2) {
    const top = ranked[0].en;
    return { text: top.a, followUps: top.more ?? ranked.slice(1, 3).map((x) => x.en.title), source: top.title };
  }
  for (const [re, msg] of UNRELATED) if (re.test(q)) return { text: msg };
  return { text: 'I could not find a clear answer to that. Try a term like Nadi, Manglik, Dasha, Lagna, Mulank or Lo Shu, or ask about your own result, for example "my dasha now".', followUps: ['What is Guna Milan?', 'What is Vimshottari Dasha?', 'How do I use this app?'] };
}

export function suggestions(c: Ctx): string[] {
  if (c.mode === 'kundli') return c.result ? ['What is my score?', 'Is there Nadi Dosha?', 'Are we Manglik?', 'What is Bhakoot?'] : ['What is Guna Milan?', 'Is 18 enough?', 'What is Manglik Dosha?', 'How do I use this app?'];
  if (c.mode === 'janam') return c.person ? ['My dasha now', 'Am I Manglik?', 'Do I have Sade Sati?', 'What yogas do I have?'] : ['What is Lagna?', 'What is Vimshottari Dasha?', 'What are divisional charts?', 'If birth time is unknown'];
  return c.numero ? ['My Mulank', 'My lucky number and day', 'Personal year', 'Chaldean vs Pythagorean'] : ['What is Mulank?', 'What is Lo Shu grid?', 'Chaldean vs Pythagorean', 'Number 7 meaning'];
}
