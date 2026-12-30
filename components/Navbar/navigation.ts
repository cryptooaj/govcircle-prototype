export type ViewState =
  | 'overview'
  | 'version-history'
  | 'version-detail'
  | 'opinion'
  | 'opinion-detail'
  | 'new-opinion'
  | 'changelog'
  | 'wallet';

export type Navigate = (view: ViewState, id?: string) => void;

export const NAV_ITEMS: { label: string; view: ViewState; includes: ViewState[] }[] = [
  { label: 'Overview', view: 'overview', includes: ['overview'] },
  { label: 'Constitution', view: 'version-history', includes: ['version-history', 'version-detail'] },
  { label: 'Changes', view: 'changelog', includes: ['changelog'] },
  { label: 'Opinions', view: 'opinion', includes: ['opinion', 'opinion-detail', 'new-opinion'] },
  { label: 'Wallet', view: 'wallet', includes: ['wallet'] },
];

/** Areas of the product that have no page yet. */
export const PLANNED_AREAS = ['Circle', 'Proposals', 'Actors', 'Treasury', 'Analytics'];
