import type { Metadata } from 'next';
import { PageHeader } from '@/components/PageHeader';
import { EntityExplorer } from '@/components/EntityExplorer';
import { CATEGORIES, ENTITIES, SUMMARIES, TIERS } from '@/data/queries';
import { entityTypeLabel, PERIOD_LABEL } from '@/components/Dossier';
import { ButtonLink } from '@/components/ButtonLink';
import { Download } from 'lucide-react';

export const metadata: Metadata = { title: 'Entities', description: 'Search and filter every record in the atlas.' };

export default function EntitiesPage() {
  const types = [...new Set(ENTITIES.map((e) => e.entityType))].sort().map((t) => ({ value: t, label: entityTypeLabel(t) }));
  const periodOrder = Object.keys(PERIOD_LABEL) as (keyof typeof PERIOD_LABEL)[];
  const periods = periodOrder.filter((p) => ENTITIES.some((e) => e.period === p)).map((p) => ({ value: p, label: PERIOD_LABEL[p] }));
  const regions = [...new Set(ENTITIES.flatMap((e) => e.regions))].sort().map((r) => ({ value: r, label: r }));
  return (
    <>
      <PageHeader
        eyebrow="Index"
        title="Entities"
        actions={
          <>
            <ButtonLink href="/data/entities.csv" download>
              <Download size={15} aria-hidden="true" /> CSV
            </ButtonLink>
            <ButtonLink href="/data/entities.json" download>
              <Download size={15} aria-hidden="true" /> JSON
            </ButtonLink>
          </>
        }
      >
        Every record in the atlas, with its evidence status and its tier on the source map. Search covers names, aliases, source-map spellings,
        descriptions and category labels. The URL keeps your filters, so a filtered view can be shared as a link.
      </PageHeader>
      <EntityExplorer entities={SUMMARIES} tiers={TIERS} categories={CATEGORIES} facetLabels={{ types, periods, regions }} />
    </>
  );
}
