import type {
  CategorySlug,
  Connection,
  EdgeEvidence,
  Entity,
  EntityType,
  EvidenceStatus,
  Period,
  Region,
  RelationshipType,
  SourceMapPresence,
  TierBasis,
  TierId,
  TimelineEvent,
  VerifiedFact,
} from '@/lib/types';
import { CATEGORY_BY_SLUG } from './categories';
import { TIER_BY_ID } from './tiers';
import { extractCitationIds } from '@/lib/citations';

export const DEFAULT_REVIEW_DATE = '2026-12-14';

export const TODO_VERIFY_PRESENCE =
  'Verify presence, exact spelling and tier of this label against the source poster label list (atlas-data.json).';

/** Authoring shape: everything the compiler can derive is optional. */
export interface EntityInput {
  id: string;
  name: string;
  sourceSpelling?: string | null;
  sourceSpellingVerified?: boolean;
  canonicalName?: string;
  aliases?: string[];
  tier?: TierId | null;
  tierBasis?: TierBasis;
  categories: CategorySlug[];
  entityType: EntityType;
  regions?: Region[];
  period: Period;
  shortDescription: string;
  historicalBackground: string;
  foundingDate?: VerifiedFact;
  founder?: VerifiedFact;
  headquarters?: VerifiedFact;
  purposeAndActivities: string;
  leadership?: string;
  legalStatus?: string;
  sourceMapPresence?: SourceMapPresence;
  sourceMapClaim?: string;
  independentAssessment: string;
  evidenceStatus: EvidenceStatus;
  unresolvedReason?: string;
  sensitivityNote?: string;
  candidateReadings?: string[];
  connections?: Connection[];
  timeline?: TimelineEvent[];
  sources?: string[];
  lastReviewed?: string;
  editorialTodos?: string[];
}

/** Compact constructor for a relationship edge. */
export function link(
  targetEntityId: string,
  relationshipType: RelationshipType,
  evidenceStatus: EdgeEvidence,
  description: string,
  sources: string[],
): Connection {
  return { targetEntityId, relationshipType, evidenceStatus, description, sources };
}

/** Compact constructor for a timeline event. */
export function ev(
  year: number,
  display: string,
  label: string,
  sources: string[],
  kind: TimelineEvent['kind'] = 'documented',
): TimelineEvent {
  return { year, display, label, sources, kind };
}

/** Compact constructor for a verified fact. */
export function fact(value: string, sources: string[], year?: number): VerifiedFact {
  return year === undefined ? { value, sources } : { value, sources, year };
}

function deriveTier(input: EntityInput): { tier: TierId | null; tierBasis: TierBasis } {
  if (input.tierBasis === 'pending') return { tier: null, tierBasis: 'pending' };
  if (input.tier !== undefined) {
    return { tier: input.tier, tierBasis: input.tier ? (input.tierBasis ?? 'tier-definition') : 'pending' };
  }
  const primary = CATEGORY_BY_SLUG[input.categories[0]];
  if (primary?.tierByDefinition) return { tier: primary.tierByDefinition, tierBasis: 'tier-definition' };
  return { tier: null, tierBasis: 'pending' };
}

function defaultSourceMapClaim(input: EntityInput, tier: TierId | null, tierBasis: TierBasis): string {
  const band = CATEGORY_BY_SLUG[input.categories[0]]?.name ?? input.categories[0];
  if (input.sourceMapPresence === 'brief-confirmed') {
    const where = tier ? ` within the ${TIER_BY_ID[tier].sourceLabel} tier` : '';
    return `The label “${input.sourceSpelling ?? input.name}” is identified in the project brief as appearing on the 2023 source map${where}. No explanation of the label was available to this project: the source letter could not be consulted from the build environment.`;
  }
  const tierClause =
    tier && tierBasis === 'tier-definition'
      ? ` If it does appear, its subject matter corresponds by definition to the source map's “${TIER_BY_ID[tier].sourceLabel}” tier, which the map places ${tier === 'aether' ? 'at the apex of' : 'within'} its proposed hierarchy.`
      : '';
  return `Not yet verified against the source map. This record was seeded as a documented exemplar of the “${band}” band; whether the 2023 poster names it — and with what spelling and in which tier — must be confirmed before any claim is attributed to the mapmaker.${tierClause}`;
}

export function defineEntity(input: EntityInput): Entity {
  const { tier, tierBasis } = deriveTier(input);
  const presence: SourceMapPresence = input.sourceMapPresence ?? 'unverified';
  const connections = input.connections ?? [];
  const timeline = input.timeline ?? [];

  const cited = new Set<string>(input.sources ?? []);
  for (const text of [
    input.shortDescription,
    input.historicalBackground,
    input.purposeAndActivities,
    input.leadership ?? '',
    input.legalStatus ?? '',
    input.sourceMapClaim ?? '',
    input.independentAssessment,
    input.unresolvedReason ?? '',
    input.sensitivityNote ?? '',
    ...(input.candidateReadings ?? []),
  ]) {
    for (const id of extractCitationIds(text)) cited.add(id);
  }
  for (const f of [input.foundingDate, input.founder, input.headquarters]) f?.sources.forEach((id) => cited.add(id));
  timeline.forEach((e) => e.sources.forEach((id) => cited.add(id)));
  connections.forEach((c) => c.sources.forEach((id) => cited.add(id)));

  const todos = [...(input.editorialTodos ?? [])];
  if (presence === 'unverified' && !todos.includes(TODO_VERIFY_PRESENCE)) todos.unshift(TODO_VERIFY_PRESENCE);

  return {
    id: input.id,
    name: input.name,
    sourceSpelling: input.sourceSpelling ?? null,
    sourceSpellingVerified: input.sourceSpellingVerified ?? false,
    canonicalName: input.canonicalName,
    aliases: input.aliases ?? [],
    tier,
    tierBasis,
    categories: input.categories,
    entityType: input.entityType,
    regions: input.regions ?? ['Global'],
    period: input.period,
    shortDescription: input.shortDescription,
    historicalBackground: input.historicalBackground,
    foundingDate: input.foundingDate,
    founder: input.founder,
    headquarters: input.headquarters,
    purposeAndActivities: input.purposeAndActivities,
    leadership: input.leadership ?? 'No publicly documented leadership applies to this entry.',
    legalStatus: input.legalStatus ?? 'No legal personality: this entry describes a concept, text or tradition rather than an organisation.',
    sourceMapPresence: presence,
    sourceMapClaim: input.sourceMapClaim ?? defaultSourceMapClaim({ ...input, sourceMapPresence: presence }, tier, tierBasis),
    independentAssessment: input.independentAssessment,
    evidenceStatus: input.evidenceStatus,
    unresolvedReason: input.unresolvedReason,
    sensitivityNote: input.sensitivityNote,
    candidateReadings: input.candidateReadings,
    connections,
    timeline,
    sources: [...cited],
    lastReviewed: input.lastReviewed ?? DEFAULT_REVIEW_DATE,
    editorialTodos: todos,
  };
}
