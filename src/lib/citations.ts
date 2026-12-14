/**
 * Inline citations use footnote-style markers inside prose: "Founded in 1930.[^bis]"
 * Multiple sources: "[^bis][^toniolo-2005]".
 */
export const CITATION_PATTERN = /\[\^([a-z0-9][a-z0-9-]*)\]/g;

export function extractCitationIds(text: string): string[] {
  const ids: string[] = [];
  for (const m of text.matchAll(CITATION_PATTERN)) ids.push(m[1]);
  return ids;
}

export type ProseSegment = { kind: 'text'; text: string } | { kind: 'cite'; id: string };

/** Splits prose into text and citation segments, preserving order. */
export function parseCitations(text: string): ProseSegment[] {
  const out: ProseSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(CITATION_PATTERN)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ kind: 'text', text: text.slice(last, idx) });
    out.push({ kind: 'cite', id: m[1] });
    last = idx + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

/** Removes citation markers, e.g. for search indexing, CSV export and meta descriptions. */
export function stripCitations(text: string): string {
  return text.replace(CITATION_PATTERN, '').replace(/\s+([.,;:])/g, '$1').trim();
}

/**
 * Assigns footnote numbers in order of first appearance across the given texts, then
 * appends any remaining ids (e.g. sources cited only by edges or timeline events).
 */
export function numberFootnotes(texts: string[], allIds: string[]): Map<string, number> {
  const order = new Map<string, number>();
  const push = (id: string) => {
    if (!order.has(id)) order.set(id, order.size + 1);
  };
  texts.forEach((t) => extractCitationIds(t).forEach(push));
  allIds.forEach(push);
  return order;
}
