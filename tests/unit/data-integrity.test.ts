import { describe, expect, it } from 'vitest';
import { ENTITIES } from '@/data/atlas';
import { SOURCES } from '@/data/sources';
import { CATEGORIES } from '@/data/categories';
import { PAGE_CITED_SOURCE_IDS } from '@/data/page-citations';
import { isWellFormedUrl, validateAtlas } from '@/lib/validate';
import { defineEntity, link } from '@/data/define';

describe('dataset', () => {
  const issues = validateAtlas(ENTITIES, SOURCES, CATEGORIES, PAGE_CITED_SOURCE_IDS);

  it('passes validation with no errors', () => {
    expect(issues.filter((i) => i.level === 'error')).toEqual([]);
  });

  it('populates every category band', () => {
    for (const c of CATEGORIES) expect(ENTITIES.some((e) => e.categories.includes(c.slug)), c.slug).toBe(true);
  });

  it('covers every Scottish Rite degree from 4° to 33°', () => {
    for (let d = 4; d <= 33; d++) expect(ENTITIES.some((e) => e.id === `scottish-rite-${d}`), String(d)).toBe(true);
  });

  it('has no duplicate source URLs', () => {
    const urls = SOURCES.filter((s) => s.url).map((s) => s.url);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('never records an access date it did not verify', () => {
    for (const s of SOURCES) expect(s.accessed === null || /^\d{4}-\d{2}-\d{2}$/.test(s.accessed)).toBe(true);
  });
});

describe('validator', () => {
  const base = defineEntity({
    id: 'test-a',
    name: 'Test A',
    categories: ['think-tanks'],
    entityType: 'organization',
    period: 'contemporary',
    shortDescription: 'A test.',
    historicalBackground: 'Founded in 1921.[^cfr]',
    purposeAndActivities: 'Testing.',
    independentAssessment: 'Documented.',
    evidenceStatus: 'documented',
  });
  const run = (e: ReturnType<typeof defineEntity>) => validateAtlas([...ENTITIES, e], SOURCES, CATEGORIES, PAGE_CITED_SOURCE_IDS).filter((i) => i.entityId === e.id && i.level === 'error').map((i) => i.rule);

  it('accepts a well-formed record', () => {
    expect(run(base)).toEqual([]);
  });

  it('flags a documented control claim', () => {
    expect(run({ ...base, connections: [link('freemasonry', 'alleged-control', 'documented', 'x', ['cfr'])] })).toContain('edge-evidence-class');
  });

  it('flags an edge without sources, and an edge to nowhere', () => {
    expect(run({ ...base, connections: [link('freemasonry', 'member-of', 'documented', 'x', [])] })).toContain('edge-unsourced');
    expect(run({ ...base, connections: [link('nowhere', 'member-of', 'documented', 'x', ['cfr'])] })).toContain('edge-target');
  });

  it('flags a documented edge backed only by claimant literature', () => {
    expect(run({ ...base, connections: [link('freemasonry', 'member-of', 'documented', 'x', ['icke-1999'])] })).toContain('edge-documented-needs-evidence');
  });

  it('flags unknown citations, uncited background and missing unresolved reasons', () => {
    expect(run({ ...base, id: 'test-b', name: 'Test B', historicalBackground: 'Claim.[^made-up-source]', sources: ['made-up-source'] })).toEqual(
      expect.arrayContaining(['citation-missing', 'entity-source-missing']),
    );
    expect(run({ ...base, id: 'test-c', name: 'Test C', historicalBackground: 'No citation.' })).toContain('background-uncited');
    expect(run({ ...base, id: 'test-d', name: 'Test D', evidenceStatus: 'unresolved' })).toContain('unresolved-reason');
  });

  it('flags duplicate names across records', () => {
    expect(run({ ...base, id: 'test-e', name: 'Freemasonry' })).toContain('entity-duplicate-name');
  });

  it('checks URL shape', () => {
    expect(isWellFormedUrl('https://www.bis.org/')).toBe(true);
    expect(isWellFormedUrl('javascript:alert(1)')).toBe(false);
    expect(isWellFormedUrl('notaurl')).toBe(false);
  });
});
