import type { GovernanceRoleType } from '@/features/people/types';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

export const PROPOSAL_TYPES = [
  'ParameterChange',
  'HardForkInitiation',
  'TreasuryWithdrawals',
  'NoConfidence',
  'NewCommittee',
  'NewConstitution',
  'InfoAction',
] as const;

export type ProposalType = (typeof PROPOSAL_TYPES)[number];

export const VOTE_CHOICES = ['Yes', 'No', 'Abstain'] as const;

export type VoteChoice = (typeof VOTE_CHOICES)[number];

/** A governance action on Cardano, in short. */
export interface ProposalSummary {
  /** CIP-129 id. */
  id: string;
  network: CardanoNetwork;
  type: ProposalType;
  /** Null when the text could not be read or is not the text that the chain points to. */
  title: string | null;
  abstract: string | null;
  isOpen: boolean;
  /** ISO 8601. */
  closesAt: string;
  /** Lovelace asked from the treasury. A string, because JSON has no big integers. */
  requested: string | null;
}

export interface Proposal extends ProposalSummary {
  transactionHash: string;
  index: number;
  motivation: string | null;
  rationale: string | null;
  /** Where the author published the text. */
  textUrl: string;
  textHash: string;
  /** Lovelace. */
  deposit: string;
  submittedEpoch: number;
  tallies: Tally[];
}

/** How one of the three groups votes. */
export interface Tally {
  role: GovernanceRoleType;
  yesPercent: number;
  /** Null when the group cannot decide this alone or the limit depends on details. */
  neededPercent: number | null;
  votesCast: Record<VoteChoice, number>;
}

/** What the wallet of a DRep needs in order to vote. */
export interface VoteRequest {
  network: CardanoNetwork;
  proposalId: string;
  drepId: string;
  vote: VoteChoice;
  /** Unspent outputs that pay the fee, as CIP-30 returns them. */
  utxos: string[];
  /** Hex. Gets back what the fee leaves. */
  changeAddress: string;
}

export type VoteRefusal = 'voting-disabled' | 'proposal-closed' | 'drep-not-registered' | 'not-enough-ada';

export type VoteTransaction =
  { state: 'ready'; body: string; fee: string } | { state: 'refused'; reason: VoteRefusal };
