import { PLANES, LOSHU, type Numerology } from './engine';
import { GRID_MEANING, KARMIC_DEBT, LUCKY, NUMBERS, YEARS } from './texts';
import LoShuGrid from './LoShuGrid';
import Radar from '../components/Radar';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const profile = (n: number) => NUMBERS[n] ?? NUMBERS[((n - 1) % 9) + 1];

export function coreNumbers(d: Numerology): [string, number, string][] {
  return [
    ['Mulank (Driver)', d.mulank, 'From your birth day'], ['Bhagyank (Life Path)', d.lifePath, 'From your full date of birth'],
    ['Expression (Destiny)', d.expression, 'All letters of your name'], ['Soul Urge', d.soulUrge, 'Vowels: inner desire'],
    ['Personality', d.personality, 'Consonants: how others see you'], ['Chaldean name number', d.chaldean.value, `Compound ${d.chaldean.compound}`],
  ];
}

export function Core({ d }: { d: Numerology }) {
  const lp = profile(d.lifePath);
  const extra: [string, string][] = [
    ['Birthday number', String(d.birthday)], ['Attitude number', String(d.attitude)], ['Maturity number', String(d.maturity)],
    ['Balance number', String(d.balance)], ['Subconscious self', `${d.subconscious} of 9`], ['Hidden passion', d.hiddenPassion.join(', ')],
    ['Kua number', d.kua ? String(d.kua) : 'Select gender'], ['Age', String(d.age)],
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {coreNumbers(d).map(([label, n, hint], i) => (
          <article key={label} className="card spot flip-in avoid-break p-5" style={{ animationDelay: `${i * 0.1}s` }}>
            <p className="nums font-display text-6xl font-extrabold leading-none text-gold">{n}</p>
            <h3 className="h3 mt-3">{label}</h3>
            <p className="text-sm text-muted">{profile(n).title} · {hint}</p>
          </article>
        ))}
      </div>
      <section className="reveal card avoid-break p-6">
        <h3 className="h2">Life Path {d.lifePath}: {lp.title}</h3>
        <p className="mt-3 max-w-[68ch] text-base leading-7">{lp.nature}</p>
        <dl className="mt-4 grid gap-4 md:grid-cols-2">
          <div><dt className="text-sm font-bold text-good">Strengths</dt><dd>{lp.strengths}</dd></div>
          <div><dt className="text-sm font-bold text-saffron">Watch out for</dt><dd>{lp.watch}</dd></div>
          <div><dt className="text-sm font-bold text-gold">Name energy (Expression {d.expression})</dt><dd>{profile(d.expression).nature}</dd></div>
          <div><dt className="text-sm font-bold text-gold">Inner desire (Soul Urge {d.soulUrge})</dt><dd>{profile(d.soulUrge).nature}</dd></div>
        </dl>
      </section>
      <section className="reveal card avoid-break grid grid-cols-2 gap-4 p-6 md:grid-cols-4">
        {extra.map(([k, v]) => <p key={k}><span className="block text-xs text-muted">{k}</span><span className="nums text-lg font-bold">{v}</span></p>)}
      </section>
      <section className="reveal card avoid-break space-y-2 p-6">
        <h3 className="h3">Karmic lessons and debts</h3>
        <p>{d.karmicLessons.length ? `Numbers missing from your name: ${d.karmicLessons.join(', ')}.` : 'Your name carries every number from 1 to 9.'}</p>
        {d.karmicLessons.map((n) => <p key={n} className="text-sm text-muted"><strong className="text-ink">{n}:</strong> {GRID_MEANING[n][2]}</p>)}
        {d.karmicDebts.length ? d.karmicDebts.map((n) => <p key={n} className="text-sm"><strong className="text-saffron">Karmic debt {n}:</strong> {KARMIC_DEBT[n]}</p>) : <p className="text-sm text-muted">No karmic debt number (13, 14, 16, 19) found.</p>}
      </section>
    </div>
  );
}

export function Grid({ d }: { d: Numerology }) {
  const present = LOSHU.filter((n) => d.grid[n]).sort();
  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="card avoid-break p-5">
          <LoShuGrid data={d} />
          <p className="mt-3 text-center text-xs text-muted">Birth-date digits plus Mulank, Bhagyank{d.kua ? ' and Kua' : ''}. Lines mark complete planes.</p>
        </div>
        <div className="card avoid-break p-5">
          <h3 className="h3">Planes and yogas</h3>
          <ul className="mt-2 list-none p-0">
            {PLANES.map((p) => {
              const have = p.cells.filter((c) => d.grid[c]).length;
              return (
                <li key={p.name} className="flex items-start justify-between gap-3 border-b border-hair py-2.5 last:border-0">
                  <span><strong>{p.name}</strong> <span className="nums text-muted">{p.cells.join('-')}</span><span className="block text-sm text-muted">{p.meaning}</span></span>
                  <span className={`shrink-0 text-sm font-bold ${have === 3 ? 'text-good' : have === 0 ? 'text-saffron' : 'text-muted'}`}>{have === 3 ? 'Complete' : have === 0 ? 'Empty' : `${have} of 3`}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <section className="reveal card avoid-break grid items-center gap-4 p-5 md:grid-cols-[minmax(0,360px)_1fr]">
        <Radar title="Lo Shu strength" items={LOSHU.slice().sort().map((n) => ({ label: String(n), value: Math.min(d.grid[n], 3) / 3, note: d.grid[n] ? `${d.grid[n]} times` : 'missing' }))} />
        <div><h3 className="h3">Strength of each number</h3><p className="mt-2 text-sm text-muted">Spokes 1 to 9 show how often each digit appears in your grid. Reach is capped at 3, since more repeats read as excess rather than extra strength. Gaps are the missing numbers.</p></div>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="reveal card avoid-break p-5">
          <h3 className="h3">Numbers you have</h3>
          {present.map((n) => <p key={n} className="mt-2 text-sm"><strong className="text-good">{n} ×{d.grid[n]}</strong> {GRID_MEANING[n][0]}{d.grid[n] >= 3 && ' Repeated this often, it can become excessive.'}</p>)}
        </section>
        <section className="reveal card avoid-break p-5">
          <h3 className="h3">Missing numbers and remedies</h3>
          {d.missing.length ? d.missing.map((n) => <p key={n} className="mt-2 text-sm"><strong className="text-saffron">{n}</strong> {GRID_MEANING[n][1]} <span className="text-muted">Try: {GRID_MEANING[n][2]}</span></p>) : <p className="mt-2 text-sm">No missing numbers.</p>}
        </section>
      </div>
    </div>
  );
}

export function Life({ d }: { d: Numerology }) {
  const lp = profile(d.lifePath), mu = profile(d.mulank), soul = profile(d.soulUrge), exp = profile(d.expression), now = YEARS[d.personal.year];
  const blocks: [string, [string, string][]][] = [
    ['Love and marriage', [['By life path', lp.love], ['What your heart wants', soul.love], [`In ${d.now.getFullYear()}`, now.love]]],
    ['Money and wealth', [['By life path', lp.money], ['By driver number', mu.money], [`In ${d.now.getFullYear()}`, now.money]]],
    ['Career and work', [['Suited fields', lp.career], ['Talent in your name', exp.career], [`In ${d.now.getFullYear()}`, now.career]]],
    ['Health and wellbeing', [['Tendency', lp.wellbeing], ['Day to day', mu.wellbeing], ['Note', 'These are lifestyle reflections, not health advice. See a doctor for any concern.']]],
  ];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {blocks.map(([title, rows]) => (
        <section key={title} className="reveal spot card avoid-break p-6">
          <h3 className="h2">{title}</h3>
          {rows.map(([k, v]) => <p key={k} className="mt-3"><span className="block text-xs font-bold text-gold">{k}</span>{v}</p>)}
        </section>
      ))}
    </div>
  );
}

const AREAS = ['Love', 'Money', 'Career', 'Wellbeing'];

export function Future({ d }: { d: Numerology }) {
  const t = YEARS[d.personal.year];
  return (
    <div className="space-y-6">
      <section className="reveal card avoid-break p-6">
        <p className="text-sm font-bold text-gold">Personal year {d.personal.year} · month {d.personal.month} · today {d.personal.day}</p>
        <h3 className="h2 mt-1">{d.now.getFullYear()}: {t.title}</h3>
        <p className="mt-2">{t.advice}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          {AREAS.map((a, i) => (
            <div key={a}>
              <p className="flex justify-between text-sm font-bold"><span>{a}</span><span className="nums">{t.focus[i]}/5</span></p>
              <span className="mt-1 block h-2 overflow-hidden rounded-full bg-raised"><span className="grow-right block h-full rounded-full bg-gold" style={{ width: `${t.focus[i] * 20}%` }} /></span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Bars show which areas this personal year traditionally emphasises. They are not a prediction or a probability.</p>
      </section>

      <section>
        <h3 className="h2">Nine-year road map</h3>
        <ol className="mt-4 grid list-none gap-3 p-0 md:grid-cols-3">
          {d.forecast.map((f, i) => {
            const y = YEARS[f.number];
            return (
              <li key={f.year} className="flip-in card spot avoid-break p-4" style={{ animationDelay: `${i * 0.07}s` }}>
                <p className="flex items-baseline justify-between"><span className="nums font-display text-xl font-extrabold">{f.year}</span><span className="nums text-sm font-bold text-gold">Year {f.number}</span></p>
                <p className="mt-1 font-bold">{y.title}</p>
                <p className="mt-2 text-sm"><strong>Love:</strong> {y.love}</p>
                <p className="text-sm"><strong>Money:</strong> {y.money}</p>
                <p className="text-sm"><strong>Career:</strong> {y.career}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="reveal card avoid-break p-5">
        <h3 className="h3">Month by month, {d.now.getFullYear()}</h3>
        <ul className="mt-3 grid list-none grid-cols-2 gap-2 p-0 md:grid-cols-4">
          {d.months.map((m) => (
            <li key={m.month} className={`rounded-xl border p-3 ${m.month === d.now.getMonth() ? 'border-gold bg-raised' : 'border-hair'}`}>
              <p className="flex justify-between font-bold"><span>{MONTHS[m.month]}</span><span className="nums text-gold">{m.number}</span></p>
              <p className="text-xs text-muted">{YEARS[m.number].title}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="reveal card avoid-break scroll-x overflow-x-auto p-2">
        <h3 className="h3 px-3 pt-3">Pinnacles and challenges</h3>
        <table className="data">
          <thead><tr><th>Ages</th><th>Pinnacle</th><th>Opportunity</th><th>Challenge</th></tr></thead>
          <tbody>
            {d.pinnacles.map((p) => (
              <tr key={p.from} className={p.current ? 'bg-raised' : ''}>
                <td className="nums whitespace-nowrap font-bold">{p.from}{p.to === null ? '+' : `–${p.to}`}{p.current && <span className="block text-xs text-gold">Now</span>}</td>
                <td className="nums">{p.pinnacle}</td><td>{profile(p.pinnacle).title}: {profile(p.pinnacle).strengths}</td>
                <td><span className="nums font-bold">{p.challenge}</span> {p.challenge ? profile(p.challenge).watch : 'Choice: no single fixed challenge.'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-3 pb-3 text-sm text-muted">Period cycles (early, middle, later life): {d.cycles.join(' · ')}</p>
      </section>
    </div>
  );
}

export function Lucky({ d }: { d: Numerology }) {
  const m = LUCKY[d.mulank], b = LUCKY[d.bhagyank];
  const friends = m.friends.filter((n) => b.friends.includes(n));
  const dates = Array.from({ length: 31 }, (_, i) => i + 1).filter((n) => friends.includes(((n - 1) % 9) + 1));
  const rows: [string, string, string][] = [
    ['Ruling planet', m.planet, b.planet], ['Colours', m.colors, b.colors], ['Day', m.day, b.day], ['Gemstone (traditional)', m.gem, b.gem],
    ['Direction', m.direction, b.direction], ['Friendly numbers', m.friends.join(', '), b.friends.join(', ')],
  ];
  return (
    <div className="space-y-4">
      <section className="reveal card avoid-break scroll-x overflow-x-auto p-2">
        <table className="data">
          <thead><tr><th>Lucky element</th><th>Mulank {d.mulank}</th><th>Bhagyank {d.bhagyank}</th></tr></thead>
          <tbody>{rows.map(([k, a, c]) => <tr key={k}><td className="font-bold">{k}</td><td>{a}</td><td>{c}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="reveal card avoid-break p-5">
        <h3 className="h3">Favourable dates of any month</h3>
        <p className="nums mt-2 text-lg font-bold text-gold">{dates.join(' · ') || 'No shared friendly number'}</p>
        <p className="mt-2 text-xs text-muted">Based on numbers friendly to both your Mulank and Bhagyank. Friendship tables differ between schools. Do not buy a gemstone on numerology alone.</p>
      </section>
    </div>
  );
}
