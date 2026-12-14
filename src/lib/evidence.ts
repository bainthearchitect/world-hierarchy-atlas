import type { EdgeEvidence, EvidenceStatus, SourceMapPresence, TierBasis } from './types';

/** The five kinds of statement the atlas keeps apart (see /methodology). */
export const STATEMENT_KINDS = [
  {
    id: 'source-map-claim',
    label: 'Source-map claim',
    description: 'What the 2023 poster asserts or implies by placing a label in a tier. Attributed to the mapmaker; never endorsed.',
  },
  {
    id: 'documented-fact',
    label: 'Documented fact',
    description: 'A statement supported by primary records, official publications, court records or mainstream scholarship, cited inline.',
  },
  {
    id: 'interpretation',
    label: 'Interpretation',
    description: 'Religious, philosophical, symbolic or scholarly readings. Presented as readings, with the tradition or scholar named.',
  },
  {
    id: 'unverified-claim',
    label: 'Unverified claim',
    description: 'Allegations made by third-party authors that lack credible supporting evidence. Attributed and contextualised, never asserted.',
  },
  {
    id: 'unknown',
    label: 'Unknown / unresolved',
    description: 'Labels whose meaning or referent could not be established. The reason is stated and an editorial TODO is open.',
  },
] as const;

export interface StatusMeta {
  label: string;
  short: string;
  description: string;
  /** CSS custom-property name suffix: --ev-<token> */
  token: string;
  icon: string;
  statementKind: (typeof STATEMENT_KINDS)[number]['id'];
}

export const EVIDENCE_STATUS: Record<EvidenceStatus, StatusMeta> = {
  documented: {
    label: 'Documented',
    short: 'Documented',
    description: 'The entity exists and its core facts are supported by primary, official or scholarly sources.',
    token: 'documented',
    icon: 'BadgeCheck',
    statementKind: 'documented-fact',
  },
  interpretive: {
    label: 'Interpretive',
    short: 'Interpretive',
    description: 'A religious, philosophical or mythological concept: documented as a text or tradition, not as an empirical claim.',
    token: 'interpretive',
    icon: 'BookOpen',
    statementKind: 'interpretation',
  },
  disputed: {
    label: 'Disputed',
    short: 'Disputed',
    description: 'Something real is documented, but popular claims about it are contested or contradicted by evidence.',
    token: 'disputed',
    icon: 'TriangleAlert',
    statementKind: 'unverified-claim',
  },
  unverified: {
    label: 'Unverified',
    short: 'Unverified',
    description: 'Asserted by claimant literature without credible supporting evidence. No existence or activity is established.',
    token: 'unverified',
    icon: 'CircleHelp',
    statementKind: 'unverified-claim',
  },
  unresolved: {
    label: 'Unresolved',
    short: 'Unresolved',
    description: 'The label’s meaning or referent could not be established. A reason and research TODO are recorded.',
    token: 'unresolved',
    icon: 'CircleDashed',
    statementKind: 'unknown',
  },
};

export const EVIDENCE_STATUS_ORDER: EvidenceStatus[] = ['documented', 'interpretive', 'disputed', 'unverified', 'unresolved'];

export interface EdgeMeta {
  label: string;
  description: string;
  token: string;
  /** SVG stroke-dasharray; undefined = solid. */
  dash?: string;
  /** Draw a contrasting outline (used for disputed claims). */
  outline: boolean;
  legend: string;
}

/** Visual language of graph edges, as specified in the brief. */
export const EDGE_EVIDENCE: Record<EdgeEvidence, EdgeMeta> = {
  documented: {
    label: 'Documented',
    description: 'A formal, verifiable relationship (membership, statute, ownership, treaty) supported by primary or official sources.',
    token: 'documented',
    outline: false,
    legend: 'Solid green line',
  },
  scholarly: {
    label: 'Historical / scholarly',
    description: 'A historical lineage, textual dependency or comparison made in mainstream scholarship.',
    token: 'interpretive',
    dash: '9 6',
    outline: false,
    legend: 'Dashed blue line',
  },
  'source-map': {
    label: 'Claimed by source map only',
    description: 'A relationship proposed by the mapmaker (or implied by the poster’s hierarchy) with no independent support.',
    token: 'unverified',
    dash: '2 6',
    outline: false,
    legend: 'Dotted amber line',
  },
  disputed: {
    label: 'Disputed / unsupported',
    description: 'A claim advanced by third-party literature that evidence does not support or that is actively contradicted.',
    token: 'disputed',
    dash: '2 6',
    outline: true,
    legend: 'Red-outlined dotted line',
  },
};

export const EDGE_EVIDENCE_ORDER: EdgeEvidence[] = ['documented', 'scholarly', 'source-map', 'disputed'];

/** Hex colours for contexts without CSS variables (SVG export, PDFs). Dark-background variants. */
export const EVIDENCE_HEX: Record<string, string> = {
  documented: '#5fbf8a',
  interpretive: '#6fa8e8',
  unverified: '#e0a43a',
  disputed: '#e5675f',
  unresolved: '#a99bd6',
};

/** Darker variants for parchment / print backgrounds (WCAG AA on #f3ebd9). */
export const EVIDENCE_HEX_ON_LIGHT: Record<string, string> = {
  documented: '#23683f',
  interpretive: '#1f5b9e',
  unverified: '#8a5a00',
  disputed: '#a3302a',
  unresolved: '#5b4a99',
};

export const PRESENCE_META: Record<SourceMapPresence, { label: string; description: string }> = {
  'brief-confirmed': {
    label: 'Named in project brief',
    description: 'The commissioning brief identifies this label as appearing on the source map.',
  },
  'source-data': {
    label: 'Matched to poster label list',
    description: 'Matched against the imported poster label list (atlas-data.json).',
  },
  unverified: {
    label: 'Presence unverified',
    description: 'Seeded as a documented exemplar of its category band. Whether the poster names it has not been confirmed.',
  },
};

export const TIER_BASIS_META: Record<TierBasis, { label: string; description: string }> = {
  'source-data': { label: 'Tier from poster data', description: 'The imported poster label list places this label in the tier.' },
  'tier-definition': {
    label: 'Tier by definition',
    description: 'The tier’s own title names this subject (e.g. “Think Tanks” in the Silver tier). Not a verified placement of this specific label.',
  },
  pending: { label: 'Tier pending', description: 'The tier cannot be determined without the poster label list.' },
};
