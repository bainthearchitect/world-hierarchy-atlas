import { ENTITIES, SOURCE_LABEL_FILE } from './atlas';
import { CATEGORIES, CATEGORY_BY_SLUG } from './categories';
import { TIERS, TIER_BY_ID, TIER_ORDER } from './tiers';
import { SOURCES } from './sources';
import { stripCitations } from '@/lib/citations';
import { toCsv } from '@/lib/csv';
import { buildGraph, layoutGraph, viewGraph, DEFAULT_GRAPH_VIEW } from '@/lib/graph';
import { graphToSvg } from '@/lib/graph-svg';
import { DEFAULT_REVIEW_DATE } from './define';

export const ATTRIBUTION =
  'Independent, unaffiliated research companion to the 2023 World Hierarchy pyramid by Dylan Louis Monroe (Deep State Mapping Project). Source artwork © 2023 Dylan Louis Monroe; not reproduced.';
export const DISCLAIMER =
  'Placement on the source map is the mapmaker’s claim, not a finding. No relationship of control, guilt, coordination or membership is implied by proximity, tier or category.';

export function entitiesJson() {
  return {
    title: 'World Hierarchy Atlas — entity dataset',
    attribution: ATTRIBUTION,
    disclaimer: DISCLAIMER,
    datasetReviewed: DEFAULT_REVIEW_DATE,
    posterLabelListImported: SOURCE_LABEL_FILE.labels.length > 0,
    schema: 'See README.md § Data schema. Prose fields contain inline citation markers of the form [^source-id].',
    tiers: TIERS,
    categories: CATEGORIES,
    entities: ENTITIES,
  };
}

export function entitiesCsv(): string {
  const rows = ENTITIES.map((e) => ({
    id: e.id,
    name: e.name,
    sourceSpelling: e.sourceSpelling ?? '',
    sourceSpellingVerified: e.sourceSpellingVerified ? 'yes' : 'no',
    canonicalName: e.canonicalName ?? '',
    aliases: e.aliases,
    tier: e.tier ? TIER_BY_ID[e.tier].sourceLabel : '',
    tierBasis: e.tierBasis,
    categories: e.categories.map((c) => CATEGORY_BY_SLUG[c].name),
    entityType: e.entityType,
    regions: e.regions,
    period: e.period,
    evidenceStatus: e.evidenceStatus,
    sourceMapPresence: e.sourceMapPresence,
    shortDescription: stripCitations(e.shortDescription),
    foundingDate: e.foundingDate?.value ?? '',
    founder: e.founder?.value ?? '',
    headquarters: e.headquarters?.value ?? '',
    sourceMapClaim: stripCitations(e.sourceMapClaim),
    independentAssessment: stripCitations(e.independentAssessment),
    unresolvedReason: e.unresolvedReason ? stripCitations(e.unresolvedReason) : '',
    connections: e.connections.map((c) => `${c.relationshipType}:${c.targetEntityId} (${c.evidenceStatus})`),
    sources: e.sources,
    lastReviewed: e.lastReviewed,
    path: `/entities/${e.id}/`,
  }));
  type Row = (typeof rows)[number];
  const cols: { key: keyof Row & string; header: string }[] = (Object.keys(rows[0]) as (keyof Row & string)[]).map((k) => ({ key: k, header: k }));
  return toCsv(rows, cols);
}

export function sourcesJson() {
  return { title: 'World Hierarchy Atlas — sources', attribution: ATTRIBUTION, disclaimer: DISCLAIMER, sources: SOURCES };
}

export function connectionsJson() {
  const g = buildGraph(ENTITIES, TIERS);
  return { title: 'World Hierarchy Atlas — relationship edges', attribution: ATTRIBUTION, disclaimer: DISCLAIMER, edges: g.edges, rejected: g.rejected };
}

export function overviewSvg(): string {
  const g = buildGraph(ENTITIES, TIERS);
  const v = viewGraph(g, DEFAULT_GRAPH_VIEW);
  const pos = layoutGraph(v.nodes, CATEGORIES.map((c) => c.slug), TIER_ORDER, 64, v.edges);
  const nodes = v.nodes.map((n) => ({ ...n, ...(pos.get(n.id) ?? { x: 0, y: 0 }) }));
  return graphToSvg(nodes, v.edges, {
    title: 'World Hierarchy Atlas — overview of evidenced relationships',
    subtitle: `Connected records only; Scottish Rite degrees collapsed. Dataset reviewed ${DEFAULT_REVIEW_DATE}.`,
    footer: [ATTRIBUTION, DISCLAIMER],
  });
}
