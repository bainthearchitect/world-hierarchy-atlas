'use client';

import { useEffect, useState } from 'react';
import { FileDown } from 'lucide-react';

interface Manifest {
  generatedAt: string;
  files: { href: string; label: string; kind: 'atlas' | 'category' | 'entity' }[];
}

/** Lists pre-generated PDFs only when `npm run export:pdf` has produced them (it writes /exports/pdf/manifest.json). */
export function PdfLinks() {
  const [manifest, setManifest] = useState<Manifest | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    fetch('/exports/pdf/manifest.json')
      .then((r) => (r.ok ? (r.json() as Promise<Manifest>) : null))
      .catch(() => null)
      .then((m) => alive && setManifest(m));
    return () => {
      alive = false;
    };
  }, []);
  if (manifest === undefined) return <p className="text-sm text-faint">Checking for pre-generated PDFs…</p>;
  if (!manifest || manifest.files.length === 0)
    return (
      <p className="text-sm text-muted">
        This deployment has no pre-generated PDFs. Open a print view below and choose “Save as PDF” in your browser’s print dialog. Site maintainers can
        run <code className="font-mono text-text">npm run export:pdf</code> after building to generate them.
      </p>
    );
  const main = manifest.files.filter((f) => f.kind !== 'entity');
  return (
    <div>
      <ul className="flex flex-wrap gap-2">
        {main.map((f) => (
          <li key={f.href}>
            <a href={f.href} download className="inline-flex items-center gap-2 rounded-sm border border-gold px-3 py-1.5 text-sm text-gold hover:bg-surface-2">
              <FileDown size={15} aria-hidden="true" /> {f.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-faint">
        Generated {new Date(manifest.generatedAt).toLocaleString('en-GB')}. {manifest.files.filter((f) => f.kind === 'entity').length} entity dossier PDFs are linked
        from each dossier’s print view.
      </p>
    </div>
  );
}
