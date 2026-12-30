import type { Route } from 'next';

import { HOME_ROUTE, PROFILE_ROUTE } from './routes';

export interface NavigationItem {
  label: string;
  href: Route;
}

export const NAVIGATION: NavigationItem[] = [
  { label: 'Constitutions', href: HOME_ROUTE },
  { label: 'Profile', href: PROFILE_ROUTE },
];

/** Areas of the product that have no page yet. */
export const PLANNED_AREAS = ['Circle', 'Proposals', 'Actors', 'Treasury', 'Analytics'];
