import type { ReactNode } from 'react';
import { Flag, Scale, CircleHelp, BookOpen, ShieldAlert } from 'lucide-react';

type Kind = 'source-map-claim' | 'assessment' | 'unresolved' | 'interpretation' | 'sensitivity';

const META: Record<Kind, { label: string; Icon: typeof Flag; cls: string }> = {
  'source-map-claim': { label: 'Source-map claim', Icon: Flag, cls: 'border-ev-unverified' },
  assessment: { label: 'Independent assessment', Icon: Scale, cls: 'border-ev-documented' },
  unresolved: { label: 'Unknown / unresolved', Icon: CircleHelp, cls: 'border-ev-unresolved' },
  interpretation: { label: 'Interpretation', Icon: BookOpen, cls: 'border-ev-interpretive' },
  sensitivity: { label: 'Context note', Icon: ShieldAlert, cls: 'border-ev-disputed' },
};

/** A clearly labelled block that tells readers which kind of statement they are reading. */
export function StatementBlock({ kind, title, children }: { kind: Kind; title?: string; children: ReactNode }) {
  const m = META[kind];
  return (
    <section aria-label={title ?? m.label} className={`avoid-break border-l-4 ${m.cls} bg-surface-2/60 px-4 py-3 rounded-r-sm`}>
      <h3 className="mb-1.5 flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted">
        <m.Icon size={14} aria-hidden="true" />
        {title ?? m.label}
      </h3>
      <div className="text-[0.98rem] leading-relaxed">{children}</div>
    </section>
  );
}
