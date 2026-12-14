import type { CategorySlug, Connection, Entity, TierId } from '@/lib/types';
import { ENTITIES, ENTITY_BY_ID, SOURCE_LABEL_FILE } from './atlas';
import { CATEGORIES, CATEGORY_BY_SLUG } from './categories';
import { TIERS } from './tiers';
import { SOURCES, SOURCE_BY_ID } from './sources';
import { toSummary } from '@/lib/summaries';
import { stripCitations } from '@/lib/citations';
import type { SearchDoc } from '@/lib/search';
import { EVIDENCE_STATUS } from '@/lib/evidence';

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

export function sortedByName(list: Entity[]): Entity[] {
  return [...list].sort((a, b) => collator.compare(a.name, b.name));
}

export function entitiesInCategory(slug: CategorySlug): Entity[] {
  return sortedByName(ENTITIES.filter((e) => e.categories.includes(slug)));
}

export function primaryEntitiesInCategory(slug: CategorySlug): Entity[] {
  return sortedByName(ENTITIES.filter((e) => e.categories[0] === slug));
}

export function entitiesInTier(tier: TierId | null): Entity[] {
  return sortedByName(ENTITIES.filter((e) => e.tier === tier));
}

export interface IncomingConnection {
  from: Entity;
  connection: Connection;
}

/** Connections other records draw to this one. */
export function incomingConnections(id: string): IncomingConnection[] {
  const out: IncomingConnection[] = [];
  for (const e of ENTITIES) for (const c of e.connections) if (c.targetEntityId === id) out.push({ from: e, connection: c });
  return out;
}

export function citingEntities(sourceId: string): Entity[] {
  return sortedByName(ENTITIES.filter((e) => e.sources.includes(sourceId)));
}

export const SUMMARIES = ENTITIES.map(toSummary);

export function buildSearchDocs(): SearchDoc[] {
  const docs: SearchDoc[] = [];
  for (const e of ENTITIES) {
    docs.push({
      kind: 'entity',
      id: e.id,
      href: `/entities/${e.id}/`,
      title: e.name,
      aliases: [...new Set([...(e.sourceSpelling ? [e.sourceSpelling] : []), ...(e.canonicalName ? [e.canonicalName] : []), ...e.aliases])].filter(
        (a) => a !== e.name,
      ),
      description: stripCitations(e.shortDescription),
      labels: [...e.categories.map((c) => CATEGORY_BY_SLUG[c].name), ...(e.tier ? [TIERS.find((t) => t.id === e.tier)!.sourceLabel] : [])],
      status: EVIDENCE_STATUS[e.evidenceStatus].label,
    });
  }
  for (const c of CATEGORIES)
    docs.push({ kind: 'category', id: c.slug, href: `/categories/${c.slug}/`, title: c.name, aliases: [c.short], description: c.description, labels: [] });
  for (const t of TIERS)
    docs.push({ kind: 'tier', id: t.id, href: `/map/?tier=${t.id}`, title: t.sourceLabel, aliases: [t.name, t.subtitle], description: t.sourceMapDescription, labels: [] });
  const pages: [string, string, string, string[]][] = [
    ['map', '/map/', 'Interactive pyramid map', ['pyramid', 'tiers']],
    ['connections', '/connections/', 'Connections graph', ['graph', 'network', 'relationships']],
    ['timeline', '/timeline/', 'Timeline', ['chronology', 'dates']],
    ['sources', '/sources/', 'Sources and bibliography', ['bibliography', 'references', 'citations']],
    ['methodology', '/methodology/', 'Methodology and evidence standards', ['evidence', 'editorial policy']],
    ['about', '/about/', 'About this atlas', ['copyright', 'attribution', 'Dylan Louis Monroe']],
    ['print', '/print/', 'Print and export', ['pdf', 'csv', 'json', 'download']],
    ['review', '/review/', 'Source coverage and editorial review queue', ['coverage', 'todo', 'report an error']],
  ];
  for (const [id, href, title, aliases] of pages) docs.push({ kind: 'page', id, href, title, aliases, description: '', labels: [] });
  return docs;
}

export { SOURCE_LABEL_FILE, ENTITIES, ENTITY_BY_ID, CATEGORIES, CATEGORY_BY_SLUG, TIERS, SOURCES, SOURCE_BY_ID };
