import { Fragment } from 'react';
import { parseCitations } from '@/lib/citations';
import { SOURCE_BY_ID } from '@/data/sources';

/**
 * Renders prose with inline citation markers as numbered superscript links to footnotes.
 * `numbers` maps source id → footnote number; `anchorPrefix` scopes anchors per dossier (needed in the full-atlas print).
 */
export function Prose({
  text,
  numbers,
  anchorPrefix = '',
  as: Tag = 'p',
  className,
}: {
  text: string;
  numbers: Map<string, number>;
  anchorPrefix?: string;
  as?: 'p' | 'span' | 'div';
  className?: string;
}) {
  const segments = parseCitations(text);
  return (
    <Tag className={className}>
      {segments.map((s, i) =>
        s.kind === 'text' ? (
          <Fragment key={i}>{s.text}</Fragment>
        ) : (
          <sup key={i} className="cite">
            <a href={`#${anchorPrefix}fn-${s.id}`} aria-label={`Source ${numbers.get(s.id) ?? '?'}: ${SOURCE_BY_ID[s.id]?.title ?? s.id}`}>
              [{numbers.get(s.id) ?? '?'}]
            </a>
          </sup>
        ),
      )}
    </Tag>
  );
}

/** Citation chips for lists of source ids (edges, facts, timeline events). */
export function CiteList({ ids, numbers, anchorPrefix = '' }: { ids: string[]; numbers: Map<string, number>; anchorPrefix?: string }) {
  return (
    <span className="whitespace-nowrap">
      {ids.map((id) => (
        <sup key={id} className="cite">
          <a href={`#${anchorPrefix}fn-${id}`} aria-label={`Source ${numbers.get(id) ?? '?'}: ${SOURCE_BY_ID[id]?.title ?? id}`}>
            [{numbers.get(id) ?? '?'}]
          </a>
        </sup>
      ))}
    </span>
  );
}
