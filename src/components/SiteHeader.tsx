'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { SearchPalette } from './SearchPalette';
import { BrandMark } from './BrandMark';
import { useIsClient } from '@/lib/use-client';

export const NAV = [
  { href: '/map/', label: 'Map' },
  { href: '/entities/', label: 'Entities' },
  { href: '/categories/', label: 'Categories' },
  { href: '/connections/', label: 'Connections' },
  { href: '/timeline/', label: 'Timeline' },
  { href: '/sources/', label: 'Sources' },
  { href: '/methodology/', label: 'Methodology' },
  { href: '/about/', label: 'About' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // Marks the page as hydrated (keyboard shortcuts live); end-to-end tests wait for it.
  const ready = useIsClient();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href);

  return (
    <header data-ready={ready ? '' : undefined} className="no-print sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur supports-[backdrop-filter]:bg-bg/85">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-text" aria-label="World Hierarchy Atlas — home">
          <BrandMark className="h-6 w-6 text-gold" />
          <span className="font-display text-lg tracking-[0.14em] uppercase">
            World Hierarchy <span className="text-gold">Atlas</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(n.href) ? 'page' : undefined}
                  className={`rounded-sm px-2.5 py-1.5 transition-colors hover:text-text ${isActive(n.href) ? 'text-gold' : 'text-muted'}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="ml-auto flex items-center gap-2 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-sm text-muted hover:border-gold hover:text-text lg:ml-2"
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+K Meta+K /"
          data-testid="open-search"
        >
          <Search size={15} aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Search</span>
          <kbd className="hidden rounded-sm border border-border px-1 font-mono text-[0.7rem] text-faint sm:inline">⌘K</kbd>
        </button>

        <button
          type="button"
          className="rounded-sm p-1.5 text-muted hover:text-text lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>

      {menuOpen ? (
        <nav id="mobile-nav" aria-label="Primary" className="border-t border-border bg-surface lg:hidden">
          <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-1 p-3 text-base sm:grid-cols-4">
            {[...NAV, { href: '/print/', label: 'Print & export' }, { href: '/review/', label: 'Coverage & review' }].map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(n.href) ? 'page' : undefined}
                  className={`block rounded-sm px-3 py-2.5 hover:bg-surface-2 ${isActive(n.href) ? 'text-gold' : 'text-text'}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
