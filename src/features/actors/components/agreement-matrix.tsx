'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Card } from '@/components/ui/card';
import { communityRoutes } from '@/config/routes';
import { formatDate } from '@/lib/dates';

import { CHOICE_LABELS, RECORD_CHOICES, type RecordChoice, titleOf } from '../lib/record-choices';
import type { BallotItem } from '../types';

import { VoteMark } from './vote-mark';

export interface MatrixColumn extends BallotItem {
  /** By member id. */
  choices: Record<string, RecordChoice>;
}

interface AgreementMatrixProps {
  communityId: string;
  members: { id: string; name: string }[];
  /** Newest first. */
  columns: MatrixColumn[];
}

/** Phones have room for this many. */
const PHONE_COLUMNS = 7;

const hiddenOnPhone = (index: number) => (index >= PHONE_COLUMNS ? 'hidden sm:table-cell' : '');

/** How each member voted on the latest proposals, side by side. */
export function AgreementMatrix({ communityId, members, columns }: AgreementMatrixProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = columns.find(({ id }) => id === activeId) ?? columns[0];
  if (!active) return null;
  const counts = RECORD_CHOICES.map((choice) => ({
    choice,
    count: members.filter(({ id }) => active.choices[id] === choice).length,
  })).filter(({ count }) => count > 0);

  return (
    <Card>
      <h2 className="text-xl font-bold">Do they agree?</h2>
      <p className="mt-0.5 text-[15px] text-muted">
        One column is one proposal, the newest on the left. Select it to read the proposal.
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {RECORD_CHOICES.map((choice) => (
          <li key={choice} className="flex items-center gap-2">
            <VoteMark choice={choice} />
            {CHOICE_LABELS[choice]}
          </li>
        ))}
      </ul>
      <table className="mt-3 w-full table-fixed border-collapse">
        <caption className="sr-only">Votes of the committee members on the latest proposals</caption>
        <colgroup>
          <col className="w-[38%] sm:w-52" />
        </colgroup>
        <thead className="sr-only">
          <tr>
            <th scope="col">Member</th>
            {columns.map((column, index) => (
              <th key={column.id} scope="col" className={hiddenOnPhone(index)}>
                {titleOf(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody onPointerLeave={() => setActiveId(null)}>
          {members.map(({ id, name }, row) => (
            <tr key={id}>
              <th scope="row" className="truncate py-1 pr-2 text-left text-sm font-semibold sm:text-[15px]">
                {name}
              </th>
              {columns.map((column, index) => (
                <td key={column.id} className={`p-0 ${hiddenOnPhone(index)}`}>
                  <Link
                    href={communityRoutes(communityId).proposal(column.id, 'mainnet')}
                    prefetch={false}
                    // One stop for the keyboard per proposal is enough.
                    tabIndex={row === 0 ? 0 : -1}
                    onPointerEnter={() => setActiveId(column.id)}
                    onFocus={() => setActiveId(column.id)}
                    className={`flex min-h-8 items-center justify-center ${column === active ? 'bg-primary/15' : ''}`}
                  >
                    <VoteMark choice={column.choices[id] ?? 'None'} />
                    <span className="sr-only">{CHOICE_LABELS[column.choices[id] ?? 'None']}</span>
                  </Link>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-hidden="true" className="mt-3 h-16 rounded-lg bg-surface-muted px-3 py-2.5 text-sm">
        <p className="truncate font-semibold">{titleOf(active)}</p>
        <p className="text-muted">
          {active.closedAt ? `Closed ${formatDate(active.closedAt)}` : 'Still open'}:{' '}
          {counts.map(({ choice, count }) => `${count} ${CHOICE_LABELS[choice].toLowerCase()}`).join(', ')}
        </p>
      </div>
    </Card>
  );
}
