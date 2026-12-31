import { describe, expect, it } from 'vitest';

import type { BallotItem } from '../types';

import {
  medianDaysToVote,
  shareBelow,
  summarize,
  toCastVotes,
  toRecord,
  votedShare,
  type VoteRow,
} from './participation';

const DAY = 86_400;
const iso = (day: number) => new Date(day * DAY * 1000).toISOString();

const ballot: BallotItem[] = [0, 10, 20, 30].map((day, index) => ({
  id: `p${index}`,
  type: 'InfoAction',
  title: null,
  submittedAt: iso(day),
  closedAt: day === 30 ? null : iso(day + 5),
}));

const vote = (proposalId: string, day: number, changes: Partial<VoteRow> = {}): VoteRow => ({
  proposalId,
  vote: 'Yes',
  time: day * DAY,
  reasonUrl: null,
  ...changes,
});

describe('toCastVotes', () => {
  it('counts the last vote and keeps when the first one came', () => {
    const votes = toCastVotes([vote('p1', 14, { vote: 'No', reasonUrl: 'ipfs://a' }), vote('p1', 11)]);
    expect(votes.get('p1')).toEqual({
      proposalId: 'p1',
      vote: 'No',
      reasonUrl: 'ipfs://a',
      firstVotedAt: iso(11),
      hasChangedVote: true,
    });
  });

  it('does not call the same answer twice a change', () => {
    expect(toCastVotes([vote('p1', 11), vote('p1', 12)]).get('p1')?.hasChangedVote).toBe(false);
  });
});

describe('a record', () => {
  const votes = toCastVotes([vote('p1', 12), vote('p3', 34, { reasonUrl: 'https://example.com' })]);
  const record = toRecord(ballot, votes, iso(6));

  it('leaves out what closed before they could vote', () => {
    expect(record.map(({ id }) => id)).toEqual(['p1', 'p2', 'p3']);
  });

  it('judges only closed proposals', () => {
    expect(summarize(record)).toEqual({ eligible: 2, voted: 1, cast: 2, explained: 1 });
  });

  it('takes the middle of the days it took', () => {
    expect(medianDaysToVote(record)).toBe(3);
    expect(medianDaysToVote([])).toBeNull();
  });
});

it('gives no share while there is too little to judge', () => {
  const counts = { cast: 0, explained: 0 };
  expect(votedShare({ ...counts, eligible: 9, voted: 9 })).toBeNull();
  expect(votedShare({ ...counts, eligible: 10, voted: 8 })).toBe(0.8);
});

it('counts only those who do worse', () => {
  expect(shareBelow(0.5, [0.1, 0.5, 0.9, 0.2])).toBe(0.5);
  expect(shareBelow(0.5, [])).toBe(0);
});
