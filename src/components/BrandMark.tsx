/** The atlas's own mark: an open stepped outline with an index line. Original geometry; not derived from the source poster. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M4 27h24M7 22h18M10 17h12M13 12h6M15.2 7h1.6" strokeLinecap="round" />
      <path d="M4 27 16 4l12 23" opacity="0.45" />
    </svg>
  );
}
