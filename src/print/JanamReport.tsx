import KundliChartSVG from '../components/KundliChartSVG';
import { vargaChart } from '../engine/janam';
import type { Person } from '../report';
import { Ashtakavarga, Dasha, Houses, Overview, Planets, Remedies, Transits, Yogas } from '../janam/sections';
import { Letterhead, Page } from './shared';

export default function JanamReport({ p, now }: { p: Person; now: Date }) {
  const d9 = vargaChart(p.chart, 9), d10 = vargaChart(p.chart, 10);
  return (
    <div className="print-only report janam-report">
      <Letterhead title="Janam Kundli" subtitle={`${p.input.name} · Lahiri / Chitrapaksha ayanamsa`} date={now} />
      <Page title="Birth summary" first><Overview p={p} now={now} /></Page>
      <Page title="Charts: D1 Rashi and D9 Navamsa">
        {(['north', 'south'] as const).map((style) => (
          <div key={style} className="rp-charts">
            <figure><figcaption>D1 Rashi · {style === 'north' ? 'North Indian' : 'South Indian'}</figcaption><KundliChartSVG chart={p.chart} style={style} title="D1 Rashi" /></figure>
            <figure><figcaption>D9 Navamsa · {style === 'north' ? 'North Indian' : 'South Indian'}</figcaption><KundliChartSVG chart={d9} style={style} title="D9 Navamsa" /></figure>
          </div>
        ))}
      </Page>
      <Page title="Planetary positions"><Planets p={p} now={now} print />
        <div className="rp-charts"><figure><figcaption>D10 Dashamsa (career)</figcaption><KundliChartSVG chart={d10} style="north" title="D10 Dashamsa" /></figure></div>
      </Page>
      <Page title="Vimshottari Dasha"><Dasha p={p} now={now} print /></Page>
      <Page title="Houses and aspects"><Houses p={p} now={now} /></Page>
      <Page title="Yogas and doshas"><Yogas p={p} now={now} /></Page>
      <Page title="Ashtakavarga"><Ashtakavarga p={p} now={now} /></Page>
      <Page title="Transits and remedies"><Transits p={p} now={now} /><Remedies p={p} now={now} /></Page>
    </div>
  );
}
