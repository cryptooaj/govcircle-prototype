import type { ActorSummary } from '../types';

import { explainedShare, isRegular, votedShare } from './participation';

export const PAGE_SIZE = 25;

export const FILTERS = ['active', 'regular', 'all'] as const;
export type Filter = (typeof FILTERS)[number];

export const SORTS = ['voted', 'explained', 'power', 'people'] as const;
export type Sort = (typeof SORTS)[number];

/** What a visitor asked to see. Lives in the address, so that a view can be shared. */
export interface DirectoryView {
  query: string;
  filter: Filter;
  sort: Sort;
  page: number;
}

type SearchParams = Record<string, string | string[] | undefined>;

const MAX_QUERY_LENGTH = 120;

const oneOf = <Value extends string>(options: readonly Value[], value: unknown): Value =>
  options.find((option) => option === value) ?? options[0]!;

/** Anything unknown falls back to the default. */
export function parseDirectoryView({ q, show, sort, page }: SearchParams): DirectoryView {
  const number = Number(page);
  return {
    query: typeof q === 'string' ? q.trim().slice(0, MAX_QUERY_LENGTH) : '',
    filter: oneOf(FILTERS, show),
    sort: oneOf(SORTS, sort),
    page: Number.isInteger(number) && number > 0 ? number : 1,
  };
}

/** The query string for a view, without what is the default anyway. */
export function toQueryString({ query, filter, sort, page }: DirectoryView): string {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (filter !== FILTERS[0]) params.set('show', filter);
  if (sort !== SORTS[0]) params.set('sort', sort);
  if (page > 1) params.set('page', String(page));
  return params.size > 0 ? `?${params}` : '';
}

export const matchesFilter = (actor: ActorSummary, filter: Filter) => {
  if (filter === 'all') return true;
  if (filter === 'regular') return actor.isActive && isRegular(actor);
  // Every registered pool can vote, but most never have. They would hide the ones that do.
  return actor.role === 'DRep' ? actor.isActive : actor.cast > 0;
};

export function matchesQuery({ name, ticker, id }: ActorSummary, query: string) {
  const wanted = query.toLowerCase();
  return [name, ticker, id].some((text) => text?.toLowerCase().includes(wanted));
}

const VALUES: Record<Sort, (actor: ActorSummary) => number> = {
  voted: (actor) => votedShare(actor) ?? -1,
  explained: (actor) => (votedShare(actor) === null ? -1 : (explainedShare(actor) ?? -1)),
  power: ({ power }) => Number(power),
  people: ({ people }) => people ?? -1,
};

/** Mixes an id with the date. Gives equal actors a new order every day, so nobody owns the first place. */
function dailyRank(id: string, day: string) {
  let hash = 2_166_136_261;
  for (const character of day + id) hash = Math.imul(hash ^ character.charCodeAt(0), 16_777_619);
  return hash >>> 0;
}

export function sortActors(actors: ActorSummary[], sort: Sort, day: string): ActorSummary[] {
  const other = sort === 'voted' ? 'explained' : 'voted';
  return actors
    .map((actor) => ({
      actor,
      keys: [VALUES[sort](actor), VALUES[other](actor), dailyRank(actor.id, day)],
    }))
    .sort((a, b) => b.keys[0]! - a.keys[0]! || b.keys[1]! - a.keys[1]! || b.keys[2]! - a.keys[2]!)
    .map(({ actor }) => actor);
}

/** Which part of the total the first 1, 2, 3… largest hold together, between 0 and 1. */
export function cumulativeShares(amounts: number[]): number[] {
  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  if (total === 0) return [];
  let running = 0;
  return amounts
    .filter((amount) => amount > 0)
    .sort((a, b) => b - a)
    .map((amount) => (running += amount) / total);
}
