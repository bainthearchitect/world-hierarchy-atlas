'use client';

import { Printer } from 'lucide-react';

export function PrintButton({ label = 'Print or save as PDF' }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 rounded-sm border border-gold bg-gold px-3.5 py-2 text-sm font-medium text-[#fbf8f1] hover:bg-gold-strong"
      data-testid="print-button"
    >
      <Printer size={15} aria-hidden="true" /> {label}
    </button>
  );
}
