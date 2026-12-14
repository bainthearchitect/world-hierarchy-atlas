import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">404</p>
      <h1 className="mt-2 text-4xl text-text">Page not found</h1>
      <p className="mt-3 text-muted">
        This page does not exist. If you were looking for a label from the source map, it may not have been imported yet. Try the search (⌘K) or the{' '}
        <Link className="underline" href="/entities/">
          entity index
        </Link>
        .
      </p>
    </div>
  );
}
