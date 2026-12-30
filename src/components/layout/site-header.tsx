import Link from 'next/link';
import type { ReactNode } from 'react';

import { CircleMark } from '@/components/ui/circle-mark';

import { MainNavigation } from './main-navigation';
import { MobileMenu } from './mobile-menu';
import { ThemeToggle } from './theme-toggle';

/** `children` is the account button. It is passed in, because shared code does not know about features. */
export function SiteHeader({ children }: { children: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 lg:px-8">
        <MobileMenu />
        <Link href="/" className="flex items-center gap-2 rounded-lg pr-2">
          <CircleMark className="size-9 text-primary" />
          <span className="text-xl font-extrabold tracking-tight text-accent max-[380px]:sr-only">
            GovCircle
          </span>
        </Link>
        <MainNavigation />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {children}
        </div>
      </div>
    </header>
  );
}
