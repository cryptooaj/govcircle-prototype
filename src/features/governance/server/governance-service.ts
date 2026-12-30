import 'server-only';

import { z } from 'zod';

import type { GovernanceStatus, GovernanceStatusRequest } from '../types';

import { queryKoios } from './koios-client';

const EPOCH_CACHE_SECONDS = 300;

const tipRow = z.object({ epoch_no: z.int() });
const accountRow = z.object({ status: z.string(), delegated_drep: z.string().nullable() });
const drepRow = z.object({
  drep_status: z.string(),
  active: z.boolean(),
  amount: z.string().regex(/^\d+$/).nullable(),
});

const poolRow = z.object({ pool_status: z.string().nullable() });
const committeeRow = z.object({
  members: z.array(z.object({ status: z.string(), cc_hot_id: z.string().nullable() })),
});

/** Null when Koios does not answer: the epoch is a detail that no page depends on. */
export async function getCurrentEpoch(): Promise<number | null> {
  try {
    const [tip] = await queryKoios({
      network: 'mainnet',
      endpoint: 'tip',
      row: tipRow,
      revalidate: EPOCH_CACHE_SECONDS,
    });
    return tip?.epoch_no ?? null;
  } catch (error) {
    console.warn('The current epoch is unavailable', error);
    return null;
  }
}

export async function getGovernanceStatus(request: GovernanceStatusRequest): Promise<GovernanceStatus> {
  const { network, stakeAddress, drepId } = request;
  const [[account], [drep]] = await Promise.all([
    queryKoios({
      network,
      endpoint: 'account_info',
      row: accountRow,
      body: { _stake_addresses: [stakeAddress] },
    }),
    drepId ? queryKoios({ network, endpoint: 'drep_info', row: drepRow, body: { _drep_ids: [drepId] } }) : [],
  ]);
  const isDrepRegistered = drep?.drep_status === 'registered';
  return {
    isStakeRegistered: account?.status === 'registered',
    delegatedDrep: account?.delegated_drep ?? null,
    isDrepRegistered,
    isDrepActive: isDrepRegistered && drep.active,
    drepVotingPower: drep?.amount ?? '0',
  };
}

export async function isRegisteredPool(poolId: string): Promise<boolean> {
  const [pool] = await queryKoios({
    network: 'mainnet',
    endpoint: 'pool_info',
    row: poolRow,
    body: { _pool_bech32_ids: [poolId] },
  });
  return pool?.pool_status === 'registered';
}

/** Tells whether a sitting member of the Constitutional Committee votes with this hot id. */
export async function isAuthorizedCommitteeHotId(hotId: string): Promise<boolean> {
  const [committee] = await queryKoios({ network: 'mainnet', endpoint: 'committee_info', row: committeeRow });
  return (
    committee?.members.some(({ status, cc_hot_id }) => status === 'authorized' && cc_hot_id === hotId) ??
    false
  );
}
