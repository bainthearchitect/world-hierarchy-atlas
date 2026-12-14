import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ENTITIES, ENTITY_BY_ID } from '@/data/queries';
import { Dossier } from '@/components/Dossier';
import { PrintSheet } from '@/components/PrintSheet';

export const dynamicParams = false;
export function generateStaticParams() {
  return ENTITIES.map((e) => ({ slug: e.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = ENTITY_BY_ID[slug];
  return e ? { title: `${e.name} — printable dossier`, robots: { index: false } } : {};
}

export default async function PrintEntity({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = ENTITY_BY_ID[slug];
  if (!e) notFound();
  return (
    <PrintSheet title="Entity dossier" subtitle={e.name} reviewed={e.lastReviewed} back={{ href: `/entities/${e.id}/`, label: 'Back to the dossier' }}>
      <Dossier e={e} headingOffset={1} printMode />
    </PrintSheet>
  );
}
