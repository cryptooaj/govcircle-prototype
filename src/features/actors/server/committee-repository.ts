import 'server-only';

import { unstable_cache } from 'next/cache';
import { z } from 'zod';

import { getChainTime } from '@/features/governance/server/governance-service';
import { KOIOS_URL, queryKoios } from '@/features/governance/server/koios-client';
import { shareRunning } from '@/lib/share-running';

import { summarize, toCastVotes, toRecord } from '../lib/participation';
import type { BallotItem, CommitteeMember } from '../types';

import { CACHE_SECONDS, getProposalsSoFar, getVotesByVoter, NETWORK, toBallot } from './ballot';
import { COMMITTEE_NAMES } from './committee-names';

const committeeRow = z.object({
  quorum_numerator: z.number(),
  quorum_denominator: z.number().positive(),
  members: z.array(
    z.object({
      status: z.string().nullable(),
      cc_hot_id: z.string().nullable(),
      cc_cold_id: z.string(),
      expiration_epoch: z.int(),
    }),
  ),
});

export interface Committee {
  /** Current members first, then former ones. Each group in the order of its names. */
  members: CommitteeMember[];
  /** The part of the members that has to agree, between 0 and 1. */
  quorum: number;
  /** With fewer members nothing can pass. */
  minimumSize: number;
  ballot: BallotItem[];
}

const byName = (a: CommitteeMember, b: CommitteeMember) => (a.name ?? a.id).localeCompare(b.name ?? b.id);

async function readCommittee(): Promise<Committee> {
  const [time, proposals, votes, [committee], [rules]] = await Promise.all([
    getChainTime(NETWORK, CACHE_SECONDS),
    getProposalsSoFar(),
    getVotesByVoter('CC'),
    queryKoios({
      network: NETWORK,
      endpoint: 'committee_info',
      row: committeeRow,
      revalidate: CACHE_SECONDS,
    }),
    queryKoios({
      network: NETWORK,
      endpoint: 'epoch_params',
      params: { limit: '1' },
      row: z.object({ committee_min_size: z.int() }),
      revalidate: CACHE_SECONDS,
    }),
  ]);
  if (!committee || !rules) throw new Error('Koios returned no committee');

  const votedIds = new Set([...votes.values()].flat().map(({ proposalId }) => proposalId));
  const ballot = toBallot('CC', proposals, votedIds);
  const toMember = (id: string, seat: { coldId: string; endsAt: string } | null): CommitteeMember => {
    const rows = votes.get(id) ?? [];
    const times = rows.map((row) => row.time * 1000);
    const firstVotedAt = times.length > 0 ? new Date(Math.min(...times)).toISOString() : null;
    const lastVotedAt = new Date(Math.max(0, ...times)).toISOString();
    const record = toRecord(ballot, toCastVotes(rows), firstVotedAt ?? new Date().toISOString()).filter(
      // What came after a former member left is not theirs.
      (item) => seat !== null || item.cast !== null || item.submittedAt < lastVotedAt,
    );
    return {
      id,
      name: COMMITTEE_NAMES[id] ?? null,
      isCurrent: seat !== null,
      firstVotedAt,
      endsAt: seat?.endsAt ?? lastVotedAt,
      coldId: seat?.coldId ?? null,
      record,
      ...summarize(record),
    };
  };

  const seats = committee.members.flatMap(({ cc_hot_id, cc_cold_id, expiration_epoch, status }) =>
    cc_hot_id && status === 'authorized'
      ? [{ id: cc_hot_id, coldId: cc_cold_id, endsAt: time.epochStart(expiration_epoch) }]
      : [],
  );
  const currentIds = new Set(seats.map(({ id }) => id));
  return {
    members: [
      ...seats.map(({ id, ...seat }) => toMember(id, seat)).sort(byName),
      ...[...votes.keys()]
        .filter((id) => !currentIds.has(id))
        .map((id) => toMember(id, null))
        .sort(byName),
    ],
    quorum: committee.quorum_numerator / committee.quorum_denominator,
    minimumSize: rules.committee_min_size,
    ballot,
  };
}

/** Kept like the other lists. Change the version when the shape of `Committee` changes. */
export const getCommittee = unstable_cache(
  shareRunning(readCommittee),
  ['committee', 'v1', KOIOS_URL[NETWORK]],
  {
    revalidate: CACHE_SECONDS,
  },
);
