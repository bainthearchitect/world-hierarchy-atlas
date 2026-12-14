import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Printer } from 'lucide-react';
import type { CategorySlug } from '@/lib/types';
import { PageHeader, Section } from '@/components/PageHeader';
import { EntityCard } from '@/components/EntityCard';
import { TierBadge, statusClass } from '@/components/Badges';
import { ButtonLink } from '@/components/ButtonLink';
import { CATEGORIES, CATEGORY_BY_SLUG, entitiesInCategory } from '@/data/queries';
import { toSummary } from '@/lib/summaries';
import { EVIDENCE_STATUS, EVIDENCE_STATUS_ORDER } from '@/lib/evidence';

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = CATEGORY_BY_SLUG[slug as CategorySlug];
  return c ? { title: c.name, description: c.description } : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CATEGORY_BY_SLUG[slug as CategorySlug];
  if (!c) notFound();
  const list = entitiesInCategory(c.slug);
  const primary = list.filter((e) => e.categories[0] === c.slug);
  const secondary = list.filter((e) => e.categories[0] !== c.slug);
  const groups = EVIDENCE_STATUS_ORDER.map((s) => ({ s, items: primary.filter((e) => e.evidenceStatus === s) })).filter((g) => g.items.length);
  return (
    <>
      <PageHeader
        eyebrow="Category band"
        title={c.name}
        actions={
          <ButtonLink href={`/print/categories/${c.slug}/`}>
            <Printer size={15} aria-hidden="true" /> Category report
          </ButtonLink>
        }
      >
        <p>{c.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <TierBadge tier={c.tierByDefinition} basis={c.tierByDefinition ? 'tier-definition' : 'pending'} />
          <span className="text-muted">{c.tierRationale}</span>
        </div>
      </PageHeader>
      {groups.map((g) => (
        <Section key={g.s} id={`status-${g.s}`} title={<span className={statusClass(EVIDENCE_STATUS[g.s].token)}>{EVIDENCE_STATUS[g.s].label}</span>}>
          <p className="-mt-3 mb-4 text-sm text-muted">{EVIDENCE_STATUS[g.s].description}</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((e) => (
              <li key={e.id}>
                <EntityCard e={toSummary(e)} />
              </li>
            ))}
          </ul>
        </Section>
      ))}
      {secondary.length ? (
        <Section id="also" title="Also relevant to this band">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {secondary.map((e) => (
              <li key={e.id}>
                <EntityCard e={toSummary(e)} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
