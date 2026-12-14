import type { CategorySlug, EdgeEvidence, Entity, EvidenceStatus, RelationshipType, Tier, TierId } from './types';
import { RELATIONSHIP_TYPES, type RelationshipGroup } from './relationships';

export const TIER_NODE_PREFIX = 'tier:';

export interface GraphNode {
  id: string;
  kind: 'entity' | 'tier';
  label: string;
  tier: TierId | null;
  category: CategorySlug | null;
  status: EvidenceStatus | null;
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relationshipType: RelationshipType;
  group: RelationshipGroup;
  evidence: EdgeEvidence;
  /** Plain-language sentence: "<source> <label> <target>". */
  sentence: string;
  description: string;
  sources: string[];
}

export interface Graph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** Connections dropped because they violate the edge rules (should be empty; validation catches these). */
  rejected: { from: string; to: string; reason: string }[];
}

export type EdgeRuleResult = { ok: true } | { ok: false; reason: string };

/**
 * The edge rules. An edge is drawn only if:
 *  - it has at least one source;
 *  - its relationship type is known;
 *  - its evidence class is permitted for that type (claims can never be drawn as documented);
 *  - both endpoints exist and differ.
 */
export function checkEdgeRule(
  c: { targetEntityId: string; relationshipType: RelationshipType; evidenceStatus: EdgeEvidence; sources: string[] },
  fromId: string,
  exists: (id: string) => boolean,
): EdgeRuleResult {
  const meta = RELATIONSHIP_TYPES[c.relationshipType];
  if (!meta) return { ok: false, reason: `unknown relationship type “${c.relationshipType}”` };
  if (c.sources.length === 0) return { ok: false, reason: 'no source cited' };
  if (!meta.allowed.includes(c.evidenceStatus))
    return { ok: false, reason: `evidence class “${c.evidenceStatus}” not permitted for “${c.relationshipType}”` };
  if (c.targetEntityId === fromId) return { ok: false, reason: 'self-loop' };
  if (!exists(c.targetEntityId)) return { ok: false, reason: `target “${c.targetEntityId}” does not exist` };
  return { ok: true };
}

export function edgeId(source: string, type: RelationshipType, target: string): string {
  return `${source}__${type}__${target}`;
}

/** Tier spine: the source map's own claimed ordering, drawn only as source-map edges. */
export function tierSpineEdges(tiers: Tier[]): GraphEdge[] {
  const ordered = [...tiers].sort((a, b) => b.order - a.order); // aether first
  const out: GraphEdge[] = [];
  for (let i = 0; i < ordered.length - 1; i++) {
    const hi = ordered[i];
    const lo = ordered[i + 1];
    out.push({
      id: edgeId(TIER_NODE_PREFIX + hi.id, 'source-map-hierarchy', TIER_NODE_PREFIX + lo.id),
      source: TIER_NODE_PREFIX + hi.id,
      target: TIER_NODE_PREFIX + lo.id,
      relationshipType: 'source-map-hierarchy',
      group: 'claim',
      evidence: 'source-map',
      sentence: `${hi.sourceLabel} ${RELATIONSHIP_TYPES['source-map-hierarchy'].label} ${lo.sourceLabel}`,
      description:
        'The poster stacks its tiers in this order. This is the mapmaker’s proposed hierarchy, reproduced as a claim; it does not establish that any group in a higher tier directs any group below it.',
      sources: ['dlm-letter-2023', 'wha-brief'],
    });
  }
  return out;
}

/**
 * Membership of an entity in a tier is drawn only when the poster itself places it there
 * (imported poster data, or a tier explicitly given in the brief). Tier-by-definition placements
 * are the atlas's inference, not the map's claim, so they are not drawn.
 */
export function tierMembershipEdges(entities: Entity[], tiers: Tier[]): GraphEdge[] {
  const out: GraphEdge[] = [];
  for (const e of entities) {
    if (!e.tier || e.tierBasis !== 'source-data') continue;
    const t = tiers.find((x) => x.id === e.tier)!;
    out.push({
      id: edgeId(TIER_NODE_PREFIX + t.id, 'source-map-hierarchy', e.id),
      source: TIER_NODE_PREFIX + t.id,
      target: e.id,
      relationshipType: 'source-map-hierarchy',
      group: 'claim',
      evidence: 'source-map',
      sentence: `The source map places “${e.sourceSpelling ?? e.name}” in the ${t.sourceLabel} tier`,
      description: 'Tier placement as recorded in the imported poster label list. A placement is the mapmaker’s claim, not a finding.',
      sources: ['dlm-letter-2023'],
    });
  }
  return out;
}

export function buildGraph(entities: Entity[], tiers: Tier[]): Graph {
  const ids = new Set(entities.map((e) => e.id));
  const byId = new Map(entities.map((e) => [e.id, e]));
  const nodes: GraphNode[] = [
    ...tiers.map<GraphNode>((t) => ({ id: TIER_NODE_PREFIX + t.id, kind: 'tier', label: t.sourceLabel, tier: t.id, category: null, status: null, x: 0, y: 0 })),
    ...entities.map<GraphNode>((e) => ({ id: e.id, kind: 'entity', label: e.name, tier: e.tier, category: e.categories[0], status: e.evidenceStatus, x: 0, y: 0 })),
  ];
  const edges: GraphEdge[] = [...tierSpineEdges(tiers), ...tierMembershipEdges(entities, tiers)];
  const rejected: Graph['rejected'] = [];
  for (const e of entities) {
    for (const c of e.connections) {
      const rule = checkEdgeRule(c, e.id, (id) => ids.has(id));
      if (!rule.ok) {
        rejected.push({ from: e.id, to: c.targetEntityId, reason: rule.reason });
        continue;
      }
      const target = byId.get(c.targetEntityId)!;
      edges.push({
        id: edgeId(e.id, c.relationshipType, c.targetEntityId),
        source: e.id,
        target: c.targetEntityId,
        relationshipType: c.relationshipType,
        group: RELATIONSHIP_TYPES[c.relationshipType].group,
        evidence: c.evidenceStatus,
        sentence: `${e.name} ${RELATIONSHIP_TYPES[c.relationshipType].label} ${target.name}`,
        description: c.description,
        sources: c.sources,
      });
    }
  }
  return { nodes, edges, rejected };
}

export interface GraphView {
  evidence: EdgeEvidence[];
  hideIsolated: boolean;
  showDegrees: boolean;
  showTiers: boolean;
  categories: CategorySlug[];
  focus?: string | null;
}

export const DEFAULT_GRAPH_VIEW: GraphView = {
  evidence: ['documented', 'scholarly', 'source-map', 'disputed'],
  hideIsolated: true,
  showDegrees: false,
  showTiers: true,
  categories: [],
  focus: null,
};

/** Filters the graph for display. Edges are only shown when both endpoints are visible. */
export function viewGraph(g: Graph, v: GraphView): { nodes: GraphNode[]; edges: GraphEdge[] } {
  let nodes = g.nodes.filter((n) => {
    if (n.kind === 'tier') return v.showTiers;
    if (!v.showDegrees && n.category === 'scottish-rite-degrees') return false;
    if (v.categories.length && (!n.category || !v.categories.includes(n.category))) return false;
    return true;
  });
  let visible = new Set(nodes.map((n) => n.id));
  let edges = g.edges.filter((e) => v.evidence.includes(e.evidence) && visible.has(e.source) && visible.has(e.target));

  if (v.focus && visible.has(v.focus)) {
    const keep = new Set<string>([v.focus]);
    for (const e of edges) {
      if (e.source === v.focus) keep.add(e.target);
      if (e.target === v.focus) keep.add(e.source);
    }
    nodes = nodes.filter((n) => keep.has(n.id));
    visible = keep;
    edges = edges.filter((e) => keep.has(e.source) && keep.has(e.target));
  }

  if (v.hideIsolated) {
    const linked = new Set<string>();
    for (const e of edges) {
      linked.add(e.source);
      linked.add(e.target);
    }
    nodes = nodes.filter((n) => linked.has(n.id) || n.id === v.focus);
  }
  return { nodes, edges };
}

/**
 * Deterministic layout. Category bands start as clusters on a ring (editorial order), then a fixed
 * number of force-relaxation steps pull linked records together and push others apart. No randomness
 * is used, so the same data always gives the same picture. The source map's tier spine is placed in a
 * separate column to the left. Positions never encode influence.
 */
export function layoutGraph<N extends Pick<GraphNode, 'id' | 'kind' | 'tier' | 'category'>>(
  nodes: N[],
  categoryOrder: CategorySlug[],
  tierOrder: TierId[],
  spacing = 64,
  edges: Pick<GraphEdge, 'source' | 'target'>[] = [],
  iterations = 260,
): Map<string, { x: number; y: number }> {
  const pos = new Map<string, { x: number; y: number }>();
  const tierNodes = nodes.filter((n) => n.kind === 'tier');
  const clusters = new Map<CategorySlug, N[]>();
  for (const n of nodes) {
    if (n.kind !== 'entity' || !n.category) continue;
    if (!clusters.has(n.category)) clusters.set(n.category, []);
    clusters.get(n.category)!.push(n);
  }
  const ordered = categoryOrder.filter((c) => clusters.has(c));
  const centres = new Map<CategorySlug, { x: number; y: number }>();

  if (ordered.length) {
    const radiusOf = (count: number) => spacing * Math.sqrt(count) * 0.75 + spacing * 0.8;
    const diameters = ordered.map((c) => 2 * radiusOf(clusters.get(c)!.length) + spacing * 0.6);
    const circumference = diameters.reduce((a, b) => a + b, 0);
    const R = Math.max(Math.max(...diameters) / 2, circumference / (2 * Math.PI));
    const golden = Math.PI * (3 - Math.sqrt(5));
    let acc = 0;
    ordered.forEach((cat, i) => {
      const angle = ((acc + diameters[i] / 2) / circumference) * Math.PI * 2 - Math.PI / 2;
      acc += diameters[i];
      const cx = ordered.length === 1 ? 0 : Math.cos(angle) * R;
      const cy = ordered.length === 1 ? 0 : Math.sin(angle) * R;
      centres.set(cat, { x: cx, y: cy });
      const members = [...clusters.get(cat)!].sort((a, b) => a.id.localeCompare(b.id));
      members.forEach((n, k) => {
        const r = spacing * 0.75 * Math.sqrt(k + 0.5);
        const t = k * golden;
        pos.set(n.id, { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) });
      });
    });
  }

  const ids = [...pos.keys()];
  if (edges.length && ids.length > 1 && iterations > 0) relax(pos, ids, edges, nodes, centres, spacing, iterations);

  // Round, then place the tier spine in its own column left of the entity nodes.
  let minX = Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [id, p] of pos) {
    const r = { x: Math.round(p.x), y: Math.round(p.y) };
    pos.set(id, r);
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxY = Math.max(maxY, r.y);
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxY = 0;
  }
  const midY = (minY + maxY) / 2;
  const tierGap = 110;
  for (const n of tierNodes) {
    const i = tierOrder.indexOf(n.tier!);
    pos.set(n.id, { x: Math.round(minX - 260), y: Math.round(midY + ((tierOrder.length - 1) / 2 - i) * tierGap) });
  }
  return pos;
}

function relax<N extends Pick<GraphNode, 'id' | 'category'>>(
  pos: Map<string, { x: number; y: number }>,
  ids: string[],
  edges: Pick<GraphEdge, 'source' | 'target'>[],
  nodes: N[],
  centres: Map<CategorySlug, { x: number; y: number }>,
  spacing: number,
  iterations: number,
) {
  const index = new Map(ids.map((id, i) => [id, i]));
  const n = ids.length;
  const xs = Float64Array.from(ids, (id) => pos.get(id)!.x);
  const ys = Float64Array.from(ids, (id) => pos.get(id)!.y);
  const cat = ids.map((id) => nodes.find((x) => x.id === id)?.category ?? null);
  const links = edges.map((e) => [index.get(e.source), index.get(e.target)]).filter((l): l is [number, number] => l[0] !== undefined && l[1] !== undefined && l[0] !== l[1]);
  const k = spacing * 1.25;
  const cutoff2 = (k * 4) ** 2; // repulsion is local, so separate components cannot drift apart
  // Cluster anchors are pulled in towards the middle so that bands stay grouped but compact.
  const anchor = new Map([...centres].map(([c, p]) => [c, { x: p.x * 0.45, y: p.y * 0.45 }]));
  const dx = new Float64Array(n);
  const dy = new Float64Array(n);
  for (let it = 0; it < iterations; it++) {
    const temp = k * 1.5 * (1 - it / iterations) + 1;
    dx.fill(0);
    dy.fill(0);
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        let ddx = xs[i] - xs[j];
        let ddy = ys[i] - ys[j];
        let d2 = ddx * ddx + ddy * ddy;
        if (d2 > cutoff2) continue;
        if (d2 < 0.01) {
          // Deterministic tie-break for coincident points.
          ddx = (i - j) * 0.1;
          ddy = (j - i) * 0.07;
          d2 = ddx * ddx + ddy * ddy;
        }
        const f = (k * k) / d2;
        dx[i] += ddx * f;
        dy[i] += ddy * f;
        dx[j] -= ddx * f;
        dy[j] -= ddy * f;
      }
    for (const [a, b] of links) {
      const ddx = xs[a] - xs[b];
      const ddy = ys[a] - ys[b];
      const d = Math.sqrt(ddx * ddx + ddy * ddy) || 0.01;
      const f = d / k;
      dx[a] -= ddx * f;
      dy[a] -= ddy * f;
      dx[b] += ddx * f;
      dy[b] += ddy * f;
    }
    for (let i = 0; i < n; i++) {
      const c = cat[i] ? anchor.get(cat[i]!) : undefined;
      if (c) {
        dx[i] += (c.x - xs[i]) * 0.12;
        dy[i] += (c.y - ys[i]) * 0.12;
      }
      const d = Math.sqrt(dx[i] * dx[i] + dy[i] * dy[i]);
      if (d > 0) {
        const m = Math.min(d, temp) / d;
        xs[i] += dx[i] * m;
        ys[i] += dy[i] * m;
      }
    }
  }
  ids.forEach((id, i) => pos.set(id, { x: xs[i], y: ys[i] }));
}

/** Adjacency summary used by the "Why is this connected?" drawer and mobile list view. */
export function edgesFor(edges: GraphEdge[], id: string): { outgoing: GraphEdge[]; incoming: GraphEdge[] } {
  return { outgoing: edges.filter((e) => e.source === id), incoming: edges.filter((e) => e.target === id) };
}
