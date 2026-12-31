'use client';

import type { Route } from 'next';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState, useTransition } from 'react';

import { SearchField } from '@/components/ui/search-field';
import { SegmentedControl } from '@/components/ui/segmented-control';

import { type DirectoryView, type Filter, type Sort, toQueryString } from '../lib/directory-view';

const TYPING_PAUSE_MS = 250;

const TEXTS = {
  DRep: {
    search: 'Name or DRep id',
    filters: [
      { value: 'active', label: 'Active' },
      { value: 'regular', label: 'Vote regularly' },
      { value: 'all', label: 'All' },
    ],
    sorts: [
      { value: 'voted', label: 'Votes most often' },
      { value: 'explained', label: 'Explains most often' },
      { value: 'power', label: 'Most voting power' },
      { value: 'people', label: 'Most people' },
    ],
  },
  SPO: {
    search: 'Name, ticker or pool id',
    filters: [
      { value: 'active', label: 'Have voted' },
      { value: 'regular', label: 'Vote regularly' },
      { value: 'all', label: 'All' },
    ],
    sorts: [
      { value: 'voted', label: 'Votes most often' },
      { value: 'explained', label: 'Explains most often' },
      { value: 'power', label: 'Most voting power' },
    ],
  },
} satisfies Record<
  string,
  { search: string; filters: { value: Filter; label: string }[]; sorts: { value: Sort; label: string }[] }
>;

interface DirectoryControlsProps {
  role: 'DRep' | 'SPO';
  view: DirectoryView;
  /** What the controls change: the charts and the list. */
  children: ReactNode;
}

/** One row of filters for everything below it. The choice lives in the address. */
export function DirectoryControls({ role, view, children }: DirectoryControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(view.query);
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { search, filters, sorts } = TEXTS[role];

  useEffect(() => () => clearTimeout(pause.current), []);

  const show = (changes: Partial<DirectoryView>) => {
    clearTimeout(pause.current);
    const next = { ...view, query: query.trim(), page: 1, ...changes };
    startTransition(() => router.replace(`${pathname}${toQueryString(next)}` as Route, { scroll: false }));
  };

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          label={search}
          value={query}
          onChange={(value) => {
            setQuery(value);
            clearTimeout(pause.current);
            pause.current = setTimeout(() => show({ query: value.trim() }), TYPING_PAUSE_MS);
          }}
        />
        <SegmentedControl
          label="Show"
          isLabelHidden
          value={view.filter}
          options={filters}
          onChange={(filter) => show({ filter })}
        />
        <label className="flex items-center gap-2 text-sm font-semibold lg:ml-auto">
          <span className="shrink-0 text-muted">Sort by</span>
          <select
            className="field sm:w-56"
            value={view.sort}
            onChange={(event) => show({ sort: event.target.value as Sort })}
          >
            {sorts.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div aria-busy={isPending} className="transition-opacity aria-busy:opacity-50 aria-busy:delay-150">
        {children}
      </div>
    </>
  );
}
