import type { Route } from 'next';
import { usePathname } from 'next/navigation';

/** Tells whether a navigation item leads to the current page or to a page above it. */
export function useActiveNavigation() {
  const pathname = usePathname();
  return (href: Route) => (href === '/' ? pathname === '/' : `${pathname}/`.startsWith(`${href}/`));
}
