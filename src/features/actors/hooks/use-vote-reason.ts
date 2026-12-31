import { useEffect, useState } from 'react';

import type { VoteReason } from '../types';

export type VoteReasonLookup =
  { state: 'loading' } | { state: 'unavailable' } | { state: 'ready'; reason: VoteReason | null };

/** Reads why someone voted as they did, once the visitor asks for it. */
export function useVoteReason(proposalId: string, voterId: string): VoteReasonLookup {
  const [lookup, setLookup] = useState<VoteReasonLookup>({ state: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/vote-reasons', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ proposalId, voterId }),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`The lookup answered ${response.status}`);
        const { reason } = (await response.json()) as { reason: VoteReason | null };
        setLookup({ state: 'ready', reason });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('The reason could not be read', error);
        setLookup({ state: 'unavailable' });
      });
    return () => controller.abort();
  }, [proposalId, voterId]);

  return lookup;
}
