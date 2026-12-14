import Link from 'next/link';
import type { ReactNode } from 'react';

const styles = {
  primary: 'bg-gold text-[#12110f] hover:bg-gold-strong border-gold',
  secondary: 'border-border-strong text-text hover:border-gold hover:text-gold',
};

export function ButtonLink({
  href,
  children,
  variant = 'secondary',
  download,
  external,
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof styles;
  download?: boolean;
  external?: boolean;
}) {
  const cls = `inline-flex items-center gap-2 rounded-sm border px-3.5 py-2 text-sm font-medium transition-colors ${styles[variant]}`;
  if (download || external || href.startsWith('/data/') || href.startsWith('/exports/'))
    return (
      <a href={href} className={cls} download={download || undefined}>
        {children}
      </a>
    );
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
