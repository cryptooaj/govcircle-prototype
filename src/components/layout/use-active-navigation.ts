import type { Route } from 'next';
import { usePathname } from 'next/navigation';

import { HOME_ROUTE, PROFILE_ROUTE } from '@/config/routes';

/** Tells whether a navigation item leads to the current page or to a page above it. */
export function useActiveNavigation() {
  const pathname = usePathname();
  // Every page but the profile belongs to a constitution, so it lies below the home page.
  return (href: Route) =>
    href === HOME_ROUTE ? pathname !== PROFILE_ROUTE : `${pathname}/`.startsWith(`${href}/`);
}
