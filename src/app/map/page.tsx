import type { Metadata } from 'next';
import { PageHeader } from '@/components/PageHeader';
import { PyramidExplorer } from '@/components/PyramidExplorer';
import { CATEGORIES, SUMMARIES, TIERS } from '@/data/queries';

export const metadata: Metadata = {
  title: 'Pyramid map',
  description: 'Browse the source map’s five tiers and the atlas’s category bands, in source-map or evidence view.',
};

export default function MapPage() {
  return (
    <>
      <PageHeader eyebrow="Interactive map" title="The pyramid, tier by tier">
        An original diagram of the five tiers named by the source map. Select a tier to see the records placed in it, then narrow by category band. The
        vertical order is the mapmaker’s claim and does not mean that higher tiers direct lower ones.
      </PageHeader>
      <PyramidExplorer tiers={TIERS} categories={CATEGORIES} entities={SUMMARIES} />
    </>
  );
}
