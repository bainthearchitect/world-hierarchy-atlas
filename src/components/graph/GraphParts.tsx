'use client';

import { memo } from 'react';
import { BaseEdge, Handle, Position, type Edge, type EdgeProps, type Node, type NodeProps } from '@xyflow/react';
import type { EdgeEvidence, EvidenceStatus, TierId } from '@/lib/types';
import { EDGE_EVIDENCE } from '@/lib/evidence';

export type AtlasNodeData = { label: string; status: EvidenceStatus | null; tier: TierId | null; kind: 'entity' | 'tier'; dim?: boolean };
export type AtlasNode = Node<AtlasNodeData, 'atlas'>;
export type AtlasEdgeData = { evidence: EdgeEvidence; sentence: string };
export type AtlasEdge = Edge<AtlasEdgeData, 'evidence'>;

const hidden: React.CSSProperties = { opacity: 0, width: 1, height: 1, minWidth: 0, minHeight: 0, border: 0, left: '50%', top: '50%', transform: 'translate(-50%,-50%)' };

export const NODE_SIZE = 18;

export const AtlasNodeView = memo(function AtlasNodeView({ data, selected }: NodeProps<AtlasNode>) {
  if (data.kind === 'tier')
    return (
      <div
        className={`relative rounded-sm border px-3 py-1.5 text-center font-display text-sm whitespace-nowrap text-text ${selected ? 'border-gold-strong bg-surface-2' : 'border-gold/70 bg-surface'}`}
        style={{ minWidth: 170 }}
      >
        <Handle type="target" position={Position.Top} style={hidden} isConnectable={false} />
        <Handle type="source" position={Position.Top} style={hidden} isConnectable={false} />
        {data.label}
      </div>
    );
  return (
    <div className="relative" style={{ width: NODE_SIZE, height: NODE_SIZE, opacity: data.dim ? 0.35 : 1 }}>
      <Handle type="target" position={Position.Top} style={hidden} isConnectable={false} />
      <Handle type="source" position={Position.Top} style={hidden} isConnectable={false} />
      <span
        className="block h-full w-full rounded-full bg-surface"
        style={{ border: `3px solid var(--ev-${data.status ?? 'unresolved'})`, boxShadow: selected ? '0 0 0 3px var(--gold-strong)' : undefined }}
      />
      <span className="pointer-events-none absolute top-full left-1/2 mt-1 max-w-[150px] -translate-x-1/2 truncate text-center text-[11px] leading-tight whitespace-nowrap text-text">
        {data.label}
      </span>
    </div>
  );
});

const EDGE_COLOUR: Record<EdgeEvidence, string> = {
  documented: 'var(--ev-documented)',
  scholarly: 'var(--ev-interpretive)',
  'source-map': 'var(--ev-unverified)',
  disputed: 'var(--ev-disputed)',
};

export const EvidenceEdgeView = memo(function EvidenceEdgeView({ id, sourceX, sourceY, targetX, targetY, data, selected }: EdgeProps<AtlasEdge>) {
  const ev = data?.evidence ?? 'source-map';
  const meta = EDGE_EVIDENCE[ev];
  // Trim the line so the arrow tip stops at the node outline.
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const len = Math.hypot(dx, dy) || 1;
  const trim = 13;
  const tx = targetX - (dx / len) * trim;
  const ty = targetY - (dy / len) * trim;
  const sx = sourceX + (dx / len) * 10;
  const sy = sourceY + (dy / len) * 10;
  const path = `M ${sx},${sy} L ${tx},${ty}`;
  const colour = EDGE_COLOUR[ev];
  const w = selected ? 3 : 1.8;
  return (
    <>
      {meta.outline ? <path d={path} fill="none" stroke={colour} strokeWidth={w + 4} strokeOpacity={0.6} strokeDasharray={meta.dash} /> : null}
      <BaseEdge
        id={id}
        path={path}
        markerEnd={`url(#wha-arrow-${ev})`}
        style={{ stroke: meta.outline ? 'var(--bg)' : colour, strokeWidth: meta.outline ? w - 0.3 : w, strokeDasharray: meta.dash }}
        interactionWidth={14}
      />
    </>
  );
});

/** Arrow markers, one per evidence class (rendered once inside the flow). */
export function EdgeMarkers() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {(Object.keys(EDGE_COLOUR) as EdgeEvidence[]).map((k) => (
          <marker key={k} id={`wha-arrow-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={EDGE_COLOUR[k]} />
          </marker>
        ))}
      </defs>
    </svg>
  );
}
