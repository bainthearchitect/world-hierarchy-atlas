'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { Category, CategorySlug, Source } from '@/lib/types';
import { groupByEra, type TimelineItem } from '@/lib/timeline';
import { EvidenceBadge } from './Badges';

export function TimelineView({ items, categories, sources }: { items: TimelineItem[]; categories: Category[]; sources: Record<string, Pick<Source, 'title' | 'author' | 'date'>> }) {
  const [kinds, setKinds] = useState<('documented' | 'claimed')[]>(['documented', 'claimed']);
  const [cat, setCat] = useState<CategorySlug | ''>('');
  const filtered = useMemo(() => items.filter((i) => kinds.includes(i.kind) && (!cat || i.categories.includes(cat))), [items, kinds, cat]);
  const groups = groupByEra(filtered);
  const toggle = (k: 'documented' | 'claimed') => setKinds((ks) => (ks.includes(k) ? ks.filter((x) => x !== k) : [...ks, k]));
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-sm border border-border bg-surface p-4 text-sm">
        <fieldset className="flex flex-wrap gap-4">
          <legend className="sr-only">Kind of date</legend>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={kinds.includes('documented')} onChange={() => toggle('documented')} className="accent-[var(--gold)]" data-testid="tl-documented" />
            Documented dates
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={kinds.includes('claimed')} onChange={() => toggle('claimed')} className="accent-[var(--gold)]" data-testid="tl-claimed" />
            <span>
              Dates <em>claimed</em> by contested sources
            </span>
          </label>
        </fieldset>
        <label className="flex items-center gap-2">
          Category
          <select value={cat} onChange={(e) => setCat(e.target.value as CategorySlug | '')} className="rounded-sm border border-border bg-bg px-2 py-1.5 text-text">
            <option value="">All bands</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.short}
              </option>
            ))}
          </select>
        </label>
        <p className="ml-auto text-muted" aria-live="polite">
          {filtered.length} events
        </p>
      </div>
      {groups.length === 0 ? (
        <p className="rounded-sm border border-dashed border-border-strong p-6 text-muted" role="status">
          No events match these filters.
        </p>
      ) : (
        groups.map(({ era, items: list }) => (
          <section key={era.id} aria-labelledby={`era-${era.id}`} className="mb-10">
            <h2 id={`era-${era.id}`} className="sticky top-14 z-10 mb-4 border-b border-border bg-bg/95 py-2 text-2xl text-gold">
              {era.label}
            </h2>
            <ol className="relative space-y-4 border-l border-border-strong pl-6">
              {list.map((i) => (
                <li key={i.key} className="relative" data-kind={i.kind}>
                  <span
                    aria-hidden="true"
                    className={`absolute top-2 -left-[1.95rem] h-3 w-3 rounded-full border-2 ${i.kind === 'claimed' ? 'border-dashed border-ev-unverified bg-bg' : 'border-ev-documented bg-ev-documented/40'}`}
                  />
                  <p className="font-mono text-sm text-gold">{i.display}</p>
                  <p className="text-text">
                    {i.kind === 'claimed' ? <strong className="mr-1 text-ev-unverified">Claimed, not documented:</strong> : null}
                    {i.label}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                    <Link href={`/entities/${i.entityId}/`} className="underline hover:text-text">
                      {i.entityName}
                    </Link>
                    <EvidenceBadge status={i.entityStatus} />
                    <span className="text-xs text-faint">
                      Source{i.sources.length > 1 ? 's' : ''}: {i.sources.map((id) => (sources[id] ? `${sources[id].author} (${sources[id].date})` : id)).join('; ')}
                    </span>
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </div>
  );
}
