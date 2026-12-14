import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader, Section } from '@/components/PageHeader';
import { CATEGORIES, ENTITIES, SOURCES, SOURCE_LABEL_FILE } from '@/data/queries';
import { atlasCoverage, categoryCoverage, reviewQueue } from '@/lib/coverage';
import { EVIDENCE_STATUS, EVIDENCE_STATUS_ORDER } from '@/lib/evidence';
import { SubmissionsPanel } from '@/components/SubmissionsPanel';
import { ReportForm } from '@/components/ReportForm';

export const metadata: Metadata = { title: 'Coverage & review', description: 'Source coverage dashboard and editorial review queue.', robots: { index: false } };

const PRIORITY_CLS = { high: 'text-ev-disputed', medium: 'text-ev-unverified', low: 'text-muted' } as const;

export default function ReviewPage() {
  const cov = atlasCoverage(ENTITIES, SOURCES, SOURCE_LABEL_FILE.labels.length > 0);
  const rows = categoryCoverage(ENTITIES, CATEGORIES);
  const queue = reviewQueue(ENTITIES);
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
  return (
    <>
      <PageHeader eyebrow="Editorial" title="Coverage & review">
        How much of the source map has been researched, which records still need checking, and corrections that readers have drafted.
      </PageHeader>

      <Section id="status" title="Completeness">
        <div className={`rounded-sm border p-5 ${cov.complete ? 'border-ev-documented' : 'border-ev-unverified'} bg-surface`} data-testid="completeness">
          <p className="font-display text-2xl text-text">{cov.complete ? 'Complete' : 'Not complete'}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
            {cov.incompleteReasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {!SOURCE_LABEL_FILE.labels.length ? (
            <p className="mt-3 text-sm text-muted">
              To import the label list, place <code className="font-mono text-text">atlas-data.json</code> in <code className="font-mono text-text">data/source/</code>, run{' '}
              <code className="font-mono text-text">npm run import:atlas-data</code>, then rebuild. Matched records gain their verified poster spelling and tier.
              Unmatched labels become unresolved stubs in the review queue.
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted">Label list imported {SOURCE_LABEL_FILE.generatedAt} from {SOURCE_LABEL_FILE.sourceFile}.</p>
          )}
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {[
            ['Records', cov.entities],
            ['Presence verified', `${cov.presenceVerified} (${pct(cov.presenceVerified, cov.entities)}%)`],
            ['Tier pending', cov.tierPending],
            ['Unresolved', cov.unresolved],
            ['Stubs', cov.stubs],
            ['Open TODOs', cov.openTodos],
            ['Relationships', cov.edges],
            ['Links checked', `${cov.sourcesAccessed}/${cov.sourcesWithUrl}`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-sm border border-border bg-surface p-3">
              <dt className="text-xs uppercase tracking-wider text-muted">{k}</dt>
              <dd className="font-display text-2xl text-text">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="coverage" title="Source coverage by category band">
        <div className="overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Records per category band by evidence status, with presence verification and average sources</caption>
            <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-3 py-2">Band</th>
                <th scope="col" className="px-3 py-2 text-right">Records</th>
                {EVIDENCE_STATUS_ORDER.map((s) => (
                  <th key={s} scope="col" className="px-3 py-2 text-right">
                    {EVIDENCE_STATUS[s].short}
                  </th>
                ))}
                <th scope="col" className="px-3 py-2 text-right">On poster verified</th>
                <th scope="col" className="px-3 py-2 text-right">Avg. sources</th>
                <th scope="col" className="px-3 py-2 text-right">TODOs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-surface">
              {rows.map((r) => (
                <tr key={r.slug}>
                  <th scope="row" className="px-3 py-2 font-normal">
                    <Link className="text-text underline decoration-border-strong hover:decoration-gold" href={`/categories/${r.slug}/`}>
                      {r.name}
                    </Link>
                  </th>
                  <td className="px-3 py-2 text-right font-mono">{r.total}</td>
                  {EVIDENCE_STATUS_ORDER.map((s) => (
                    <td key={s} className="px-3 py-2 text-right font-mono text-muted">
                      {r.byStatus[s] || '·'}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-mono">{r.presenceVerified}/{r.total}</td>
                  <td className="px-3 py-2 text-right font-mono">{r.avgSources}</td>
                  <td className="px-3 py-2 text-right font-mono">{r.openTodos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="queue" title="Editorial review queue">
        <p className="-mt-2 mb-4 text-sm text-muted">
          {queue.length} records have open TODOs. Records about sensitive subjects or unresolved labels come first.
        </p>
        <ol className="space-y-2" data-testid="review-queue">
          {queue.map((q) => (
            <li key={q.entityId} className="rounded-sm border border-border bg-surface p-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className={`font-mono text-xs uppercase ${PRIORITY_CLS[q.priority]}`}>{q.priority}</span>
                <Link href={`/entities/${q.entityId}/`} className="text-text underline decoration-border-strong hover:decoration-gold">
                  {q.entityName}
                </Link>
                <span className="text-sm text-muted">{q.reason}</span>
              </div>
              <details className="mt-1">
                <summary className="cursor-pointer text-xs text-faint hover:text-text">
                  {q.todos.length} open TODO{q.todos.length === 1 ? '' : 's'}
                </summary>
                <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-muted">
                  {q.todos.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="submissions" title="Reader corrections on this device">
        <div className="grid gap-6 lg:grid-cols-2">
          <SubmissionsPanel />
          <div>
            <h3 className="mb-2 text-xl text-text">General correction or source suggestion</h3>
            <ReportForm entityId={null} />
          </div>
        </div>
      </Section>
    </>
  );
}
