import { describe, expect, it } from 'vitest';

import type { ActorSummary } from '../types';

import {
  cumulativeShares,
  matchesFilter,
  matchesQuery,
  parseDirectoryView,
  sortActors,
  toQueryString,
} from './directory-view';

const actor = (id: string, changes: Partial<ActorSummary> = {}): ActorSummary => ({
  role: 'DRep',
  id,
  name: null,
  ticker: null,
  power: '0',
  people: 0,
  isActive: true,
  since: '2026-01-01T00:00:00.000Z',
  eligible: 10,
  voted: 0,
  cast: 0,
  explained: 0,
  ...changes,
});

describe('the address', () => {
  it('survives a round trip', () => {
    const view = { query: 'anna & co', filter: 'all', sort: 'power', page: 3 } as const;
    const params = Object.fromEntries(new URLSearchParams(toQueryString(view)));
    expect(parseDirectoryView(params)).toEqual(view);
  });

  it('falls back to the default for anything unknown', () => {
    const view = parseDirectoryView({ q: ['a', 'b'], show: 'x', sort: '__proto__', page: '-1' });
    expect(view).toEqual({ query: '', filter: 'active', sort: 'voted', page: 1 });
    expect(toQueryString(view)).toBe('');
  });
});

it('hides pools that never voted and inactive DReps at first', () => {
  expect(matchesFilter(actor('a', { role: 'SPO' }), 'active')).toBe(false);
  expect(matchesFilter(actor('a', { role: 'SPO', cast: 1 }), 'active')).toBe(true);
  expect(matchesFilter(actor('a', { isActive: false }), 'active')).toBe(false);
});

it('finds a name, a ticker and an id', () => {
  const pool = actor('pool1xyz', { name: 'Blue Lake', ticker: 'BLUE' });
  expect(['lake', 'blue', 'XYZ'].every((query) => matchesQuery(pool, query))).toBe(true);
  expect(matchesQuery(pool, 'red')).toBe(false);
});

describe('sorting', () => {
  it('puts who votes most first, then who explains most', () => {
    const actors = [
      actor('low', { voted: 2, cast: 2, explained: 2 }),
      actor('silent', { voted: 9, cast: 9 }),
      actor('open', { voted: 9, cast: 9, explained: 9 }),
      actor('new', { eligible: 9, voted: 9, cast: 1 }),
    ];
    const order = sortActors(actors, 'voted', '2026-01-01').map(({ id }) => id);
    expect(order).toEqual(['open', 'silent', 'low', 'new']);
  });

  it('gives equal actors another order on another day', () => {
    const actors = Array.from({ length: 12 }, (_, index) => actor(`drep${index}`));
    const orderOn = (day: string) => sortActors(actors, 'voted', day).map(({ id }) => id);
    expect(orderOn('2026-01-01')).toEqual(orderOn('2026-01-01'));
    expect(orderOn('2026-01-01')).not.toEqual(orderOn('2026-01-02'));
  });
});

it('adds up the largest first', () => {
  expect(cumulativeShares([10, 60, 0, 30])).toEqual([0.6, 0.9, 1]);
  expect(cumulativeShares([0])).toEqual([]);
});
