import 'server-only';

import { z } from 'zod';

import { type ChainTime, getChainTime } from '@/features/governance/server/governance-service';
import { queryAllKoios, queryKoios } from '@/features/governance/server/koios-client';
import { PROPOSAL_TYPE_INFO } from '@/features/voting/lib/proposal-types';
import { getProposalText } from '@/features/voting/server/proposal-text';
import { PROPOSAL_TYPES, VOTE_CHOICES } from '@/features/voting/types';

import type { VoteRow } from '../lib/participation';
import type { ActorRole, BallotItem } from '../types';

export const NETWORK = 'mainnet';
export const CACHE_SECONDS = 3_600;

const epoch = z.int().nullable();

const proposalRow = z.object({
  proposal_id: z.string(),
  proposal_type: z.enum(PROPOSAL_TYPES),
  block_time: z.int(),
  expiration: z.int(),
  ratified_epoch: epoch,
  expired_epoch: epoch,
  dropped_epoch: epoch,
  meta_url: z.string(),
  meta_hash: z.string(),
  meta_is_valid: z.boolean().nullable(),
  title: z.unknown(),
});

const toIso = (seconds: number) => new Date(seconds * 1000).toISOString();

async function toBallotItem(row: z.infer<typeof proposalRow>, time: ChainTime): Promise<BallotItem> {
  const ends = [row.ratified_epoch, row.expired_epoch, row.dropped_epoch].filter((at) => at !== null);
  if (ends.length === 0 && row.expiration <= time.epoch) ends.push(row.expiration);
  // Koios checks the hash of a text before it calls it valid. It lags behind for new proposals.
  const knownTitle = row.meta_is_valid && typeof row.title === 'string' ? row.title.trim() : '';
  return {
    id: row.proposal_id,
    type: row.proposal_type,
    title: knownTitle || (await getProposalText(row.meta_url, row.meta_hash)).title,
    submittedAt: toIso(row.block_time),
    closedAt: ends.length > 0 ? time.epochStart(Math.min(...ends)) : null,
  };
}

/** Every proposal so far, oldest first. */
export async function getProposalsSoFar(): Promise<BallotItem[]> {
  const [time, rows] = await Promise.all([
    getChainTime(NETWORK, CACHE_SECONDS),
    queryKoios({
      network: NETWORK,
      endpoint: 'proposal_list',
      params: {
        select:
          'proposal_id,proposal_type,block_time,expiration,ratified_epoch,expired_epoch,dropped_epoch,meta_url,meta_hash,meta_is_valid,title:meta_json->body->title',
        order: 'block_time.asc,proposal_id.asc',
      },
      row: proposalRow,
      revalidate: CACHE_SECONDS,
    }),
  ]);
  return Promise.all(rows.map((row) => toBallotItem(row, time)));
}

const voteRow = z
  .object({
    voter_id: z.string(),
    proposal_id: z.string(),
    vote: z.enum(VOTE_CHOICES),
    block_time: z.int(),
    meta_url: z.string().nullable(),
  })
  .transform((row) => ({
    voterId: row.voter_id,
    proposalId: row.proposal_id,
    vote: row.vote,
    time: row.block_time,
    reasonUrl: row.meta_url,
  }));

const VOTE_PARAMS = {
  select: 'voter_id,proposal_id,vote,block_time,meta_url',
  order: 'block_time.asc,voter_id.asc,proposal_id.asc',
};

const KOIOS_ROLES: Record<ActorRole, string> = { DRep: 'DRep', SPO: 'SPO', CC: 'ConstitutionalCommittee' };

/** Every vote that one group has cast, by voter. */
export async function getVotesByVoter(role: ActorRole): Promise<Map<string, VoteRow[]>> {
  const votes = await queryAllKoios({
    network: NETWORK,
    endpoint: 'vote_list',
    params: { ...VOTE_PARAMS, voter_role: `eq.${KOIOS_ROLES[role]}` },
    row: voteRow,
    revalidate: CACHE_SECONDS,
    isAppendOnly: true,
  });
  return Map.groupBy(votes, ({ voterId }) => voterId);
}

export const getVotesOf = (voterId: string): Promise<VoteRow[]> =>
  queryKoios({
    network: NETWORK,
    endpoint: 'vote_list',
    params: { ...VOTE_PARAMS, voter_id: `eq.${voterId}` },
    row: voteRow,
    revalidate: 300,
  });

/**
 * The proposals that a group could vote on. For closed ones the votes themselves tell, because pool operators vote on
 * some changes of settings and not on others.
 */
export function toBallot(role: ActorRole, proposals: BallotItem[], votedIds: Set<string>): BallotItem[] {
  return proposals.filter(({ id, type, closedAt }) => {
    if (votedIds.has(id)) return true;
    const isCertain = role !== 'SPO' || type !== 'ParameterChange';
    return closedAt === null && isCertain && PROPOSAL_TYPE_INFO[type].voters.includes(role);
  });
}
