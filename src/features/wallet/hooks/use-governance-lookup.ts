import { useEffect, useState } from 'react';

import type { GovernanceStatus, GovernanceStatusRequest } from '@/features/governance/types';

import { DEMO_GOVERNANCE, isDemoAccount } from '../lib/demo-account';
import type { GovernanceLookup, WalletAccount } from '../types';

async function fetchGovernanceStatus(
  request: GovernanceStatusRequest,
  signal: AbortSignal,
): Promise<GovernanceStatus> {
  const response = await fetch('/api/governance-status', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });
  if (!response.ok) throw new Error(`The governance lookup answered ${response.status}`);
  return response.json();
}

/** Looks up the account on chain. Every connection makes a new account object, and so a new lookup. */
export function useGovernanceLookup(account: WalletAccount | null): GovernanceLookup {
  const [result, setResult] = useState<{ account: WalletAccount; lookup: GovernanceLookup } | null>(null);

  useEffect(() => {
    if (!account || isDemoAccount(account)) return;
    const controller = new AbortController();
    const { network, stakeAddress, drepId } = account;
    fetchGovernanceStatus({ network, stakeAddress, drepId }, controller.signal)
      .then((status) => setResult({ account, lookup: { state: 'ready', status } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('The governance lookup failed', error);
        setResult({ account, lookup: { state: 'unavailable' } });
      });
    return () => controller.abort();
  }, [account]);

  if (account && isDemoAccount(account)) return DEMO_GOVERNANCE;
  return result && result.account === account ? result.lookup : { state: 'loading' };
}
