import { describe, expect, it } from 'vitest';
import { SUMMARIES } from '@/data/queries';
import { EMPTY_FILTERS, activeFilterCount, filterEntities, filtersFromParams, filtersToParams, sortEntities, toggleValue, type FilterState } from '@/lib/filters';

const f = (patch: Partial<FilterState>): FilterState => ({ ...EMPTY_FILTERS, ...patch });

describe('facet filters', () => {
  it('returns everything when no filter is active', () => {
    expect(filterEntities(SUMMARIES, EMPTY_FILTERS)).toHaveLength(SUMMARIES.length);
    expect(activeFilterCount(EMPTY_FILTERS)).toBe(0);
  });

  it('filters by evidence status', () => {
    const out = filterEntities(SUMMARIES, f({ statuses: ['unresolved'] }));
    expect(out.length).toBeGreaterThanOrEqual(10);
    expect(out.every((e) => e.evidenceStatus === 'unresolved')).toBe(true);
  });

  it('ORs values within a facet and ANDs across facets', () => {
    const either = filterEntities(SUMMARIES, f({ statuses: ['disputed', 'unverified'] }));
    expect(either.every((e) => ['disputed', 'unverified'].includes(e.evidenceStatus))).toBe(true);
    const both = filterEntities(SUMMARIES, f({ statuses: ['documented'], categories: ['finance-central-banking'] }));
    expect(both.length).toBeGreaterThan(0);
    expect(both.every((e) => e.evidenceStatus === 'documented' && e.categories.includes('finance-central-banking'))).toBe(true);
  });

  it('supports the "not yet placed" tier bucket', () => {
    const out = filterEntities(SUMMARIES, f({ tiers: ['none'] }));
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((e) => e.tier === null)).toBe(true);
  });

  it('filters by geography, period, type and source-map presence', () => {
    expect(filterEntities(SUMMARIES, f({ regions: ['Middle East'] })).every((e) => e.regions.includes('Middle East'))).toBe(true);
    expect(filterEntities(SUMMARIES, f({ periods: ['medieval'] })).every((e) => e.period === 'medieval')).toBe(true);
    expect(filterEntities(SUMMARIES, f({ types: ['degree'] }))).toHaveLength(30);
    expect(filterEntities(SUMMARIES, f({ presence: ['brief-confirmed'] })).map((e) => e.id)).toContain('grand-zion');
  });

  it('produces an empty result when facets exclude each other', () => {
    expect(filterEntities(SUMMARIES, f({ types: ['degree'], statuses: ['unresolved'] }))).toEqual([]);
  });

  it('toggles values', () => {
    expect(toggleValue(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleValue(['a', 'b'], 'a')).toEqual(['b']);
  });
});

describe('sorting', () => {
  it('sorts alphabetically with numeric awareness', () => {
    const names = sortEntities(SUMMARIES, 'alpha').map((e) => e.name);
    expect(names.indexOf('9° Elu of the Nine')).toBeLessThan(names.indexOf('10° Elu of the Fifteen'));
  });

  it('sorts chronologically with undated records last', () => {
    const out = sortEntities(SUMMARIES, 'chrono');
    const years = out.map((e) => e.year);
    const firstNull = years.indexOf(null);
    const dated = years.slice(0, firstNull === -1 ? undefined : firstNull) as number[];
    expect(dated).toEqual([...dated].sort((a, b) => a - b));
    if (firstNull !== -1) expect(years.slice(firstNull).every((y) => y === null)).toBe(true);
  });

  it('sorts by source coverage, most sources first', () => {
    const counts = sortEntities(SUMMARIES, 'coverage').map((e) => e.sourceCount);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });
});

describe('URL round-trip', () => {
  it('serialises and parses filters', () => {
    const state = f({ statuses: ['documented', 'disputed'], tiers: ['silver'], sort: 'coverage' });
    const p = filtersToParams(state, ' bank ');
    expect(p.toString()).toBe('q=bank&tier=silver&status=documented%2Cdisputed&sort=coverage');
    const back = filtersFromParams(p);
    expect(back.q).toBe('bank');
    expect(back.filters).toEqual(state);
  });

  it('drops values that are not allowed', () => {
    const { filters } = filtersFromParams(new URLSearchParams('status=documented,hacked&sort=evil'), { statuses: ['documented'] });
    expect(filters.statuses).toEqual(['documented']);
    expect(filters.sort).toBe('alpha');
  });
});
