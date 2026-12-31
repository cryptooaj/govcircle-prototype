'use client';

import Link from 'next/link';

import { ActiveMark } from '@/components/motion/active-mark';
import { LinkPending } from '@/components/motion/link-pending';
import { NAVIGATION } from '@/config/navigation';

import { useActiveNavigation } from './use-active-navigation';

/** The navigation bar on wide screens. */
export function MainNavigation() {
  const isActive = useActiveNavigation();
  return (
    <nav aria-label="Main" className="ml-4 hidden h-full gap-1 lg:flex">
      {NAVIGATION.map(({ label, href }) => {
        const isCurrent = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent ? 'page' : undefined}
            className="relative flex items-center px-3 font-semibold text-muted transition-colors hover:text-foreground aria-[current]:text-primary"
          >
            {label}
            <LinkPending />
            {isCurrent && <ActiveMark group="main" className="inset-x-0 bottom-0 h-0.5 bg-primary" />}
          </Link>
        );
      })}
    </nav>
  );
}
