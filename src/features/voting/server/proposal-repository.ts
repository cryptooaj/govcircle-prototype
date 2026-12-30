import 'server-only';

import { cache } from 'react';
import { z } from 'zod';

import { type ChainTime, getChainTime } from '@/features/governance/server/governance-service';
import { queryKoios } from '@/features/governance/server/koios-client';
import type { GovernanceRoleType } from '@/features/people/types';
import { type CardanoNetwork, isGovernanceActionId } from '@/lib/cardano/addresses';

import { PROPOSAL_TYPE_INFO } from '../lib/proposal-types';
import {
  type Proposal,
  PROPOSAL_TYPES,
  type ProposalSummary,
  type ProposalType,
  type Tally,
  VOTE_CHOICES,
  type VoteChoice,
} from '../types';

import { getProposalText } from './proposal-text';

/** Votes come in slowly, and Koios limits how often it answers. */
const CACHE_SECONDS = 120;
const RULES_CACHE_SECONDS = 3_600;

const lovelace = z.string().regex(/^\d+$/);
const epoch = z.int().nullable();

const proposalRow = z.object({
  proposal_id: z.string().refine(isGovernanceActionId),
  proposal_tx_hash: z.string().regex(/^[0-9a-f]{64}$/),
  proposal_index: z.int().nonnegative(),
  proposal_type: z.enum(PROPOSAL_TYPES),
  deposit: lovelace,
  proposed_epoch: z.int(),
  expiration: z.int(),
  ratified_epoch: epoch,
  enacted_epoch: epoch,
  dropped_epoch: epoch,
  expired_epoch: epoch,
  meta_url: z.string(),
  meta_hash: z.string(),
  withdrawal: z.array(z.object({ amount: lovelace })).nullable(),
});

type ProposalRow = z.infer<typeof proposalRow>;

const isOpen = (row: ProposalRow, currentEpoch: number) =>
  currentEpoch < row.expiration &&
  [row.ratified_epoch, row.enacted_epoch, row.dropped_epoch, row.expired_epoch].every((at) => at === null);

async function toSummary(
  row: ProposalRow,
  network: CardanoNetwork,
  time: ChainTime,
): Promise<{ summary: ProposalSummary; motivation: string | null; rationale: string | null }> {
  const { title, abstract, motivation, rationale } = await getProposalText(row.meta_url, row.meta_hash);
  const summary: ProposalSummary = {
    id: row.proposal_id,
    network,
    type: row.proposal_type,
    title,
    abstract,
    isOpen: isOpen(row, time.epoch),
    // Votes count until the epoch in which the proposal expires begins.
    closesAt: time.epochStart(row.expiration),
    requested: row.withdrawal?.length
      ? row.withdrawal.reduce((sum, { amount }) => sum + BigInt(amount), 0n).toString()
      : null,
  };
  return { summary, motivation, rationale };
}

/** The proposals that can be voted on now. The one that closes first comes first. */
export async function getOpenProposals(network: CardanoNetwork): Promise<ProposalSummary[]> {
  const [time, rows] = await Promise.all([
    getChainTime(network, CACHE_SECONDS),
    queryKoios({
      network,
      endpoint: 'proposal_list',
      params: {
        ratified_epoch: 'is.null',
        enacted_epoch: 'is.null',
        dropped_epoch: 'is.null',
        expired_epoch: 'is.null',
      },
      row: proposalRow,
      revalidate: CACHE_SECONDS,
    }),
  ]);
  const summaries = await Promise.all(
    rows
      .filter((row) => isOpen(row, time.epoch))
      .map(async (row) => (await toSummary(row, network, time)).summary),
  );
  return summaries.sort((a, b) => a.closesAt.localeCompare(b.closesAt));
}

const count = z.int().nullable().default(0);
const percent = z.number().nullable().default(0);

const votingSummaryRow = z.object({
  drep_yes_votes_cast: count,
  drep_no_votes_cast: count,
  drep_abstain_votes_cast: count,
  drep_yes_pct: percent,
  pool_yes_votes_cast: count,
  pool_no_votes_cast: count,
  pool_abstain_votes_cast: count,
  pool_yes_pct: percent,
  committee_yes_votes_cast: count,
  committee_no_votes_cast: count,
  committee_abstain_votes_cast: count,
  committee_yes_pct: percent,
});

const share = z.number().nullable();

const thresholdRow = z.object({
  dvt_motion_no_confidence: share,
  dvt_committee_normal: share,
  dvt_update_to_constitution: share,
  dvt_hard_fork_initiation: share,
  dvt_treasury_withdrawal: share,
  pvt_motion_no_confidence: share,
  pvt_committee_normal: share,
  pvt_hard_fork_initiation: share,
});

type Thresholds = z.infer<typeof thresholdRow>;

const quorumRow = z.object({ quorum_numerator: z.number(), quorum_denominator: z.number().positive() });

/** Left out where the limit depends on which settings change, and for polls, which cannot pass. */
const THRESHOLDS: Partial<Record<ProposalType, { DRep?: keyof Thresholds; SPO?: keyof Thresholds }>> = {
  HardForkInitiation: { DRep: 'dvt_hard_fork_initiation', SPO: 'pvt_hard_fork_initiation' },
  TreasuryWithdrawals: { DRep: 'dvt_treasury_withdrawal' },
  NoConfidence: { DRep: 'dvt_motion_no_confidence', SPO: 'pvt_motion_no_confidence' },
  NewCommittee: { DRep: 'dvt_committee_normal', SPO: 'pvt_committee_normal' },
  NewConstitution: { DRep: 'dvt_update_to_constitution' },
};

const KOIOS_NAMES = { DRep: 'drep', SPO: 'pool', CC: 'committee' } as const;

async function getTallies(network: CardanoNetwork, { proposal_id, proposal_type }: ProposalRow) {
  const rules = { network, revalidate: RULES_CACHE_SECONDS };
  const [[votes], [thresholds], [quorum]] = await Promise.all([
    queryKoios({
      network,
      endpoint: 'proposal_voting_summary',
      params: { _proposal_id: proposal_id },
      row: votingSummaryRow,
      revalidate: CACHE_SECONDS,
    }),
    queryKoios({ ...rules, endpoint: 'epoch_params', params: { limit: '1' }, row: thresholdRow }),
    queryKoios({ ...rules, endpoint: 'committee_info', row: quorumRow }),
  ]);
  if (!votes) return [];

  const needed = (role: GovernanceRoleType) => {
    if (proposal_type === 'InfoAction') return null;
    if (role === 'CC') return quorum ? quorum.quorum_numerator / quorum.quorum_denominator : null;
    const name = THRESHOLDS[proposal_type]?.[role];
    return name ? (thresholds?.[name] ?? null) : null;
  };

  return PROPOSAL_TYPE_INFO[proposal_type].voters.map((role): Tally => {
    const prefix = KOIOS_NAMES[role];
    const cast = VOTE_CHOICES.map((choice) => {
      const name = `${prefix}_${choice.toLowerCase() as Lowercase<VoteChoice>}_votes_cast` as const;
      return [choice, votes[name] ?? 0];
    });
    const limit = needed(role);
    return {
      role,
      yesPercent: votes[`${prefix}_yes_pct`] ?? 0,
      neededPercent: limit === null ? null : limit * 100,
      votesCast: Object.fromEntries(cast) as Tally['votesCast'],
    };
  });
}

/** Null when the network has no such proposal. */
export const getProposal = cache(
  async (network: CardanoNetwork, proposalId: string): Promise<Proposal | null> => {
    if (!isGovernanceActionId(proposalId)) return null;
    const [time, [row]] = await Promise.all([
      getChainTime(network, CACHE_SECONDS),
      queryKoios({
        network,
        endpoint: 'proposal_list',
        params: { proposal_id: `eq.${proposalId}` },
        row: proposalRow,
        revalidate: CACHE_SECONDS,
      }),
    ]);
    if (!row) return null;
    const [{ summary, motivation, rationale }, tallies] = await Promise.all([
      toSummary(row, network, time),
      getTallies(network, row),
    ]);
    return {
      ...summary,
      transactionHash: row.proposal_tx_hash,
      index: row.proposal_index,
      motivation,
      rationale,
      textUrl: row.meta_url,
      textHash: row.meta_hash,
      deposit: row.deposit,
      submittedEpoch: row.proposed_epoch,
      tallies,
    };
  },
);

/** Which vote counts for a DRep now. Null when the DRep has not voted. */
export async function getDrepVote(
  network: CardanoNetwork,
  proposalId: string,
  drepId: string,
): Promise<VoteChoice | null> {
  const [vote] = await queryKoios({
    network,
    endpoint: 'vote_list',
    params: {
      proposal_id: `eq.${proposalId}`,
      voter_id: `eq.${drepId}`,
      order: 'block_time.desc',
      limit: '1',
    },
    row: z.object({ vote: z.enum(VOTE_CHOICES) }),
  });
  return vote?.vote ?? null;
}
