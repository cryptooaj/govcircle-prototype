import { ChevronRight } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';

interface BreadcrumbsProps {
  parent: { label: string; href: Route };
  current: string;
}

export function Breadcrumbs({ parent, current }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex min-w-0 items-center gap-1.5 text-[15px]">
        <li className="shrink-0">
          <Link href={parent.href} className="inline-block py-1 font-semibold text-primary hover:underline">
            {parent.label}
          </Link>
        </li>
        <li className="flex min-w-0 items-center gap-1.5">
          <ChevronRight size={15} className="shrink-0 text-muted" aria-hidden="true" />
          <span aria-current="page" className="truncate text-muted">
            {current}
          </span>
        </li>
      </ol>
    </nav>
  );
}
