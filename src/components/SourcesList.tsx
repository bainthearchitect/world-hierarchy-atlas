'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { Source, SourceType } from '@/lib/types';
import { SourceCitation, SOURCE_TYPE_LABEL } from './SourceCitation';

export function SourcesList({ sources, citedBy }: { sources: Source[]; citedBy: Record<string, { id: string; name: string }[]> }) {
  const [q, setQ] = useState('');
  const [type, setType] = useState<SourceType | ''>('');
  const types = useMemo(() => [...new Set(sources.map((s) => s.type))], [sources]);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return sources
      .filter((s) => (!type || s.type === type) && (!n || `${s.title} ${s.author} ${s.publisher ?? ''} ${s.notes ?? ''}`.toLowerCase().includes(n)))
      .sort((a, b) => a.author.localeCompare(b.author) || a.title.localeCompare(b.title));
  }, [sources, q, type]);
  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search sources</span>
          <Search size={16} aria-hidden="true" className="absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles, authors, publishers" className="w-full rounded-sm border border-border bg-surface py-2.5 pr-3 pl-9 text-text placeholder:text-faint" />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          Type
          <select value={type} onChange={(e) => setType(e.target.value as SourceType | '')} className="rounded-sm border border-border bg-surface px-2 py-2 text-text">
            <option value="">All types</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {SOURCE_TYPE_LABEL[t].replace(/ \(.*\)$/, '')}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mb-3 text-sm text-muted" aria-live="polite">
        {list.length} of {sources.length} sources
      </p>
      {list.length === 0 ? (
        <p className="rounded-sm border border-dashed border-border-strong p-6 text-muted" role="status">
          No sources match.
        </p>
      ) : (
        <ol className="space-y-3">
          {list.map((s) => (
            <li key={s.id} id={`src-${s.id}`} className="rounded-sm border border-border bg-surface p-4 text-sm">
              <SourceCitation source={s} />
              {citedBy[s.id]?.length ? (
                <p className="mt-2 text-xs text-faint">
                  Cited by:{' '}
                  {citedBy[s.id].map((e, i) => (
                    <span key={e.id}>
                      {i ? ', ' : ''}
                      <Link className="underline hover:text-text" href={`/entities/${e.id}/`}>
                        {e.name}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : (
                <p className="mt-2 text-xs text-faint">Cited on the methodology, about or tier pages.</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
