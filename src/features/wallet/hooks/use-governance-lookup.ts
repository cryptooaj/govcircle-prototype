import { useEffect, useState } from 'react';

import type { GovernanceStatus, GovernanceStatusRequest } from '@/features/governance/types';
import { postJson } from '@/lib/http/post-json';

import { DEMO_GOVERNANCE, isDemoAccount } from '../lib/demo-account';
import type { GovernanceLookup, WalletAccount } from '../types';

/** A block comes every 20 seconds, and Koios needs a moment to read it. */
const CHECK_PAUSE_MS = 20_000;
const MAX_CHECKS = 15;

async function fetchGovernanceStatus(
  request: GovernanceStatusRequest,
  signal: AbortSignal,
): Promise<GovernanceStatus> {
  const response = await postJson('/api/governance-status', request, signal);
  if (!response.ok) throw new Error(`The governance lookup answered ${response.status}`);
  return response.json();
}

/**
 * Looks up the account on chain. Every connection makes a new account object, and so a new lookup.
 * @param awaitedChoice Whom the visitor has just chosen. The lookup repeats until the chain shows it.
 */
export function useGovernanceLookup(
  account: WalletAccount | null,
  awaitedChoice: string | null,
): GovernanceLookup {
  const [result, setResult] = useState<{ account: WalletAccount; lookup: GovernanceLookup } | null>(null);

  useEffect(() => {
    if (!account || isDemoAccount(account)) return;
    const controller = new AbortController();
    const { network, stakeAddress, drepId } = account;
    let pause: ReturnType<typeof setTimeout> | undefined;

    const look = async (checksLeft: number) => {
      let isAwaiting = awaitedChoice !== null;
      try {
        const status = await fetchGovernanceStatus({ network, stakeAddress, drepId }, controller.signal);
        isAwaiting &&= status.delegatedDrep !== awaitedChoice;
        setResult({ account, lookup: { state: 'ready', status } });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.warn('The governance lookup failed', error);
        // While waiting, what is known already stays on the page.
        if (!isAwaiting) setResult({ account, lookup: { state: 'unavailable' } });
      }
      if (isAwaiting && checksLeft > 0) {
        pause = setTimeout(() => void look(checksLeft - 1), CHECK_PAUSE_MS);
      }
    };

    void look(MAX_CHECKS);
    return () => {
      controller.abort();
      clearTimeout(pause);
    };
  }, [account, awaitedChoice]);

  if (account && isDemoAccount(account)) return DEMO_GOVERNANCE;
  return result && result.account === account ? result.lookup : { state: 'loading' };
}
