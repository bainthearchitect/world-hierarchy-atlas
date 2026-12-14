'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, CornerDownLeft } from 'lucide-react';
import type Fuse from 'fuse.js';
import { createSearcher, searchDocs, type SearchDoc, type SearchResult } from '@/lib/search';

const KIND_LABEL: Record<SearchDoc['kind'], string> = { entity: 'Entity', category: 'Category', tier: 'Tier', page: 'Page' };

let cache: Promise<SearchDoc[]> | null = null;
function loadIndex(): Promise<SearchDoc[]> {
  if (!cache)
    cache = fetch('/data/search-index.json')
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<SearchDoc[]>;
      })
      .catch((e) => {
        cache = null;
        throw e;
      });
  return cache;
}

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setTimeout(() => inputRef.current?.focus(), 0);
      loadIndex()
        .then((x) => {
          setDocs(x);
          setError(false);
        })
        .catch(() => setError(true));
    } else if (!open && d.open) d.close();
  }, [open]);

  // Keep the keyboard-selected option in view.
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, listId]);

  const fuse = useMemo<Fuse<SearchDoc> | null>(() => (docs ? createSearcher(docs) : null), [docs]);
  const results: SearchResult[] = useMemo(() => (fuse && docs ? searchDocs(fuse, docs, q, 12) : []), [fuse, docs, q]);

  const go = useCallback(
    (r: SearchResult | undefined) => {
      if (!r) return;
      onClose();
      setQ('');
      router.push(r.doc.href);
    },
    [onClose, router],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results.length) go(results[active]);
      else if (q.trim()) {
        onClose();
        router.push(`/entities/?q=${encodeURIComponent(q.trim())}`);
      }
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label="Search the atlas"
      className="m-0 mx-auto mt-[10vh] max-h-[80vh] w-[min(42rem,calc(100vw-2rem))] max-w-none overflow-y-auto rounded-sm border border-border-strong bg-surface p-0 text-text shadow-2xl backdrop:bg-black/70"
    >
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-surface px-4">
        <Search size={18} aria-hidden="true" className="text-muted" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
          aria-autocomplete="list"
          aria-label="Search names, aliases, source spellings, descriptions and categories"
          placeholder="Search names, aliases, source spellings…"
          className="h-14 w-full bg-transparent text-base text-text placeholder:text-faint focus:outline-none"
          data-testid="search-input"
        />
        <kbd className="rounded-sm border border-border px-1.5 font-mono text-xs text-faint">Esc</kbd>
      </div>
      <div>
        {error ? (
          <p className="p-4 text-sm text-ev-disputed">The search index could not be loaded. Use the entity list instead.</p>
        ) : !docs ? (
          <p className="p-4 text-sm text-muted">Loading index…</p>
        ) : q.trim() === '' ? (
          <p className="p-4 text-sm text-muted">
            Type to search {docs.filter((d) => d.kind === 'entity').length} records. Use <kbd className="font-mono">↑</kbd> <kbd className="font-mono">↓</kbd> to move and{' '}
            <kbd className="font-mono">Enter</kbd> to open.
          </p>
        ) : results.length === 0 ? (
          <div className="p-4 text-sm text-muted" role="status">
            <p>No matches for “{q}”.</p>
            <p className="mt-1">
              The atlas only includes researched records. If this is a label from the source map, it may not have been imported yet. See{' '}
              <a className="underline" href="/review/">
                coverage and review
              </a>
              .
            </p>
          </div>
        ) : (
          <ul id={listId} role="listbox" aria-label="Search results" className="py-1">
            {results.map((r, i) => (
              <li
                key={`${r.doc.kind}:${r.doc.id}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                // mousemove, not mouseenter: results appearing under a resting pointer must not steal the keyboard selection.
                onMouseMove={() => active !== i && setActive(i)}
                onClick={() => go(r)}
                className={`flex scroll-mt-16 cursor-pointer items-start gap-3 px-4 py-2.5 ${i === active ? 'bg-surface-2' : ''}`}
              >
                <span className="mt-0.5 w-16 shrink-0 font-mono text-[0.7rem] uppercase tracking-wider text-faint">{KIND_LABEL[r.doc.kind]}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-text">{r.doc.title}</span>
                  {r.doc.aliases.length ? <span className="block truncate text-xs text-muted">Also: {r.doc.aliases.slice(0, 4).join(' · ')}</span> : null}
                  {r.doc.description ? <span className="line-clamp-1 text-xs text-faint">{r.doc.description}</span> : null}
                </span>
                {r.doc.status ? <span className="mt-0.5 shrink-0 text-xs text-muted">{r.doc.status}</span> : null}
                {i === active ? <CornerDownLeft size={14} aria-hidden="true" className="mt-1 shrink-0 text-faint" /> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
