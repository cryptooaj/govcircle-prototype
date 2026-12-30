'use client';

import Link from 'next/link';

import { NAVIGATION } from '@/config/navigation';

import { useActiveNavigation } from './use-active-navigation';

/** The navigation bar on wide screens. */
export function MainNavigation() {
  const isActive = useActiveNavigation();
  return (
    <nav aria-label="Main" className="ml-4 hidden h-full gap-1 lg:flex">
      {NAVIGATION.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? 'page' : undefined}
          className="flex items-center border-b-2 border-transparent px-3 pt-0.5 font-semibold text-muted transition-colors hover:text-foreground aria-[current]:border-primary aria-[current]:text-primary"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
