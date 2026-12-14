import type { Entity } from '@/lib/types';
import { defineEntity, DEFAULT_REVIEW_DATE } from './define';
import { UNRESOLVED_ENTITIES } from './entities/unresolved';
import { SPIRITUAL_ENTITIES } from './entities/spiritual';
import { SCOTTISH_RITE_DEGREES } from './entities/scottish-rite';
import { RELIGION_BLOODLINE_ENTITIES } from './entities/religion-bloodlines';
import { SOCIETY_ENTITIES } from './entities/societies';
import { COUNCIL_INTELLIGENCE_ENTITIES } from './entities/councils-intelligence';
import { LAW_GOVERNMENT_ENTITIES } from './entities/law-government';
import { FINANCE_CORPORATE_ENTITIES } from './entities/finance-corporations';
import { MEDIA_RHETORIC_ENTITIES } from './entities/media-rhetoric';
import sourceLabels from './generated/source-labels.json';
import { slugify } from '@/lib/format';

import type { ImportedLabel } from '@/lib/import-labels';
export type { ImportedLabel };

interface SourceLabelFile {
  generatedAt: string | null;
  sourceFile: string | null;
  labels: ImportedLabel[];
}

export const SOURCE_LABEL_FILE = sourceLabels as SourceLabelFile;

export const SEEDED_ENTITIES: Entity[] = [
  ...UNRESOLVED_ENTITIES,
  ...SPIRITUAL_ENTITIES,
  ...RELIGION_BLOODLINE_ENTITIES,
  ...SOCIETY_ENTITIES,
  ...SCOTTISH_RITE_DEGREES,
  ...COUNCIL_INTELLIGENCE_ENTITIES,
  ...LAW_GOVERNMENT_ENTITIES,
  ...FINANCE_CORPORATE_ENTITIES,
  ...MEDIA_RHETORIC_ENTITIES,
];

/**
 * Applies the imported poster label list (if any):
 *  - matched seeded records gain the exact poster spelling and, where given, the poster tier;
 *  - unmatched labels become explicit "unresolved — research needed" stub records.
 * Never edits research prose; only provenance fields change.
 */
export function applySourceLabels(seeded: Entity[], labels: ImportedLabel[]): Entity[] {
  const byId = new Map(seeded.map((e) => [e.id, { ...e }]));
  const stubs: Entity[] = [];
  const stubIds = new Set<string>();

  for (const l of labels) {
    if (l.duplicateOf) {
      const d = byId.get(l.duplicateOf);
      if (d)
        d.editorialTodos = [
          ...d.editorialTodos,
          `The poster label list also contains “${l.label}” (path: ${l.path}). Confirm whether it is a second label for this record or a separate entry.`,
        ];
      continue;
    }
    const target = l.matchedEntityId ? byId.get(l.matchedEntityId) : undefined;
    if (target) {
      target.sourceMapPresence = 'source-data';
      target.sourceSpelling = l.label;
      target.sourceSpellingVerified = true;
      if (l.tier) {
        target.tier = l.tier;
        target.tierBasis = 'source-data';
      }
      target.sourceMapClaim = `The label “${l.label}” appears in the imported poster label list${l.tier ? ` within the ${l.tier} tier` : ''} (path: ${l.path}). ${
        target.evidenceStatus === 'unresolved' ? 'Its meaning is not explained there.' : 'Placement on the map is the mapmaker’s claim; see the independent assessment.'
      }`;
      target.editorialTodos = target.editorialTodos.filter((t) => !t.startsWith('Verify presence'));
      continue;
    }
    let id = `label-${slugify(l.label)}`;
    let n = 2;
    while (stubIds.has(id) || byId.has(id)) id = `label-${slugify(l.label)}-${n++}`;
    stubIds.add(id);
    stubs.push({
      ...defineEntity({
        id,
        name: l.label,
        sourceSpelling: l.label,
        sourceSpellingVerified: true,
        sourceMapPresence: 'source-data',
        tier: l.tier,
        tierBasis: l.tier ? 'source-data' : 'pending',
        categories: ['unresolved-labels'],
        entityType: 'label',
        period: 'undated',
        regions: ['Non-geographic'],
        shortDescription: 'A label imported from the poster label list that has not yet been researched.',
        historicalBackground: 'Not yet researched.',
        purposeAndActivities: 'Not yet researched.',
        sourceMapClaim: `The label “${l.label}” appears in the imported poster label list${l.tier ? ` within the ${l.tier} tier` : ''} (path: ${l.path}).`,
        independentAssessment: 'Unresolved: research has not started. No claim about this label should be relied on.',
        evidenceStatus: 'unresolved',
        unresolvedReason: 'Imported automatically from the poster label list; no editor has yet researched it.',
        sources: ['dlm-letter-2023'],
        lastReviewed: DEFAULT_REVIEW_DATE,
        editorialTodos: [
          'Research this label and replace the stub with a dossier, or record why it remains unresolved.',
          ...(l.candidates?.length ? [`The label matched several records (${l.candidates.join(', ')}); decide which, if any, it refers to.`] : []),
        ],
      }),
      isStub: true,
    });
  }
  return [...byId.values(), ...stubs];
}

export const ENTITIES: Entity[] = applySourceLabels(SEEDED_ENTITIES, SOURCE_LABEL_FILE.labels);

export const ENTITY_BY_ID: Record<string, Entity> = Object.fromEntries(ENTITIES.map((e) => [e.id, e]));

export function getEntity(id: string): Entity | undefined {
  return ENTITY_BY_ID[id];
}
