import { describe, expect, it } from 'vitest';
import { ENTITIES } from '@/data/atlas';
import { TIERS, TIER_ORDER } from '@/data/tiers';
import { CATEGORIES } from '@/data/categories';
import { RELATIONSHIP_TYPES, CAUSAL_TYPES } from '@/lib/relationships';
import { DEFAULT_GRAPH_VIEW, buildGraph, checkEdgeRule, layoutGraph, tierSpineEdges, viewGraph } from '@/lib/graph';
import type { Connection, EdgeEvidence, RelationshipType } from '@/lib/types';

const exists = (id: string) => ['a', 'b'].includes(id);
const c = (relationshipType: RelationshipType, evidenceStatus: EdgeEvidence, sources = ['s'], targetEntityId = 'b'): Connection => ({
  targetEntityId,
  relationshipType,
  evidenceStatus,
  description: 'x',
  sources,
});

describe('edge rules', () => {
  it('rejects edges without sources', () => {
    expect(checkEdgeRule(c('member-of', 'documented', []), 'a', exists)).toEqual({ ok: false, reason: 'no source cited' });
  });

  it('never allows a causal or control claim to be drawn as documented or scholarly', () => {
    for (const t of CAUSAL_TYPES) {
      expect(checkEdgeRule(c(t, 'documented'), 'a', exists).ok, t).toBe(false);
      expect(checkEdgeRule(c(t, 'scholarly'), 'a', exists).ok, t).toBe(false);
    }
  });

  it('allows claims only as source-map or disputed', () => {
    expect(checkEdgeRule(c('alleged-control', 'disputed'), 'a', exists).ok).toBe(true);
    expect(checkEdgeRule(c('alleged-control', 'source-map'), 'a', exists).ok).toBe(true);
    expect(checkEdgeRule(c('source-map-hierarchy', 'disputed'), 'a', exists).ok).toBe(false);
  });

  it('keeps institutional types out of claim classes', () => {
    expect(checkEdgeRule(c('member-of', 'source-map'), 'a', exists).ok).toBe(false);
    expect(checkEdgeRule(c('scholarly-comparison', 'documented'), 'a', exists).ok).toBe(false);
  });

  it('rejects self-loops and missing targets', () => {
    expect(checkEdgeRule(c('part-of', 'documented', ['s'], 'a'), 'a', exists).ok).toBe(false);
    expect(checkEdgeRule(c('part-of', 'documented', ['s'], 'zzz'), 'a', exists).ok).toBe(false);
  });

  it('labels every relationship type in both directions', () => {
    for (const [id, m] of Object.entries(RELATIONSHIP_TYPES)) {
      expect(m.label, id).toBeTruthy();
      expect(m.inverseLabel, id).toBeTruthy();
      expect(m.allowed.length, id).toBeGreaterThan(0);
      if (m.group === 'claim') expect(m.allowed).not.toContain('documented');
      if (m.group === 'claim') expect(m.label).toMatch(/alleged|source map/);
    }
  });
});

describe('graph construction', () => {
  const g = buildGraph(ENTITIES, TIERS);

  it('draws every dataset edge (none rejected)', () => {
    expect(g.rejected).toEqual([]);
    expect(g.edges.length).toBeGreaterThan(ENTITIES.reduce((a, e) => a + e.connections.length, 0) - 1);
  });

  it('draws the tier spine only as source-map claims, in poster order', () => {
    const spine = tierSpineEdges(TIERS);
    expect(spine).toHaveLength(4);
    expect(spine.every((e) => e.evidence === 'source-map' && e.relationshipType === 'source-map-hierarchy')).toBe(true);
    expect(spine[0].source).toBe('tier:aether');
    expect(spine[3].target).toBe('tier:bronze');
  });

  it('never draws a tier-membership edge from an inferred (by-definition) tier', () => {
    expect(g.edges.filter((e) => e.source.startsWith('tier:') && !e.target.startsWith('tier:'))).toEqual([]);
  });

  it('filters by evidence class and hides isolated nodes', () => {
    const v = viewGraph(g, { ...DEFAULT_GRAPH_VIEW, evidence: ['documented'] });
    expect(v.edges.every((e) => e.evidence === 'documented')).toBe(true);
    const linked = new Set(v.edges.flatMap((e) => [e.source, e.target]));
    expect(v.nodes.every((n) => linked.has(n.id))).toBe(true);
  });

  it('collapses Scottish Rite degrees unless asked', () => {
    const hidden = viewGraph(g, { ...DEFAULT_GRAPH_VIEW, hideIsolated: false });
    expect(hidden.nodes.some((n) => n.category === 'scottish-rite-degrees')).toBe(false);
    const shown = viewGraph(g, { ...DEFAULT_GRAPH_VIEW, hideIsolated: false, showDegrees: true });
    expect(shown.nodes.filter((n) => n.category === 'scottish-rite-degrees')).toHaveLength(30);
  });

  it('focuses on one record and its neighbours', () => {
    const v = viewGraph(g, { ...DEFAULT_GRAPH_VIEW, focus: 'bank-for-international-settlements' });
    expect(v.nodes.map((n) => n.id)).toContain('federal-reserve');
    expect(v.edges.every((e) => e.source === 'bank-for-international-settlements' || e.target === 'bank-for-international-settlements' || v.nodes.some((n) => n.id === e.source))).toBe(true);
  });

  it('lays out deterministically', () => {
    const v = viewGraph(g, DEFAULT_GRAPH_VIEW);
    const order = CATEGORIES.map((x) => x.slug);
    const a = layoutGraph(v.nodes, order, TIER_ORDER, 64, v.edges);
    const b = layoutGraph(v.nodes, order, TIER_ORDER, 64, v.edges);
    expect([...a.entries()]).toEqual([...b.entries()]);
    expect(a.size).toBe(v.nodes.length);
    for (const p of a.values()) expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
  });
});
