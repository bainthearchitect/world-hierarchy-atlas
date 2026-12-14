import type { ReactNode } from 'react';
import Link from 'next/link';
import { PrintButton } from './PrintControls';
import { ATTRIBUTION, DISCLAIMER } from '@/data/exports';
import { formatDate } from '@/lib/format';

/** Light, paper-like wrapper for printable reports. Includes attribution and review date on every report. */
export function PrintSheet({ title, subtitle, reviewed, children, back }: { title: string; subtitle?: string; reviewed: string; children: ReactNode; back: { href: string; label: string } }) {
  return (
    <div className="paper min-h-screen">
      <div className="no-print border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm sm:px-6">
          <Link href={back.href} className="text-muted underline hover:text-text">
            ← {back.label}
          </Link>
          <PrintButton />
        </div>
      </div>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6" data-testid="print-sheet">
        <header className="mb-8 border-b-2 border-gold pb-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">World Hierarchy Atlas</p>
          <h1 className="mt-1 text-4xl text-text">{title}</h1>
          {subtitle ? <p className="mt-2 text-muted">{subtitle}</p> : null}
          <p className="mt-3 text-xs text-faint">
            Last reviewed {formatDate(reviewed)} · {ATTRIBUTION}
          </p>
          <p className="mt-1 text-xs text-faint">{DISCLAIMER}</p>
        </header>
        {children}
      </div>
    </div>
  );
}
