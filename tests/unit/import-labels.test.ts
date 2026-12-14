import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { extractLabels, matchLabels } from '@/lib/import-labels';
import { SEEDED_ENTITIES, applySourceLabels } from '@/data/atlas';
import { validateAtlas } from '@/lib/validate';
import { SOURCES } from '@/data/sources';
import { CATEGORIES } from '@/data/categories';
import { PAGE_CITED_SOURCE_IDS } from '@/data/page-citations';

const fixture = JSON.parse(readFileSync('tests/fixtures/atlas-data.sample.json', 'utf8'));

describe('poster label importer', () => {
  const labels = extractLabels(fixture);
  const report = matchLabels(labels, SEEDED_ENTITIES);
  const byLabel = Object.fromEntries(report.labels.map((l) => [l.label, l]));

  it('extracts labels from arrays and label-like keys, ignoring URLs, colours and comments', () => {
    const names = labels.map((l) => l.label);
    expect(names).toEqual(expect.arrayContaining(['Freemasonry', 'Skull & Bones', 'Council on Foreign Relations', 'CFR', 'Pindar', 'Seraphim', 'Unplaced Example Label']));
    expect(names).not.toContain('https://example.org');
    expect(names).not.toContain('#aa8833');
    expect(names.some((n) => n.startsWith('Synthetic fixture'))).toBe(false);
    expect(names.filter((n) => n === 'Seraphim')).toHaveLength(1);
  });

  it('infers tiers only from path segments naming a tier', () => {
    expect(byLabel['Freemasonry'].tier).toBe('silver');
    expect(byLabel['Pindar'].tier).toBe('gold');
    expect(byLabel['Seraphim'].tier).toBe('aether');
    expect(byLabel['Unplaced Example Label'].tier).toBeNull();
  });

  it('matches by name, alias and "&"/"and" variants, and flags repeats instead of creating duplicates', () => {
    expect(byLabel['Freemasonry'].matchedEntityId).toBe('freemasonry');
    expect(byLabel['Skull & Bones'].matchedEntityId).toBe('skull-and-bones');
    expect(byLabel['CFR'].duplicateOf).toBe('council-on-foreign-relations');
    expect(byLabel['Example Unmatched Society'].matchedEntityId).toBeNull();
  });

  it('records poster tiers that differ from by-definition tiers', () => {
    expect(report.tierConflicts).toContainEqual({ entityId: 'trilateral-commission', seededTier: 'silver', posterTier: 'gold' });
    expect(report.tierConflicts.map((c) => c.entityId)).not.toContain('pindar');
  });

  it('applies matches and creates unresolved stubs that still pass validation', () => {
    const merged = applySourceLabels(SEEDED_ENTITIES, report.labels);
    const fm = merged.find((e) => e.id === 'freemasonry')!;
    expect(fm.sourceMapPresence).toBe('source-data');
    expect(fm.sourceSpellingVerified).toBe(true);
    expect(fm.tierBasis).toBe('source-data');
    expect(fm.editorialTodos.some((t) => t.startsWith('Verify presence'))).toBe(false);
    const stub = merged.find((e) => e.name === 'Example Unmatched Society')!;
    expect(stub.isStub).toBe(true);
    expect(stub.evidenceStatus).toBe('unresolved');
    expect(stub.tier).toBe('silver');
    expect(merged.find((e) => e.id === 'council-on-foreign-relations')!.editorialTodos.join(' ')).toContain('“CFR”');
    const errors = validateAtlas(merged, SOURCES, CATEGORIES, PAGE_CITED_SOURCE_IDS).filter((i) => i.level === 'error');
    expect(errors).toEqual([]);
  });
});
