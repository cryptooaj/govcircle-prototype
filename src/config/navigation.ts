import type { Route } from 'next';

interface NavigationItem {
  label: string;
  href: Route;
}

export const NAVIGATION: NavigationItem[] = [
  { label: 'Overview', href: '/' },
  { label: 'Constitution', href: '/constitution' },
  { label: 'Changes', href: '/changes' },
  { label: 'Opinions', href: '/opinions' },
  { label: 'Wallet', href: '/wallet' },
];

/** Areas of the product that have no page yet. */
export const PLANNED_AREAS = ['Circle', 'Proposals', 'Actors', 'Treasury', 'Analytics'];
