import type { Metadata } from 'next';
import { PageHeader } from '@/components/PageHeader';
import { TimelineView } from '@/components/TimelineView';
import { CATEGORIES, ENTITIES, SOURCE_BY_ID } from '@/data/queries';
import { collectTimeline } from '@/lib/timeline';

export const metadata: Metadata = { title: 'Timeline', description: 'Documented dates for the records in the atlas, kept apart from dates that contested sources assert.' };

export default function TimelinePage() {
  const items = collectTimeline(ENTITIES);
  const ids = new Set(items.flatMap((i) => i.sources));
  const sources = Object.fromEntries([...ids].map((id) => [id, { title: SOURCE_BY_ID[id].title, author: SOURCE_BY_ID[id].author, date: SOURCE_BY_ID[id].date }]));
  return (
    <>
      <PageHeader eyebrow="Chronology" title="Timeline">
        Every dated event in the atlas, with its source. Dates that only contested sources assert, such as legendary founding dates, are marked as claimed
        and can be hidden.
      </PageHeader>
      <TimelineView items={items} categories={CATEGORIES} sources={sources} />
    </>
  );
}
