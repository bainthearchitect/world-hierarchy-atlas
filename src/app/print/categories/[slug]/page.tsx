import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { CategorySlug } from '@/lib/types';
import { CATEGORIES, CATEGORY_BY_SLUG, primaryEntitiesInCategory } from '@/data/queries';
import { Dossier } from '@/components/Dossier';
import { PrintSheet } from '@/components/PrintSheet';
import { EVIDENCE_STATUS } from '@/lib/evidence';

export const dynamicParams = false;
export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = CATEGORY_BY_SLUG[slug as CategorySlug];
  return c ? { title: `${c.name} — category report`, robots: { index: false } } : {};
}

export default async function PrintCategory({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CATEGORY_BY_SLUG[slug as CategorySlug];
  if (!c) notFound();
  const list = primaryEntitiesInCategory(c.slug);
  const reviewed = list.map((e) => e.lastReviewed).sort().at(-1) ?? '';
  return (
    <PrintSheet title="Category report" subtitle={c.name} reviewed={reviewed} back={{ href: `/categories/${c.slug}/`, label: 'Back to the category' }}>
      <section className="avoid-break mb-8">
        <p className="text-muted">{c.description}</p>
        <p className="mt-2 text-sm text-muted">{c.tierRationale}</p>
        <h2 className="mt-6 text-2xl text-text">Contents</h2>
        <ol className="mt-2 list-decimal space-y-0.5 pl-6 text-sm">
          {list.map((e) => (
            <li key={e.id}>
              <a href={`#${e.id}--title`} className="text-text">
                {e.name}
              </a>{' '}
              <span className="text-faint">— {EVIDENCE_STATUS[e.evidenceStatus].label}</span>
            </li>
          ))}
        </ol>
      </section>
      {list.map((e, i) => (
        <div key={e.id} className={i ? 'break-before mt-14 border-t border-border pt-10' : 'break-before'}>
          <Dossier e={e} anchorPrefix={`${e.id}--`} headingOffset={1} printMode />
        </div>
      ))}
    </PrintSheet>
  );
}
