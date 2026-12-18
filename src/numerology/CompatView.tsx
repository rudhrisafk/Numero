import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowLeft, ArrowRight, Printer, RefreshCw, FileText, Type } from 'lucide-react';
import { checkCompatibility, compareNames, SYSTEM_LABEL, validatePerson, WEIGHT_NOTE, type CompatResult, type PersonIn, type System } from './compat';
import type { Numerology } from './engine';
import { LUCKY } from './texts';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TONE: Record<string, string> = { Harmonious: 'text-good', 'Same energy': 'text-good', Workable: 'text-saffron', 'Needs effort': 'text-bad' };
const EMPTY: PersonIn = { name: '', day: 1, month: 1, year: 2000 };
/** Kept outside React so switching tabs does not lose the work. */
let cache: { b: PersonIn; system: System; result: CompatResult | null; full: boolean } = { b: EMPTY, system: 'pythagorean', result: null, full: false };

export const printCompat = () => {
  window.dispatchEvent(new Event('compat-refresh'));
  document.body.classList.add('print-compat');
  const done = () => { document.body.classList.remove('print-compat'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  const native = (window as unknown as { AndroidPrint?: { print: () => void } }).AndroidPrint;
  if (native) native.print(); else window.print();
};

function PersonFields({ id, title, p, set, err, readOnly }: { id: string; title: string; p: PersonIn; set: (v: PersonIn) => void; err: Record<string, string>; readOnly?: boolean }) {
  return (
    <fieldset className="card p-4">
      <legend className="px-1 text-sm font-bold">{title}</legend>
      <label className="label" htmlFor={`${id}-n`}>Full name</label>
      <input id={`${id}-n`} className="field" value={p.name} maxLength={80} readOnly={readOnly} aria-invalid={!!err.name} onChange={(e) => set({ ...p, name: e.target.value })} />
      {err.name && <p role="alert" className="mt-1 text-sm text-bad">{err.name}</p>}
      <div className="mt-3 grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
        <select aria-label={`${title} day`} disabled={readOnly} className="field nums" value={p.day} onChange={(e) => set({ ...p, day: +e.target.value })}>{Array.from({ length: 31 }, (_, i) => <option key={i}>{i + 1}</option>)}</select>
        <select aria-label={`${title} month`} disabled={readOnly} className="field" value={p.month} onChange={(e) => set({ ...p, month: +e.target.value })}>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
        <select aria-label={`${title} year`} disabled={readOnly} className="field nums" value={p.year} onChange={(e) => set({ ...p, year: +e.target.value })}>{Array.from({ length: 128 }, (_, i) => <option key={i}>{1900 + i}</option>)}</select>
      </div>
      {err.date && <p role="alert" className="mt-1 text-sm text-bad">{err.date}</p>}
    </fieldset>
  );
}

/** Printable layout, also reused on screen for the full report. */
export function CompatBody({ r, full }: { r: CompatResult; full: boolean }) {
  const { A, B, cmp } = r;
  const nm = (p: PersonIn, f: string) => p.name.trim() || f;
  return (
    <div className="space-y-6">
      <section className="card avoid-break p-5">
        <p className="text-sm font-bold text-gold">{nm(A.p, 'Person A')} and {nm(B.p, 'Person B')} · {r.system === 'chaldean' ? 'Chaldean' : 'Pythagorean'}</p>
        <p className="nums mt-1 text-5xl font-extrabold">{cmp.percent}%</p>
        <p className="mt-1 text-lg font-bold">{cmp.category}</p>
        <p className="mt-2 text-sm text-muted">{WEIGHT_NOTE} Weighted score {cmp.got} of {cmp.max}.</p>
      </section>

      <section className="card avoid-break p-5">
        <h3 className="h3">Side-by-side numbers</h3>
        <div className="table-wrap mt-3"><table className="data">
          <thead><tr><th>Number</th><th>{nm(A.p, 'Person A')}</th><th>{nm(B.p, 'Person B')}</th><th>Result</th></tr></thead>
          <tbody>{cmp.rows.map((x) => <tr key={x.key}><td className="font-bold">{x.label}</td><td className="nums">{x.a} ({LUCKY[x.a].planet})</td><td className="nums">{x.b} ({LUCKY[x.b].planet})</td><td><strong className={TONE[x.tone]}>{x.tone}.</strong> {x.why}</td></tr>)}</tbody>
        </table></div>
      </section>

      {full && (
        <>
          <section className="card avoid-break p-5">
            <h3 className="h3">How each number was calculated</h3>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {[A, B].map((P, i) => (
                <div key={i}><p className="font-bold">{nm(P.p, i ? 'Person B' : 'Person A')} · born {P.p.day} {MONTHS[P.p.month - 1]} {P.p.year}</p>
                  <ul className="mt-2 space-y-1 text-sm"><li><b>Birth Number:</b> {P.steps.mulank}</li><li><b>Life Path:</b> {P.steps.bhagyank}</li><li><b>Expression:</b> {P.steps.expression}</li><li><b>Soul Urge:</b> {P.steps.soul}</li><li><b>Personality:</b> {P.steps.personality}</li></ul>
                </div>))}
            </div>
            <p className="mt-3 text-xs text-muted">Master numbers (11, 22, 33) are shown in the individual reading; for comparison every number is reduced to 1 to 9 so it can be matched with the friend lists.</p>
          </section>
          <section className="card p-5">
            <h3 className="h3">Detailed analysis</h3>
            <div className="mt-3 space-y-4">{cmp.analysis.map((s) => (
              <div key={s.title} className="avoid-break"><p className="font-bold">{s.title}: <span className="font-semibold text-muted">this {s.verdict}.</span></p>
                <p className="text-sm">{s.lead}</p><ul className="mt-1 list-disc pl-5 text-sm text-muted">{s.basis.map((b) => <li key={b}>{b}</li>)}</ul></div>))}</div>
          </section>
          <section className="card avoid-break grid gap-5 p-5 md:grid-cols-2">
            <div><h3 className="h3">Natural strengths</h3>{cmp.strengths.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{cmp.strengths.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 text-sm text-muted">No pair is fully friendly, so strength comes from effort and understanding.</p>}</div>
            <div><h3 className="h3">Possible friction</h3>{cmp.conflicts.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{cmp.conflicts.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 text-sm text-muted">No pair shows friction.</p>}</div>
          </section>
          <section className="card avoid-break p-5">
            <h3 className="h3">Practical recommendations</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{cmp.tips.map((x) => <li key={x}>{x}</li>)}<li>{cmp.shared}</li></ul>
            <p className="mt-3 text-xs text-muted">Traditional supports linked to a finding, optional and not a guarantee: a Birth Number {A.mulank} person may favour {LUCKY[A.mulank].day} ({LUCKY[A.mulank].planet}), and {B.mulank} may favour {LUCKY[B.mulank].day} ({LUCKY[B.mulank].planet}). Expensive gemstones or products are never required.</p>
          </section>
        </>
      )}
      <p className="text-xs text-muted">Numerology is a traditional belief system for reflection. It does not predict whether a relationship will work, and it is not relationship, financial or medical advice. Method: {SYSTEM_LABEL[r.system]}. Generated {new Date().toLocaleString('en-GB')}.</p>
    </div>
  );
}

export function Compat({ d }: { d: Numerology }) {
  const A: PersonIn = { name: d.input.name, day: d.input.day, month: d.input.month, year: d.input.year };
  const [b, setB] = useState<PersonIn>(cache.b);
  const [system, setSystem] = useState<System>(cache.system);
  const [result, setResult] = useState<CompatResult | null>(cache.result);
  const [full, setFull] = useState(cache.full);
  const [touched, setTouched] = useState(false);
  const [names, setNames] = useState(false);
  const [who, setWho] = useState<'A' | 'B'>('A');
  const [alt, setAlt] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { cache = { b, system, result, full }; }, [b, system, result, full]);

  const eB = validatePerson(b);
  const run = () => {
    setTouched(true); setMsg('');
    if (Object.keys(eB).length) { setMsg('Please fix the highlighted fields.'); return; }
    const r = checkCompatibility(A, b, system);
    setResult(r); setFull(false);
    requestAnimationFrame(() => document.getElementById('compat-result')?.scrollIntoView({ behavior: 'smooth' }));
  };
  const person = who === 'A' ? A : b;
  const nameCmp = names && alt.trim() && result ? compareNames(person, alt, system) : null;
  const altErr = alt.trim() && !/[A-Za-z]/.test(alt) ? 'Use English letters (A to Z).' : '';

  return (
    <div className="space-y-6">
      <section className="card no-print p-5">
        <h3 className="h3">Numerology compatibility checker</h3>
        <p className="mt-1 text-sm text-muted">Person A is taken from your reading. Enter Person B, choose the numerology system and check.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <PersonFields id="ca" title="Person A (you)" p={A} set={() => {}} err={{}} readOnly />
          <PersonFields id="cb" title="Person B" p={b} set={setB} err={touched ? eB : {}} />
        </div>
        <div className="mt-4 max-w-md">
          <label className="label" htmlFor="c-sys">Numerology system</label>
          <select id="c-sys" className="field" value={system} onChange={(e) => setSystem(e.target.value as System)}>{(Object.keys(SYSTEM_LABEL) as System[]).map((s) => <option key={s} value={s}>{SYSTEM_LABEL[s]}</option>)}</select>
        </div>
        {msg && <p role="alert" className="mt-3 text-sm font-bold text-bad">{msg}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={run}>{result ? <><RefreshCw aria-hidden className="size-4" />Recalculate</> : <>Check Compatibility<ArrowRight aria-hidden className="size-4" /></>}</button>
        </div>
      </section>

      {result && (
        <div id="compat-result" className="scroll-mt-28 space-y-4">
          <div className="no-print flex flex-wrap gap-2">
            <button className="btn" onClick={() => setFull(!full)}><FileText aria-hidden className="size-4" />{full ? 'Show summary' : 'View Full Report'}</button>
            <button className="btn" onClick={() => setNames(!names)}><Type aria-hidden className="size-4" />Compare Names</button>
            <button className="btn" onClick={printCompat}><Printer aria-hidden className="size-4" />Download PDF</button>
            <button className="btn" onClick={() => { document.getElementById('n-panel')?.scrollIntoView({ behavior: 'smooth' }); document.getElementById('nt-core')?.click(); }}><ArrowLeft aria-hidden className="size-4" />Back to Results</button>
          </div>
          <CompatBody r={result} full={full} />
          {names && (
            <section className="card no-print p-5">
              <h3 className="h3">Compare names</h3>
              <div className="mt-3 grid gap-3 md:grid-cols-[160px_1fr]">
                <div><label className="label" htmlFor="alt-who">Person</label><select id="alt-who" className="field" value={who} onChange={(e) => setWho(e.target.value as 'A' | 'B')}><option value="A">Person A</option><option value="B">Person B</option></select></div>
                <div><label className="label" htmlFor="alt-name">Alternative name (spelling)</label><input id="alt-name" className="field" maxLength={80} value={alt} aria-invalid={!!altErr} onChange={(e) => setAlt(e.target.value)} />{altErr && <p role="alert" className="mt-1 text-sm text-bad">{altErr}</p>}</div>
              </div>
              {nameCmp && !altErr ? (
                <div className="table-wrap mt-4"><table className="data">
                  <thead><tr><th>Number</th><th>{person.name}</th><th>{alt}</th></tr></thead>
                  <tbody>{nameCmp.rows.map((x) => <tr key={x.key}><td className="font-bold">{x.key === 'soul' ? 'Soul Urge' : x.key === 'expression' ? 'Expression' : 'Personality'}</td><td className="nums">{x.now.compound} → {x.now.value}</td><td className="nums">{x.next.compound} → {x.next.value}</td></tr>)}
                    <tr><td className="font-bold">Friendly to your Birth ({nameCmp.mul}) and Life Path ({nameCmp.life})</td><td>{nameCmp.fitNow} of 2</td><td>{nameCmp.fitNext} of 2</td></tr></tbody>
                </table><p className="mt-2 text-xs text-muted">This only compares the numbers in the {system} system. A name change does not guarantee any result.</p></div>
              ) : <p className="mt-3 text-sm text-muted">Type an alternative spelling to compare.</p>}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

/** Rendered only while printing a compatibility PDF. */
export function CompatPrint() {
  const [, tick] = useState(0);
  useEffect(() => { const h = () => flushSync(() => tick((t) => t + 1)); window.addEventListener('compat-refresh', h); return () => window.removeEventListener('compat-refresh', h); }, []);
  if (!cache.result) return null;
  return (
    <div className="compat-print report numero-report">
      <header className="rp-head"><div className="rp-brand"><div><h1>Numerology Compatibility Report</h1><p>{cache.result.A.p.name} and {cache.result.B.p.name}</p></div></div><p className="rp-date">Prepared<br /><strong>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></p></header>
      <CompatBody r={cache.result} full />
    </div>
  );
}
