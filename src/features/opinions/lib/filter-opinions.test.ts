import { expect, it } from 'vitest';

import type { OpinionSummary } from '../types';

import { filterOpinions } from './filter-opinions';

const opinion = (id: string, changes: Partial<OpinionSummary> = {}): OpinionSummary => ({
  id,
  communityId: 'cardano',
  author: { username: 'Ada', handle: '$ada', avatarUrl: '', roles: [] },
  intent: 'Lower the fees',
  status: 'Live',
  createdAt: '2025-12-01T00:00:00Z',
  updatedAt: '2025-12-02T00:00:00Z',
  amendmentCount: 0,
  commentCount: 0,
  ...changes,
});

const opinions = [
  opinion('a', { createdAt: '2025-12-03T00:00:00Z' }),
  opinion('b', { status: 'Voting', updatedAt: '2025-12-09T00:00:00Z' }),
  opinion('c', { intent: 'Protect the treasury', createdAt: '2025-11-01T00:00:00Z' }),
];

const ids = (filters: Partial<Parameters<typeof filterOpinions>[1]>) =>
  filterOpinions(opinions, { search: '', status: null, sort: 'updated', ...filters }).map(({ id }) => id);

it('sorts by date', () => {
  expect(ids({ sort: 'updated' })[0]).toBe('b');
  expect(ids({ sort: 'newest' })).toEqual(['a', 'b', 'c']);
  expect(ids({ sort: 'oldest' })).toEqual(['c', 'b', 'a']);
});

it('filters by status and by text, ignoring case', () => {
  expect(ids({ status: 'Voting' })).toEqual(['b']);
  expect(ids({ search: ' TREASURY ' })).toEqual(['c']);
  expect(ids({ search: '$ada' })).toHaveLength(3);
  expect(ids({ search: 'nothing' })).toEqual([]);
});
