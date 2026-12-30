/**
 * Read-only chain lookups. Koios sends no CORS headers, so requests go through the
 * `/koios/<network>` rewrites in vercel.json (and the dev proxy in vite.config.ts).
 */
export interface GovernanceStatus {
  isStakeRegistered: boolean;
  /** A DRep id, `drep_always_abstain`, `drep_always_no_confidence`, or null. */
  delegatedDrep: string | null;
  isDrepRegistered: boolean;
  isDrepActive: boolean;
  /** Lovelace delegated to this DRep. */
  drepVotingPower: bigint;
}

async function request<T>(isMainnet: boolean, endpoint: string, body?: object): Promise<T[]> {
  const response = await fetch(`/koios/${isMainnet ? 'mainnet' : 'preprod'}/${endpoint}`, {
    method: body ? 'POST' : 'GET',
    headers: { accept: 'application/json', ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Koios answered ${response.status}`);
  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) throw new Error('Koios returned an unexpected answer');
  return rows as T[];
}

export async function fetchGovernanceStatus(
  isMainnet: boolean,
  stakeAddress: string,
  drepId: string | null,
): Promise<GovernanceStatus> {
  const [[account], [drep]] = await Promise.all([
    request<{ status: string; delegated_drep: string | null }>(isMainnet, 'account_info', {
      _stake_addresses: [stakeAddress],
    }),
    drepId
      ? request<{ drep_status: string; active: boolean; amount: string | null }>(isMainnet, 'drep_info', {
          _drep_ids: [drepId],
        })
      : [],
  ]);
  const isDrepRegistered = drep?.drep_status === 'registered';
  return {
    isStakeRegistered: account?.status === 'registered',
    delegatedDrep: account?.delegated_drep ?? null,
    isDrepRegistered,
    isDrepActive: isDrepRegistered && drep.active,
    drepVotingPower: BigInt(drep?.amount ?? 0),
  };
}

export async function fetchCurrentEpoch(): Promise<number> {
  const [tip] = await request<{ epoch_no: number }>(true, 'tip');
  if (!Number.isInteger(tip?.epoch_no)) throw new Error('Koios returned no epoch');
  return tip.epoch_no;
}
