'use client';

import { useState } from 'react';
import { addSubmission, intakeUrl, validateSubmission, type Submission, type SubmissionKind } from '@/lib/submissions';

const INTAKE = process.env.NEXT_PUBLIC_SUBMISSIONS_URL || undefined;

export function ReportForm({ entityId, entityName }: { entityId: string | null; entityName?: string }) {
  const [kind, setKind] = useState<SubmissionKind>('error-report');
  const [summary, setSummary] = useState('');
  const [details, setDetails] = useState('');
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState<Submission | null>(null);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const input = { kind, entityId, summary, details, sourceTitle, sourceUrl };
    const errs = validateSubmission(input);
    setErrors(errs);
    if (errs.length) return;
    try {
      setSaved(addSubmission(input));
      setSummary('');
      setDetails('');
      setSourceTitle('');
      setSourceUrl('');
    } catch {
      setErrors(['Your browser blocked local storage, so the note could not be saved.']);
    }
  };

  const field = 'w-full rounded-sm border border-border bg-bg px-3 py-2 text-text placeholder:text-faint';

  return (
    <form onSubmit={submit} className="space-y-4 rounded-sm border border-border bg-surface p-5" noValidate aria-describedby="report-help">
      <p id="report-help" className="text-sm text-muted">
        Corrections are never published automatically. Your note is saved in this browser only, marked <em>pending review</em>
        {INTAKE ? ', and you can send it to the editors through the intake link' : ''}. Editors check every claim against sources before the dataset
        changes. Please do not include personal information about private individuals.
      </p>
      <fieldset className="flex flex-wrap gap-4 text-sm">
        <legend className="sr-only">Type of submission</legend>
        {(
          [
            ['error-report', 'Report an error'],
            ['source-suggestion', 'Suggest a source'],
          ] as const
        ).map(([v, label]) => (
          <label key={v} className="flex items-center gap-2">
            <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="accent-[var(--gold)]" />
            {label}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="rf-summary" className="mb-1 block text-sm text-text">
          Summary <span className="text-faint">(required)</span>
        </label>
        <input id="rf-summary" className={field} value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={200} placeholder={entityName ? `What needs checking in “${entityName}”?` : 'What needs checking?'} />
      </div>
      {kind === 'source-suggestion' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rf-stitle" className="mb-1 block text-sm text-text">
              Source title <span className="text-faint">(required)</span>
            </label>
            <input id="rf-stitle" className={field} value={sourceTitle} onChange={(e) => setSourceTitle(e.target.value)} />
          </div>
          <div>
            <label htmlFor="rf-surl" className="mb-1 block text-sm text-text">
              Source URL
            </label>
            <input id="rf-surl" type="url" inputMode="url" className={field} value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://" />
          </div>
        </div>
      ) : null}
      <div>
        <label htmlFor="rf-details" className="mb-1 block text-sm text-text">
          Details
        </label>
        <textarea id="rf-details" rows={4} className={field} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={4000} />
      </div>
      {errors.length ? (
        <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-ev-disputed">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="rounded-sm border border-gold bg-gold px-3.5 py-2 text-sm font-medium text-[#12110f] hover:bg-gold-strong">
          Save for review
        </button>
        {saved ? (
          <p role="status" className="text-sm text-ev-documented">
            Saved locally as pending review.{' '}
            {intakeUrl(INTAKE, saved) ? (
              <a className="underline" href={intakeUrl(INTAKE, saved)!} target="_blank" rel="noopener noreferrer">
                Send to the editors
              </a>
            ) : (
              <a className="underline" href="/review/#submissions">
                Export your notes from the review page
              </a>
            )}
            .
          </p>
        ) : null}
      </div>
    </form>
  );
}
