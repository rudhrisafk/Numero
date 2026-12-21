import { NAKSHATRAS, SIGNS } from '../engine/ashtakootData';
import { dashaAt } from '../engine/dasha';
import type { Ctx } from './answer';

/* Personal-use AI: the user's own Google Gemini key, kept only in this device's storage. Nothing is bundled in the app. */
const KEY = 'km-ai:v1';
export interface AiConfig { key: string; model: string }
export const DEFAULT_MODEL = 'gemini-3.8-flash';

export function loadAi(): AiConfig | null {
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v.key === 'string' && v.key ? { key: v.key, model: v.model || DEFAULT_MODEL } : null; } catch { return null; }
}
export function saveAi(c: AiConfig | null): void {
  try { if (c) localStorage.setItem(KEY, JSON.stringify(c)); else localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
}

function facts(c: Omit<Ctx, 'now'> & { now: Date }): string {
  const out: string[] = [];
  const p = c.person ?? c.result?.a ?? null;
  if (p) {
    const mo = p.chart.planets.Mo, d = dashaAt(mo.lon, p.chart.utc, c.now);
    out.push(`User chart: Lagna ${SIGNS[p.chart.asc.sign]}, Moon sign ${SIGNS[mo.sign]}, Nakshatra ${NAKSHATRAS[mo.nakshatra]} pada ${mo.pada}, Sun sign (sidereal) ${SIGNS[p.chart.planets.Su.sign]}${d ? `, running dasha ${d.maha}/${d.antar}` : ''}.`);
  }
  if (c.result) out.push(`Kundli match score: ${c.result.match.total} of 36 (${c.result.match.tier.english}).`);
  if (c.numero) out.push(`Numerology: Mulank ${c.numero.mulank}, Bhagyank ${c.numero.lifePath}.`);
  return out.join('\n');
}

export async function askAi(question: string, ctx: Omit<Ctx, 'now'> & { now: Date }, cfg: AiConfig, reference?: string): Promise<string> {
  const system = 'You are the helper inside a personal Vedic astrology and numerology app (Kundli matching, Janam Kundli, numerology). Answer briefly (under 120 words) in the same language style as the user (English, Hindi or Hinglish). Use the user facts and reference text when given. Present astrology as traditional tendencies, never as guaranteed events, and do not give medical, legal or financial instructions.';
  const prompt = [facts(ctx), reference ? `Reference from the app: ${reference}` : '', `Question: ${question}`].filter(Boolean).join('\n\n');
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 400 } }),
  });
  if (!res.ok) {
    if (res.status === 400 || res.status === 403) throw new Error('The key or model was not accepted. Check both in AI settings.');
    if (res.status === 404) throw new Error('That model name was not found. Change the model in AI settings.');
    if (res.status === 429) throw new Error('Free limit reached for now. Try again later.');
    throw new Error(`AI service error (${res.status}).`);
  }
  const j = await res.json();
  const text = (j?.candidates?.[0]?.content?.parts ?? []).map((x: { text?: string }) => x.text ?? '').join('').trim();
  if (!text) throw new Error('The AI returned no answer. Try rephrasing.');
  return text;
}
