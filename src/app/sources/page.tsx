import type { Metadata } from 'next';
import { PageHeader, Section } from '@/components/PageHeader';
import { SourcesList } from '@/components/SourcesList';
import { SOURCES, citingEntities } from '@/data/queries';
import { SOURCE_TYPE_LABEL } from '@/components/SourceCitation';
import { ButtonLink } from '@/components/ButtonLink';
import { Download } from 'lucide-react';

export const metadata: Metadata = { title: 'Sources', description: 'Bibliography of every source cited in the atlas, with source types and link-check status.' };

export default function SourcesPage() {
  const citedBy = Object.fromEntries(SOURCES.map((s) => [s.id, citingEntities(s.id).map((e) => ({ id: e.id, name: e.name }))]));
  const counts = Object.entries(
    SOURCES.reduce<Record<string, number>>((acc, s) => {
      acc[s.type] = (acc[s.type] ?? 0) + 1;
      return acc;
    }, {}),
  );
  const unchecked = SOURCES.filter((s) => s.url && !s.accessed).length;
  return (
    <>
      <PageHeader
        eyebrow="Bibliography"
        title="Sources"
        actions={
          <ButtonLink href="/data/sources.json" download>
            <Download size={15} aria-hidden="true" /> JSON
          </ButtonLink>
        }
      >
        Every work the atlas cites. Works by the mapmaker and by authors who promote the contested claims are cited only as evidence of what those
        authors claim, never as evidence that the claims are true.
      </PageHeader>
      <Section>
        <div className="mb-6 grid gap-4 md:grid-cols-[1fr_1.4fr]">
          <dl className="grid grid-cols-2 gap-2 text-sm">
            {counts.map(([t, n]) => (
              <div key={t} className="rounded-sm border border-border bg-surface px-3 py-2">
                <dt className="text-muted">{SOURCE_TYPE_LABEL[t as keyof typeof SOURCE_TYPE_LABEL].replace(/ \(.*\)$/, '')}</dt>
                <dd className="font-display text-2xl text-text">{n}</dd>
              </div>
            ))}
          </dl>
          <div className="rounded-sm border border-ev-unverified/50 bg-surface p-4 text-sm text-muted">
            <p className="font-semibold text-text">Link status</p>
            <p className="mt-1">
              {unchecked} of {SOURCES.filter((s) => s.url).length} source URLs have not yet been opened and checked by an editor. The network this atlas was built
              on could not reach most external sites, so no access dates have been recorded. Run <code className="font-mono text-text">npm run check:links</code>{' '}
              from an unrestricted network to produce a link report, then record access dates after checking each source by hand.
            </p>
          </div>
        </div>
        <SourcesList sources={SOURCES} citedBy={citedBy} />
      </Section>
    </>
  );
}
