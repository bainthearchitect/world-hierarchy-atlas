/**
 * Content schema for the World Hierarchy Atlas.
 *
 * The schema deliberately separates five kinds of statement:
 *  - what the source map claims        (sourceMapClaim, tier placement, source-map edges)
 *  - documented fact                    (fields backed by primary / academic sources)
 *  - interpretation                     (religious, philosophical, symbolic meaning)
 *  - unverified / disputed allegations  (claims made by third parties without support)
 *  - unknowns                           (labels whose meaning is unresolved)
 */

export type TierId = 'bronze' | 'silver' | 'gold' | 'tektite' | 'aether';

/** Evidence status of an entity record as a whole. */
export type EvidenceStatus = 'documented' | 'interpretive' | 'disputed' | 'unverified' | 'unresolved';

/** Evidence class of a relationship edge. Drives the graph's visual language. */
export type EdgeEvidence = 'documented' | 'scholarly' | 'source-map' | 'disputed';

export type SourceType =
  | 'primary' // statutes, charters, archival documents, official statements
  | 'official' // an institution's own published description of itself
  | 'legal' // court records and judgments
  | 'academic' // peer-reviewed scholarship, university presses
  | 'reference' // specialist encyclopedias and reference works
  | 'journalism' // high-quality reporting
  | 'creator' // the mapmaker's own material
  | 'claimant' // third-party authors who advance the contested claims documented here
  | 'editorial'; // internal project documents (provenance only, never evidence)

export type EntityType =
  | 'organization'
  | 'intergovernmental'
  | 'government-agency'
  | 'religious-institution'
  | 'religious-order'
  | 'fraternal-order'
  | 'degree'
  | 'dynasty'
  | 'company'
  | 'concept'
  | 'theological'
  | 'mythological'
  | 'legal-instrument'
  | 'alleged-group'
  | 'label';

export type Period = 'ancient' | 'medieval' | 'early-modern' | 'modern' | 'contemporary' | 'mythic' | 'undated';

export type Region =
  | 'Global'
  | 'Europe'
  | 'North America'
  | 'Middle East'
  | 'Asia'
  | 'Africa'
  | 'Latin America'
  | 'Non-geographic';

/**
 * Where the record's link to the source map comes from.
 *  - brief-confirmed: the label is named in the commissioning brief as a source-map label
 *  - source-data: matched against the imported poster label list (atlas-data.json)
 *  - unverified: seeded as a documented exemplar of a category band; presence on the poster unconfirmed
 */
export type SourceMapPresence = 'brief-confirmed' | 'source-data' | 'unverified';

/**
 * Why an entity sits in a tier.
 *  - source-data: the imported label list places it there
 *  - tier-definition: its category is literally named in the tier's title (e.g. "Think Tanks" -> Silver)
 *  - pending: cannot be determined without the poster
 */
export type TierBasis = 'source-data' | 'tier-definition' | 'pending';

export type CategorySlug =
  | 'divine-spiritual'
  | 'angelic-hierarchy'
  | 'cosmic-laws'
  | 'extradimensional'
  | 'off-world-mythology'
  | 'priesthoods-religious'
  | 'bloodlines-monarchy'
  | 'secret-societies'
  | 'think-tanks'
  | 'intelligence-military'
  | 'international-law'
  | 'finance-central-banking'
  | 'corporations-industries'
  | 'government-legal-political'
  | 'media-education-sports'
  | 'population-rhetoric'
  | 'scottish-rite-degrees'
  | 'unresolved-labels';

export type RelationshipType =
  // documented institutional / legal
  | 'degree-of'
  | 'part-of'
  | 'organ-of'
  | 'subsidiary-of'
  | 'successor-of'
  | 'established-by'
  | 'founded-by-members-of'
  | 'hosted-by'
  | 'shareholder-of'
  | 'member-of'
  | 'treaty-partner-of'
  | 'oversees'
  | 'funded-by'
  | 'liaison-with'
  | 'occupies-former-site-of'
  | 'acquired'
  | 'religious-order-within'
  | 'recognised-by'
  | 'received-assets-of'
  | 'common-origin-with'
  | 'operated-within'
  | 'contractor-to'
  // historical / scholarly
  | 'historical-precursor-of'
  | 'scholarly-comparison'
  | 'theological-ordering'
  | 'textual-source-of'
  | 'reinterpretation-of'
  | 'term-coined-in'
  | 'historically-aligned-with'
  // claims (never drawn as documented)
  | 'source-map-hierarchy'
  | 'alleged-control'
  | 'alleged-descent'
  | 'alleged-origin'
  | 'alleged-guardian-of';

export interface Source {
  id: string;
  title: string;
  /** Author or responsible organization. */
  author: string;
  publisher?: string;
  /** Publication date as known: ISO date, year, or 'n.d.'. Never guessed. */
  date: string;
  url?: string;
  type: SourceType;
  /** ISO date the URL was last opened by an editor. null = not yet accessed. */
  accessed: string | null;
  notes?: string;
}

export interface VerifiedFact {
  value: string;
  /** Sortable year where applicable (negative = BCE). */
  year?: number;
  sources: string[];
}

export interface TimelineEvent {
  /** Sortable year; negative numbers are BCE. */
  year: number;
  /** Human-readable date, e.g. "1 May 1776" or "c. 360 BCE". */
  display: string;
  label: string;
  /** documented: supported by cited sources. claimed: a date asserted by a contested source. */
  kind: 'documented' | 'claimed';
  sources: string[];
}

export interface Connection {
  targetEntityId: string;
  relationshipType: RelationshipType;
  description: string;
  evidenceStatus: EdgeEvidence;
  sources: string[];
}

export interface Entity {
  id: string;
  name: string;
  /** Exact spelling used on the source map, when known. Never silently corrected. */
  sourceSpelling: string | null;
  sourceSpellingVerified: boolean;
  /** Canonical / standard name where it differs from the source spelling. */
  canonicalName?: string;
  aliases: string[];
  tier: TierId | null;
  tierBasis: TierBasis;
  categories: CategorySlug[];
  entityType: EntityType;
  regions: Region[];
  period: Period;

  shortDescription: string;
  historicalBackground: string;
  foundingDate?: VerifiedFact;
  founder?: VerifiedFact;
  headquarters?: VerifiedFact;
  purposeAndActivities: string;
  leadership: string;
  legalStatus: string;

  sourceMapPresence: SourceMapPresence;
  sourceMapClaim: string;
  independentAssessment: string;
  evidenceStatus: EvidenceStatus;
  /** Required when evidenceStatus is 'unresolved'. */
  unresolvedReason?: string;
  /** Context note shown before content that touches on hateful or harmful framings. */
  sensitivityNote?: string;
  /** Candidate readings for unresolved labels; none is asserted. */
  candidateReadings?: string[];

  connections: Connection[];
  timeline: TimelineEvent[];
  /** All source ids cited anywhere in the record (computed on compile). */
  sources: string[];
  lastReviewed: string;
  editorialTodos: string[];
  /** True for stub records generated from the imported label list. */
  isStub?: boolean;
}

export interface Tier {
  id: TierId;
  order: number; // 1 = base of the pyramid
  name: string; // "Bronze"
  sourceLabel: string; // "Bronze: General Population"
  subtitle: string; // "General Population"
  sourceMapDescription: string;
  interpretiveNote: string;
  interpretiveSources: string[];
}

export interface Category {
  slug: CategorySlug;
  name: string;
  short: string;
  description: string;
  /** Tier whose own title names this subject matter, if any. */
  tierByDefinition: TierId | null;
  tierRationale: string;
  icon: string;
}
