'use client';

import { useState } from 'react';
import { useIsClient } from '@/lib/use-client';
import { Download, Trash2 } from 'lucide-react';
import { loadSubmissions, removeSubmission, type Submission } from '@/lib/submissions';

export function SubmissionsPanel() {
  const client = useIsClient();
  return <Panel key={client ? 'client' : 'server'} client={client} />;
}

function Panel({ client }: { client: boolean }) {
  const [subs, setSubs] = useState<Submission[] | null>(() => (client ? loadSubmissions() : null));
  if (subs === null) return <p className="text-sm text-faint">Loading…</p>;
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), status: 'pending-review', submissions: subs }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wha-submissions-pending-review.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div data-hydrating={client ? undefined : ''}>
      <p className="text-sm text-muted">
        Notes drafted on this device. They are visible only to you and are never published automatically. Export them and send the file to the editors,
        who will verify each one before the dataset changes.
      </p>
      {subs.length === 0 ? (
        <p className="mt-3 rounded-sm border border-dashed border-border-strong p-4 text-sm text-muted" role="status">
          No notes drafted on this device.
        </p>
      ) : (
        <>
          <ul className="mt-3 space-y-2">
            {subs.map((s) => (
              <li key={s.id} className="flex items-start gap-3 rounded-sm border border-border bg-surface p-3 text-sm">
                <div className="flex-1">
                  <p className="text-text">{s.summary}</p>
                  <p className="text-xs text-faint">
                    {s.kind === 'error-report' ? 'Error report' : 'Source suggestion'} · {s.entityId ?? 'general'} · {new Date(s.createdAt).toLocaleString('en-GB')} · pending
                    review
                  </p>
                </div>
                <button type="button" onClick={() => setSubs(removeSubmission(s.id))} className="rounded-sm p-1 text-muted hover:text-ev-disputed" aria-label={`Delete note: ${s.summary}`}>
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={exportJson} className="mt-3 inline-flex items-center gap-2 rounded-sm border border-border-strong px-3 py-1.5 text-sm hover:border-gold">
            <Download size={15} aria-hidden="true" /> Export notes (JSON)
          </button>
        </>
      )}
    </div>
  );
}
