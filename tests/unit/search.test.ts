import { describe, expect, it } from 'vitest';
import { buildSearchDocs } from '@/data/queries';
import { createSearcher, searchDocs } from '@/lib/search';

const docs = buildSearchDocs();
const fuse = createSearcher(docs);
const search = (q: string, n = 10) => searchDocs(fuse, docs, q, n);

describe('global search', () => {
  it('finds records by exact name', () => {
    expect(search('Freemasonry')[0].doc.id).toBe('freemasonry');
  });

  it('finds records by alias and acronym', () => {
    expect(search('CFR')[0].doc.id).toBe('council-on-foreign-relations');
    expect(search('Masonry').map((r) => r.doc.id)).toContain('freemasonry');
  });

  it('finds unresolved labels by their preserved source spelling', () => {
    expect(search('G.F.O.L.').map((r) => r.doc.id)).toContain('gfol');
    expect(search('Pindar')[0].doc.id).toBe('pindar');
  });

  it('tolerates misspellings (fuzzy)', () => {
    expect(search('Bilderburg').map((r) => r.doc.id)).toContain('bilderberg-meetings');
    expect(search('freemasonary').map((r) => r.doc.id)).toContain('freemasonry');
  });

  it('matches category labels and pages', () => {
    const kinds = search('Angelic').map((r) => r.doc.kind);
    expect(kinds).toContain('category');
    expect(search('methodology').map((r) => r.doc.id)).toContain('methodology');
  });

  it('ranks exact/prefix name matches ahead of fuzzy description matches', () => {
    const r = search('Trilateral');
    expect(r[0].doc.id).toBe('trilateral-commission');
    expect(r[0].score).toBeLessThanOrEqual(0.05);
  });

  it('returns nothing for empty queries and an empty list for nonsense', () => {
    expect(search('')).toEqual([]);
    expect(search('zzqxjvw')).toEqual([]);
  });

  it('respects the result limit', () => {
    expect(search('a', 5).length).toBeLessThanOrEqual(5);
  });
});
