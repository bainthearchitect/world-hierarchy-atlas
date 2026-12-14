import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Printer, Network } from 'lucide-react';
import { CATEGORY_BY_SLUG, ENTITIES, ENTITY_BY_ID } from '@/data/queries';
import { Dossier } from '@/components/Dossier';
import { ReportForm } from '@/components/ReportForm';
import { stripCitations } from '@/lib/citations';
import { ButtonLink } from '@/components/ButtonLink';

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITIES.map((e) => ({ slug: e.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = ENTITY_BY_ID[slug];
  if (!e) return {};
  return { title: e.name, description: stripCitations(e.shortDescription) };
}

export default async function EntityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = ENTITY_BY_ID[slug];
  if (!e) notFound();
  const toc = [
    ['summary', 'Summary'],
    ['facts', 'Verified facts'],
    ['background', 'Historical background'],
    ['purpose', 'Purpose and activities'],
    ['connections', 'Evidenced connections'],
    ['claimed', 'Claimed only'],
    ['timeline', 'Timeline'],
    ['sources', 'Sources'],
    ...(e.editorialTodos.length ? [['todos', 'Editorial TODOs']] : []),
  ];
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-8 pb-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="min-w-0">
        <nav aria-label="Breadcrumb" className="no-print mb-5 text-sm text-muted">
          <ol className="flex flex-wrap gap-1.5">
            <li>
              <Link href="/entities/" className="hover:text-text">
                Entities
              </Link>{' '}
              /
            </li>
            <li>
              <Link href={`/categories/${e.categories[0]}/`} className="hover:text-text">
                {CATEGORY_BY_SLUG[e.categories[0]].short}
              </Link>{' '}
              /
            </li>
            <li aria-current="page" className="text-text">
              {e.name}
            </li>
          </ol>
        </nav>
        <Dossier e={e} />
        <section className="no-print mt-12" aria-labelledby="report-title">
          <h2 id="report-title" className="mb-3 text-2xl text-text">
            Report an error or suggest a source
          </h2>
          <ReportForm entityId={e.id} entityName={e.name} />
        </section>
      </div>
      <aside className="no-print">
        <div className="sticky top-20 space-y-5">
          <nav aria-label="On this page" className="text-sm">
            <p className="mb-2 font-mono text-xs uppercase tracking-wider text-faint">On this page</p>
            <ul className="space-y-1.5 border-l border-border pl-3">
              {toc.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-muted hover:text-text">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-2">
            <ButtonLink href={`/print/entities/${e.id}/`}>
              <Printer size={15} aria-hidden="true" /> Printable dossier
            </ButtonLink>
            <ButtonLink href={`/connections/?focus=${e.id}`}>
              <Network size={15} aria-hidden="true" /> Show in graph
            </ButtonLink>
          </div>
        </div>
      </aside>
    </div>
  );
}
