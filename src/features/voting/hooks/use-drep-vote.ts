import { useEffect, useState } from 'react';

import type { CardanoNetwork } from '@/lib/cardano/addresses';

import { fetchDrepVote } from '../lib/vote-api';
import type { VoteChoice } from '../types';

export type DrepVoteLookup =
  { state: 'loading' } | { state: 'unavailable' } | { state: 'ready'; vote: VoteChoice | null };

/** Looks up how a DRep voted on a proposal. */
export function useDrepVote(network: CardanoNetwork, proposalId: string, drepId: string): DrepVoteLookup {
  const key = `${network} ${proposalId} ${drepId}`;
  const [result, setResult] = useState<{ key: string; lookup: DrepVoteLookup } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchDrepVote({ network, proposalId, drepId }, controller.signal)
      .then((vote) => setResult({ key, lookup: { state: 'ready', vote } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('The vote lookup failed', error);
        setResult({ key, lookup: { state: 'unavailable' } });
      });
    return () => controller.abort();
  }, [key, network, proposalId, drepId]);

  return result?.key === key ? result.lookup : { state: 'loading' };
}
