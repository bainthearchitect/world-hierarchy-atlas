import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, FileJson, FileSpreadsheet, Image as ImageIcon, Layers, ScrollText } from 'lucide-react';
import { PageHeader, Section } from '@/components/PageHeader';
import { PdfLinks } from '@/components/PdfLinks';
import { CATEGORIES, primaryEntitiesInCategory } from '@/data/queries';

export const metadata: Metadata = { title: 'Print & export', description: 'Printable dossiers, category reports, the complete atlas and data downloads.' };

export default function PrintHub() {
  return (
    <>
      <PageHeader eyebrow="Print & export" title="Print and export">
        Every report includes citations, the dataset’s last-reviewed date and the attribution notice. Print views are styled for A4 paper and for saving as
        PDF.
      </PageHeader>
      <Section id="reports" title="Reports">
        <div className="grid gap-3 md:grid-cols-3">
          <Link href="/print/atlas/" className="rounded-sm border border-border bg-surface p-4 hover:border-gold" data-testid="print-atlas-link">
            <BookOpen size={20} aria-hidden="true" className="text-gold" />
            <p className="mt-2 font-display text-xl text-text">Complete atlas</p>
            <p className="mt-1 text-sm text-muted">Contents, every dossier with footnotes, an index of names, aliases and source spellings, and a full bibliography.</p>
          </Link>
          <div className="rounded-sm border border-border bg-surface p-4">
            <Layers size={20} aria-hidden="true" className="text-gold" />
            <p className="mt-2 font-display text-xl text-text">Category reports</p>
            <ul className="mt-2 space-y-1 text-sm">
              {CATEGORIES.filter((c) => primaryEntitiesInCategory(c.slug).length).map((c) => (
                <li key={c.slug}>
                  <Link className="text-muted underline hover:text-text" href={`/print/categories/${c.slug}/`}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-sm border border-border bg-surface p-4">
            <ScrollText size={20} aria-hidden="true" className="text-gold" />
            <p className="mt-2 font-display text-xl text-text">Entity dossiers</p>
            <p className="mt-1 text-sm text-muted">
              Every dossier page has a “Printable dossier” link. Find an entry in the{' '}
              <Link href="/entities/" className="underline">
                entity index
              </Link>
              .
            </p>
          </div>
        </div>
        <div className="mt-5 rounded-sm border border-border bg-surface p-4">
          <p className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted">Pre-generated PDFs</p>
          <PdfLinks />
        </div>
      </Section>
      <Section id="data" title="Data">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/data/entities.csv', Icon: FileSpreadsheet, title: 'Entities (CSV)', text: 'One row per record; citation markers stripped.' },
            { href: '/data/entities.json', Icon: FileJson, title: 'Entities (JSON)', text: 'Full records with inline citation markers, tiers and categories.' },
            { href: '/data/sources.json', Icon: FileJson, title: 'Sources (JSON)', text: 'The bibliography with source types and link-check status.' },
            { href: '/data/connections.json', Icon: FileJson, title: 'Connections (JSON)', text: 'Every drawn edge with its evidence class and sources.' },
            { href: '/data/atlas-overview.svg', Icon: ImageIcon, title: 'Overview diagram (SVG)', text: 'Original diagram of all evidenced relationships.' },
          ].map((d) => (
            <li key={d.href}>
              <a href={d.href} download className="flex h-full flex-col gap-1 rounded-sm border border-border bg-surface p-4 hover:border-gold">
                <d.Icon size={20} aria-hidden="true" className="text-gold" />
                <span className="font-display text-lg text-text">{d.title}</span>
                <span className="text-sm text-muted">{d.text}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          To export the filtered graph as SVG or PNG, use the export buttons on the{' '}
          <Link className="underline" href="/connections/">
            connections
          </Link>{' '}
          page.
        </p>
      </Section>
    </>
  );
}
