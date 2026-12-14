import type { Category, Entity, Source } from './types';
import { RELATIONSHIP_TYPES } from './relationships';
import { extractCitationIds } from './citations';
import { normaliseName } from './format';

export type IssueLevel = 'error' | 'warning';

export interface ValidationIssue {
  level: IssueLevel;
  entityId?: string;
  sourceId?: string;
  rule: string;
  message: string;
}

/** Labels the brief names as uncertain: they must never be presented as documented. */
export const BRIEF_UNCERTAIN_IDS = [
  'pindar',
  'navi',
  'gfol',
  'giza-intelligence-group',
  'council-of-13',
  'mothers-of-darkness',
  'hexagon-group',
  'octagon-group',
  'genesis-matrix',
  'grand-zion',
] as const;

const EVIDENCE_SOURCE_TYPES = new Set(['primary', 'official', 'legal', 'academic', 'reference', 'journalism']);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export function isWellFormedUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return (u.protocol === 'https:' || u.protocol === 'http:') && !!u.hostname && u.hostname.includes('.');
  } catch {
    return false;
  }
}

function proseFields(e: Entity): [string, string][] {
  return [
    ['shortDescription', e.shortDescription],
    ['historicalBackground', e.historicalBackground],
    ['purposeAndActivities', e.purposeAndActivities],
    ['leadership', e.leadership],
    ['legalStatus', e.legalStatus],
    ['sourceMapClaim', e.sourceMapClaim],
    ['independentAssessment', e.independentAssessment],
    ['unresolvedReason', e.unresolvedReason ?? ''],
    ['sensitivityNote', e.sensitivityNote ?? ''],
    ...(e.candidateReadings ?? []).map((t, i): [string, string] => [`candidateReadings[${i}]`, t]),
  ];
}

/**
 * @param extraCitedIds source ids cited outside entity records (tier notes, methodology and about pages)
 */
export function validateAtlas(
  entities: Entity[],
  sources: Source[],
  categories: Category[],
  extraCitedIds: string[] = [],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const err = (rule: string, message: string, ids: { entityId?: string; sourceId?: string } = {}) =>
    issues.push({ level: 'error', rule, message, ...ids });
  const warn = (rule: string, message: string, ids: { entityId?: string; sourceId?: string } = {}) =>
    issues.push({ level: 'warning', rule, message, ...ids });

  const sourceById = new Map<string, Source>();
  const seenUrls = new Map<string, string>();
  for (const s of sources) {
    if (sourceById.has(s.id)) err('source-unique-id', `Duplicate source id “${s.id}”.`, { sourceId: s.id });
    sourceById.set(s.id, s);
    if (!ID_PATTERN.test(s.id)) err('source-id-format', `Source id “${s.id}” must be lowercase kebab-case.`, { sourceId: s.id });
    if (!s.title.trim() || !s.author.trim()) err('source-required', `Source “${s.id}” needs a title and author/organisation.`, { sourceId: s.id });
    if (!s.date.trim()) err('source-date', `Source “${s.id}” needs a date (use “n.d.” if unknown).`, { sourceId: s.id });
    if (s.url) {
      if (!isWellFormedUrl(s.url)) err('source-url', `Source “${s.id}” has a malformed URL: ${s.url}`, { sourceId: s.id });
      else if (s.url.startsWith('http:')) warn('source-url-https', `Source “${s.id}” uses plain http.`, { sourceId: s.id });
      const prior = seenUrls.get(s.url);
      if (prior) err('source-duplicate-url', `Sources “${prior}” and “${s.id}” share the URL ${s.url}.`, { sourceId: s.id });
      seenUrls.set(s.url, s.id);
    }
    if (s.accessed !== null && !ISO_DATE.test(s.accessed)) err('source-accessed', `Source “${s.id}” access date must be ISO (YYYY-MM-DD).`, { sourceId: s.id });
  }

  const entityIds = new Set<string>();
  const nameIndex = new Map<string, string>();
  const used = new Set<string>(extraCitedIds);
  for (const id of extraCitedIds)
    if (!sources.some((x) => x.id === id)) issues.push({ level: 'error', rule: 'page-source-missing', message: `A page cites unknown source “${id}”.` });

  for (const e of entities) {
    if (entityIds.has(e.id)) err('entity-unique-id', `Duplicate entity id “${e.id}”.`, { entityId: e.id });
    entityIds.add(e.id);
  }

  for (const e of entities) {
    const at = { entityId: e.id };
    if (!ID_PATTERN.test(e.id)) err('entity-id-format', `Entity id “${e.id}” must be lowercase kebab-case.`, at);

    // Duplicate names / aliases across entities
    for (const n of new Set([e.name, ...(e.canonicalName ? [e.canonicalName] : []), ...e.aliases].map(normaliseName))) {
      if (!n) continue;
      const owner = nameIndex.get(n);
      if (owner && owner !== e.id) err('entity-duplicate-name', `Name or alias “${n}” is used by both “${owner}” and “${e.id}”.`, at);
      else nameIndex.set(n, e.id);
    }

    if (e.categories.length === 0) err('entity-category', `Entity “${e.id}” has no category.`, at);
    if (!e.shortDescription.trim()) err('entity-description', `Entity “${e.id}” needs a short description.`, at);
    if (e.shortDescription.length > 320) warn('entity-description-length', `Short description of “${e.id}” exceeds 320 characters.`, at);
    if (!ISO_DATE.test(e.lastReviewed)) err('entity-last-reviewed', `Entity “${e.id}” lastReviewed must be ISO (YYYY-MM-DD).`, at);
    if (e.tier === null && e.tierBasis !== 'pending') err('entity-tier-basis', `Entity “${e.id}” has no tier but tierBasis is “${e.tierBasis}”.`, at);
    if (e.tier !== null && e.tierBasis === 'pending') err('entity-tier-basis', `Entity “${e.id}” has a tier but tierBasis is “pending”.`, at);

    if (e.evidenceStatus === 'unresolved' && !e.unresolvedReason?.trim())
      err('unresolved-reason', `Unresolved entity “${e.id}” must state why it is unresolved.`, at);

    // Sources exist; inline citations exist
    for (const id of e.sources) {
      used.add(id);
      if (!sourceById.has(id)) err('entity-source-missing', `Entity “${e.id}” cites unknown source “${id}”.`, at);
    }
    for (const [field, text] of proseFields(e)) {
      for (const id of extractCitationIds(text)) {
        if (!sourceById.has(id)) err('citation-missing', `Inline citation [^${id}] in ${field} of “${e.id}” has no source record.`, at);
      }
    }

    // Background must be cited unless unresolved or stub
    if (e.evidenceStatus !== 'unresolved' && !e.isStub && extractCitationIds(e.historicalBackground).length === 0)
      err('background-uncited', `Historical background of “${e.id}” carries no inline citation.`, at);

    // Documented records need at least one evidence-grade source
    if (e.evidenceStatus === 'documented') {
      const hasEvidence = e.sources.some((id) => EVIDENCE_SOURCE_TYPES.has(sourceById.get(id)?.type ?? ''));
      if (!hasEvidence) err('documented-needs-evidence', `“${e.id}” is marked documented but cites no primary, official, legal, academic, reference or journalism source.`, at);
    }

    // Verified facts must carry sources
    for (const [label, f] of [
      ['foundingDate', e.foundingDate],
      ['founder', e.founder],
      ['headquarters', e.headquarters],
    ] as const) {
      if (!f) continue;
      if (f.sources.length === 0) err('fact-unsourced', `${label} of “${e.id}” has no source.`, at);
      if (e.evidenceStatus === 'unresolved') err('fact-on-unresolved', `Unresolved “${e.id}” must not carry a verified ${label}.`, at);
    }

    // Timeline
    for (const t of e.timeline) {
      if (t.sources.length === 0) err('timeline-unsourced', `Timeline event “${t.label}” of “${e.id}” has no source.`, at);
      if (!Number.isInteger(t.year)) err('timeline-year', `Timeline event “${t.label}” of “${e.id}” needs an integer year.`, at);
    }

    // Connections
    const edgeKeys = new Set<string>();
    for (const c of e.connections) {
      const meta = RELATIONSHIP_TYPES[c.relationshipType];
      const label = `${e.id} —${c.relationshipType}→ ${c.targetEntityId}`;
      if (!meta) {
        err('edge-type', `Unknown relationship type on ${label}.`, at);
        continue;
      }
      if (c.targetEntityId === e.id) err('edge-self', `Self-loop on ${label}.`, at);
      if (!entityIds.has(c.targetEntityId)) err('edge-target', `Edge ${label} points to a missing entity.`, at);
      if (c.sources.length === 0) err('edge-unsourced', `Edge ${label} has no source.`, at);
      if (!c.description.trim()) err('edge-description', `Edge ${label} has no description.`, at);
      if (!meta.allowed.includes(c.evidenceStatus))
        err('edge-evidence-class', `Edge ${label} carries evidence class “${c.evidenceStatus}”, which is not allowed for “${c.relationshipType}” (allowed: ${meta.allowed.join(', ')}).`, at);
      if (c.evidenceStatus === 'documented') {
        const ok = c.sources.some((id) => EVIDENCE_SOURCE_TYPES.has(sourceById.get(id)?.type ?? ''));
        if (!ok) err('edge-documented-needs-evidence', `Documented edge ${label} needs at least one evidence-grade (non-claimant, non-creator) source.`, at);
      }
      if (c.evidenceStatus === 'scholarly') {
        const ok = c.sources.some((id) => ['academic', 'reference', 'primary'].includes(sourceById.get(id)?.type ?? ''));
        if (!ok) err('edge-scholarly-needs-scholarship', `Scholarly edge ${label} needs an academic, reference or primary source.`, at);
      }
      const key = `${c.relationshipType}|${c.targetEntityId}`;
      if (edgeKeys.has(key)) err('edge-duplicate', `Duplicate edge ${label}.`, at);
      edgeKeys.add(key);
      for (const id of c.sources) if (!sourceById.has(id)) err('edge-source-missing', `Edge ${label} cites unknown source “${id}”.`, at);
    }

    if (e.evidenceStatus !== 'unresolved' && e.sources.every((id) => ['editorial', 'creator'].includes(sourceById.get(id)?.type ?? '')))
      err('entity-needs-research', `“${e.id}” is not unresolved but cites only editorial/creator material.`, at);

    if (e.isStub && e.evidenceStatus !== 'unresolved') err('stub-status', `Stub “${e.id}” must remain unresolved until researched.`, at);
  }

  // Reverse duplicates (A→B and B→A with same symmetric type)
  const symmetric = new Set(['common-origin-with', 'scholarly-comparison', 'treaty-partner-of']);
  const seenSym = new Set<string>();
  for (const e of entities)
    for (const c of e.connections) {
      if (!symmetric.has(c.relationshipType)) continue;
      const k = [c.relationshipType, ...[e.id, c.targetEntityId].sort()].join('|');
      if (seenSym.has(k)) err('edge-duplicate-symmetric', `Symmetric edge ${c.relationshipType} between ${e.id} and ${c.targetEntityId} is recorded twice.`, { entityId: e.id });
      seenSym.add(k);
    }

  // Brief-named uncertain terms must be unresolved or unverified
  for (const id of BRIEF_UNCERTAIN_IDS) {
    const e = entities.find((x) => x.id === id);
    if (!e) err('brief-term-missing', `Brief-named uncertain label “${id}” is missing from the atlas.`, { entityId: id });
    else if (!['unresolved', 'unverified'].includes(e.evidenceStatus))
      err('brief-term-status', `“${id}” must be marked unresolved or unverified (is “${e.evidenceStatus}”).`, { entityId: id });
  }

  // Each category is populated
  for (const cat of categories) {
    if (!entities.some((e) => e.categories.includes(cat.slug))) err('category-empty', `Category “${cat.slug}” has no entities.`);
  }

  // Unused sources
  for (const s of sources) if (!used.has(s.id) && s.type !== 'editorial') warn('source-unused', `Source “${s.id}” is not cited by any entity.`, { sourceId: s.id });

  return issues;
}
