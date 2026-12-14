import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { TierBadge } from '@/components/Badges';
import { CATEGORIES, ENTITIES } from '@/data/queries';

export const metadata: Metadata = { title: 'Category bands', description: 'The atlas’s editorial category bands and how they relate to the source map’s tiers.' };

export default function CategoriesPage() {
  return (
    <>
      <PageHeader eyebrow="Index" title="Category bands">
        The atlas groups records into editorial bands by subject. Bands are separate from the source map’s tiers. A band is tied to a tier only where
        the tier’s own title names its subject; otherwise placement waits for verification against the poster.
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <ul className="divide-y divide-border rounded-sm border border-border bg-surface">
          {CATEGORIES.map((c) => {
            const n = ENTITIES.filter((e) => e.categories.includes(c.slug)).length;
            return (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}/`} className="grid gap-2 px-4 py-4 hover:bg-surface-2 sm:grid-cols-[2rem_1fr_auto] sm:items-start">
                  <Icon name={c.icon} size={20} className="mt-1 text-gold" />
                  <span>
                    <span className="block font-display text-2xl text-text">{c.name}</span>
                    <span className="mt-1 block text-sm text-muted">{c.description}</span>
                  </span>
                  <span className="flex flex-col items-start gap-1.5 sm:items-end">
                    <TierBadge tier={c.tierByDefinition} basis={c.tierByDefinition ? 'tier-definition' : 'pending'} />
                    <span className="text-xs text-faint">{n} records</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
