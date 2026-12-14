import type { Metadata } from 'next';
import { PageHeader } from '@/components/PageHeader';
import { ConnectionsExplorer } from '@/components/graph/ConnectionsExplorer';
import { CATEGORIES, ENTITIES, SOURCE_BY_ID, TIERS } from '@/data/queries';
import { buildGraph } from '@/lib/graph';
import { ATTRIBUTION, DISCLAIMER } from '@/data/exports';
import type { Source } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Connections',
  description: 'Sourced relationships between records, each drawn according to the strength of its evidence.',
};

export default function ConnectionsPage() {
  const graph = buildGraph(ENTITIES, TIERS);
  const used = new Set(graph.edges.flatMap((e) => e.sources));
  const sources: Record<string, Source> = Object.fromEntries([...used].map((id) => [id, SOURCE_BY_ID[id]]));
  return (
    <>
      <PageHeader eyebrow="Relationship graph" title="Connections">
        A line is drawn only when a cited source supports it, and its style shows the kind of evidence: <span className="text-ev-documented">solid green</span>{' '}
        for documented, <span className="text-ev-interpretive">dashed blue</span> for historical or scholarly,{' '}
        <span className="text-ev-unverified">dotted amber</span> for claims made only by the source map, and{' '}
        <span className="text-ev-disputed">red outline</span> for disputed or unsupported claims. Click a record to open its dossier, or a line to see why it
        is there.
      </PageHeader>
      <ConnectionsExplorer graph={graph} tiers={TIERS} categories={CATEGORIES} sources={sources} footer={[ATTRIBUTION, DISCLAIMER]} />
    </>
  );
}
