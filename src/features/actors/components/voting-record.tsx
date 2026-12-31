'use client';

import Link from 'next/link';
import { type KeyboardEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { communityRoutes } from '@/config/routes';
import { formatPercent } from '@/lib/cardano/format';
import { formatDate } from '@/lib/dates';

import {
  CHOICE_LABELS,
  choiceOf,
  countChoices,
  RECORD_CHOICES,
  type RecordChoice,
  titleOf,
} from '../lib/record-choices';
import type { RecordItem } from '../types';

import { VoteMark } from './vote-mark';
import { VoteReasonDialog } from './vote-reason-dialog';

const FIRST_ROWS = 8;
const MORE_ROWS = 25;

const BAR_COLORS: Record<RecordChoice, string> = {
  Yes: 'fill-vote-yes',
  No: 'fill-vote-no',
  Abstain: 'fill-vote-abstain',
  None: 'fill-border',
};

interface VotingRecordProps {
  communityId: string;
  voterId: string;
  voterName: string;
  /** Oldest first. */
  record: RecordItem[];
}

/** Every proposal that someone could vote on: how they voted, one square each, and the list behind it. */
export function VotingRecord({ communityId, voterId, voterName, record }: VotingRecordProps) {
  const [choice, setChoice] = useState<RecordChoice | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [rows, setRows] = useState(FIRST_ROWS);
  const [explained, setExplained] = useState<RecordItem | null>(null);

  const routes = communityRoutes(communityId);
  const newest = record.at(-1);
  if (!newest) return null;

  const counts = countChoices(record);
  const active = record.find(({ id }) => id === activeId) ?? newest;
  const listed = record.filter((item) => !choice || choiceOf(item) === choice).toReversed();

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const target = step && record[record.indexOf(active) + step];
    if (!target) return;
    event.preventDefault();
    setActiveId(target.id);
    event.currentTarget.querySelector<HTMLElement>(`[data-proposal="${target.id}"]`)?.focus();
  };

  return (
    <Card>
      <h2 className="text-xl font-bold">Voting record</h2>
      <p className="mt-0.5 text-[15px] text-muted">Select an answer to see only those proposals.</p>

      <PatternBar counts={counts} total={record.length} />
      <div role="group" aria-label="Show votes" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RECORD_CHOICES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={choice === option}
            disabled={counts[option] === 0}
            onClick={() => {
              setChoice(choice === option ? null : option);
              setRows(FIRST_ROWS);
            }}
            className="flex min-h-14 items-center gap-2.5 rounded-lg border border-border px-3 text-left transition-colors hover:border-primary disabled:cursor-default disabled:opacity-60 disabled:hover:border-border aria-pressed:border-primary aria-pressed:bg-primary/10"
          >
            <VoteMark choice={option} />
            <span className="leading-tight">
              <span className="block text-sm text-muted">{CHOICE_LABELS[option]}</span>
              <span className="font-bold tabular-nums">{counts[option]}</span>
            </span>
          </button>
        ))}
      </div>

      <h3 className="mt-6 text-[15px] font-bold">Every proposal, oldest first</h3>
      <div
        role="group"
        aria-label="Every proposal"
        onKeyDown={handleKeyDown}
        className="-mx-0.5 mt-2 flex flex-wrap"
      >
        {record.map((item) => {
          const itemChoice = choiceOf(item);
          return (
            <Link
              key={item.id}
              href={routes.proposal(item.id, 'mainnet')}
              prefetch={false}
              data-proposal={item.id}
              tabIndex={item === active ? 0 : -1}
              aria-label={`${CHOICE_LABELS[itemChoice]}: ${titleOf(item)}`}
              onPointerEnter={() => setActiveId(item.id)}
              onFocus={() => setActiveId(item.id)}
              className={`flex rounded p-0.5 transition-opacity ${choice && choice !== itemChoice ? 'opacity-20' : ''}`}
            >
              <VoteMark
                choice={itemChoice}
                className={item === active ? 'outline-2 outline-offset-1 outline-foreground' : ''}
              />
            </Link>
          );
        })}
      </div>
      <div
        aria-hidden="true"
        className="mt-2 flex h-16 items-start gap-2.5 rounded-lg bg-surface-muted px-3 py-2"
      >
        <VoteMark choice={choiceOf(active)} className="mt-0.5" />
        <p className="min-w-0 text-sm">
          <span className="block truncate font-semibold">{titleOf(active)}</span>
          <span className="text-muted">
            {describe(active)}, proposed {formatDate(active.submittedAt)}
          </span>
        </p>
      </div>

      <h3 className="mt-6 text-[15px] font-bold">
        {choice ? `${CHOICE_LABELS[choice]} (${listed.length})` : 'Latest proposals'}
      </h3>
      <ul className="mt-1 divide-y divide-border">
        {listed.slice(0, rows).map((item) => (
          <li key={item.id} className="flex items-start gap-3 py-3">
            <VoteMark choice={choiceOf(item)} className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <Link
                href={routes.proposal(item.id, 'mainnet')}
                prefetch={false}
                className="font-semibold break-words hover:text-primary hover:underline"
              >
                {titleOf(item)}
              </Link>
              <p className="text-sm text-muted">
                {describe(item)}
                {item.cast && ` on ${formatDate(item.cast.firstVotedAt)}`}
                {item.cast?.hasChangedVote && ', changed later'}
              </p>
            </div>
            {item.cast?.reasonUrl && (
              <Button
                variant="secondary"
                aria-label={`Read why: ${titleOf(item)}`}
                onClick={() => setExplained(item)}
              >
                Why
              </Button>
            )}
          </li>
        ))}
      </ul>
      {listed.length > rows && (
        <Button variant="secondary" className="mt-3 w-full" onClick={() => setRows(rows + MORE_ROWS)}>
          Show more
        </Button>
      )}
      {explained && (
        <VoteReasonDialog
          voterId={voterId}
          voterName={voterName}
          item={explained}
          onClose={() => setExplained(null)}
        />
      )}
    </Card>
  );
}

const describe = (item: RecordItem) =>
  !item.cast && item.closedAt === null ? 'Has not voted yet' : CHOICE_LABELS[choiceOf(item)];

const GAP = 2;

/** How the answers divide. The buttons below it are its legend. */
function PatternBar({ counts, total }: { counts: Record<RecordChoice, number>; total: number }) {
  const parts = RECORD_CHOICES.filter((option) => counts[option] > 0);
  const share = (option: RecordChoice) => counts[option] / total;
  return (
    <svg className="mt-4 h-3 w-full rounded-full" aria-hidden="true">
      {parts.map((option, index) => {
        const start = parts.slice(0, index).reduce((sum, earlier) => sum + share(earlier), 0);
        return (
          <svg key={option} x={formatPercent(start, 3)} width={formatPercent(share(option), 3)}>
            <rect width="100%" height="100%" className={BAR_COLORS[option]} />
            {start > 0 && <rect width={GAP} height="100%" className="fill-surface" />}
          </svg>
        );
      })}
    </svg>
  );
}
