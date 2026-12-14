import type { EdgeEvidence, RelationshipType } from './types';

export type RelationshipGroup = 'institutional' | 'scholarly' | 'claim';

export interface RelationshipMeta {
  label: string; // reads "<source> <label> <target>"
  inverseLabel: string; // reads "<target> <inverseLabel> <source>"
  group: RelationshipGroup;
  /** Evidence classes this relationship type may carry. Claims can never be "documented". */
  allowed: EdgeEvidence[];
}

const INSTITUTIONAL: EdgeEvidence[] = ['documented', 'scholarly'];
const SCHOLARLY: EdgeEvidence[] = ['scholarly', 'documented'];
const CLAIM: EdgeEvidence[] = ['source-map', 'disputed'];

export const RELATIONSHIP_TYPES: Record<RelationshipType, RelationshipMeta> = {
  'degree-of': { label: 'is a degree conferred by', inverseLabel: 'confers the degree', group: 'institutional', allowed: INSTITUTIONAL },
  'part-of': { label: 'is part of', inverseLabel: 'includes', group: 'institutional', allowed: INSTITUTIONAL },
  'organ-of': { label: 'is a principal organ of', inverseLabel: 'has as a principal organ', group: 'institutional', allowed: INSTITUTIONAL },
  'subsidiary-of': { label: 'is a subsidiary of', inverseLabel: 'is the parent company of', group: 'institutional', allowed: INSTITUTIONAL },
  'successor-of': { label: 'is the institutional successor of', inverseLabel: 'was succeeded by', group: 'institutional', allowed: INSTITUTIONAL },
  'established-by': { label: 'was established by', inverseLabel: 'established', group: 'institutional', allowed: INSTITUTIONAL },
  'founded-by-members-of': { label: 'was founded by members of', inverseLabel: 'had members who founded', group: 'institutional', allowed: INSTITUTIONAL },
  'hosted-by': { label: 'is hosted by', inverseLabel: 'hosts', group: 'institutional', allowed: INSTITUTIONAL },
  'shareholder-of': { label: 'is a shareholder of', inverseLabel: 'has as a shareholder', group: 'institutional', allowed: INSTITUTIONAL },
  'member-of': { label: 'is a member of', inverseLabel: 'has as a member', group: 'institutional', allowed: INSTITUTIONAL },
  'treaty-partner-of': { label: 'has a formal agreement with', inverseLabel: 'has a formal agreement with', group: 'institutional', allowed: INSTITUTIONAL },
  oversees: { label: 'has statutory oversight of', inverseLabel: 'is overseen by', group: 'institutional', allowed: INSTITUTIONAL },
  'funded-by': { label: 'was funded by', inverseLabel: 'funded', group: 'institutional', allowed: INSTITUTIONAL },
  'liaison-with': { label: 'maintains a documented liaison with', inverseLabel: 'has a documented liaison from', group: 'institutional', allowed: INSTITUTIONAL },
  'occupies-former-site-of': { label: 'occupies land formerly held by', inverseLabel: 'formerly held land now occupied by', group: 'institutional', allowed: INSTITUTIONAL },
  acquired: { label: 'acquired', inverseLabel: 'was acquired by', group: 'institutional', allowed: INSTITUTIONAL },
  'religious-order-within': { label: 'is a religious body within', inverseLabel: 'contains the religious body', group: 'institutional', allowed: INSTITUTIONAL },
  'recognised-by': { label: 'is formally recognised by', inverseLabel: 'formally recognises', group: 'institutional', allowed: INSTITUTIONAL },
  'received-assets-of': { label: 'received property formerly held by', inverseLabel: 'had its property transferred to', group: 'institutional', allowed: INSTITUTIONAL },
  'common-origin-with': { label: 'shares a documented common origin with', inverseLabel: 'shares a documented common origin with', group: 'institutional', allowed: INSTITUTIONAL },
  'operated-within': { label: 'recruited and operated within', inverseLabel: 'was used as a recruiting ground by', group: 'institutional', allowed: INSTITUTIONAL },
  'contractor-to': { label: 'is a contractor to', inverseLabel: 'contracts with', group: 'institutional', allowed: INSTITUTIONAL },

  'historical-precursor-of': { label: 'is a historical precursor of', inverseLabel: 'has as a historical precursor', group: 'scholarly', allowed: SCHOLARLY },
  'scholarly-comparison': { label: 'is compared by scholars with', inverseLabel: 'is compared by scholars with', group: 'scholarly', allowed: ['scholarly'] },
  'theological-ordering': { label: 'is ordered within', inverseLabel: 'orders', group: 'scholarly', allowed: SCHOLARLY },
  'textual-source-of': { label: 'is a textual source for', inverseLabel: 'draws on the text', group: 'scholarly', allowed: SCHOLARLY },
  'reinterpretation-of': { label: 'is a modern reinterpretation of', inverseLabel: 'is reinterpreted by', group: 'scholarly', allowed: SCHOLARLY },
  'term-coined-in': { label: 'is a term that originated with', inverseLabel: 'originated the term', group: 'scholarly', allowed: SCHOLARLY },
  'historically-aligned-with': { label: 'was historically aligned with', inverseLabel: 'had as historical allies', group: 'scholarly', allowed: SCHOLARLY },

  'source-map-hierarchy': { label: 'is placed by the source map above', inverseLabel: 'is placed by the source map below', group: 'claim', allowed: ['source-map'] },
  'alleged-control': { label: 'is alleged (without established evidence) to direct', inverseLabel: 'is alleged (without established evidence) to be directed by', group: 'claim', allowed: CLAIM },
  'alleged-descent': { label: 'is alleged (without established evidence) to descend from', inverseLabel: 'is alleged (without established evidence) to have descendants in', group: 'claim', allowed: CLAIM },
  'alleged-origin': { label: 'is alleged (without established evidence) to originate in', inverseLabel: 'is alleged (without established evidence) to be the origin of', group: 'claim', allowed: CLAIM },
  'alleged-guardian-of': { label: 'is alleged (without established evidence) to guard', inverseLabel: 'is alleged (without established evidence) to be guarded by', group: 'claim', allowed: CLAIM },
};

/** Relationship types that assert influence or causation. They may only be drawn as claims. */
export const CAUSAL_TYPES: RelationshipType[] = ['alleged-control', 'alleged-descent', 'alleged-origin', 'alleged-guardian-of', 'source-map-hierarchy'];
