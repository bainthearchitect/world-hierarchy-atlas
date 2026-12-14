import Link from 'next/link';
import { ArrowRight, Network, Triangle, Clock, Library } from 'lucide-react';
import { ENTITIES, SOURCES, CATEGORIES, SOURCE_LABEL_FILE } from '@/data/queries';
import { TIERS } from '@/data/tiers';
import { STATEMENT_KINDS, EVIDENCE_STATUS, EVIDENCE_STATUS_ORDER } from '@/lib/evidence';
import { atlasCoverage } from '@/lib/coverage';
import { DisclaimerBar, Section } from '@/components/PageHeader';
import { ButtonLink } from '@/components/ButtonLink';
import { Icon } from '@/components/Icon';
import { StaticPyramid } from '@/components/StaticPyramid';
import { statusClass } from '@/components/Badges';

export default function Home() {
  const cov = atlasCoverage(ENTITIES, SOURCES, SOURCE_LABEL_FILE.labels.length > 0);
  const counts = Object.fromEntries(EVIDENCE_STATUS_ORDER.map((s) => [s, ENTITIES.filter((e) => e.evidenceStatus === s).length]));
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-10 sm:px-6 md:grid-cols-[1.2fr_1fr] md:pt-20">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.22em] text-gold">An independent research companion</p>
          <h1 className="text-5xl text-text sm:text-6xl">World Hierarchy Atlas</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            A reference guide to the labels on the 2023 <em>World Hierarchy</em> pyramid by Dylan Louis Monroe (Deep State Mapping Project). For each label
            it sets out what the map claims, what the record actually shows, how the label has been interpreted, which claims remain unverified, and what is
            still unknown.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/map/" variant="primary">
              Explore the map <ArrowRight size={16} aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/methodology/">How evidence is graded</ButtonLink>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-md">
          <StaticPyramid />
          <figcaption className="mt-3 text-center text-xs text-faint">
            The five tiers named by the source map, redrawn as an original diagram. Tier order is the mapmaker’s claim.
          </figcaption>
        </figure>
      </section>

      <DisclaimerBar />

      <Section id="kinds" title="Five kinds of statement, kept apart">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STATEMENT_KINDS.map((k, i) => (
            <li key={k.id} className="rounded-sm border border-border bg-surface p-4">
              <p className="font-mono text-xs text-faint">0{i + 1}</p>
              <p className="mt-1 font-display text-xl text-text">{k.label}</p>
              <p className="mt-1.5 text-sm text-muted">{k.description}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="tiers" title="The source map’s five tiers">
        <ol className="divide-y divide-border rounded-sm border border-border bg-surface">
          {[...TIERS].reverse().map((t) => (
            <li key={t.id}>
              <Link href={`/map/?tier=${t.id}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3 hover:bg-surface-2">
                <span className="w-24 font-mono text-xs uppercase tracking-wider text-faint">Tier {t.order}</span>
                <span className="font-display text-2xl text-text">{t.name}</span>
                <span className="text-muted">{t.subtitle}</span>
                <span className="ml-auto text-sm text-faint">{ENTITIES.filter((e) => e.tier === t.id).length} records</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-faint">
          {ENTITIES.filter((e) => e.tier === null).length} records have no tier yet because their placement on the poster could not be verified.
        </p>
      </Section>

      <Section id="bands" title="Category bands">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={`/categories/${c.slug}/`} className="flex h-full gap-3 rounded-sm border border-border bg-surface p-4 hover:border-gold/70">
                <Icon name={c.icon} size={20} className="mt-1 shrink-0 text-gold" />
                <span>
                  <span className="block font-display text-xl text-text">{c.name}</span>
                  <span className="mt-1 line-clamp-2 block text-sm text-muted">{c.description}</span>
                  <span className="mt-1.5 block text-xs text-faint">{ENTITIES.filter((e) => e.categories.includes(c.slug)).length} records</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="tools" title="Ways in">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/map/', Icon: Triangle, title: 'Pyramid map', text: 'Browse by tier and band; switch between the source-map view and the evidence view.' },
            { href: '/connections/', Icon: Network, title: 'Connections', text: 'Only relationships with a cited source are drawn, each styled by the strength of its evidence.' },
            { href: '/timeline/', Icon: Clock, title: 'Timeline', text: 'Documented dates, kept apart from dates that contested sources merely assert.' },
            { href: '/sources/', Icon: Library, title: 'Sources', text: `${SOURCES.length} works, from statutes and scholarship to the claimant literature cited only as evidence of the claim.` },
          ].map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="flex h-full flex-col gap-2 rounded-sm border border-border bg-surface p-4 hover:border-gold/70">
                <t.Icon size={20} aria-hidden="true" className="text-gold" />
                <span className="font-display text-xl text-text">{t.title}</span>
                <span className="text-sm text-muted">{t.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="status" title="Research status">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {EVIDENCE_STATUS_ORDER.map((s) => (
              <div key={s} className={`rounded-sm border bg-surface p-3 ${statusClass(EVIDENCE_STATUS[s].token)}`}>
                <dt className="text-xs uppercase tracking-wider">{EVIDENCE_STATUS[s].label}</dt>
                <dd className="font-display text-3xl text-text">{counts[s]}</dd>
              </div>
            ))}
            <div className="rounded-sm border border-border bg-surface p-3">
              <dt className="text-xs uppercase tracking-wider text-muted">Sources</dt>
              <dd className="font-display text-3xl text-text">{cov.sources}</dd>
            </div>
          </dl>
          <div className={`rounded-sm border p-4 ${cov.complete ? 'border-ev-documented/60' : 'border-ev-unverified/60'} bg-surface`}>
            <p className="font-display text-xl text-text">{cov.complete ? 'Coverage complete' : 'The atlas is not yet complete'}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              {cov.incompleteReasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm">
              <Link href="/review/" className="text-gold underline">
                See the coverage dashboard and review queue
              </Link>
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
