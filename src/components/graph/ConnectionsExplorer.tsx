'use client';

import '@xyflow/react/dist/style.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ReactFlow, ReactFlowProvider, Background, Controls, MiniMap, useReactFlow, type NodeMouseHandler, type EdgeMouseHandler } from '@xyflow/react';
import { Download, List, Network, X, Search } from 'lucide-react';
import type { Category, CategorySlug, EdgeEvidence, Source, Tier } from '@/lib/types';
import { DEFAULT_GRAPH_VIEW, layoutGraph, viewGraph, TIER_NODE_PREFIX, type Graph, type GraphEdge, type GraphView } from '@/lib/graph';
import { graphToSvg } from '@/lib/graph-svg';
import { EDGE_EVIDENCE, EDGE_EVIDENCE_ORDER } from '@/lib/evidence';
import { RELATIONSHIP_TYPES } from '@/lib/relationships';
import { loadPrefs, savePrefs } from '@/lib/prefs';
import { useIsClient } from '@/lib/use-client';
import { AtlasNodeView, EvidenceEdgeView, EdgeMarkers, type AtlasEdge, type AtlasNode } from './GraphParts';
import { EdgeBadge } from '../Badges';
import { SourceCitation } from '../SourceCitation';

const nodeTypes = { atlas: AtlasNodeView };
const edgeTypes = { evidence: EvidenceEdgeView };

interface Props {
  graph: Graph;
  tiers: Tier[];
  categories: Category[];
  sources: Record<string, Source>;
  footer: string[];
}

export function ConnectionsExplorer(props: Props) {
  const client = useIsClient();
  return (
    <ReactFlowProvider>
      <Explorer key={client ? 'client' : 'server'} client={client} {...props} />
    </ReactFlowProvider>
  );
}

function initialView(client: boolean, labelOf: Record<string, string>): GraphView {
  if (!client) return DEFAULT_GRAPH_VIEW;
  const p = loadPrefs();
  const focus = new URLSearchParams(window.location.search).get('focus');
  return {
    ...DEFAULT_GRAPH_VIEW,
    evidence: p.graphEvidence.length ? p.graphEvidence : DEFAULT_GRAPH_VIEW.evidence,
    showDegrees: p.graphShowDegrees,
    hideIsolated: p.graphHideIsolated,
    focus: focus && labelOf[focus] ? focus : null,
  };
}

function Explorer({ graph, tiers, categories, sources, footer, client }: Props & { client: boolean }) {
  const router = useRouter();
  const labelOf = useMemo(() => Object.fromEntries(graph.nodes.map((n) => [n.id, n.label])), [graph]);
  const [view, setView] = useState<GraphView>(() => initialView(client, labelOf));
  const [selectedEdge, setSelectedEdge] = useState<GraphEdge | null>(null);
  const [mode, setMode] = useState<'graph' | 'list'>('graph');
  const [listQuery, setListQuery] = useState('');
  const drawerRef = useRef<HTMLDivElement>(null);
  const rf = useReactFlow();

  const tierOrder = useMemo(() => [...tiers].sort((a, b) => a.order - b.order).map((t) => t.id), [tiers]);
  const catOrder = useMemo(() => categories.map((c) => c.slug), [categories]);

  const update = (patch: Partial<GraphView>) => {
    setView((v) => ({ ...v, ...patch }));
    const prefPatch: Parameters<typeof savePrefs>[0] = {};
    if (patch.evidence) prefPatch.graphEvidence = patch.evidence;
    if (patch.showDegrees !== undefined) prefPatch.graphShowDegrees = patch.showDegrees;
    if (patch.hideIsolated !== undefined) prefPatch.graphHideIsolated = patch.hideIsolated;
    if (Object.keys(prefPatch).length) savePrefs(prefPatch);
    if ('focus' in patch) {
      const p = new URLSearchParams(window.location.search);
      if (patch.focus) p.set('focus', patch.focus);
      else p.delete('focus');
      const qs = p.toString();
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
    }
  };

  const visible = useMemo(() => viewGraph(graph, view), [graph, view]);
  const positions = useMemo(() => layoutGraph(visible.nodes, catOrder, tierOrder, view.focus ? 90 : 64, visible.edges), [visible, catOrder, tierOrder, view.focus]);

  const rfNodes: AtlasNode[] = useMemo(
    () =>
      visible.nodes.map((n) => ({
        id: n.id,
        type: 'atlas',
        position: positions.get(n.id) ?? { x: 0, y: 0 },
        data: { label: n.label, status: n.status, tier: n.tier, kind: n.kind },
        ariaLabel: n.kind === 'tier' ? `Tier: ${n.label}` : `${n.label}. Press Enter to open the dossier.`,
        draggable: false,
        connectable: false,
      })),
    [visible, positions],
  );
  const rfEdges: AtlasEdge[] = useMemo(
    () =>
      visible.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        type: 'evidence',
        data: { evidence: e.evidence, sentence: e.sentence },
        ariaLabel: `${e.sentence}. ${EDGE_EVIDENCE[e.evidence].label}. Press Enter to see why.`,
        selected: selectedEdge?.id === e.id,
      })),
    [visible, selectedEdge],
  );

  useEffect(() => {
    const t = setTimeout(() => rf.fitView({ padding: 0.08, duration: 0, minZoom: 0.55 }), 30);
    return () => clearTimeout(t);
  }, [rfNodes.length, view.focus, rf, mode]);

  const openNode = useCallback(
    (id: string) => {
      if (id.startsWith(TIER_NODE_PREFIX)) router.push(`/map/?tier=${id.slice(TIER_NODE_PREFIX.length)}`);
      else router.push(`/entities/${id}/`);
    },
    [router],
  );

  const onNodeClick: NodeMouseHandler<AtlasNode> = (_e, node) => openNode(node.id);
  const onEdgeClick: EdgeMouseHandler<AtlasEdge> = (_e, edge) => {
    const ge = visible.edges.find((x) => x.id === edge.id);
    if (ge) setSelectedEdge(ge);
  };

  useEffect(() => {
    if (selectedEdge) drawerRef.current?.focus();
  }, [selectedEdge]);

  // Keyboard: Enter on a focused node or edge (React Flow selects on Enter; we act on it).
  const onKeyDownCapture = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    const el = (e.target as HTMLElement).closest('[data-id]') as HTMLElement | null;
    if (!el) return;
    const id = el.getAttribute('data-id')!;
    if (el.classList.contains('react-flow__node')) openNode(id);
    else if (el.classList.contains('react-flow__edge')) {
      const ge = visible.edges.find((x) => x.id === id);
      if (ge) setSelectedEdge(ge);
    }
  };

  const toggleEvidence = (k: EdgeEvidence) =>
    update({ evidence: view.evidence.includes(k) ? view.evidence.filter((x) => x !== k) : [...view.evidence, k] });

  const svgString = () => {
    const nodes = visible.nodes.map((n) => ({ ...n, ...(positions.get(n.id) ?? { x: 0, y: 0 }) }));
    return graphToSvg(nodes, visible.edges, {
      title: 'World Hierarchy Atlas — connections (filtered view)',
      subtitle: `Evidence classes shown: ${view.evidence.map((k) => EDGE_EVIDENCE[k].label).join(', ') || 'none'}${view.focus ? ` · focused on ${labelOf[view.focus]}` : ''}`,
      footer,
    });
  };
  const download = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const exportSvg = () => download(new Blob([svgString()], { type: 'image/svg+xml' }), 'world-hierarchy-atlas-connections.svg');
  const exportPng = () => {
    const svg = svgString();
    const m = svg.match(/width="(\d+)" height="(\d+)"/);
    const w = m ? Number(m[1]) : 1600;
    const h = m ? Number(m[2]) : 1200;
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = w * scale;
      canvas.height = h * scale;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob((b) => b && download(b, 'world-hierarchy-atlas-connections.png'), 'image/png');
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  const listEdges = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    const list = q ? visible.edges.filter((e) => e.sentence.toLowerCase().includes(q)) : visible.edges;
    return EDGE_EVIDENCE_ORDER.map((k) => ({ k, items: list.filter((e) => e.evidence === k) })).filter((g) => g.items.length);
  }, [visible, listQuery]);

  const focusOptions = useMemo(
    () => graph.nodes.filter((n) => n.kind === 'entity' && graph.edges.some((e) => e.source === n.id || e.target === n.id)).sort((a, b) => a.label.localeCompare(b.label)),
    [graph],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6" data-hydrating={client ? undefined : ''}>
      <div className="mb-4 grid gap-4 rounded-sm border border-border bg-surface p-4 lg:grid-cols-[1.4fr_1fr]">
        <fieldset>
          <legend className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted">Evidence classes</legend>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {EDGE_EVIDENCE_ORDER.map((k) => (
              <li key={k}>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-text" title={EDGE_EVIDENCE[k].description}>
                  <input type="checkbox" checked={view.evidence.includes(k)} onChange={() => toggleEvidence(k)} className="accent-[var(--gold)]" data-testid={`edge-toggle-${k}`} />
                  <EdgeBadge evidence={k} />
                  <span className="font-mono text-xs text-faint">{graph.edges.filter((e) => e.evidence === k).length}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={view.hideIsolated} onChange={(e) => update({ hideIsolated: e.target.checked })} className="accent-[var(--gold)]" data-testid="toggle-isolated" />
            Hide unconnected records
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={view.showDegrees} onChange={(e) => update({ showDegrees: e.target.checked })} className="accent-[var(--gold)]" data-testid="toggle-degrees" />
            Show Scottish Rite degrees
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={view.showTiers} onChange={(e) => update({ showTiers: e.target.checked })} className="accent-[var(--gold)]" data-testid="toggle-tiers" />
            Show source-map tier spine
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm lg:col-span-2">
          <label className="flex items-center gap-2">
            Category
            <select
              value={view.categories[0] ?? ''}
              onChange={(e) => update({ categories: e.target.value ? [e.target.value as CategorySlug] : [] })}
              className="rounded-sm border border-border bg-bg px-2 py-1.5 text-text"
              data-testid="graph-category"
            >
              <option value="">All bands</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.short}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            Focus
            <select
              value={view.focus ?? ''}
              onChange={(e) => update({ focus: e.target.value || null })}
              className="max-w-[16rem] rounded-sm border border-border bg-bg px-2 py-1.5 text-text"
              data-testid="graph-focus"
            >
              <option value="">Whole network</option>
              {focusOptions.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
          </label>
          <div className="ml-auto flex flex-wrap gap-2">
            <div role="radiogroup" aria-label="Display" className="hidden rounded-sm border border-border p-0.5 md:inline-flex">
              <button type="button" role="radio" aria-checked={mode === 'graph'} onClick={() => setMode('graph')} className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 ${mode === 'graph' ? 'bg-gold text-[#12110f]' : 'text-muted'}`}>
                <Network size={14} aria-hidden="true" /> Graph
              </button>
              <button type="button" role="radio" aria-checked={mode === 'list'} onClick={() => setMode('list')} className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 ${mode === 'list' ? 'bg-gold text-[#12110f]' : 'text-muted'}`} data-testid="mode-list">
                <List size={14} aria-hidden="true" /> List
              </button>
            </div>
            <button type="button" onClick={exportSvg} className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong px-2.5 py-1 hover:border-gold" data-testid="export-svg">
              <Download size={14} aria-hidden="true" /> SVG
            </button>
            <button type="button" onClick={exportPng} className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong px-2.5 py-1 hover:border-gold">
              <Download size={14} aria-hidden="true" /> PNG
            </button>
          </div>
        </div>
      </div>

      <p className="mb-3 text-sm text-muted" aria-live="polite" data-testid="graph-summary">
        Showing {visible.nodes.filter((n) => n.kind === 'entity').length} records and {visible.edges.length} relationships. Position, distance and clustering
        carry no meaning, and a line never implies that one party controls or caused the other.
      </p>

      <div className={`relative ${mode === 'graph' ? 'hidden md:block' : 'hidden'}`}>
        <div
          className="h-[72vh] min-h-[520px] overflow-hidden rounded-sm border border-border"
          onKeyDownCapture={onKeyDownCapture}
          role="region"
          aria-label="Connections graph. Tab through records and relationships; press Enter to open a record or explain a relationship. A list view is available."
          data-testid="graph"
        >
          <EdgeMarkers />
          <ReactFlow<AtlasNode, AtlasEdge>
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            nodeOrigin={[0.5, 0.5]}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={() => setSelectedEdge(null)}
            nodesDraggable={false}
            nodesConnectable={false}
            edgesFocusable
            nodesFocusable
            elementsSelectable
            minZoom={0.1}
            maxZoom={2.5}
            fitView
            forceColorMode="dark"
            proOptions={{ hideAttribution: false }}
          >
            <Background gap={32} size={1} color="#2a2622" />
            <Controls showInteractive={false} position="bottom-left" />
            <MiniMap pannable zoomable position="bottom-right" nodeColor={(n) => `var(--ev-${(n.data as AtlasNode['data']).status ?? 'unresolved'})`} maskColor="rgba(18,17,15,0.7)" ariaLabel="Mini map" />
          </ReactFlow>
        </div>
        {selectedEdge ? <WhyDrawer edge={selectedEdge} labelOf={labelOf} sources={sources} onClose={() => setSelectedEdge(null)} drawerRef={drawerRef} /> : null}
      </div>

      <div className={mode === 'list' ? 'block' : 'md:hidden'} data-testid="connections-list">
        <label className="relative mb-3 block">
          <span className="sr-only">Filter relationships</span>
          <Search size={16} aria-hidden="true" className="absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <input value={listQuery} onChange={(e) => setListQuery(e.target.value)} placeholder="Filter relationships by name" className="w-full rounded-sm border border-border bg-surface py-2.5 pr-3 pl-9 text-base text-text placeholder:text-faint" />
        </label>
        {listEdges.length === 0 ? (
          <p className="rounded-sm border border-dashed border-border-strong p-5 text-muted" role="status">
            No relationships match the current filters.
          </p>
        ) : (
          listEdges.map((g) => (
            <section key={g.k} className="mb-6" aria-label={EDGE_EVIDENCE[g.k].label}>
              <h2 className="mb-2 flex items-center gap-2 font-sans text-sm font-semibold text-text">
                <EdgeBadge evidence={g.k} /> <span className="text-muted">{g.items.length}</span>
              </h2>
              <ul className="space-y-2">
                {g.items.map((e) => (
                  <li key={e.id} className="rounded-sm border border-border bg-surface p-3">
                    <p className="text-sm text-text">{e.sentence}.</p>
                    <details className="mt-1 text-sm">
                      <summary className="cursor-pointer text-gold">Why is this connected?</summary>
                      <WhyBody edge={e} labelOf={labelOf} sources={sources} />
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}

function WhyBody({ edge, labelOf, sources }: { edge: GraphEdge; labelOf: Record<string, string>; sources: Record<string, Source> }) {
  const meta = RELATIONSHIP_TYPES[edge.relationshipType];
  const ev = EDGE_EVIDENCE[edge.evidence];
  const href = (id: string) => (id.startsWith(TIER_NODE_PREFIX) ? `/map/?tier=${id.slice(TIER_NODE_PREFIX.length)}` : `/entities/${id}/`);
  return (
    <div className="mt-2 space-y-3 text-sm">
      <p className="text-text">{edge.description}</p>
      <dl className="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-1 text-muted">
        <dt>Relationship</dt>
        <dd className="text-text">
          {meta.label} <span className="text-faint">({meta.group === 'claim' ? 'a claim' : meta.group === 'scholarly' ? 'historical or scholarly' : 'institutional'})</span>
        </dd>
        <dt>Evidence</dt>
        <dd>
          <EdgeBadge evidence={edge.evidence} />
          <span className="mt-1 block">{ev.description}</span>
        </dd>
        <dt>Endpoints</dt>
        <dd>
          <Link className="underline" href={href(edge.source)}>
            {labelOf[edge.source]}
          </Link>{' '}
          →{' '}
          <Link className="underline" href={href(edge.target)}>
            {labelOf[edge.target]}
          </Link>
        </dd>
      </dl>
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Sources</p>
        <ul className="space-y-1.5">
          {edge.sources.map((id) => (
            <li key={id}>{sources[id] ? <SourceCitation source={sources[id]} /> : id}</li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-faint">
        A relationship records only what its sources show. It does not imply that either party controls, directs or is responsible for the other.
      </p>
    </div>
  );
}

function WhyDrawer({
  edge,
  labelOf,
  sources,
  onClose,
  drawerRef,
}: {
  edge: GraphEdge;
  labelOf: Record<string, string>;
  sources: Record<string, Source>;
  onClose: () => void;
  drawerRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={drawerRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby="why-title"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="absolute top-0 right-0 z-10 h-full w-[min(26rem,100%)] overflow-y-auto border-l border-border-strong bg-surface p-5 shadow-2xl focus:outline-none"
      data-testid="why-drawer"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="why-title" className="text-2xl text-text">
          Why is this connected?
        </h2>
        <button type="button" onClick={onClose} className="rounded-sm p-1 text-muted hover:text-text" aria-label="Close explanation">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-2 font-display text-lg text-gold">{edge.sentence}.</p>
      <WhyBody edge={edge} labelOf={labelOf} sources={sources} />
    </div>
  );
}
