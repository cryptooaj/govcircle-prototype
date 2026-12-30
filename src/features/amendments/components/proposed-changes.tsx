'use client';

import { Plus, Scale } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SearchField } from '@/components/ui/search-field';

import type { Amendment } from '../types';

import { AmendmentList } from './amendment-list';

interface ProposedChangesProps {
  amendments: Amendment[];
  /** Given while writing an opinion. */
  onAdd?: () => void;
  onRemove?: (amendment: Amendment) => void;
}

/** The amendments of one opinion. */
export function ProposedChanges({ amendments, onAdd, onRemove }: ProposedChangesProps) {
  const [filter, setFilter] = useState('');
  const partCount = amendments.filter(({ kind }) => kind === 'part').length;

  return (
    <Card>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold">Proposed changes</h2>
          {amendments.length > 0 && (
            <p className="mt-1 text-muted">
              {partCount} to the structure, {amendments.length - partCount} to the rules
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {amendments.length > 0 && (
            <SearchField label="Filter by reason" value={filter} onChange={setFilter} />
          )}
          {onAdd && (
            <Button onClick={onAdd} icon={<Plus size={17} />}>
              Add amendment
            </Button>
          )}
        </div>
      </div>

      {amendments.length > 0 ? (
        <AmendmentList amendments={amendments} filter={filter} onRemove={onRemove} />
      ) : (
        <div className="rounded-xl border-2 border-dashed border-border px-4 py-10 text-center text-muted">
          <Scale size={32} className="mx-auto mb-3 opacity-50" aria-hidden="true" />
          <p className="font-semibold">No changes proposed</p>
          {onAdd && <p className="mt-1 text-sm">Add an amendment to change the text of the constitution.</p>}
        </div>
      )}
    </Card>
  );
}
