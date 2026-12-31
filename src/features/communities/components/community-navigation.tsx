'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { communityRoutes } from '@/config/routes';

import type { Community } from '../types';

/** The bar with the areas of one community, below the site header. */
export function CommunityNavigation({ community }: { community: Pick<Community, 'id' | 'name'> }) {
  const pathname = usePathname();
  const routes = communityRoutes(community.id);
  const items = [
    { label: 'Overview', href: routes.overview },
    { label: 'Proposals', href: routes.proposals() },
    { label: 'Actors', href: routes.actors },
    { label: 'Constitution', href: routes.constitution },
    { label: 'Changes', href: routes.changes },
    { label: 'Opinions', href: routes.opinions },
  ];

  return (
    <div className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-2 sm:px-4 lg:px-8">
        <span className="mr-2 hidden border-r border-border pr-4 font-bold sm:block">{community.name}</span>
        <nav aria-label={community.name} className="flex">
          {items.map(({ label, href }) => {
            const isActive =
              href === routes.overview ? pathname === href : `${pathname}/`.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className="flex min-h-12 items-center border-b-2 border-transparent px-2.5 text-[15px] font-semibold text-muted transition-colors hover:text-foreground aria-[current]:border-primary aria-[current]:text-primary sm:px-3"
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
