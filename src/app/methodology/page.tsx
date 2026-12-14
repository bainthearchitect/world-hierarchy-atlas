import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader, Section } from '@/components/PageHeader';
import { STATEMENT_KINDS, EVIDENCE_STATUS, EVIDENCE_STATUS_ORDER, EDGE_EVIDENCE, EDGE_EVIDENCE_ORDER, PRESENCE_META, TIER_BASIS_META } from '@/lib/evidence';
import { RELATIONSHIP_TYPES } from '@/lib/relationships';
import { EdgeBadge, EvidenceBadge } from '@/components/Badges';
import { PageReferences, Ref } from '@/components/PageCitations';
import { METHODOLOGY_SOURCES } from '@/data/page-citations';
import { BRIEF_UNCERTAIN_IDS } from '@/lib/validate';
import { ENTITY_BY_ID } from '@/data/queries';

export const metadata: Metadata = { title: 'Methodology', description: 'How the atlas grades evidence, draws relationships, handles sensitive material and keeps uncertainty visible.' };

export default function MethodologyPage() {
  const R = (id: string) => <Ref ids={METHODOLOGY_SOURCES} id={id} />;
  const groups = (['institutional', 'scholarly', 'claim'] as const).map((g) => ({
    g,
    types: Object.entries(RELATIONSHIP_TYPES).filter(([, m]) => m.group === g),
  }));
  return (
    <>
      <PageHeader eyebrow="Editorial standards" title="Methodology">
        The atlas documents and investigates the source map. It does not present the map’s hierarchy as established fact. This page sets out the rules
        every record and relationship must follow.
      </PageHeader>

      <Section id="kinds" title="1. Five kinds of statement">
        <div className="prose-atlas text-muted">
          <p>
            Every record separates five kinds of statement, and each is labelled where it appears. Studies of conspiracy culture show how often a shift
            from documented fact to implied connection goes unnoticed: a real organisation’s real activities become evidence of a hidden plan.
            {R('hofstadter-1964')}
            {R('barkun-2013')} Keeping these categories visibly apart is the atlas’s main safeguard against that slide.
          </p>
        </div>
        <dl className="mt-5 grid gap-3 md:grid-cols-2">
          {STATEMENT_KINDS.map((k) => (
            <div key={k.id} className="rounded-sm border border-border bg-surface p-4">
              <dt className="font-display text-xl text-text">{k.label}</dt>
              <dd className="mt-1 text-sm text-muted">{k.description}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="status" title="2. Evidence status of a record">
        <ul className="space-y-3">
          {EVIDENCE_STATUS_ORDER.map((s) => (
            <li key={s} className="grid gap-2 sm:grid-cols-[10rem_1fr]">
              <span>
                <EvidenceBadge status={s} />
              </span>
              <span className="text-muted">{EVIDENCE_STATUS[s].description}</span>
            </li>
          ))}
        </ul>
        <p className="prose-atlas mt-4 text-sm text-muted">
          “Documented” describes the record’s core facts, such as existence, founding and legal form. It does not make any claim attributed to the
          entity by the source map documented. Those claims are always assessed separately under <em>Independent assessment</em>.
        </p>
      </Section>

      <Section id="presence" title="3. Linking a record to the source map">
        <div className="prose-atlas space-y-3 text-muted">
          <p>
            The supplied poster label list (<code className="font-mono text-text">atlas-data.json</code>), research guide and overview diagram were not
            available when this edition was built, and the creator’s letter could not be retrieved from the build network. To avoid fabricating poster
            content, every record carries two provenance fields:
          </p>
        </div>
        <dl className="mt-4 grid gap-3 md:grid-cols-2">
          {Object.entries(PRESENCE_META).map(([k, m]) => (
            <div key={k} className="rounded-sm border border-border bg-surface p-4">
              <dt className="font-medium text-text">Presence: {m.label}</dt>
              <dd className="mt-1 text-sm text-muted">{m.description}</dd>
            </div>
          ))}
          {Object.entries(TIER_BASIS_META).map(([k, m]) => (
            <div key={k} className="rounded-sm border border-border bg-surface p-4">
              <dt className="font-medium text-text">Tier: {m.label}</dt>
              <dd className="mt-1 text-sm text-muted">{m.description}</dd>
            </div>
          ))}
        </dl>
        <p className="prose-atlas mt-4 text-muted">
          Source spellings are preserved exactly and never silently corrected. Where a standard name differs, it is recorded separately as the canonical
          name or an alias. The following labels, named in the brief as uncertain, are marked unresolved with a stated reason:{' '}
          {BRIEF_UNCERTAIN_IDS.map((id, i) => (
            <span key={id}>
              {i ? ', ' : ''}
              <Link className="underline" href={`/entities/${id}/`}>
                “{ENTITY_BY_ID[id]?.sourceSpelling ?? id}”
              </Link>
            </span>
          ))}
          .
        </p>
      </Section>

      <Section id="edges" title="4. Relationship rules">
        <div className="prose-atlas space-y-3 text-muted">
          <p>Every relationship edge has at least one source and a precise relationship type. With no evidence, no edge is drawn. Specifically:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Each relationship type permits only certain evidence classes. A claim of control, descent, origin or guardianship can never be drawn as documented.</li>
            <li>A documented edge needs at least one primary, official, legal, academic, reference or journalistic source. Claimant literature and the mapmaker’s own material are not enough.</li>
            <li>A scholarly edge needs an academic, reference or primary source.</li>
            <li>Relationships claimed only by the source map are listed separately on each dossier, under “Claimed by the source map or by third parties only”.</li>
            <li>The graph layout is deterministic and grouped by category band. Position, distance and clustering carry no meaning.</li>
          </ul>
          <p>
            Control, guilt, coordination, membership or causation is never inferred from proximity on the poster, symbolism, ethnicity, religion,
            private meetings or shared attendance.
          </p>
        </div>
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {EDGE_EVIDENCE_ORDER.map((k) => (
            <li key={k} className="rounded-sm border border-border bg-surface p-4">
              <EdgeBadge evidence={k} />
              <p className="mt-2 text-sm text-muted">{EDGE_EVIDENCE[k].description}</p>
              <p className="mt-1 text-xs text-faint">Drawn as: {EDGE_EVIDENCE[k].legend}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {groups.map(({ g, types }) => (
            <div key={g} className="rounded-sm border border-border bg-surface p-4">
              <h3 className="text-xl text-text">{g === 'institutional' ? 'Institutional types' : g === 'scholarly' ? 'Historical / scholarly types' : 'Claim types'}</h3>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                {types.map(([id, m]) => (
                  <li key={id}>
                    <span className="font-mono text-xs text-faint">{id}</span> — {m.label}{' '}
                    <span className="text-xs text-faint">[{m.allowed.join(', ')}]</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="sensitive" title="5. Sensitive material">
        <div className="prose-atlas space-y-3 text-muted">
          <p>
            Many of the source map’s themes draw on conspiracy traditions that have been used to target Jewish people and other ethnic and religious
            groups.{R('barkun-2013')}
            {R('olmsted-2009')} The atlas therefore:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>does not treat Jewish identity, Zionism, the State of Israel and particular political organisations as interchangeable;</li>
            <li>never treats ethnicity, religion or family descent as evidence of influence or control;</li>
            <li>reproduces offensive terms only as attributed quotations or labels, with a context note;</li>
            <li>does not repeat lists of named private families or individuals alleged by claimant literature to control world affairs;</li>
            <li>does not repeat locations or names attached to unsubstantiated ritual-abuse allegations;</li>
            <li>marks sensitive records for review by a second editor before publication.</li>
          </ul>
          <p>
            Belief in conspiracy theories is widespread and not confined to any one political group.{R('uscinski-parent-2014')} The atlas aims to inform
            readers who meet the map, not to mock them.
          </p>
        </div>
      </Section>

      <Section id="completeness" title="6. Completeness and review">
        <div className="prose-atlas space-y-3 text-muted">
          <p>
            The atlas does not claim to be complete until every source-map label has either been researched or explicitly marked unresolved with a
            reason. The <Link className="underline" href="/review/">coverage dashboard</Link> reports progress. The validator (
            <code className="font-mono text-text">npm run validate:data</code>) blocks a build if any record breaks the rules above.
          </p>
          <p>
            Reader corrections and source suggestions are held for editorial review and are never published automatically. Facts such as founders, dates,
            headquarters and leadership are recorded only with a citation. Where research is incomplete, the gap is labelled and an editorial TODO is opened.
          </p>
        </div>
      </Section>

      <Section id="references" title="References">
        <PageReferences ids={METHODOLOGY_SOURCES} />
      </Section>
    </>
  );
}
