import type { BallotItem, CastVote, Participation, RecordItem } from '../types';

/** With fewer closed proposals, a share says little about a person. */
export const MIN_ELIGIBLE = 10;

/** The share from which someone counts as voting regularly. */
export const REGULAR_SHARE = 0.7;

export interface VoteRow {
  proposalId: string;
  vote: CastVote['vote'];
  /** Seconds since 1970. */
  time: number;
  reasonUrl: string | null;
}

const toIso = (seconds: number) => new Date(seconds * 1000).toISOString();

/** Joins repeated votes on one proposal. The last one counts. */
export function toCastVotes(rows: VoteRow[]): Map<string, CastVote> {
  const votes = new Map<string, CastVote>();
  for (const { proposalId, vote, time, reasonUrl } of rows.toSorted((a, b) => a.time - b.time)) {
    const earlier = votes.get(proposalId);
    votes.set(proposalId, {
      proposalId,
      vote,
      reasonUrl,
      firstVotedAt: earlier?.firstVotedAt ?? toIso(time),
      hasChangedVote: earlier !== undefined && (earlier.hasChangedVote || earlier.vote !== vote),
    });
  }
  return votes;
}

/** The proposals that someone could vote on since a date, with their votes. */
export const toRecord = (ballot: BallotItem[], votes: Map<string, CastVote>, since: string): RecordItem[] =>
  ballot
    .map((item) => ({ ...item, cast: votes.get(item.id) ?? null }))
    .filter(({ cast, closedAt }) => cast !== null || closedAt === null || closedAt > since);

export function summarize(record: RecordItem[]): Participation {
  const closed = record.filter(({ closedAt }) => closedAt !== null);
  const cast = record.filter((item) => item.cast !== null);
  return {
    eligible: closed.length,
    voted: closed.filter((item) => item.cast !== null).length,
    cast: cast.length,
    explained: cast.filter((item) => item.cast!.reasonUrl !== null).length,
  };
}

/** Between 0 and 1. Null while there is too little to judge. */
export const votedShare = ({ eligible, voted }: Participation) =>
  eligible < MIN_ELIGIBLE ? null : voted / eligible;

/** Between 0 and 1. Null without a vote. */
export const explainedShare = ({ cast, explained }: Participation) => (cast === 0 ? null : explained / cast);

export const isRegular = (participation: Participation) => (votedShare(participation) ?? 0) >= REGULAR_SHARE;

/** How many of the others do worse, between 0 and 1. */
export const shareBelow = (value: number, others: number[]) =>
  others.length === 0 ? 0 : others.filter((other) => other < value).length / others.length;

const DAY_MS = 86_400_000;

/** After how many days they usually vote: half of their votes come earlier. Null without a vote. */
export function medianDaysToVote(record: RecordItem[]): number | null {
  const days = record
    .flatMap(({ cast, submittedAt }) =>
      cast ? [(Date.parse(cast.firstVotedAt) - Date.parse(submittedAt)) / DAY_MS] : [],
    )
    .filter((value) => value >= 0)
    .sort((a, b) => a - b);
  if (days.length === 0) return null;
  const middle = Math.floor(days.length / 2);
  return days.length % 2 === 1 ? days[middle]! : (days[middle - 1]! + days[middle]!) / 2;
}
