import type { Metadata } from 'next';
import { CATEGORIES, ENTITIES, SOURCES, primaryEntitiesInCategory } from '@/data/queries';
import { TIERS } from '@/data/tiers';
import { Dossier } from '@/components/Dossier';
import { PrintSheet } from '@/components/PrintSheet';
import { StaticPyramid } from '@/components/StaticPyramid';
import { SourceCitation } from '@/components/SourceCitation';
import { STATEMENT_KINDS } from '@/lib/evidence';
import { DEFAULT_REVIEW_DATE } from '@/data/define';
import { PAGE_CITED_SOURCE_IDS } from '@/data/page-citations';

export const metadata: Metadata = { title: 'Complete atlas — print edition', robots: { index: false } };

export default function PrintAtlas() {
  const cats = CATEGORIES.map((c, i) => ({ c, n: i + 3, list: primaryEntitiesInCategory(c.slug) })).filter((x) => x.list.length);
  const sectionOf = new Map<string, string>();
  cats.forEach(({ list, n }) => list.forEach((e, j) => sectionOf.set(e.id, `${n}.${j + 1}`)));

  const indexEntries = ENTITIES.flatMap((e) => {
    const names = new Set([e.name, ...(e.sourceSpelling ? [e.sourceSpelling] : []), ...(e.canonicalName ? [e.canonicalName] : []), ...e.aliases]);
    return [...names].map((n) => ({ term: n, id: e.id, primary: n === e.name, target: e.name }));
  }).sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));

  const cited = new Set([...ENTITIES.flatMap((e) => e.sources), ...PAGE_CITED_SOURCE_IDS]);
  const bibliography = SOURCES.filter((s) => cited.has(s.id)).sort((a, b) => a.author.localeCompare(b.author) || a.title.localeCompare(b.title));
  const reviewed = ENTITIES.map((e) => e.lastReviewed).sort().at(-1) ?? DEFAULT_REVIEW_DATE;

  return (
    <PrintSheet title="The complete atlas" subtitle="Print edition with contents, dossiers, index and bibliography" reviewed={reviewed} back={{ href: '/print/', label: 'Back to print & export' }}>
      <nav aria-labelledby="toc-title">
        <h2 id="toc-title" className="text-3xl text-text">
          Contents
        </h2>
        <ol className="mt-3 space-y-1 text-sm">
          <li><a href="#s1">1. Reading this atlas</a></li>
          <li><a href="#s2">2. The source map’s five tiers</a></li>
          {cats.map(({ c, n, list }) => (
            <li key={c.slug}>
              <a href={`#cat-${c.slug}`}>
                {n}. {c.name}
              </a>
              <ol className="mt-0.5 mb-1 columns-2 gap-6 pl-6 text-xs text-muted">
                {list.map((e) => (
                  <li key={e.id}>
                    <a href={`#${e.id}--title`}>
                      {sectionOf.get(e.id)} {e.name}
                    </a>
                  </li>
                ))}
              </ol>
            </li>
          ))}
          <li><a href="#index">Index</a></li>
          <li><a href="#bibliography">Bibliography</a></li>
        </ol>
      </nav>

      <section id="s1" className="break-before mt-12">
        <h2 className="text-3xl text-text">1. Reading this atlas</h2>
        <p className="mt-3 text-muted">
          This atlas documents and investigates the 2023 <em>World Hierarchy</em> pyramid. It does not present the map’s hierarchy as established fact. Each
          dossier separates five kinds of statement:
        </p>
        <dl className="mt-3 space-y-2 text-sm">
          {STATEMENT_KINDS.map((k) => (
            <div key={k.id}>
              <dt className="font-semibold text-text">{k.label}</dt>
              <dd className="text-muted">{k.description}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">
          Footnote numbers restart in each dossier and refer to that dossier’s source list. A full bibliography follows the index. Section numbers in the index
          refer to dossier sections.
        </p>
      </section>

      <section id="s2" className="break-before mt-12">
        <h2 className="text-3xl text-text">2. The source map’s five tiers</h2>
        <div className="mx-auto my-6 max-w-lg">
          <StaticPyramid light />
        </div>
        {[...TIERS].reverse().map((t) => (
          <div key={t.id} className="avoid-break mt-4">
            <h3 className="text-xl text-text">{t.sourceLabel}</h3>
            <p className="mt-1 text-sm text-muted">
              <strong>Source-map claim.</strong> {t.sourceMapDescription}
            </p>
            <p className="mt-1 text-sm text-muted">
              <strong>Interpretation.</strong> {t.interpretiveNote}
            </p>
          </div>
        ))}
      </section>

      {cats.map(({ c, n, list }) => (
        <section key={c.slug} id={`cat-${c.slug}`} aria-labelledby={`cat-${c.slug}-title`} className="break-before mt-16">
          <h2 id={`cat-${c.slug}-title`} className="text-3xl text-text">
            {n}. {c.name}
          </h2>
          <p className="mt-2 text-muted">{c.description}</p>
          <p className="mt-1 text-sm text-faint">{c.tierRationale}</p>
          {list.map((e) => (
            <div key={e.id} className="break-before mt-12 border-t border-border pt-8">
              <p className="font-mono text-xs text-faint">§ {sectionOf.get(e.id)}</p>
              <Dossier e={e} anchorPrefix={`${e.id}--`} headingOffset={2} printMode />
            </div>
          ))}
        </section>
      ))}

      <section id="index" className="break-before mt-16" aria-labelledby="index-title">
        <h2 id="index-title" className="text-3xl text-text">
          Index
        </h2>
        <ul className="mt-4 columns-2 gap-8 text-sm">
          {indexEntries.map((x) => (
            <li key={`${x.term}-${x.id}`} className="break-inside-avoid">
              <a href={`#${x.id}--title`}>
                {x.primary ? <strong className="font-semibold">{x.term}</strong> : x.term}
              </a>
              {!x.primary ? <span className="text-faint"> → {x.target}</span> : null} <span className="font-mono text-faint">§{sectionOf.get(x.id)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="bibliography" className="break-before mt-16" aria-labelledby="bib-title">
        <h2 id="bib-title" className="text-3xl text-text">
          Bibliography
        </h2>
        <ol className="mt-4 space-y-2 text-sm">
          {bibliography.map((s) => (
            <li key={s.id}>
              <SourceCitation source={s} />
            </li>
          ))}
        </ol>
      </section>
    </PrintSheet>
  );
}
