import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '../components/Button/Button';
import { OpinionCard } from '../components/Opinion/OpinionCard';
import { PageHeader } from '../components/Page/PageHeader';
import { SearchField } from '../components/Page/SearchField';
import { SampleNotice } from '../components/Status/SampleNotice';
import { useUser } from '../contexts/UserContext';
import { opinionData } from '../data/opinions';
import { Opinion, OpinionStatus } from '../types';

const ITEMS_PER_PAGE = 10;
const STATUSES: OpinionStatus[] = ['Live', 'Voting', 'Ratified', 'Denied', 'Closed', 'Draft'];

const SORTS = {
  updated: { label: 'Recently updated', compare: (a: Opinion, b: Opinion) => b.updatedTimestamp - a.updatedTimestamp },
  newest: { label: 'Newest first', compare: (a: Opinion, b: Opinion) => b.createdTimestamp - a.createdTimestamp },
  oldest: { label: 'Oldest first', compare: (a: Opinion, b: Opinion) => a.createdTimestamp - b.createdTimestamp },
};

interface OpinionListPageProps {
  onSelectOpinion: (opinion: Opinion) => void;
  onCreateOpinion: () => void;
}

export const OpinionListPage: React.FC<OpinionListPageProps> = ({ onSelectOpinion, onCreateOpinion }) => {
  const { isConnected, setWalletModalOpen } = useUser();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<OpinionStatus | null>(null);
  const [sort, setSort] = useState<keyof typeof SORTS>('updated');
  const [page, setPage] = useState(1);

  const term = search.trim().toLowerCase();
  const results = opinionData
    .filter((opinion) => !status || opinion.status === status)
    .filter((opinion) =>
      [opinion.owner.username, opinion.owner.handle, opinion.intent].some((field) => field.toLowerCase().includes(term)),
    )
    .sort(SORTS[sort].compare);

  const pageCount = Math.ceil(results.length / ITEMS_PER_PAGE);
  const visible = results.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const changePage = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PageHeader title="Opinions" description="What people want to change in the constitution, and why.">
        <Button iconLeft={<Plus size={18} />} onClick={isConnected ? onCreateOpinion : () => setWalletModalOpen(true)}>
          {isConnected ? 'Write an opinion' : 'Connect to write an opinion'}
        </Button>
      </PageHeader>

      <SampleNotice />

      <div className="my-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          label="Search people or ideas"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {[null, ...STATUSES.filter((option) => opinionData.some((opinion) => opinion.status === option))].map((option) => (
            <button
              key={option ?? 'all'}
              type="button"
              aria-pressed={status === option}
              onClick={() => {
                setStatus(option);
                setPage(1);
              }}
              className={`min-h-10 rounded-full border px-4 text-[15px] font-semibold transition-colors ${
                status === option
                  ? 'border-primary bg-primary text-onPrimary'
                  : 'border-border bg-surface-primary text-textSecondary hover:border-primary hover:text-primary'
              }`}
            >
              {option ?? 'All'}
            </button>
          ))}
        </div>
        <select
          aria-label="Sort opinions"
          value={sort}
          onChange={(event) => setSort(event.target.value as keyof typeof SORTS)}
          className="field sm:w-52 lg:ml-auto"
        >
          {Object.entries(SORTS).map(([key, { label }]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        {visible.map((opinion) => (
          <OpinionCard key={opinion.id} opinion={opinion} onClick={onSelectOpinion} />
        ))}
      </div>

      {results.length === 0 && (
        <div className="py-16 text-center text-textSecondary">
          <p className="mb-3">No opinions match these filters.</p>
          <Button
            variant="secondary"
            onClick={() => {
              setSearch('');
              setStatus(null);
            }}
          >
            Clear filters
          </Button>
        </div>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4 text-textSecondary">
          <Button variant="secondary" iconOnly aria-label="Previous page" disabled={page === 1} onClick={() => changePage(page - 1)}>
            <ChevronLeft size={18} />
          </Button>
          Page {page} of {pageCount}
          <Button variant="secondary" iconOnly aria-label="Next page" disabled={page === pageCount} onClick={() => changePage(page + 1)}>
            <ChevronRight size={18} />
          </Button>
        </nav>
      )}
    </>
  );
};
