import Link from 'next/link';
import type { CategorySlug, EdgeEvidence, EvidenceStatus, SourceMapPresence, TierBasis, TierId } from '@/lib/types';
import { EDGE_EVIDENCE, EVIDENCE_STATUS, PRESENCE_META, TIER_BASIS_META } from '@/lib/evidence';
import { TIER_BY_ID } from '@/data/tiers';
import { CATEGORY_BY_SLUG } from '@/data/categories';
import { Icon } from './Icon';

const STATUS_CLASS: Record<string, string> = {
  documented: 'text-ev-documented border-ev-documented/60',
  interpretive: 'text-ev-interpretive border-ev-interpretive/60',
  disputed: 'text-ev-disputed border-ev-disputed/60',
  unverified: 'text-ev-unverified border-ev-unverified/60',
  unresolved: 'text-ev-unresolved border-ev-unresolved/60',
};

export const TIER_TEXT: Record<TierId, string> = {
  bronze: 'text-tier-bronze',
  silver: 'text-tier-silver',
  gold: 'text-tier-gold',
  tektite: 'text-tier-tektite',
  aether: 'text-tier-aether',
};

export function statusClass(token: string): string {
  return STATUS_CLASS[token] ?? 'text-muted border-border';
}

const base = 'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium leading-5 whitespace-nowrap';

export function EvidenceBadge({ status, compact = false }: { status: EvidenceStatus; compact?: boolean }) {
  const meta = EVIDENCE_STATUS[status];
  return (
    <span className={`${base} ${statusClass(meta.token)}`} title={meta.description}>
      <Icon name={meta.icon} size={13} />
      <span>
        {compact ? '' : <span className="sr-only">Evidence status: </span>}
        {meta.label}
      </span>
    </span>
  );
}

export function EdgeBadge({ evidence }: { evidence: EdgeEvidence }) {
  const meta = EDGE_EVIDENCE[evidence];
  return (
    <span className={`${base} ${statusClass(meta.token)}`} title={meta.description}>
      <svg width="22" height="6" aria-hidden="true" className="shrink-0">
        <line x1="0" y1="3" x2="22" y2="3" stroke="currentColor" strokeWidth={meta.outline ? 3 : 2} strokeDasharray={meta.dash} />
      </svg>
      <span>
        <span className="sr-only">Link evidence: </span>
        {meta.label}
      </span>
    </span>
  );
}

export function TierBadge({ tier, basis, compact = false }: { tier: TierId | null; basis?: TierBasis; compact?: boolean }) {
  if (!tier)
    return (
      <span className={`${base} border-dashed border-border-strong text-muted`} title={TIER_BASIS_META.pending.description}>
        Tier pending
      </span>
    );
  const t = TIER_BY_ID[tier];
  const basisMeta = basis ? TIER_BASIS_META[basis] : undefined;
  return (
    <span className={`${base} border-current ${TIER_TEXT[tier]}`} title={`${t.sourceLabel}${basisMeta ? ` — ${basisMeta.description}` : ''}`}>
      <span className="sr-only">Source-map tier: </span>
      {compact ? `${t.name} tier` : t.sourceLabel}
      {basis === 'tier-definition' ? <span> · by definition</span> : null}
    </span>
  );
}

export function PresenceBadge({ presence }: { presence: SourceMapPresence }) {
  const meta = PRESENCE_META[presence];
  const cls = presence === 'unverified' ? 'border-dashed border-border-strong text-muted' : 'border-gold/60 text-gold';
  return (
    <span className={`${base} ${cls}`} title={meta.description}>
      {meta.label}
    </span>
  );
}

export function CategoryChip({ slug, link = true }: { slug: CategorySlug; link?: boolean }) {
  const c = CATEGORY_BY_SLUG[slug];
  const inner = (
    <>
      <Icon name={c.icon} size={13} />
      {c.short}
    </>
  );
  const cls = `${base} border-border text-muted hover:border-gold hover:text-text`;
  return link ? (
    <Link href={`/categories/${slug}/`} className={cls}>
      {inner}
    </Link>
  ) : (
    <span className={cls}>{inner}</span>
  );
}
