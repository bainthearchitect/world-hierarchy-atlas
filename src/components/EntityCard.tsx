import Link from 'next/link';
import type { EntitySummary } from '@/lib/summaries';
import { EvidenceBadge, TierBadge } from './Badges';
import { CATEGORY_BY_SLUG } from '@/data/categories';

export function EntityCard({ e, headingLevel = 3 }: { e: EntitySummary; headingLevel?: 2 | 3 | 4 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3' | 'h4';
  return (
    <article className="group relative flex h-full flex-col gap-2 rounded-sm border border-border bg-surface p-4 transition-colors hover:border-gold/70">
      <H className="font-display text-xl text-text">
        <Link href={`/entities/${e.id}/`} className="after:absolute after:inset-0 focus-visible:outline-none group-focus-within:underline">
          {e.name}
        </Link>
      </H>
      {e.sourceSpelling && e.sourceSpelling !== e.name ? (
        <p className="text-xs text-muted">
          Source spelling: <span className="font-mono">“{e.sourceSpelling}”</span>
        </p>
      ) : null}
      <p className="line-clamp-3 text-sm text-muted">{e.shortDescription}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
        <EvidenceBadge status={e.evidenceStatus} />
        <TierBadge tier={e.tier} basis={e.tierBasis} compact />
      </div>
      <p className="text-xs text-faint">
        {CATEGORY_BY_SLUG[e.categories[0]].short} · {e.sourceCount} source{e.sourceCount === 1 ? '' : 's'}
        {e.year !== null ? ` · ${e.year < 0 ? `${-e.year} BCE` : e.year}` : ''}
      </p>
    </article>
  );
}
