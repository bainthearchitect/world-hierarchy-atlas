import Link from 'next/link';
import type { Connection, Entity } from '@/lib/types';
import { numberFootnotes } from '@/lib/citations';
import { RELATIONSHIP_TYPES } from '@/lib/relationships';
import { EDGE_EVIDENCE_ORDER, EDGE_EVIDENCE, PRESENCE_META, TIER_BASIS_META } from '@/lib/evidence';
import { formatDate } from '@/lib/format';
import { ENTITY_BY_ID, SOURCE_BY_ID, incomingConnections } from '@/data/queries';
import { TIER_BY_ID } from '@/data/tiers';
import { CATEGORY_BY_SLUG } from '@/data/categories';
import { Prose, CiteList } from './Prose';
import { StatementBlock } from './StatementBlock';
import { CategoryChip, EdgeBadge, EvidenceBadge, PresenceBadge, TierBadge } from './Badges';
import { SourceCitation } from './SourceCitation';

const TYPE_LABEL: Record<Entity['entityType'], string> = {
  organization: 'Organisation',
  intergovernmental: 'Intergovernmental organisation',
  'government-agency': 'Government agency',
  'religious-institution': 'Religious institution',
  'religious-order': 'Religious order',
  'fraternal-order': 'Fraternal order',
  degree: 'Fraternal degree',
  dynasty: 'Dynasty / royal house',
  company: 'Company',
  concept: 'Concept',
  theological: 'Theological concept',
  mythological: 'Mythological subject',
  'legal-instrument': 'Legal instrument / doctrine',
  'alleged-group': 'Alleged group',
  label: 'Source-map label',
};

export const PERIOD_LABEL: Record<Entity['period'], string> = {
  ancient: 'Ancient',
  medieval: 'Medieval',
  'early-modern': 'Early modern',
  modern: 'Modern (1800–1945)',
  contemporary: 'Contemporary (since 1945)',
  mythic: 'Mythic / non-historical',
  undated: 'Undated',
};

export function entityTypeLabel(t: Entity['entityType']): string {
  return TYPE_LABEL[t];
}

/** Ordered prose fields; footnotes are numbered by first appearance across them. */
function proseTexts(e: Entity): string[] {
  return [
    e.sensitivityNote ?? '',
    e.sourceMapClaim,
    e.independentAssessment,
    e.unresolvedReason ?? '',
    ...(e.candidateReadings ?? []),
    e.shortDescription,
    e.historicalBackground,
    e.purposeAndActivities,
    e.leadership,
    e.legalStatus,
  ];
}

export function dossierFootnotes(e: Entity): Map<string, number> {
  const factIds = [e.foundingDate, e.founder, e.headquarters].flatMap((f) => f?.sources ?? []);
  const edgeIds = e.connections.flatMap((c) => c.sources);
  const tlIds = e.timeline.flatMap((t) => t.sources);
  const incomingIds = incomingConnections(e.id).flatMap(({ connection }) => connection.sources);
  return numberFootnotes(proseTexts(e), [...factIds, ...edgeIds, ...incomingIds, ...tlIds, ...e.sources]);
}

type EdgeRow = { other: Entity; c: Connection; direction: 'out' | 'in' };

function EdgeList({ rows, numbers, anchorPrefix, self }: { rows: EdgeRow[]; numbers: Map<string, number>; anchorPrefix: string; self: Entity }) {
  return (
    <ul className="space-y-3">
      {rows.map(({ other, c, direction }) => {
        const meta = RELATIONSHIP_TYPES[c.relationshipType];
        const subject = direction === 'out' ? self.name : other.name;
        const object = direction === 'out' ? other.name : self.name;
        return (
          <li key={`${direction}-${other.id}-${c.relationshipType}`} className="avoid-break rounded-sm border border-border bg-surface p-3" data-edge-evidence={c.evidenceStatus}>
            <p className="text-[0.98rem]">
              {direction === 'out' ? (
                <>
                  {subject} <em className="not-italic text-muted">{meta.label}</em>{' '}
                  <Link href={`/entities/${other.id}/`} className="font-medium text-text underline decoration-border-strong hover:decoration-gold">
                    {object}
                  </Link>
                </>
              ) : (
                <>
                  <Link href={`/entities/${other.id}/`} className="font-medium text-text underline decoration-border-strong hover:decoration-gold">
                    {subject}
                  </Link>{' '}
                  <em className="not-italic text-muted">{meta.label}</em> {object}
                </>
              )}
              .
            </p>
            <p className="mt-1 text-sm text-muted">
              {c.description} <CiteList ids={c.sources} numbers={numbers} anchorPrefix={anchorPrefix} />
            </p>
            <div className="mt-2">
              <EdgeBadge evidence={c.evidenceStatus} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The full entity dossier. Used on /entities/[slug], the print dossier and inside the full-atlas print.
 * `anchorPrefix` keeps footnote anchors unique when several dossiers share a page.
 */
export function Dossier({ e, anchorPrefix = '', headingOffset = 0, printMode = false }: { e: Entity; anchorPrefix?: string; headingOffset?: 0 | 1 | 2; printMode?: boolean }) {
  const numbers = dossierFootnotes(e);
  const H1 = `h${1 + headingOffset}` as 'h1' | 'h2' | 'h3';
  const H2 = `h${2 + headingOffset}` as 'h2' | 'h3' | 'h4';

  const outgoing: EdgeRow[] = e.connections.filter((c) => ENTITY_BY_ID[c.targetEntityId]).map((c) => ({ other: ENTITY_BY_ID[c.targetEntityId], c, direction: 'out' }));
  const incoming: EdgeRow[] = incomingConnections(e.id).map(({ from, connection }) => ({ other: from, c: connection, direction: 'in' }));
  const all = [...outgoing, ...incoming];
  const evidenced = all.filter((r) => r.c.evidenceStatus === 'documented' || r.c.evidenceStatus === 'scholarly');
  const claimed = all.filter((r) => r.c.evidenceStatus === 'source-map' || r.c.evidenceStatus === 'disputed');
  const sortRows = (rows: EdgeRow[]) => [...rows].sort((a, b) => EDGE_EVIDENCE_ORDER.indexOf(a.c.evidenceStatus) - EDGE_EVIDENCE_ORDER.indexOf(b.c.evidenceStatus));

  const footnoteIds = [...numbers.entries()].sort((a, b) => a[1] - b[1]).map(([id]) => id);
  const h = 'mt-10 mb-3 text-2xl text-text scroll-mt-20';

  return (
    <article aria-labelledby={`${anchorPrefix}title`} className="min-w-0">
      <header className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-gold">
          {entityTypeLabel(e.entityType)} · {CATEGORY_BY_SLUG[e.categories[0]].name}
        </p>
        <H1 id={`${anchorPrefix}title`} className={headingOffset ? 'text-3xl text-text' : 'text-4xl text-text sm:text-5xl'}>
          {e.name}
        </H1>
        <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-[auto_1fr]">
          <dt className="text-faint">Source-map spelling</dt>
          <dd>
            {e.sourceSpelling ? (
              <>
                <span className="font-mono text-text">“{e.sourceSpelling}”</span>{' '}
                {e.sourceSpellingVerified ? '(verified against poster data)' : '(as given in the project brief; not yet checked against the poster)'}
              </>
            ) : (
              'Not yet recorded: presence on the poster is unverified.'
            )}
          </dd>
          {e.canonicalName && e.canonicalName !== e.name ? (
            <>
              <dt className="text-faint">Standard name</dt>
              <dd>{e.canonicalName}</dd>
            </>
          ) : null}
          {e.aliases.length ? (
            <>
              <dt className="text-faint">Also known as</dt>
              <dd>{e.aliases.join(' · ')}</dd>
            </>
          ) : null}
          <dt className="text-faint">Regions · period</dt>
          <dd>
            {e.regions.join(', ')} · {PERIOD_LABEL[e.period]}
          </dd>
          <dt className="text-faint">Last reviewed</dt>
          <dd>
            <time dateTime={e.lastReviewed}>{formatDate(e.lastReviewed)}</time>
          </dd>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <EvidenceBadge status={e.evidenceStatus} />
          <TierBadge tier={e.tier} basis={e.tierBasis} />
          <PresenceBadge presence={e.sourceMapPresence} />
          {printMode ? null : e.categories.map((c) => <CategoryChip key={c} slug={c} />)}
        </div>
        {e.isStub ? (
          <p className="mt-4 rounded-sm border border-dashed border-ev-unresolved p-3 text-sm text-text">
            This is an automatically created stub for an imported poster label. It has not been researched.
          </p>
        ) : null}
      </header>

      <div className="space-y-4">
        {e.sensitivityNote ? (
          <StatementBlock kind="sensitivity">
            <Prose text={e.sensitivityNote} numbers={numbers} anchorPrefix={anchorPrefix} />
          </StatementBlock>
        ) : null}
        <StatementBlock kind="source-map-claim">
          <Prose text={e.sourceMapClaim} numbers={numbers} anchorPrefix={anchorPrefix} />
          <p className="mt-2 text-xs text-muted">
            {PRESENCE_META[e.sourceMapPresence].description} {e.tier ? `Tier: ${TIER_BY_ID[e.tier].sourceLabel} — ${TIER_BASIS_META[e.tierBasis].description}` : TIER_BASIS_META.pending.description}
          </p>
        </StatementBlock>
        <StatementBlock kind="assessment">
          <Prose text={e.independentAssessment} numbers={numbers} anchorPrefix={anchorPrefix} />
        </StatementBlock>
        {e.evidenceStatus === 'unresolved' ? (
          <StatementBlock kind="unresolved" title="Why this is unresolved">
            {e.unresolvedReason ? <Prose text={e.unresolvedReason} numbers={numbers} anchorPrefix={anchorPrefix} /> : null}
            {e.candidateReadings?.length ? (
              <>
                <p className="mt-3 text-sm font-semibold text-text">Possible readings. None is asserted.</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                  {e.candidateReadings.map((r, i) => (
                    <li key={i}>
                      <Prose as="span" text={r} numbers={numbers} anchorPrefix={anchorPrefix} />
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </StatementBlock>
        ) : null}
      </div>

      <div className="parchment mt-8 rounded-sm px-5 py-6 sm:px-8 sm:py-8">
        <H2 id={`${anchorPrefix}summary`} className="text-2xl">
          Summary
        </H2>
        <Prose text={e.shortDescription} numbers={numbers} anchorPrefix={anchorPrefix} className="prose-atlas mt-2" />

        <H2 id={`${anchorPrefix}facts`} className="mt-7 text-2xl">
          Verified facts
        </H2>
        <dl className="mt-2 grid gap-x-6 gap-y-2 text-[0.98rem] sm:grid-cols-[10rem_1fr]">
          {(
            [
              ['Founded', e.foundingDate],
              ['Founder', e.founder],
              ['Headquarters', e.headquarters],
            ] as const
          ).map(([label, f]) => (
            <div key={label} className="contents">
              <dt className="font-semibold text-ink-muted">{label}</dt>
              <dd>
                {f ? (
                  <>
                    {f.value} <CiteList ids={f.sources} numbers={numbers} anchorPrefix={anchorPrefix} />
                  </>
                ) : (
                  <span className="text-ink-muted italic">Not established or not applicable.</span>
                )}
              </dd>
            </div>
          ))}
          <dt className="font-semibold text-ink-muted">Leadership</dt>
          <dd>
            <Prose as="span" text={e.leadership} numbers={numbers} anchorPrefix={anchorPrefix} />
          </dd>
          <dt className="font-semibold text-ink-muted">Legal status</dt>
          <dd>
            <Prose as="span" text={e.legalStatus} numbers={numbers} anchorPrefix={anchorPrefix} />
          </dd>
        </dl>

        <H2 id={`${anchorPrefix}background`} className="mt-7 text-2xl">
          Historical background
        </H2>
        <Prose text={e.historicalBackground} numbers={numbers} anchorPrefix={anchorPrefix} className="prose-atlas mt-2" />

        <H2 id={`${anchorPrefix}purpose`} className="mt-7 text-2xl">
          Purpose and activities
        </H2>
        <Prose text={e.purposeAndActivities} numbers={numbers} anchorPrefix={anchorPrefix} className="prose-atlas mt-2" />
      </div>

      <H2 id={`${anchorPrefix}connections`} className={h}>
        Evidenced connections
      </H2>
      {evidenced.length ? (
        <EdgeList rows={sortRows(evidenced)} numbers={numbers} anchorPrefix={anchorPrefix} self={e} />
      ) : (
        <p className="text-muted">No documented or scholarly relationships are recorded for this entry.</p>
      )}

      <H2 id={`${anchorPrefix}claimed`} className={h}>
        Claimed by the source map or by third parties only
      </H2>
      <p className="mb-3 text-sm text-muted">
        Listed separately so that they are never mistaken for evidence. {EDGE_EVIDENCE['source-map'].description} {EDGE_EVIDENCE.disputed.description}
      </p>
      {claimed.length ? (
        <EdgeList rows={sortRows(claimed)} numbers={numbers} anchorPrefix={anchorPrefix} self={e} />
      ) : (
        <p className="text-muted">None recorded.</p>
      )}

      <H2 id={`${anchorPrefix}timeline`} className={h}>
        Timeline
      </H2>
      {e.timeline.length ? (
        <ol className="space-y-2 border-l border-border-strong pl-4">
          {[...e.timeline]
            .sort((a, b) => a.year - b.year)
            .map((t, i) => (
              <li key={i} className="avoid-break">
                <p className="font-mono text-sm text-gold">{t.display}</p>
                <p>
                  {t.kind === 'claimed' ? <strong className="text-ev-unverified">Claimed date: </strong> : null}
                  {t.label} <CiteList ids={t.sources} numbers={numbers} anchorPrefix={anchorPrefix} />
                </p>
              </li>
            ))}
        </ol>
      ) : (
        <p className="text-muted">No dated events recorded.</p>
      )}

      <H2 id={`${anchorPrefix}sources`} className={h}>
        Sources
      </H2>
      <ol className="space-y-2 text-sm">
        {footnoteIds.map((id) => {
          const s = SOURCE_BY_ID[id];
          return (
            <li key={id} id={`${anchorPrefix}fn-${id}`} className="grid grid-cols-[2.2rem_1fr] gap-1">
              <span className="font-mono text-faint">[{numbers.get(id)}]</span>
              {s ? <SourceCitation source={s} /> : <span className="text-ev-disputed">Missing source record “{id}”.</span>}
            </li>
          );
        })}
      </ol>

      {e.editorialTodos.length ? (
        <>
          <H2 id={`${anchorPrefix}todos`} className={h}>
            Editorial TODOs
          </H2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
            {e.editorialTodos.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      ) : null}
    </article>
  );
}
