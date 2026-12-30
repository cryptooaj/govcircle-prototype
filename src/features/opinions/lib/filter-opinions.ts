import type { OpinionStatus, OpinionSummary } from '../types';

type Compare = (a: OpinionSummary, b: OpinionSummary) => number;

// ISO dates in UTC sort correctly as text.
const byDate =
  (field: 'createdAt' | 'updatedAt'): Compare =>
  (a, b) =>
    a[field].localeCompare(b[field]);

const SORTS = {
  updated: (a, b) => byDate('updatedAt')(b, a),
  newest: (a, b) => byDate('createdAt')(b, a),
  oldest: byDate('createdAt'),
} satisfies Record<string, Compare>;

export type OpinionSort = keyof typeof SORTS;

interface OpinionFilters {
  search: string;
  /** Null shows every status. */
  status: OpinionStatus | null;
  sort: OpinionSort;
}

export function filterOpinions(opinions: OpinionSummary[], { search, status, sort }: OpinionFilters) {
  const term = search.trim().toLowerCase();
  return opinions
    .filter((opinion) => status === null || opinion.status === status)
    .filter(({ author, intent }) =>
      [author.username, author.handle, intent].some((text) => text.toLowerCase().includes(term)),
    )
    .toSorted(SORTS[sort]);
}
