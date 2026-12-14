/**
 * Tolerant extraction of poster labels from the supplied atlas-data.json, whose exact shape is
 * unknown in this edition. The importer walks the whole document, collects label-like strings
 * with the key path they were found under, infers a tier only when a path segment names one of
 * the five tiers, and matches labels to existing records by normalised name or alias.
 * It never edits research prose and never guesses a match: ambiguous labels stay unmatched.
 */
import type { Entity, TierId } from './types';
import { normaliseName } from './format';

export interface ExtractedLabel {
  label: string;
  path: string;
  tier: TierId | null;
  category: string | null;
}

export interface ImportedLabel extends ExtractedLabel {
  matchedEntityId: string | null;
  /** Present when the label matched more than one record; the editor must decide. */
  candidates?: string[];
  /** Set when an earlier label in the list already matched the same record (e.g. a name and its acronym). */
  duplicateOf?: string;
}

export interface ImportReport {
  labels: ImportedLabel[];
  matched: number;
  unmatched: number;
  ambiguous: number;
  tierConflicts: { entityId: string; seededTier: TierId | null; posterTier: TierId }[];
  duplicates: number;
}

const TIER_WORDS: Record<string, TierId> = { bronze: 'bronze', silver: 'silver', gold: 'gold', tektite: 'tektite', aether: 'aether', ether: 'aether' };
const LABEL_KEYS = new Set(['label', 'name', 'title', 'text', 'term', 'entity', 'sourcespelling', 'source_spelling']);
const SKIP_KEYS = new Set(['id', 'slug', 'url', 'href', 'color', 'colour', 'x', 'y', 'width', 'height', 'description', 'notes', 'note', 'source', 'sources']);

function tierFromSegment(seg: string): TierId | null {
  const words = seg.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  for (const w of words) if (TIER_WORDS[w]) return TIER_WORDS[w];
  return null;
}

function looksLikeLabel(s: string): boolean {
  const t = s.trim();
  return t.length >= 2 && t.length <= 120 && !/^https?:\/\//i.test(t) && !/^#?[0-9a-f]{6}$/i.test(t) && /[A-Za-z]/.test(t);
}

/** Walks any JSON value and returns label-like strings with their key paths. */
export function extractLabels(doc: unknown): ExtractedLabel[] {
  const out: ExtractedLabel[] = [];
  const walk = (v: unknown, path: string[], tier: TierId | null, category: string | null, key: string | null) => {
    if (typeof v === 'string') {
      const k = (key ?? '').toLowerCase();
      // Accept strings in arrays (key is an index) or under label-like keys.
      if ((key === null || LABEL_KEYS.has(k)) && looksLikeLabel(v)) out.push({ label: v.trim(), path: path.join('.'), tier, category });
      return;
    }
    if (Array.isArray(v)) {
      v.forEach((item, i) => walk(item, [...path, String(i)], tier, category, null));
      return;
    }
    if (v && typeof v === 'object') {
      const obj = v as Record<string, unknown>;
      // An object may itself declare its tier or category.
      let t = tier;
      let c = category;
      for (const [k, val] of Object.entries(obj)) {
        if (typeof val !== 'string') continue;
        if (k.toLowerCase() === 'tier') t = tierFromSegment(val) ?? t;
        if (['category', 'band', 'group', 'section'].includes(k.toLowerCase())) c = val;
      }
      for (const [k, val] of Object.entries(obj)) {
        if (SKIP_KEYS.has(k.toLowerCase()) || k.toLowerCase() === 'tier') continue;
        const segTier = tierFromSegment(k);
        const nextCategory = typeof val === 'object' && val !== null && !segTier && !LABEL_KEYS.has(k.toLowerCase()) && !/^\d+$/.test(k) && !['labels', 'items', 'entries', 'children', 'tiers', 'categories', 'data'].includes(k.toLowerCase()) ? k : c;
        walk(val, [...path, k], segTier ?? t, nextCategory, k);
      }
    }
  };
  walk(doc, [], null, null, null);
  // De-duplicate identical label + tier pairs, keeping the first path.
  const seen = new Set<string>();
  return out.filter((l) => {
    const key = `${normaliseName(l.label)}|${l.tier}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function buildNameIndex(entities: Entity[]): Map<string, string[]> {
  const idx = new Map<string, string[]>();
  for (const e of entities) {
    if (e.isStub) continue;
    for (const n of new Set([e.name, e.sourceSpelling ?? '', e.canonicalName ?? '', ...e.aliases].filter(Boolean).map(normaliseName))) {
      const list = idx.get(n) ?? [];
      if (!list.includes(e.id)) list.push(e.id);
      idx.set(n, list);
    }
  }
  return idx;
}

export function matchLabels(labels: ExtractedLabel[], entities: Entity[]): ImportReport {
  const idx = buildNameIndex(entities);
  const byId = new Map(entities.map((e) => [e.id, e]));
  const used = new Set<string>();
  const out: ImportedLabel[] = [];
  const tierConflicts: ImportReport['tierConflicts'] = [];
  let ambiguous = 0;
  for (const l of labels) {
    const ids = idx.get(normaliseName(l.label)) ?? [];
    if (ids.length === 1 && !used.has(ids[0])) {
      used.add(ids[0]);
      const e = byId.get(ids[0])!;
      if (l.tier && e.tier && e.tier !== l.tier) tierConflicts.push({ entityId: e.id, seededTier: e.tier, posterTier: l.tier });
      out.push({ ...l, matchedEntityId: ids[0] });
    } else if (ids.length === 1) {
      out.push({ ...l, matchedEntityId: null, duplicateOf: ids[0] });
    } else if (ids.length > 1) {
      ambiguous++;
      out.push({ ...l, matchedEntityId: null, candidates: ids });
    } else {
      out.push({ ...l, matchedEntityId: null });
    }
  }
  return {
    labels: out,
    matched: out.filter((l) => l.matchedEntityId).length,
    unmatched: out.filter((l) => !l.matchedEntityId && !l.duplicateOf).length,
    ambiguous,
    duplicates: out.filter((l) => l.duplicateOf).length,
    tierConflicts,
  };
}
