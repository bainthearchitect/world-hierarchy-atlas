import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="no-print mt-24 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-muted sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="font-display text-lg text-text">World Hierarchy Atlas</p>
          <p>
            An independent, unaffiliated research companion to the 2023 <em>World Hierarchy</em> pyramid by Dylan Louis Monroe (Deep State Mapping Project).
            The source artwork is © 2023 Dylan Louis Monroe and is not reproduced here. All diagrams on this site are original.
          </p>
          <p>
            The atlas documents and investigates the source map. Placement of a group on the map is the mapmaker’s claim, not a finding. Nothing here
            should be read as evidence that any group controls, directs or coordinates with any other.
          </p>
        </div>
        <nav aria-label="Reference">
          <ul className="space-y-1.5">
            <li><Link className="hover:text-text" href="/methodology/">Methodology &amp; evidence standards</Link></li>
            <li><Link className="hover:text-text" href="/sources/">Sources &amp; bibliography</Link></li>
            <li><Link className="hover:text-text" href="/about/">About, attribution &amp; copyright</Link></li>
            <li><Link className="hover:text-text" href="/review/">Coverage &amp; review queue</Link></li>
          </ul>
        </nav>
        <nav aria-label="Exports">
          <ul className="space-y-1.5">
            <li><Link className="hover:text-text" href="/print/">Print &amp; PDF</Link></li>
            <li><a className="hover:text-text" href="/data/entities.csv" download>Entities (CSV)</a></li>
            <li><a className="hover:text-text" href="/data/entities.json" download>Entities (JSON)</a></li>
            <li><a className="hover:text-text" href="/data/atlas-overview.svg" download>Overview diagram (SVG)</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
