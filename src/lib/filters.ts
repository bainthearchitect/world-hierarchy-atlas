import type { CategorySlug, EntityType, EvidenceStatus, Period, Region, SourceMapPresence, TierId } from './types';
import type { EntitySummary } from './summaries';

export type SortKey = 'alpha' | 'chrono' | 'coverage';

export interface FilterState {
  tiers: (TierId | 'none')[];
  categories: CategorySlug[];
  statuses: EvidenceStatus[];
  regions: Region[];
  periods: Period[];
  types: EntityType[];
  presence: SourceMapPresence[];
  sort: SortKey;
}

export const EMPTY_FILTERS: FilterState = {
  tiers: [],
  categories: [],
  statuses: [],
  regions: [],
  periods: [],
  types: [],
  presence: [],
  sort: 'alpha',
};

export function activeFilterCount(f: FilterState): number {
  return f.tiers.length + f.categories.length + f.statuses.length + f.regions.length + f.periods.length + f.types.length + f.presence.length;
}

function any<T>(selected: T[], values: T[]): boolean {
  return selected.length === 0 || values.some((v) => selected.includes(v));
}

/** Applies facet filters (AND across facets, OR within a facet). */
export function filterEntities(items: EntitySummary[], f: FilterState): EntitySummary[] {
  return items.filter(
    (e) =>
      any(f.tiers, [e.tier ?? 'none']) &&
      any(f.categories, e.categories) &&
      any(f.statuses, [e.evidenceStatus]) &&
      any(f.regions, e.regions) &&
      any(f.periods, [e.period]) &&
      any(f.types, [e.entityType]) &&
      any(f.presence, [e.presence]),
  );
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

export function sortEntities(items: EntitySummary[], sort: SortKey): EntitySummary[] {
  const out = [...items];
  if (sort === 'alpha') out.sort((a, b) => collator.compare(a.name, b.name));
  else if (sort === 'chrono')
    out.sort((a, b) => {
      if (a.year === null && b.year === null) return collator.compare(a.name, b.name);
      if (a.year === null) return 1; // undated last
      if (b.year === null) return -1;
      return a.year - b.year || collator.compare(a.name, b.name);
    });
  else out.sort((a, b) => b.sourceCount - a.sourceCount || collator.compare(a.name, b.name));
  return out;
}

const KEYS: (keyof Omit<FilterState, 'sort'>)[] = ['tiers', 'categories', 'statuses', 'regions', 'periods', 'types', 'presence'];
const PARAM: Record<keyof Omit<FilterState, 'sort'>, string> = {
  tiers: 'tier',
  categories: 'category',
  statuses: 'status',
  regions: 'region',
  periods: 'period',
  types: 'type',
  presence: 'presence',
};

/** Serialises filters to URL search params so filtered views are linkable. */
export function filtersToParams(f: FilterState, q = ''): URLSearchParams {
  const p = new URLSearchParams();
  if (q.trim()) p.set('q', q.trim());
  for (const k of KEYS) if (f[k].length) p.set(PARAM[k], (f[k] as string[]).join(','));
  if (f.sort !== 'alpha') p.set('sort', f.sort);
  return p;
}

export function filtersFromParams(p: URLSearchParams, allowed: Partial<Record<keyof Omit<FilterState, 'sort'>, readonly string[]>> = {}): {
  filters: FilterState;
  q: string;
} {
  const f: FilterState = { ...EMPTY_FILTERS };
  for (const k of KEYS) {
    const raw = p.get(PARAM[k]);
    if (!raw) continue;
    const vals = raw.split(',').filter(Boolean);
    const ok = allowed[k];
    (f[k] as string[]) = ok ? vals.filter((v) => ok.includes(v)) : vals;
  }
  const sort = p.get('sort');
  if (sort === 'chrono' || sort === 'coverage') f.sort = sort;
  return { filters: f, q: p.get('q') ?? '' };
}

export function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
