import type { Numerology } from '../numerology/engine';
import { Core, Future, Grid, Life, Lucky, Tools } from '../numerology/sections';
import { Letterhead, Page } from './shared';

export default function NumeroReport({ data }: { data: Numerology }) {
  return (
    <div className="print-only report numero-report">
      <Letterhead title="Numerology Reading" subtitle={`${data.input.name} · born ${data.input.day}/${data.input.month}/${data.input.year}`} date={data.now} />
      <Page title="Core numbers" first><Core d={data} /></Page>
      <Page title="Lo Shu grid"><Grid d={data} /></Page>
      <Page title="Love, money, career and wellbeing"><Life d={data} /></Page>
      <Page title="Future road map"><Future d={data} /></Page>
      <Page title="Name analysis"><Tools d={data} /></Page>
      <Page title="Lucky elements">
        <Lucky d={data} />
        <p className="rp-small">Numerology is a traditional belief system for reflection, not a prediction or professional advice.</p>
      </Page>
    </div>
  );
}
