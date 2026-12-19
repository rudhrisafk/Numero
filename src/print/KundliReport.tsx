import KundliChartSVG from '../components/KundliChartSVG';
import { dignity, formatDegree } from '../engine/astroEngine';
import { NAKSHATRAS, PLANET_IDS, PLANET_NAMES, SIGNS } from '../engine/ashtakootData';
import { dashaAt } from '../engine/dasha';
import { crossHarmony, manglik, manglikPair, seventhHouse } from '../engine/dosha';
import { birthLine, guidance, hasOverrides, synthesis, type Person, type Result } from '../report';
import { MatchReportBody } from '../components/MatchReportView';
import { Letterhead, Page, Toc } from './shared';

const short = (id: keyof typeof PLANET_NAMES) => PLANET_NAMES[id].split(' ')[0];
const when = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

/** The printed document: a purpose-built report, not a screenshot of the app. */
export default function KundliReport({ result }: { result: Result }) {
  const { a, b, match, now } = result;
  const people: [Person, string][] = [[a, 'Partner A'], [b, 'Partner B']];
  const s = synthesis(result);
  const detail: [string, (p: Person) => string][] = [
    ['Birth', birthLine], ['Coordinates', (p) => `${p.input.lat}, ${p.input.lon}`],
    ['Rashi', (p) => SIGNS[p.chart.planets.Mo.sign]], ['Nakshatra', (p) => `${NAKSHATRAS[p.chart.planets.Mo.nakshatra]}, pada ${p.chart.planets.Mo.pada}`],
    ['Lagna', (p) => `${SIGNS[p.chart.asc.sign]} ${formatDegree(p.chart.asc.degree)}${p.input.unknownTime ? ' (time unknown)' : ''}`],
    ['Tithi', (p) => p.chart.panchang.tithi], ['Yoga / Karana', (p) => `${p.chart.panchang.yoga} / ${p.chart.panchang.karana}`],
    ['Gana / Nadi', (p) => `${p.chart.panchang.gana} / ${p.chart.panchang.nadi}`], ['Manglik', (p) => manglik(p.chart).level],
    ['Janampatri overrides', (p) => hasOverrides(p) ? 'Applied' : 'None'],
  ];

  return (
    <div className="print-only report">
      <Letterhead title="Marriage Compatibility Report" subtitle="Ashtakoot Guna Milan · Lahiri / Chitrapaksha ayanamsa" date={now} />
      <Page title={`${a.input.name} & ${b.input.name}`} first>
        <div className="rp-score">
          <p className="rp-big">{match.total}<span>/36</span></p>
          <div>
            <p className="rp-verdict">{match.tier.tone === 'bad' ? match.tier.english : `${match.tier.label} · ${match.tier.english}`}</p>
            <div className="rp-meter">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ background: i + 1 <= match.total ? '#8f1d3f' : i < match.total ? '#d58a9d' : '#eee1e4' }} />)}</div>
            <p>{s.summary}</p>
          </div>
        </div>
        <table>
          <thead><tr><th>Birth particulars</th>{people.map(([p, w]) => <th key={w}>{w}: {p.input.name}</th>)}</tr></thead>
          <tbody>{detail.map(([k, get]) => <tr key={k}><td className="rp-key">{k}</td>{people.map(([p, w]) => <td key={w}>{get(p)}</td>)}</tr>)}</tbody>
        </table>
      </Page>

      <Toc />
      <Page title="Kundli charts (Rashi, D1)">
        {(['north', 'south'] as const).map((style) => (
          <div key={style} className="rp-charts">
            {people.map(([p, w]) => (
              <figure key={w}>
                <figcaption>{p.input.name} · {style === 'north' ? 'North Indian' : 'South Indian'}</figcaption>
                <KundliChartSVG chart={p.chart} style={style} title={p.input.name} />
              </figure>
            ))}
          </div>
        ))}
        <p className="rp-small">Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu, Asc Ascendant, (R) retrograde.</p>
      </Page>

      <Page title="Planetary positions">
        {people.map(([p, w]) => (
          <table key={w}>
            <caption>{w}: {p.input.name}</caption>
            <thead><tr><th>Graha</th><th>Sign</th><th>Degree</th><th>Nakshatra · Pada</th><th>House</th><th>Status</th></tr></thead>
            <tbody>
              {[p.chart.asc, ...PLANET_IDS.map((id) => p.chart.planets[id])].map((x) => (
                <tr key={x.id}>
                  <td className="rp-key">{x.id === 'Asc' ? 'Lagna' : PLANET_NAMES[x.id]}</td><td>{SIGNS[x.sign]}</td><td>{formatDegree(x.degree)}</td>
                  <td>{NAKSHATRAS[x.nakshatra]} · {x.pada}</td><td>{x.house}</td>
                  <td>{[x.id === 'Asc' ? '' : dignity(x), x.retro ? 'Retrograde' : '', x.overridden ? 'Manual' : ''].filter((v) => v && v !== '—').join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </Page>

      <Page title="Ashtakoot Guna Milan">
        <table>
          <thead><tr><th>Koota</th><th>Partner A</th><th>Partner B</th><th>Points</th><th className="rp-wide">Reason</th></tr></thead>
          <tbody>
            {match.kootas.map((k) => (
              <tr key={k.key}>
                <td className="rp-key">{k.name}</td><td>{k.a}</td><td>{k.b}</td>
                <td><strong>{k.score} / {k.max}</strong><span className="rp-bar"><i style={{ width: `${(k.score / k.max) * 100}%` }} /></span></td>
                <td>{k.why}{k.note && <em> {k.note}</em>}</td>
              </tr>
            ))}
            <tr><td className="rp-key" colSpan={3}>Total</td><td><strong>{match.total} / 36</strong></td><td>Traditional minimum: 18</td></tr>
          </tbody>
        </table>
      </Page>

      <Page title="Detailed compatibility report"><MatchReportBody result={result} /></Page>

      <Page title="Dosha, Dasha and relationship analysis">
        <p><strong>Manglik verdict:</strong> {manglikPair(manglik(a.chart), manglik(b.chart)).verdict}</p>
        <table>
          <thead><tr><th>Analysis</th>{people.map(([p, w]) => <th key={w}>{p.input.name}</th>)}</tr></thead>
          <tbody>
            <tr><td className="rp-key">Mars house from Lagna / Moon / Venus</td>{people.map(([p, w]) => <td key={w}>{manglik(p.chart).refs.map((r) => r.house).join(' / ')} · {manglik(p.chart).level}</td>)}</tr>
            <tr><td className="rp-key">Cancellations</td>{people.map(([p, w]) => <td key={w}>{manglik(p.chart).cancellations.join(' ') || 'None found'}</td>)}</tr>
            <tr><td className="rp-key">7th house</td>{people.map(([p, w]) => { const h = seventhHouse(p.chart); return <td key={w}>{SIGNS[h.sign]}, lord {short(h.lord)} in house {h.lordHouse}. {h.rating}. {[...h.supports, ...h.cautions].join(' ')}</td>; })}</tr>
            <tr><td className="rp-key">Current Mahadasha / Antardasha</td>{people.map(([p, w]) => { const d = dashaAt(p.chart.planets.Mo.lon, p.chart.utc, now); return <td key={w}>{d ? `${short(d.maha)} / ${short(d.antar)} until ${when(d.antarEnd)}` : '—'}</td>; })}</tr>
          </tbody>
        </table>
        <p><strong>Harmony:</strong> {(['Mo', 'Ve', 'Ju'] as const).map((id) => { const h = crossHarmony(a.chart.planets[id].sign, b.chart.planets[id].sign); return `${short(id)} ${h.axis} (${h.text})`; }).join('; ')}.</p>
        <h3>Practical guidance</h3>
        <ul>{guidance(result).map((g) => <li key={g}>{g}</li>)}</ul>
        <h3>Astrologer’s remarks</h3>
        <div className="rp-notes"><span /><span /><span /></div>
        <p className="rp-small">For cultural and informational guidance. Rules vary between traditions. A compatibility score is not medical, legal or relationship advice.</p>
      </Page>
    </div>
  );
}
