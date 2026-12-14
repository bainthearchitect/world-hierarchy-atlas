import Fuse, { type IFuseOptions } from 'fuse.js';

export type SearchKind = 'entity' | 'category' | 'tier' | 'page';

export interface SearchDoc {
  kind: SearchKind;
  id: string;
  href: string;
  title: string;
  /** Alternate names, source spellings and canonical names. */
  aliases: string[];
  description: string;
  /** Category and tier labels the item belongs to. */
  labels: string[];
  /** Evidence status for entities (used for a badge in results). */
  status?: string;
}

export interface SearchResult {
  doc: SearchDoc;
  score: number;
}

const OPTIONS: IFuseOptions<SearchDoc> = {
  includeScore: true,
  ignoreLocation: true,
  threshold: 0.34,
  minMatchCharLength: 2,
  keys: [
    { name: 'title', weight: 0.5 },
    { name: 'aliases', weight: 0.3 },
    { name: 'labels', weight: 0.1 },
    { name: 'description', weight: 0.1 },
  ],
};

export function createSearcher(docs: SearchDoc[]): Fuse<SearchDoc> {
  return new Fuse(docs, OPTIONS);
}

function normalise(s: string): string {
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Fuzzy search with an exact-match boost: an exact or prefix match on a title or alias
 * always ranks above fuzzy description matches, so "CFR" finds the Council on Foreign Relations.
 */
export function searchDocs(fuse: Fuse<SearchDoc>, docs: SearchDoc[], query: string, limit = 20): SearchResult[] {
  const q = normalise(query.trim());
  if (q.length < 1) return [];

  const exact: SearchResult[] = [];
  const seen = new Set<string>();
  for (const d of docs) {
    const names = [d.title, ...d.aliases].map(normalise);
    if (names.some((n) => n === q)) exact.push({ doc: d, score: 0 });
    else if (names.some((n) => n.startsWith(q) || n.split(/[\s-]+/).some((w) => w.startsWith(q)))) exact.push({ doc: d, score: 0.05 });
  }
  exact.sort((a, b) => a.score - b.score || a.doc.title.localeCompare(b.doc.title));
  exact.forEach((r) => seen.add(`${r.doc.kind}:${r.doc.id}`));

  const fuzzy = q.length < 2 ? [] : fuse.search(q, { limit: limit * 2 });
  const rest = fuzzy
    .filter((r) => !seen.has(`${r.item.kind}:${r.item.id}`))
    .map((r) => ({ doc: r.item, score: 0.1 + (r.score ?? 1) }));

  return [...exact, ...rest].slice(0, limit);
}
