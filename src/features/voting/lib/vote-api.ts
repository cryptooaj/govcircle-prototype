import type { CardanoNetwork } from '@/lib/cardano/addresses';

import type { VoteChoice, VoteRefusal, VoteRequest, VoteTransaction } from '../types';

import { MAX_UTXOS } from './vote-limits';

const REFUSALS: Record<VoteRefusal, string> = {
  'voting-disabled': 'Voting on this network is not open yet.',
  'proposal-closed': 'This proposal has closed, so a vote no longer counts.',
  'drep-not-registered': 'The key in your wallet is not registered as a representative.',
  'not-enough-ada': 'Your wallet needs about 5 ADA to pay the fee. Almost all of it stays yours.',
};

/** An error whose message can be shown to the visitor. */
export class VoteError extends Error {}

const post = (url: string, body: object, signal?: AbortSignal) =>
  fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

export async function requestVoteTransaction(request: VoteRequest): Promise<{ body: string; fee: string }> {
  // Some wallets return everything they hold. The shortest outputs carry the fewest tokens, so they cost least.
  const utxos = request.utxos.toSorted((a, b) => a.length - b.length).slice(0, MAX_UTXOS);
  const response = await post('/api/vote-transactions', { ...request, utxos }).catch(() => null);
  if (!response?.ok) throw new VoteError('The vote could not be prepared. Try again in a moment.');
  const transaction = (await response.json()) as VoteTransaction;
  if (transaction.state === 'refused') throw new VoteError(REFUSALS[transaction.reason]);
  return transaction;
}

export async function fetchDrepVote(
  lookup: { network: CardanoNetwork; proposalId: string; drepId: string },
  signal: AbortSignal,
): Promise<VoteChoice | null> {
  const response = await post('/api/drep-votes', lookup, signal);
  if (!response.ok) throw new Error(`The vote lookup answered ${response.status}`);
  return ((await response.json()) as { vote: VoteChoice | null }).vote;
}
