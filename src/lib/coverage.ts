import type { Category, Entity, EvidenceStatus, Source } from './types';
import { EVIDENCE_STATUS_ORDER } from './evidence';

export interface CategoryCoverage {
  slug: string;
  name: string;
  total: number;
  byStatus: Record<EvidenceStatus, number>;
  presenceVerified: number;
  avgSources: number;
  openTodos: number;
}

export function categoryCoverage(entities: Entity[], categories: Category[]): CategoryCoverage[] {
  return categories.map((c) => {
    const list = entities.filter((e) => e.categories[0] === c.slug);
    const byStatus = Object.fromEntries(EVIDENCE_STATUS_ORDER.map((s) => [s, list.filter((e) => e.evidenceStatus === s).length])) as Record<EvidenceStatus, number>;
    return {
      slug: c.slug,
      name: c.name,
      total: list.length,
      byStatus,
      presenceVerified: list.filter((e) => e.sourceMapPresence !== 'unverified').length,
      avgSources: list.length ? Math.round((list.reduce((a, e) => a + e.sources.length, 0) / list.length) * 10) / 10 : 0,
      openTodos: list.reduce((a, e) => a + e.editorialTodos.length, 0),
    };
  });
}

export interface AtlasCoverage {
  entities: number;
  stubs: number;
  presenceVerified: number;
  presenceUnverified: number;
  tierPending: number;
  unresolved: number;
  openTodos: number;
  sources: number;
  sourcesWithUrl: number;
  sourcesAccessed: number;
  edges: number;
  /** The atlas is complete only when every poster label is imported and either researched or explicitly unresolved. */
  complete: boolean;
  incompleteReasons: string[];
}

export function atlasCoverage(entities: Entity[], sources: Source[], labelListImported: boolean): AtlasCoverage {
  const stubs = entities.filter((e) => e.isStub).length;
  const presenceUnverified = entities.filter((e) => e.sourceMapPresence === 'unverified').length;
  const reasons: string[] = [];
  if (!labelListImported) reasons.push('The poster label list (atlas-data.json) has not been imported, so the set of source-map labels is not known.');
  if (stubs) reasons.push(`${stubs} imported label(s) are unresearched stubs.`);
  if (presenceUnverified) reasons.push(`${presenceUnverified} record(s) have not been verified against the poster.`);
  const unresolvedWithoutReason = entities.filter((e) => e.evidenceStatus === 'unresolved' && !e.unresolvedReason).length;
  if (unresolvedWithoutReason) reasons.push(`${unresolvedWithoutReason} unresolved record(s) lack a stated reason.`);
  return {
    entities: entities.length,
    stubs,
    presenceVerified: entities.length - presenceUnverified,
    presenceUnverified,
    tierPending: entities.filter((e) => e.tier === null).length,
    unresolved: entities.filter((e) => e.evidenceStatus === 'unresolved').length,
    openTodos: entities.reduce((a, e) => a + e.editorialTodos.length, 0),
    sources: sources.length,
    sourcesWithUrl: sources.filter((s) => s.url).length,
    sourcesAccessed: sources.filter((s) => s.accessed).length,
    edges: entities.reduce((a, e) => a + e.connections.length, 0),
    complete: reasons.length === 0,
    incompleteReasons: reasons,
  };
}

export type QueuePriority = 'high' | 'medium' | 'low';

export interface QueueItem {
  entityId: string;
  entityName: string;
  priority: QueuePriority;
  reason: string;
  todos: string[];
}

/** Editorial review queue: sensitive and unresolved records first, then unverified presence. */
export function reviewQueue(entities: Entity[]): QueueItem[] {
  const rank: Record<QueuePriority, number> = { high: 0, medium: 1, low: 2 };
  return entities
    .filter((e) => e.editorialTodos.length > 0)
    .map<QueueItem>((e) => {
      let priority: QueuePriority = 'low';
      let reason = 'Presence on the poster not yet verified.';
      if (e.isStub) {
        priority = 'high';
        reason = 'Imported label with no research yet.';
      } else if (e.sensitivityNote) {
        priority = 'high';
        reason = 'Sensitive subject: requires second-editor review.';
      } else if (e.evidenceStatus === 'unresolved') {
        priority = 'high';
        reason = 'Unresolved label: meaning not established.';
      } else if (e.evidenceStatus === 'disputed' || e.evidenceStatus === 'unverified') {
        priority = 'medium';
        reason = 'Contested claims: check attribution and framing.';
      }
      return { entityId: e.id, entityName: e.name, priority, reason, todos: e.editorialTodos };
    })
    .sort((a, b) => rank[a.priority] - rank[b.priority] || a.entityName.localeCompare(b.entityName));
}
