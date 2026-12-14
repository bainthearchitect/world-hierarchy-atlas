'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw, X } from 'lucide-react';
import type { Category, Tier } from '@/lib/types';
import type { EntitySummary } from '@/lib/summaries';
import {
  EMPTY_FILTERS,
  activeFilterCount,
  filterEntities,
  filtersFromParams,
  filtersToParams,
  sortEntities,
  toggleValue,
  type FilterState,
  type SortKey,
} from '@/lib/filters';
import { createSearcher, searchDocs, type SearchDoc } from '@/lib/search';
import { EVIDENCE_STATUS, EVIDENCE_STATUS_ORDER, PRESENCE_META } from '@/lib/evidence';
import { loadPrefs, savePrefs } from '@/lib/prefs';
import { useIsClient } from '@/lib/use-client';
import { EntityCard } from './EntityCard';

export interface FacetOption {
  value: string;
  label: string;
}

type FacetKey = keyof Omit<FilterState, 'sort'>;

type ExplorerProps = {
  entities: EntitySummary[];
  tiers: Tier[];
  categories: Category[];
  facetLabels: { types: FacetOption[]; periods: FacetOption[]; regions: FacetOption[] };
};

export function EntityExplorer(props: ExplorerProps) {
  const client = useIsClient();
  return <Explorer key={client ? 'client' : 'server'} client={client} {...props} />;
}

function Explorer({ entities, tiers, categories, facetLabels, client }: ExplorerProps & { client: boolean }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const facets: { key: FacetKey; legend: string; options: FacetOption[] }[] = useMemo(
    () => [
      { key: 'statuses', legend: 'Evidence status', options: EVIDENCE_STATUS_ORDER.map((s) => ({ value: s, label: EVIDENCE_STATUS[s].label })) },
      {
        key: 'tiers',
        legend: 'Source-map tier',
        options: [...[...tiers].sort((a, b) => b.order - a.order).map((t) => ({ value: t.id, label: t.sourceLabel })), { value: 'none', label: 'Not yet placed' }],
      },
      { key: 'categories', legend: 'Category band', options: categories.map((c) => ({ value: c.slug, label: c.short })) },
      { key: 'presence', legend: 'Source-map presence', options: (Object.keys(PRESENCE_META) as (keyof typeof PRESENCE_META)[]).map((p) => ({ value: p, label: PRESENCE_META[p].label })) },
      { key: 'types', legend: 'Entity type', options: facetLabels.types },
      { key: 'regions', legend: 'Geography', options: facetLabels.regions },
      { key: 'periods', legend: 'Period', options: facetLabels.periods },
    ],
    [tiers, categories, facetLabels],
  );

  // Initial state from the URL, then the stored sort preference (client only).
  const [initial] = useState(() => {
    if (!client) return { filters: EMPTY_FILTERS, q: '' };
    const params = new URLSearchParams(window.location.search);
    const allowed = Object.fromEntries(facets.map((x) => [x.key, x.options.map((o) => o.value)]));
    const parsed = filtersFromParams(params, allowed);
    if (!params.get('sort')) parsed.filters.sort = loadPrefs().entitySort;
    return parsed;
  });
  const [q, setQ] = useState(initial.q);
  const [f, setF] = useState<FilterState>(initial.filters);

  // Keep the URL in step with the filters so a filtered view can be shared.
  useEffect(() => {
    if (!client) return;
    const qs = filtersToParams(f, q).toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [f, q, client]);

  const docs: SearchDoc[] = useMemo(() => {
    const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
    const tierName = Object.fromEntries(tiers.map((t) => [t.id, t.sourceLabel]));
    return entities.map((e) => ({
      kind: 'entity' as const,
      id: e.id,
      href: `/entities/${e.id}/`,
      title: e.name,
      aliases: [...(e.sourceSpelling ? [e.sourceSpelling] : []), ...(e.canonicalName ? [e.canonicalName] : []), ...e.aliases],
      description: e.shortDescription,
      labels: [...e.categories.map((c) => catName[c]), ...(e.tier ? [tierName[e.tier]] : [])],
    }));
  }, [entities, categories, tiers]);
  const fuse = useMemo(() => createSearcher(docs), [docs]);

  const results = useMemo(() => {
    const filtered = filterEntities(entities, f);
    if (!q.trim()) return sortEntities(filtered, f.sort);
    const allowed = new Set(filtered.map((e) => e.id));
    const byId = new Map(filtered.map((e) => [e.id, e]));
    return searchDocs(fuse, docs, q, 500)
      .filter((r) => allowed.has(r.doc.id))
      .map((r) => byId.get(r.doc.id)!);
  }, [entities, f, q, fuse, docs]);

  const count = activeFilterCount(f);
  const setSort = (s: SortKey) => {
    setF((x) => ({ ...x, sort: s }));
    savePrefs({ entitySort: s });
  };
  const reset = () => {
    setF({ ...EMPTY_FILTERS, sort: f.sort });
    setQ('');
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>('h3 a') ?? []);
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (i === -1) return;
    e.preventDefault();
    links[Math.max(0, Math.min(links.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus();
  };

  const filtersPanel = (
    <div className="space-y-5">
      {facets.map((facet) => (
        <fieldset key={facet.key}>
          <legend className="mb-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted">{facet.legend}</legend>
          <ul className="space-y-1">
            {facet.options.map((o) => {
              const checked = (f[facet.key] as string[]).includes(o.value);
              return (
                <li key={o.value}>
                  <label className="flex cursor-pointer items-start gap-2 text-sm text-text">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => setF((x) => ({ ...x, [facet.key]: toggleValue(x[facet.key] as string[], o.value) }))}
                      className="mt-1 accent-[var(--gold)]"
                      data-testid={`filter-${facet.key}-${o.value}`}
                    />
                    <span>{o.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );

  // One filter panel in the DOM. Small screens: search, then a "Filters" toggle, then results.
  // Wide screens: filters in a sticky sidebar spanning both rows.
  return (
    <div
      className="mx-auto grid max-w-7xl gap-x-8 px-4 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]"
      data-hydrating={client ? undefined : ''}
    >
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center lg:col-start-2 lg:row-start-1">
        <label className="relative flex-1">
          <span className="sr-only">Search records</span>
          <Search size={16} aria-hidden="true" className="absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search names, aliases, source spellings, descriptions, categories"
            className="w-full rounded-sm border border-border bg-surface py-2.5 pr-3 pl-9 text-base text-text placeholder:text-faint"
            data-testid="explorer-search"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          Sort
          <select
            value={f.sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-sm border border-border bg-surface px-2 py-2 text-text"
            data-testid="explorer-sort"
            disabled={!!q.trim()}
            title={q.trim() ? 'Results are ordered by relevance while searching' : undefined}
          >
            <option value="alpha">Alphabetical</option>
            <option value="chrono">Chronological (earliest documented date)</option>
            <option value="coverage">Source coverage (most sources)</option>
          </select>
        </label>
      </div>

      <aside aria-label="Filters" className="mt-3 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0">
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          aria-controls="entity-filter-panel"
          className="flex w-full items-center gap-2 rounded-sm border border-border bg-surface px-4 py-3 text-left text-sm text-text lg:hidden"
          data-testid="filters-toggle"
        >
          <SlidersHorizontal size={15} aria-hidden="true" /> Filters{count ? ` (${count} active)` : ''}
        </button>
        <div
          id="entity-filter-panel"
          className={`${filtersOpen ? 'block' : 'hidden'} rounded-sm border border-t-0 border-border bg-surface p-4 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:pr-2 lg:pb-6`}
        >
          {filtersPanel}
        </div>
      </aside>

      <div className="min-w-0 lg:col-start-2 lg:row-start-2">
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm" aria-live="polite">
          <p className="text-muted" data-testid="result-count">
            {results.length} of {entities.length} records
          </p>
          {count || q ? (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-muted hover:text-text">
              <RotateCcw size={14} aria-hidden="true" /> Clear all
            </button>
          ) : null}
        </div>
        {count ? (
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Active filters">
            {facets.flatMap((facet) =>
              (f[facet.key] as string[]).map((v) => (
                <li key={`${facet.key}-${v}`}>
                  <button
                    type="button"
                    onClick={() => setF((x) => ({ ...x, [facet.key]: toggleValue(x[facet.key] as string[], v) }))}
                    className="inline-flex items-center gap-1 rounded-sm border border-gold/60 px-2 py-0.5 text-xs text-gold hover:bg-surface-2"
                    aria-label={`Remove filter ${facet.legend}: ${facet.options.find((o) => o.value === v)?.label ?? v}`}
                  >
                    {facet.options.find((o) => o.value === v)?.label ?? v} <X size={12} aria-hidden="true" />
                  </button>
                </li>
              )),
            )}
          </ul>
        ) : null}

        {results.length === 0 ? (
          <div className="mt-6 rounded-sm border border-dashed border-border-strong p-8 text-center" role="status" data-testid="empty-state">
            <p className="font-display text-2xl text-text">No records match</p>
            <p className="mx-auto mt-2 max-w-md text-muted">
              Try fewer filters or a different spelling. Labels from the poster that have not been imported yet will not appear. The coverage dashboard
              lists what is still missing.
            </p>
            <button type="button" onClick={reset} className="mt-4 rounded-sm border border-border-strong px-3 py-1.5 text-sm text-text hover:border-gold">
              Clear search and filters
            </button>
          </div>
        ) : (
          <ul ref={listRef} onKeyDown={onListKey} className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" data-testid="results">
            {results.map((e) => (
              <li key={e.id}>
                <EntityCard e={e} />
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-faint">Tip: press ↑ and ↓ to move between results once one is focused.</p>
      </div>
    </div>
  );
}
