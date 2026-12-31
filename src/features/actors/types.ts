import type { GovernanceRoleType } from '@/features/people/types';
import type { ProposalType, VoteChoice } from '@/features/voting/types';

/** How reliably someone takes part. Only counts proposals that closed after they could vote. */
export interface Participation {
  /** Closed proposals that they could vote on. */
  eligible: number;
  /** How many of those they voted on. */
  voted: number;
  /** All proposals they voted on, open ones too. */
  cast: number;
  /** How many of those votes came with a published reason. */
  explained: number;
}

/** One DRep or stake pool in a list. */
export interface ActorSummary extends Participation {
  role: 'DRep' | 'SPO';
  id: string;
  /** Null when they published none. */
  name: string | null;
  /** A pool's short code. */
  ticker: string | null;
  /** Lovelace that votes through them. A string, because JSON has no big integers. */
  power: string;
  /** How many people chose them. Null when the list does not know. */
  people: number | null;
  /** Inactive DReps do not count in votes until they vote again. */
  isActive: boolean;
  /** Since when they can vote, as ISO 8601. */
  since: string;
}

/** A proposal that one of the groups could vote on. */
export interface BallotItem {
  id: string;
  type: ProposalType;
  title: string | null;
  /** ISO 8601. */
  submittedAt: string;
  /** Null while it is open. */
  closedAt: string | null;
}

export interface CastVote {
  proposalId: string;
  vote: VoteChoice;
  /** When they first voted on it, as ISO 8601. */
  firstVotedAt: string;
  /** Null when they published no reason. */
  reasonUrl: string | null;
  hasChangedVote: boolean;
}

/** A proposal together with what one actor did. */
export interface RecordItem extends BallotItem {
  /** Null when they did not vote. */
  cast: CastVote | null;
}

export interface CommitteeMember extends Participation {
  /** CIP-129 id of the key that votes. */
  id: string;
  name: string | null;
  isCurrent: boolean;
  /** ISO 8601. The chain keeps no simple start of a term, so this is the first vote. */
  firstVotedAt: string | null;
  /** When the term ends, or for former members the last vote. */
  endsAt: string;
  coldId: string | null;
  record: RecordItem[];
}

/** An amount at the start of an epoch. */
export interface PowerPoint {
  epoch: number;
  /** ISO 8601. */
  startsAt: string;
  ada: number;
}

/** What a DRep says about themselves. */
export interface Statement {
  objectives: string | null;
  motivations: string | null;
  qualifications: string | null;
  links: { label: string; url: string }[];
}

export type ActorRole = GovernanceRoleType;

/** Why someone voted as they did, in their own words. */
export interface VoteReason {
  /** Where they published it. */
  url: string;
  /** Empty when the text could not be read, or is not the text that the chain points to. */
  paragraphs: string[];
}
