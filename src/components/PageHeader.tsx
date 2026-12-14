import type { ReactNode } from 'react';

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow?: string; title: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-6 sm:pt-14">
      {eyebrow ? <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-gold">{eyebrow}</p> : null}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl text-text sm:text-5xl">{title}</h1>
        {actions ? <div className="no-print flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      {children ? <div className="mt-4 max-w-3xl text-lg text-muted">{children}</div> : null}
    </header>
  );
}

export function Section({ id, title, children, className = '' }: { id?: string; title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={id && title ? `${id}-title` : undefined} className={`mx-auto max-w-7xl px-4 py-8 sm:px-6 ${className}`}>
      {title ? (
        <h2 id={id ? `${id}-title` : undefined} className="mb-5 text-3xl text-text">
          {title}
        </h2>
      ) : null}
      {children}
    </section>
  );
}

export function DisclaimerBar() {
  return (
    <div role="note" className="border-y border-ev-unverified/40 bg-ev-unverified/10 text-sm">
      <p className="mx-auto max-w-7xl px-4 py-2.5 text-text sm:px-6">
        <strong className="font-semibold text-ev-unverified">Research companion, not an endorsement.</strong> A label’s place on the source map is the
        mapmaker’s claim. The atlas records what can be documented, labels what cannot, and never infers control from proximity, symbolism, ethnicity or
        religion.
      </p>
    </div>
  );
}
