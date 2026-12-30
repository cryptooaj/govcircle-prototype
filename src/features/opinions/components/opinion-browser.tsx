'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { Button, IconButton } from '@/components/ui/button';
import { SearchField } from '@/components/ui/search-field';

import { filterOpinions, type OpinionSort } from '../lib/filter-opinions';
import { summarizeOpinion } from '../lib/summarize-opinion';
import { OPINION_STATUSES, type OpinionStatus, type OpinionSummary } from '../types';

import { OpinionCard } from './opinion-card';
import { useOpinionSession } from './opinion-session-provider';

const PAGE_SIZE = 10;

const SORT_LABELS: Record<OpinionSort, string> = {
  updated: 'Recently updated',
  newest: 'Newest first',
  oldest: 'Oldest first',
};

const NO_FILTERS = { search: '', status: null as OpinionStatus | null, page: 1 };

/** All opinions with search, filters and pages. Includes what the visitor wrote in this tab. */
export function OpinionBrowser({
  communityId,
  opinions,
}: {
  communityId: string;
  opinions: OpinionSummary[];
}) {
  const { ownOpinions, changedComments } = useOpinionSession();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState<OpinionSort>('updated');
  const { search, status, page } = filters;

  const own = ownOpinions.filter((opinion) => opinion.communityId === communityId).map(summarizeOpinion);
  const all = [...own, ...opinions].map((opinion) => ({
    ...opinion,
    commentCount: changedComments[opinion.id]?.length ?? opinion.commentCount,
  }));
  const results = filterOpinions(all, { search, status, sort });
  const pageCount = Math.ceil(results.length / PAGE_SIZE);
  const usedStatuses = OPINION_STATUSES.filter((option) => all.some((opinion) => opinion.status === option));

  const goToPage = (next: number) => {
    setFilters({ ...filters, page: next });
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <div className="my-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          label="Search people or ideas"
          value={search}
          onChange={(value) => setFilters({ ...filters, search: value, page: 1 })}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {[null, ...usedStatuses].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={status === option}
              onClick={() => setFilters({ ...filters, status: option, page: 1 })}
              className="min-h-10 rounded-full border border-border bg-surface px-4 text-[15px] font-semibold text-muted transition-colors hover:border-primary hover:text-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary"
            >
              {option ?? 'All'}
            </button>
          ))}
        </div>
        <select
          aria-label="Sort opinions"
          value={sort}
          onChange={(event) => setSort(event.target.value as OpinionSort)}
          className="field sm:w-52 lg:ml-auto"
        >
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        {results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((opinion) => (
          <OpinionCard key={opinion.id} opinion={opinion} />
        ))}
      </div>

      {results.length === 0 && (
        <div className="py-16 text-center text-muted">
          <p className="mb-3">No opinions match these filters.</p>
          <Button variant="secondary" onClick={() => setFilters(NO_FILTERS)}>
            Clear filters
          </Button>
        </div>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4 text-muted">
          <IconButton
            variant="secondary"
            label="Previous page"
            icon={<ChevronLeft size={18} />}
            disabled={page === 1}
            onClick={() => goToPage(page - 1)}
          />
          Page {page} of {pageCount}
          <IconButton
            variant="secondary"
            label="Next page"
            icon={<ChevronRight size={18} />}
            disabled={page === pageCount}
            onClick={() => goToPage(page + 1)}
          />
        </nav>
      )}
    </>
  );
}
