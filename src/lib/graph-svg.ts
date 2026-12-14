import type { GraphEdge, GraphNode } from './graph';
import { EDGE_EVIDENCE, EDGE_EVIDENCE_ORDER, EVIDENCE_HEX } from './evidence';

export function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!);
}

export interface SvgOptions {
  title: string;
  subtitle?: string;
  /** Text placed in the footer: attribution and disclaimer. */
  footer: string[];
  background?: string;
}

const EDGE_HEX: Record<string, string> = {
  documented: EVIDENCE_HEX.documented,
  scholarly: EVIDENCE_HEX.interpretive,
  'source-map': EVIDENCE_HEX.unverified,
  disputed: EVIDENCE_HEX.disputed,
};

/** Renders positioned nodes and edges to a standalone SVG document (used for downloads and the static overview). */
export function graphToSvg(nodes: (GraphNode & { x: number; y: number })[], edges: GraphEdge[], opts: SvgOptions): string {
  const pad = 80;
  const xs = nodes.map((n) => n.x);
  const ys = nodes.map((n) => n.y);
  const minX = Math.min(0, ...xs) - pad - 90;
  const maxX = Math.max(0, ...xs) + pad + 90;
  const minY = Math.min(0, ...ys) - pad - 120;
  const maxY = Math.max(0, ...ys) + pad + 60 + 22 * opts.footer.length;
  const w = maxX - minX;
  const h = maxY - minY;
  const at = new Map(nodes.map((n) => [n.id, n]));
  const bg = opts.background ?? '#12110f';

  const edgeSvg = edges
    .filter((e) => at.has(e.source) && at.has(e.target))
    .map((e) => {
      const a = at.get(e.source)!;
      const b = at.get(e.target)!;
      const meta = EDGE_EVIDENCE[e.evidence];
      const dash = meta.dash ? ` stroke-dasharray="${meta.dash}"` : '';
      const outline = meta.outline
        ? `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${EDGE_HEX.disputed}" stroke-width="5" stroke-opacity="0.55"${dash}/>`
        : '';
      return `${outline}<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${meta.outline ? bg : EDGE_HEX[e.evidence]}" stroke-width="${meta.outline ? 1.5 : 2}"${dash} marker-end="url(#arrow-${e.evidence})"><title>${escapeXml(e.sentence)}</title></line>`;
    })
    .join('\n');

  const nodeSvg = nodes
    .map((n) => {
      if (n.kind === 'tier')
        return `<g><rect x="${n.x - 92}" y="${n.y - 16}" width="184" height="32" rx="4" fill="#24211d" stroke="#d4af5a"/><text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-size="12" fill="#ece6da">${escapeXml(n.label)}</text></g>`;
      const colour = n.status ? EVIDENCE_HEX[n.status === 'interpretive' ? 'interpretive' : n.status] : '#b9b0a0';
      return `<g><circle cx="${n.x}" cy="${n.y}" r="9" fill="#1b1916" stroke="${colour}" stroke-width="2.5"/><text x="${n.x}" y="${n.y + 24}" text-anchor="middle" font-size="11" fill="#ece6da">${escapeXml(n.label.length > 34 ? `${n.label.slice(0, 32)}…` : n.label)}</text></g>`;
    })
    .join('\n');

  const markers = EDGE_EVIDENCE_ORDER.map(
    (k) =>
      `<marker id="arrow-${k}" viewBox="0 0 10 10" refX="18" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${EDGE_HEX[k]}"/></marker>`,
  ).join('');

  const legend = EDGE_EVIDENCE_ORDER.map((k, i) => {
    const meta = EDGE_EVIDENCE[k];
    const y = minY + 70 + i * 20;
    const dash = meta.dash ? ` stroke-dasharray="${meta.dash}"` : '';
    return `<line x1="${minX + 30}" y1="${y}" x2="${minX + 80}" y2="${y}" stroke="${EDGE_HEX[k]}" stroke-width="${meta.outline ? 4 : 2}"${dash}/><text x="${minX + 90}" y="${y + 4}" font-size="12" fill="#ece6da">${escapeXml(meta.label)}</text>`;
  }).join('');

  const footer = opts.footer
    .map((line, i) => `<text x="${minX + 30}" y="${maxY - 20 - (opts.footer.length - 1 - i) * 20}" font-size="12" fill="#b9b0a0">${escapeXml(line)}</text>`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${w} ${h}" width="${Math.round(w)}" height="${Math.round(h)}" font-family="Inter, Helvetica, Arial, sans-serif" role="img" aria-labelledby="svg-title svg-desc">
<title id="svg-title">${escapeXml(opts.title)}</title>
<desc id="svg-desc">${escapeXml(opts.subtitle ?? '')}</desc>
<defs>${markers}</defs>
<rect x="${minX}" y="${minY}" width="${w}" height="${h}" fill="${bg}"/>
<text x="${minX + 30}" y="${minY + 36}" font-size="22" font-family="Georgia, serif" fill="#d4af5a">${escapeXml(opts.title)}</text>
${opts.subtitle ? `<text x="${minX + 30}" y="${minY + 54}" font-size="12" fill="#b9b0a0">${escapeXml(opts.subtitle)}</text>` : ''}
${legend}
<g>${edgeSvg}</g>
<g>${nodeSvg}</g>
${footer}
</svg>`;
}
