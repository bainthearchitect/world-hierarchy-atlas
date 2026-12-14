import type { CategorySlug, EntityType, EvidenceStatus, Entity, Period, Region, SourceMapPresence, TierBasis, TierId } from './types';
import { stripCitations } from './citations';

/** A compact, serialisable view of an entity for client-side lists, search and filters. */
export interface EntitySummary {
  id: string;
  name: string;
  sourceSpelling: string | null;
  canonicalName?: string;
  aliases: string[];
  tier: TierId | null;
  tierBasis: TierBasis;
  categories: CategorySlug[];
  entityType: EntityType;
  regions: Region[];
  period: Period;
  evidenceStatus: EvidenceStatus;
  presence: SourceMapPresence;
  shortDescription: string;
  sourceCount: number;
  connectionCount: number;
  /** Earliest documented year (founding date or earliest documented timeline event). */
  year: number | null;
  isStub: boolean;
  todoCount: number;
}

export function earliestYear(e: Entity): number | null {
  const years: number[] = [];
  if (e.foundingDate?.year !== undefined) years.push(e.foundingDate.year);
  for (const t of e.timeline) if (t.kind === 'documented') years.push(t.year);
  return years.length ? Math.min(...years) : null;
}

export function toSummary(e: Entity): EntitySummary {
  return {
    id: e.id,
    name: e.name,
    sourceSpelling: e.sourceSpelling,
    canonicalName: e.canonicalName,
    aliases: e.aliases,
    tier: e.tier,
    tierBasis: e.tierBasis,
    categories: e.categories,
    entityType: e.entityType,
    regions: e.regions,
    period: e.period,
    evidenceStatus: e.evidenceStatus,
    presence: e.sourceMapPresence,
    shortDescription: stripCitations(e.shortDescription),
    sourceCount: e.sources.length,
    connectionCount: e.connections.length,
    year: earliestYear(e),
    isStub: !!e.isStub,
    todoCount: e.editorialTodos.length,
  };
}
