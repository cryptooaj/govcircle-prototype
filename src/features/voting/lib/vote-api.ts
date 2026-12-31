import { requestTransaction } from '@/features/wallet/lib/request-transaction';
import type { CardanoNetwork } from '@/lib/cardano/addresses';
import { postJson } from '@/lib/http/post-json';

import type { VoteChoice, VoteRefusal, VoteRequest } from '../types';

const REFUSALS: Record<VoteRefusal, string> = {
  'voting-disabled': 'Voting on this network is not open yet.',
  'proposal-closed': 'This proposal has closed, so a vote no longer counts.',
  'drep-not-registered': 'The key in your wallet is not registered as a representative.',
};

export const requestVote = (request: VoteRequest) =>
  requestTransaction('/api/vote-transactions', request, REFUSALS);

export async function fetchDrepVote(
  lookup: { network: CardanoNetwork; proposalId: string; drepId: string },
  signal: AbortSignal,
): Promise<VoteChoice | null> {
  const response = await postJson('/api/drep-votes', lookup, signal);
  if (!response.ok) throw new Error(`The vote lookup answered ${response.status}`);
  return ((await response.json()) as { vote: VoteChoice | null }).vote;
}
