import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { toExternalUrl } from '@/lib/external-url';

interface ExternalLinkProps {
  href: string | undefined;
  className?: string;
  children: ReactNode;
}

/** Opens another site in a new tab. Shows nothing when the address is not a web link. */
export function ExternalLink({
  href,
  className = 'text-primary hover:underline',
  children,
}: ExternalLinkProps) {
  const url = toExternalUrl(href);
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center gap-1.5 font-semibold ${className}`}
    >
      {children}
      <ArrowUpRight size={17} className="shrink-0" aria-hidden="true" />
    </a>
  );
}
