/**
 * Reader corrections and source suggestions.
 *
 * Submissions are NEVER published automatically. They are held in this browser's local storage
 * as "pending review" until the reader exports them (JSON) or sends them to the editors via the
 * optional configured channel. Editors review, verify and only then change the dataset by hand.
 */
export const SUBMISSIONS_KEY = 'wha:submissions:v1';

export type SubmissionKind = 'error-report' | 'source-suggestion';

export interface Submission {
  id: string;
  kind: SubmissionKind;
  entityId: string | null;
  createdAt: string;
  status: 'pending-review';
  summary: string;
  details: string;
  sourceTitle?: string;
  sourceUrl?: string;
}

export interface SubmissionInput {
  kind: SubmissionKind;
  entityId: string | null;
  summary: string;
  details: string;
  sourceTitle?: string;
  sourceUrl?: string;
}

export function validateSubmission(s: SubmissionInput): string[] {
  const errors: string[] = [];
  if (s.summary.trim().length < 5) errors.push('Please summarise the issue in at least five characters.');
  if (s.summary.length > 200) errors.push('The summary must be 200 characters or fewer.');
  if (s.details.length > 4000) errors.push('Details must be 4,000 characters or fewer.');
  if (s.kind === 'source-suggestion') {
    if (!s.sourceTitle?.trim()) errors.push('Please give the source’s title.');
    if (s.sourceUrl) {
      try {
        const u = new URL(s.sourceUrl);
        if (!['http:', 'https:'].includes(u.protocol)) errors.push('The source URL must start with http:// or https://.');
      } catch {
        errors.push('The source URL is not valid.');
      }
    }
  }
  return errors;
}

export function loadSubmissions(): Submission[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SUBMISSIONS_KEY);
    const list = raw ? (JSON.parse(raw) as Submission[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function addSubmission(input: SubmissionInput): Submission {
  const sub: Submission = {
    id: `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    status: 'pending-review',
    kind: input.kind,
    entityId: input.entityId,
    summary: input.summary.trim(),
    details: input.details.trim(),
    sourceTitle: input.sourceTitle?.trim() || undefined,
    sourceUrl: input.sourceUrl?.trim() || undefined,
  };
  const list = [...loadSubmissions(), sub];
  window.localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(list));
  return sub;
}

export function removeSubmission(id: string): Submission[] {
  const list = loadSubmissions().filter((s) => s.id !== id);
  window.localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(list));
  return list;
}

/** Builds a pre-filled link to the editors' intake (e.g. an issue tracker) if one is configured. */
export function intakeUrl(base: string | undefined, sub: Submission): string | null {
  if (!base) return null;
  try {
    const u = new URL(base);
    u.searchParams.set('title', `[${sub.kind}] ${sub.entityId ?? 'general'}: ${sub.summary}`.slice(0, 180));
    u.searchParams.set(
      'body',
      [`Kind: ${sub.kind}`, `Entity: ${sub.entityId ?? '—'}`, '', sub.details, sub.sourceTitle ? `\nSource: ${sub.sourceTitle}` : '', sub.sourceUrl ?? '']
        .join('\n')
        .slice(0, 6000),
    );
    return u.toString();
  } catch {
    return null;
  }
}
