import 'server-only';

import {
  Credential,
  Ed25519KeyHash,
  GovernanceActionId,
  TransactionHash,
  VoteKind,
  Voter,
  VotingBuilder,
  VotingProcedure,
} from '@emurgo/cardano-serialization-lib-nodejs';

import { isRegisteredDrep } from '@/features/governance/server/governance-service';
import {
  answerWithTransaction,
  buildWalletTransaction,
  getTransactionTerms,
  type TransactionTerms,
} from '@/features/governance/server/wallet-transaction';
import type { PreparedTransaction } from '@/features/governance/types';
import { drepKeyHash } from '@/lib/cardano/addresses';

import { canVoteOn } from '../lib/voting-networks';
import type { VoteAnswer, VoteRequest } from '../types';

import { getProposal } from './proposal-repository';

interface VoteTransactionParts extends Omit<VoteRequest, 'proposalId'>, TransactionTerms {
  transactionHash: string;
  index: number;
}

/** Builds a transaction that casts one vote. It does nothing more. */
export function buildVoteTransaction(parts: VoteTransactionParts): PreparedTransaction {
  const votes = VotingBuilder.new();
  votes.add(
    Voter.new_drep_credential(Credential.from_keyhash(Ed25519KeyHash.from_bytes(drepKeyHash(parts.drepId)!))),
    GovernanceActionId.new(TransactionHash.from_hex(parts.transactionHash), parts.index),
    VotingProcedure.new(VoteKind[parts.vote]),
  );
  return buildWalletTransaction({ ...parts, addContent: (builder) => builder.set_voting_builder(votes) });
}

/** Checks that the vote would count, and prepares the transaction for the wallet to sign. */
export async function prepareVote(request: VoteRequest): Promise<VoteAnswer> {
  const { network, proposalId, drepId } = request;
  if (!canVoteOn(network)) return { state: 'refused', reason: 'voting-disabled' };

  const [proposal, isRegistered, terms] = await Promise.all([
    getProposal(network, proposalId),
    isRegisteredDrep(network, drepId),
    getTransactionTerms(network),
  ]);
  if (!proposal?.isOpen) return { state: 'refused', reason: 'proposal-closed' };
  if (!isRegistered) return { state: 'refused', reason: 'drep-not-registered' };

  const { transactionHash, index } = proposal;
  return answerWithTransaction(() => buildVoteTransaction({ ...request, ...terms, transactionHash, index }));
}
